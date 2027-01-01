import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { optimizeImages } from './images.mjs';

const site = new URL('https://example.org');
const logger = { warn: vi.fn() };
const head = '<meta property="og:image" content="/test.png">';
const external = '<img src="https://example.net/a.png">';
const html = head + external + '<img alt="A &amp; B" src="/test.png?v=1"><img src="../phone.png" width="2" loading="eager">';
let dir, page;
beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'site-images-'));
    await mkdir(join(dir, 'test'));
    page = join(dir, 'test/index.html');
    await writeFile(page, html);
});
afterEach(async () => rm(dir, { recursive: true, force: true }));

it('keeps original images, metadata and external sources and reserves space for local screenshots', async () => {
    for (const [file, width, height] of [
        ['test.png', 1600, 800],
        ['phone.png', 500, 1000]
    ]) {
        await sharp({ create: { width, height, channels: 3, background: 'red' } })
            .png()
            .toFile(join(dir, file));
    }
    await optimizeImages(pathToFileURL(dir), site, logger);
    const out = await readFile(page, 'utf8');
    expect(out.startsWith(head + external)).toBe(true);
    const [, first, second] = out.match(/<img[^>]*>/g);
    expect(first).toContain('width="1600" height="800"');
    expect(first).toContain('alt="A &amp; B"');
    expect(first).toContain('src="/test.png?v=1"');
    expect(first).toContain('loading="eager" decoding="async" fetchpriority="high"');
    expect(second).toContain('width="500" height="1000"');
    expect(second).toContain('300px');
    expect(second).toContain('loading="lazy"');
    for (const [, file, width] of out.matchAll(/(\/_astro\/\w+.webp) (\d+)w/g)) {
        expect(await sharp(join(dir, file)).metadata()).toMatchObject({ width: Number(width), format: 'webp' });
    }
    expect(out).toContain('1600w');
    // AVIF comes first, at the same sizes, with the original image as the fallback.
    const [source] = out.match(/<picture><source type="image\/avif"[^>]*>(?=<img alt="A &amp; B" src="\/test\.png\?v=1")/);
    expect(source.match(/sizes="[^"]+"/)[0]).toBe(first.match(/sizes="[^"]+"/)[0]);
    for (const [, file, width] of source.matchAll(/(\/_astro\/\w+.avif) (\d+)w/g)) {
        expect(await sharp(join(dir, file)).metadata()).toMatchObject({ width: Number(width), format: 'heif', compression: 'av1' });
    }
    expect(await sharp(join(dir, 'test.png')).metadata()).toMatchObject({ format: 'png' });
});

it('keeps animated images as they are, because AVIF would show only the first frame', async () => {
    const frames = Buffer.alloc(40 * 20 * 3, 255).fill(0, 0, 40 * 10 * 3);
    await sharp(frames, { raw: { width: 40, height: 20, channels: 3, pageHeight: 10 } })
        .gif()
        .toFile(join(dir, 'test.gif'));
    await writeFile(page, '<img src="/test.gif">');
    await optimizeImages(pathToFileURL(dir), site, logger);
    expect(await readFile(page, 'utf8')).toMatch(/^<img src="\/test\.gif" width="40" height="10"/);
});

describe.each([
    ['Sharp', [async () => Promise.reject(new Error('no sharp'))], 'no sharp'],
    ['parse5', [undefined, async () => Promise.reject(new Error('no parse5'))], 'no parse5']
])('without %s', (_, loaders, reason) => {
    afterEach(() => vi.unstubAllEnvs());

    it('warns and leaves all HTML untouched locally', async () => {
        vi.stubEnv('CI', '');
        await optimizeImages(pathToFileURL(dir), site, logger, ...loaders);
        expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining(reason));
        expect(await readFile(page, 'utf8')).toBe(html);
    });

    it('fails the build in CI', async () => {
        vi.stubEnv('CI', 'true');
        await expect(optimizeImages(pathToFileURL(dir), site, logger, ...loaders)).rejects.toThrow(reason);
    });
});

it('writes lazy 1x/2x WebP project thumbnails, omits missing ones and links wide screenshots without nesting links', async () => {
    const folder = join(dir, 'projects', 'sample');
    await mkdir(folder, { recursive: true });
    const project = join(folder, 'index.html');
    await writeFile(project, '<p><img src="/screen.webp" alt="Overview"></p><a href="/"><img src="/screen.webp"></a>');
    await writeFile(
        page,
        '<span hidden data-project-preview="/projects/sample/"></span><span hidden data-project-preview="/projects/no-image/"></span>'
    );
    await sharp({ create: { width: 800, height: 1500, channels: 3, background: 'white' } })
        .webp()
        .toFile(join(dir, 'screen.webp'));
    await optimizeImages(pathToFileURL(dir), site, logger);
    const out = await readFile(project, 'utf8');
    expect(out).toContain('<a href="/"><picture>');
    expect(out).not.toContain('class="screenshot"');
    expect(out.match(/fetchpriority="high"/g)).toHaveLength(1);
    const listHtml = await readFile(page, 'utf8');
    expect(listHtml).not.toContain('data:image/webp;base64');
    expect(listHtml).not.toContain('data-project-preview');
    expect(listHtml).toContain('<img class="thumb"');
    expect(listHtml).toContain('width="168" height="105"');
    expect(listHtml).toContain('loading="lazy"');
    const [, src1x, src2x] = listHtml.match(/srcset="(\/_astro\/\w+\.webp) 1x, (\/_astro\/\w+\.webp) 2x"/);
    expect(await sharp(join(dir, src1x)).metadata()).toMatchObject({ width: 168, height: 105, format: 'webp' });
    expect(await sharp(join(dir, src2x)).metadata()).toMatchObject({ width: 336, height: 210, format: 'webp' });

    // Wide screenshot in a paragraph is wrapped with a link to the full original.
    const wideFolder = join(dir, 'projects', 'wide');
    await mkdir(wideFolder, { recursive: true });
    const wideProject = join(wideFolder, 'index.html');
    await writeFile(wideProject, '<p><img src="/wide.webp" alt="Dashboard"></p>');
    await sharp({ create: { width: 1200, height: 600, channels: 3, background: 'white' } })
        .webp()
        .toFile(join(dir, 'wide.webp'));
    await optimizeImages(pathToFileURL(dir), site, logger);
    expect(await readFile(wideProject, 'utf8')).toContain('href="/wide.webp"><picture>');
});

it('marks groups of two or more portrait images as keyboard-scrollable regions', async () => {
    await writeFile(page, '<div style="display: flex;"><img src="/a.webp" alt="One"><img src="/b.webp" alt="Two"></div>');
    for (const name of ['a.webp', 'b.webp']) {
        await sharp({ create: { width: 400, height: 900, channels: 3, background: 'blue' } })
            .webp()
            .toFile(join(dir, name));
    }
    await optimizeImages(pathToFileURL(dir), site, logger);
    const out = await readFile(page, 'utf8');
    expect(out).toContain('data-portrait-gallery');
    expect(out).toContain('tabindex="0"');
    expect(out).toContain('role="region"');
    expect(out).toContain('aria-label="Screenshots"');
    expect(out).toContain('(max-width: 767px) 70vw, 300px');
});
