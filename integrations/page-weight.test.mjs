import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { brotliCompressSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const DIST = new URL('../dist/', import.meta.url);
const file = (path) => new URL(path.replace(/^\//, ''), DIST);
const html = (page) => readFileSync(file(`${page}index.html`), 'utf8');
const all = (text, pattern) => [...text.matchAll(pattern)].map((match) => match[1]);
const inlineCss = (page) => all(html(page), /<style[^>]*>([\s\S]*?)<\/style>/g).join('');

describe.skipIf(!existsSync(DIST))('page weight of the real built site (run `npm run build` first)', () => {
    it('keeps the CSS inlined into every page small', () => {
        expect(inlineCss('').length).toBeLessThan(36_000);
    });

    it('preloads only the small font files', () => {
        const fonts = all(html(''), /<link rel="preload" as="font" href="([^"]+)"/g);
        expect(fonts.map((font) => font.match(/site-\w+/)?.[0])).toEqual(['site-serif', 'site-sans', 'site-mono']);
        // A preload that no @font-face uses would be a wasted download.
        for (const font of fonts) expect(inlineCss('')).toContain(font);
        expect(fonts.reduce((total, font) => total + statSync(file(font)).size, 0)).toBeLessThan(36_000);
    });

    it('requests one script on a page, without the WebMCP tools', () => {
        const scripts = all(html('').replace(/<template[\s\S]*?<\/template>/g, ''), /<script[^>]*\bsrc="([^"]+)"/g);
        expect(scripts).toHaveLength(1);
        expect(brotliCompressSync(readFileSync(file(scripts[0]))).length).toBeLessThan(6_000);
    });

    it('builds the module that the WebMCP check imports', () => {
        const [src] = all(html(''), /<template id="webmcp-tools"><script type="module" src="([^"]+)"/g);
        expect(readFileSync(file(src), 'utf8')).toContain('registerTool');
    });

    it('sends article styles only to article pages', () => {
        expect(inlineCss('')).not.toContain('.prose');
        expect(inlineCss('contact/')).toContain('.prose');
    });

    // Tailwind reuses the last @config it saw, so without its own @config line global.css loses every layout class.
    it('builds global.css with the site config', () => {
        for (const page of ['', 'contact/']) expect(inlineCss(page)).toContain('.mx-auto');
    });

    it('links pages to each other without a redirect or a missing page', () => {
        const pages = readdirSync(DIST, { recursive: true }).filter((path) => path.endsWith('.html'));
        const redirects = (path) => readFileSync(path, 'utf8').includes('http-equiv="refresh"');
        for (const page of pages.filter((path) => !redirects(file(path)))) {
            for (const href of all(readFileSync(file(page), 'utf8'), /<a\b[^>]*\bhref="(\/[^"#?]*)/g)) {
                const target = file(href.endsWith('/') ? `${href}index.html` : href);
                expect(existsSync(target), `${page} links to ${href}, which does not exist`).toBe(true);
                expect(href.endsWith('/') && redirects(target), `${page} links to ${href}, which redirects`).toBe(false);
            }
        }
    });
});
