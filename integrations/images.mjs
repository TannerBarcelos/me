import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, serializeOuter } from 'parse5';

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

async function variants(sharp, path, root) {
    const input = await readFile(path);
    const image = sharp(input, { animated: true });
    const { width, height, format, pages, orientation } = await image.metadata();
    if (!width || !height) return;
    const [w, h] = orientation >= 5 ? [height, width] : [width, height / (pages || 1)];
    const portrait = h > w * 1.25;
    const cap = Math.min(w, portrait ? 900 : 2200);
    const widths = (portrait ? [320, 600] : [400, 720, 1080, 1440, 1920]).filter((n) => n < cap * 0.9);
    const candidates = [];
    for (const size of [...widths, cap]) {
        // Never degrade an already optimized WebP at its native resolution.
        const buffer =
            format === 'webp' && size === w && !orientation
                ? input
                : await image.clone().rotate().resize(size).webp({ quality: 90, smartSubsample: true }).toBuffer();
        const name = createHash('sha256').update(buffer).digest('hex').slice(0, 16) + '.webp';
        await writeFile(join(root, '_astro', name), buffer);
        // A previously compressed original can be smaller than a new intermediate size.
        while (candidates.at(-1)?.bytes >= buffer.length) candidates.pop();
        candidates.push({ bytes: buffer.length, src: '/_astro/' + name + ' ' + size + 'w' });
    }
    return {
        width: w,
        height: h,
        sizes: portrait
            ? '(max-width: 348px) calc(100vw - 48px), 300px'
            : '(min-width: 1100px) 992px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 48px)',
        srcset: candidates.map((c) => c.src).join(', ')
    };
}

export async function optimizeImages(dir, site, logger, load = () => import('sharp')) {
    let sharp;
    try {
        sharp = (await load()).default;
    } catch (error) {
        logger.warn('Skipping responsive images because Sharp is unavailable. ' + error.message);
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
        for (const img of images(parse(html, { sourceCodeLocationInfo: true }))) {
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
            if (!edits.length && /^projects\/[^/]+\/index.html$/.test(file)) {
                const thumb = await sharp(local).rotate().resize(150, 110, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 65 }).toBuffer();
                previews.set('/' + file.slice(0, -'index.html'.length), thumb.toString('base64'));
            }
            const limit = img.attrs.find((attr) => attr.name === 'style')?.value.match(/max-width:\s*(\d+)px/i);
            const sizes = limit ? `(max-width: ${Number(limit[1]) + 48}px) calc(100vw - 48px), ${limit[1]}px` : data.sizes;
            const attrs = { ...data, sizes, loading: edits.length ? 'lazy' : 'eager', decoding: 'async', fetchpriority: edits.length ? 'auto' : 'high' };
            img.attrs = img.attrs.filter((a) => !(a.name in attrs));
            for (const [name, value] of Object.entries(attrs)) img.attrs.push({ name, value: String(value) });
            if (data.height > data.width * 1.25) img.attrs.push({ name: 'data-portrait', value: '' });
            let tag = serializeOuter(img);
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
        // Replace just the start tags, preserving metadata and all unrelated markup byte-for-byte.
        for (const { startOffset, endOffset, tag } of edits.reverse()) html = html.slice(0, startOffset) + tag + html.slice(endOffset);
        if (edits.length) await writeFile(path, html);
    }
    // Only embed tiny list thumbnails. The index never requests the full screenshots.
    for (const file of lists) {
        const html = await readFile(file, 'utf8');
        const out = html.replace(/data-project-preview="([^"]+)"/g, (_, url) => {
            const thumb = previews.get(url);
            return thumb ? `style="background-image:url(data:image/webp;base64,${thumb})"` : 'hidden';
        });
        await writeFile(file, out);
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
