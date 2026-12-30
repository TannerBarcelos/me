import { afterEach, beforeEach, expect, it, vi } from 'vitest';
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
    expect(await sharp(join(dir, 'test.png')).metadata()).toMatchObject({ format: 'png' });
});

it('warns and leaves all HTML untouched without Sharp', async () => {
    await optimizeImages(pathToFileURL(dir), site, logger, async () => {
        throw new Error('missing');
    });
    expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining('Sharp is unavailable'));
    expect(await readFile(page, 'utf8')).toBe(html);
});
