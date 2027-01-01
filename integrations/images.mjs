import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

function* images(node) {
    if (node.tagName === 'img' && node.sourceCodeLocation) yield node;
    for (const child of node.childNodes ?? []) yield* images(child);
}

function localPath(src, page, site, root) {
    if (!src) return;
    try {
        const url = new URL(src, new URL(page, site));
        if (url.origin !== site.origin) return;
        const path = resolve(root, '.' + decodeURIComponent(url.pathname));
        if (path.startsWith(root + sep) && /\.(png|jpe?g|webp|avif|gif|tiff?)$/i.test(path)) return path;
    } catch {
        // Leave malformed and non-local URLs to the browser.
    }
}

async function writeImage(root, buffer, format) {
    const name = `${createHash('sha256').update(buffer).digest('hex').slice(0, 16)}.${format}`;
    await writeFile(join(root, '_astro', name), buffer);
    return '/_astro/' + name;
}

/** Writes one file per width and returns the srcset. */
async function writeSrcset(root, widths, format, encode) {
    const candidates = [];
    for (const width of widths) {
        const buffer = await encode(width);
        const src = await writeImage(root, buffer, format);
        // A previously compressed original can be smaller than a new intermediate size.
        while (candidates.at(-1)?.bytes >= buffer.length) candidates.pop();
        candidates.push({ bytes: buffer.length, src: `${src} ${width}w` });
    }
    return candidates.map((c) => c.src).join(', ');
}

function openTag(node) {
    const attrs = node.attrs
        .map(({ name, value }) => (value === '' ? name : `${name}="${value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')}"`))
        .join(' ');
    return attrs ? `<${node.tagName} ${attrs}>` : `<${node.tagName}>`;
}

async function projectThumb(sharp, path, root) {
    const [w1, w2] = await Promise.all([
        sharp(path).rotate().resize(168, 105, { fit: 'cover', position: 'top' }).webp({ quality: 82, smartSubsample: true }).toBuffer(),
        sharp(path).rotate().resize(336, 210, { fit: 'cover', position: 'top' }).webp({ quality: 82, smartSubsample: true }).toBuffer()
    ]);
    const [src, src2x] = await Promise.all([writeImage(root, w1, 'webp'), writeImage(root, w2, 'webp')]);
    return { src, srcset: `${src} 1x, ${src2x} 2x` };
}

async function variants(sharp, path, root) {
    const input = await readFile(path);
    const image = sharp(input, { animated: true });
    const { width, height, format, pages, orientation } = await image.metadata();
    if (!width || !height) return;
    const [w, h] = orientation >= 5 ? [height, width] : [width, height / (pages || 1)];
    const portrait = h > w * 1.25;
    const cap = Math.min(w, portrait ? 900 : 2200);
    const widths = [...(portrait ? [320, 600] : [400, 720, 1080, 1440, 1920]).filter((n) => n < cap * 0.9), cap];
    const resized = (width) => image.clone().rotate().resize(width);
    const webp = await writeSrcset(root, widths, 'webp', (width) =>
        // Never degrade an already optimized WebP at its native resolution.
        format === 'webp' && width === w && !orientation ? input : resized(width).webp({ quality: 90, smartSubsample: true }).toBuffer()
    );
    // Matches the WebP files in quality at about two thirds of the size. Full chroma keeps colored text sharp.
    const avif =
        (pages || 1) === 1 && (await writeSrcset(root, widths, 'avif', (width) => resized(width).avif({ quality: 65, chromaSubsampling: '4:4:4' }).toBuffer()));
    return {
        width: w,
        height: h,
        sizes: portrait
            ? '(max-width: 348px) calc(100vw - 48px), 300px'
            : '(min-width: 1100px) 992px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)',
        webp,
        avif
    };
}

