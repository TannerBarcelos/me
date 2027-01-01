import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DIST = new URL('../dist/', import.meta.url);
const html = (page) => readFileSync(new URL(`${page}index.html`, DIST), 'utf8');
const inlineCss = (page) => [...html(page).matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => match[1]).join('');

describe.skipIf(!existsSync(DIST))('page weight of the real built site (run `npm run build` first)', () => {
    it('keeps the CSS inlined into every page small', () => {
        expect(inlineCss('').length).toBeLessThan(45_000);
    });

    it('preloads only the small font files', () => {
        const fonts = [...html('').matchAll(/<link rel="preload" as="font" href="\/([^"]+)"/g)].map((match) => match[1]);
        expect(fonts).toHaveLength(2);
        const bytes = fonts.reduce((total, font) => total + statSync(new URL(font, DIST)).size, 0);
        expect(bytes).toBeLessThan(27_000);
    });

    it('sends article styles only to article pages', () => {
        expect(inlineCss('')).not.toContain('.prose');
        expect(inlineCss('contact/')).toContain('.prose');
    });

    // Tailwind reuses the last @config it saw, so without its own @config line global.css loses every layout class.
    it('builds global.css with the site config', () => {
        for (const page of ['', 'contact/']) expect(inlineCss(page)).toContain('.mx-auto');
    });
});