export async function optimizeImages(dir, site, logger, loadSharp = () => import('sharp'), loadParse5 = () => import('parse5')) {
    let sharp, parse, serializeOuter;
    try {
        sharp = (await loadSharp()).default;
        ({ parse, serializeOuter } = await loadParse5());
    } catch (error) {
        const message = `Cannot optimize images: ${error.message}`;
        // A deploy without this step ships full-size screenshots and no thumbnails, so stop it. Cloudflare Pages and GitHub Actions both set CI.
        if (process.env.CI) throw new Error(message, { cause: error });
        logger.warn(message);
        return;
    }
    const root = resolve(fileURLToPath(dir));
    const cache = new Map();
    const previews = new Map();
    const lists = [];
    await mkdir(join(root, '_astro'), { recursive: true });
    for (const file of await readdir(root, { recursive: true })) {
        if (!file.endsWith('.html')) continue;
        const path = join(root, file);
        let html = await readFile(path, 'utf8');
        if (html.includes('data-project-preview=')) lists.push(path);
        if (!/<img\b/i.test(html)) continue;
        const edits = [];
        const portraitGroups = new Map();
        const imgs = [...images(parse(html, { sourceCodeLocationInfo: true }))];
        for (const img of imgs) {
            const src = img.attrs.find((a) => a.name === 'src')?.value;
            const local = localPath(src, relative(root, path), site, root);
            if (!local) continue;
            if (!cache.has(local)) {
                try {
                    cache.set(local, await variants(sharp, local, root));
                } catch (error) {
                    logger.warn('Cannot optimize ' + src + '. ' + error.message);
                    cache.set(local, null);
                }
            }
            const data = cache.get(local);
            if (!data) continue;
            if (data.height > data.width * 1.25 && img.parentNode) {
                portraitGroups.set(img.parentNode, (portraitGroups.get(img.parentNode) ?? 0) + 1);
            }
        }
        for (const img of imgs) {
            const src = img.attrs.find((a) => a.name === 'src')?.value;
            const local = localPath(src, relative(root, path), site, root);
            if (!local) continue;
            const data = cache.get(local);
            if (!data) continue;
            if (!edits.length && /^projects\/[^/]+\/index.html$/.test(file)) {
                previews.set('/' + file.slice(0, -'index.html'.length), await projectThumb(sharp, local, root));
            }
            const portrait = data.height > data.width * 1.25;
            const inPortraitGroup = portrait && (portraitGroups.get(img.parentNode) ?? 0) >= 2;
            const limit = img.attrs.find((attr) => attr.name === 'style')?.value.match(/max-width:\s*(\d+)px/i);
            const sizes = limit
                ? `(max-width: ${Number(limit[1]) + 48}px) calc(100vw - 48px), ${limit[1]}px`
                : inPortraitGroup
                  ? '(max-width: 767px) 70vw, 300px'
                  : data.sizes;
            const attrs = {
                width: data.width,
                height: data.height,
                sizes,
                srcset: data.webp,
                loading: edits.length ? 'lazy' : 'eager',
                decoding: 'async',
                fetchpriority: edits.length ? 'auto' : 'high'
            };
            img.attrs = img.attrs.filter((a) => !(a.name in attrs));
            for (const [name, value] of Object.entries(attrs)) img.attrs.push({ name, value: String(value) });
            if (portrait && !img.attrs.some((a) => a.name === 'data-portrait')) img.attrs.push({ name: 'data-portrait', value: '' });
            let tag = serializeOuter(img);
            if (data.avif) tag = `<picture><source type="image/avif" srcset="${data.avif}" sizes="${sizes}">${tag}</picture>`;
            // A full-size view keeps dense dashboard text accessible on small screens.
            if (
                file.startsWith('projects/') &&
                data.width > data.height &&
                img.parentNode.tagName === 'p' &&
                img.attrs.some((a) => a.name === 'alt' && a.value)
            ) {
                const href = src.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
                tag = `<a class="screenshot" data-astro-reload data-astro-prefetch="false" href="${href}">${tag}</a>`;
            }
            edits.push({ ...img.sourceCodeLocation, tag });
        }
        // Make grouped portrait screenshot rows keyboard-scrollable regions on small screens.
        for (const [parent, count] of portraitGroups) {
            if (count < 2 || (parent.tagName !== 'div' && parent.tagName !== 'p') || !parent.sourceCodeLocation?.startTag) continue;
            const galleryAttrs = {
                'data-portrait-gallery': '',
                tabindex: '0',
                role: 'region',
                'aria-label': 'Screenshots'
            };
            for (const [name, value] of Object.entries(galleryAttrs)) {
                if (!parent.attrs.some((a) => a.name === name)) parent.attrs.push({ name, value });
            }
            edits.push({ ...parent.sourceCodeLocation.startTag, tag: openTag(parent) });
        }
        // Replace just the edited tags, preserving metadata and all unrelated markup byte-for-byte.
        for (const { startOffset, endOffset, tag } of edits.sort((a, b) => b.startOffset - a.startOffset)) {
            html = html.slice(0, startOffset) + tag + html.slice(endOffset);
        }
        if (edits.length) await writeFile(path, html);
    }
    // Replace project list thumbnail placeholders with lazy WebP images in _astro (or remove if none).
    for (const file of lists) {
        const html = await readFile(file, 'utf8');
        const out = html.replace(/<span\b[^>]*data-project-preview="([^"]+)"[^>]*><\/span>/g, (_, url) => {
            const thumb = previews.get(url);
            return thumb
                ? `<img class="thumb" src="${thumb.src}" srcset="${thumb.srcset}" width="168" height="105" alt="" loading="lazy" decoding="async">`
                : '';
        });
        if (out !== html) await writeFile(file, out);
    }
}

export default function responsiveImages() {
    let site;
    return {
        name: 'responsive-images',
        hooks: {
            'astro:config:done': ({ config }) => {
                site = new URL(config.site);
            },
            'astro:build:done': ({ dir, logger }) => optimizeImages(dir, site, logger)
        }
    };
}
