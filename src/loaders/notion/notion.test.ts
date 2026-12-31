import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { PageObjectResponse } from '@notionhq/client';
import { marked } from 'marked';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAssetLocalizer } from './assets';
import { blocksToMarkdown, collectAssets, richText, type MarkdownContext, type NotionBlock } from './markdown';
import { toProject } from './properties';

const siteUrl = new URL('https://tannerbarcelos.com');
const ctx = (overrides: Partial<MarkdownContext> = {}): MarkdownContext => ({
    assets: new Map(),
    siteUrl,
    altFor: () => undefined,
    warn: () => {},
    ...overrides
});

const text = (plain_text: string, annotations: Record<string, boolean> = {}, href: string | null = null) =>
    ({
        type: 'text',
        plain_text,
        href,
        annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false, ...annotations }
    }) as any;

const block = (type: string, value: object, children?: NotionBlock[]) => ({ type, [type]: value, children }) as unknown as NotionBlock;
const item = (type: string, content: string, children?: NotionBlock[], extra = {}) => block(type, { rich_text: [text(content)], ...extra }, children);

describe('blocksToMarkdown', () => {
    it('keeps h2/h3 structure and demotes Heading 1', () => {
        const out = blocksToMarkdown([item('heading_1', 'One'), item('heading_2', 'Two'), item('heading_3', 'Three')], ctx());
        expect(out).toBe('## One\n\n## Two\n\n### Three');
    });

    it('writes tight, nested lists and resumes numbering', () => {
        const out = blocksToMarkdown(
            [
                item('numbered_list_item', 'first', [item('bulleted_list_item', 'nested')]),
                item('numbered_list_item', 'second'),
                item('paragraph', 'between'),
                item('numbered_list_item', 'third', undefined, { list_start_index: 3 })
            ],
            ctx()
        );
        expect(out).toBe('1. first\n   - nested\n2. second\n\nbetween\n\n3. third');
    });

    it('renders text that looks like markdown or HTML literally', () => {
        for (const literal of ['# not a heading', '- not a list', '1. not numbered', 'a <script>x</script> *b* [c](d)']) {
            const html = marked.parse(blocksToMarkdown([item('paragraph', literal)], ctx()), { async: false }) as string;
            expect(html.startsWith('<p>'), literal).toBe(true);
            expect(html, literal).not.toMatch(/<(script|em|a|h1|ul|ol)\b/);
        }
        expect(blocksToMarkdown([item('paragraph', 'snake_case costs $4.99 (about 5 > 3)')], ctx())).toBe('snake_case costs $4.99 (about 5 > 3)');
    });

    it('applies annotations around words and makes own-site links relative', () => {
        const out = richText([text('Status: ', { bold: true }), text('npm test', { code: true }), text(' '), text('Contact', {}, `${siteUrl}contact/`)], ctx());
        expect(out).toBe('**Status:** `npm test` [Contact](/contact/)');
    });

    it('renders tables with escaped pipes', () => {
        const row = (...cells: string[]) => block('table_row', { cells: cells.map((cell) => [text(cell)]) });
        const out = blocksToMarkdown([block('table', { table_width: 2, has_column_header: true }, [row('Entity', 'Purpose'), row('Queue', 'a | b')])], ctx());
        expect(out).toBe('| Entity | Purpose |\n| --- | --- |\n| Queue | a \\| b |');
    });

    it('rewrites image sources, and caps the width of tall screenshots', () => {
        const url = 'https://files.example/signed.png?X-Amz-Signature=abc';
        const image = block('image', { type: 'file', file: { url }, caption: [] });
        expect(collectAssets([block('column', {}, [image])])).toEqual([{ url, kind: 'image' }]);

        const render = (width: number, height: number) =>
            blocksToMarkdown([image], ctx({ assets: new Map([[url, { src: '/cms/a.png', width, height }]]), altFor: () => 'Home' }));
        expect(render(1600, 900)).toBe('![Home](/cms/a.png)');
        expect(render(552, 1200)).toContain('<img src="/cms/a.png" alt="Home" width="552" height="1200" style="width: 100%; max-width: 300px;');
    });

    it('collects Notion-hosted file, pdf, video and audio blocks, but not external ones', () => {
        const types = ['file', 'pdf', 'video', 'audio'];
        const hosted = types.map((type) => block(type, { type: 'file', file: { url: `https://files.example/${type}` } }));
        const external = types.map((type) => block(type, { type: 'external', external: { url: `https://elsewhere.example/${type}` } }));
        expect(collectAssets([...hosted, ...external])).toEqual(types.map((type) => ({ url: `https://files.example/${type}`, kind: 'file' })));
    });

    it('keeps only http, https, mailto and root-relative links', () => {
        for (const href of ['http://a.example/', 'https://a.example/', 'mailto:a@b.example', '/contact/']) {
            expect(richText([text('go', {}, href)], ctx()), href).toBe(`[go](${href})`);
            expect(blocksToMarkdown([block('bookmark', { url: href, caption: [text('go')] })], ctx()), href).toBe(`[go](${href})`);
        }
        for (const href of ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/hosts', '//evil.example', '/\\evil.example', 'page', '#top']) {
            expect(richText([text('go', {}, href)], ctx()), href).toBe('go');
            expect(blocksToMarkdown([block('embed', { url: href, caption: [text('# go')] })], ctx()), href).toBe('\\# go');
        }
    });

    it('warns about blocks it cannot render', () => {
        const warn = vi.fn();
        expect(blocksToMarkdown([block('child_page', { title: 'x' })], ctx({ warn }))).toBe('');
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('child_page'));
    });
});

describe('toProject', () => {
    const rich = (value: string) => ({ type: 'rich_text', rich_text: value ? [{ plain_text: value }] : [] });
    const page = (overrides: Record<string, unknown> = {}) =>
        ({
            id: 'page-1',
            properties: {
                Name: { type: 'title', title: [{ plain_text: 'Relay' }] },
                Slug: rich('relay'),
                Description: rich(''),
                'Publish Date': { type: 'date', date: { start: '2026-08-04' } },
                Featured: { type: 'checkbox', checkbox: false },
                'Featured Order': { type: 'number', number: null },
                'Work Project': { type: 'checkbox', checkbox: false },
                GitHub: { type: 'url', url: null },
                Technologies: { type: 'multi_select', multi_select: [{ name: 'Swift' }] },
                Lane: { type: 'select', select: null },
                Tags: { type: 'multi_select', multi_select: [] },
                'SEO Title': rich(''),
                'SEO Description': rich(''),
                'SEO Image Src': rich(''),
                'SEO Image Alt': rich(''),
                'SEO Page Type': { type: 'select', select: null },
                ...overrides
            }
        }) as unknown as PageObjectResponse;

    it('leaves empty values undefined so schema defaults apply', () => {
        const { slug, data, seoImage } = toProject(page());
        expect(slug).toBe('relay');
        expect(data).toMatchObject({ title: 'Relay', publishDate: '2026-08-04', technologies: ['Swift'] });
        for (const key of ['description', 'featuredOrder', 'github', 'liveUrl', 'lane', 'tags', 'seo'] as const) {
            expect(data[key], key).toBeUndefined();
        }
        expect(seoImage).toBeUndefined();
    });

    it('rejects a slug that is not safe as a URL and directory name', () => {
        for (const slug of ['', '../up', 'Relay', 'a b']) {
            expect(() => toProject(page({ Slug: rich(slug) })), slug).toThrow(/Slug/);
        }
    });

    it('reads the optional Archived checkbox', () => {
        expect(toProject(page()).data.archived).toBeUndefined();
        expect(toProject(page({ Archived: { type: 'checkbox', checkbox: true } })).data.archived).toBe(true);
        expect(() => toProject(page({ Archived: rich('yes') }))).toThrow(/"Archived"/);
    });

    it('reads the optional Live URL property', () => {
        expect(toProject(page()).data.liveUrl).toBeUndefined();
        expect(toProject(page({ 'Live URL': { type: 'url', url: null } })).data.liveUrl).toBeUndefined();
        expect(toProject(page({ 'Live URL': { type: 'url', url: 'https://coininsights.pages.dev' } })).data.liveUrl).toBe('https://coininsights.pages.dev');
        expect(() => toProject(page({ 'Live URL': rich('https://coininsights.pages.dev') }))).toThrow(/"Live URL"/);
    });

    it('names the property when the database schema has drifted', () => {
        expect(() => toProject(page({ Featured: undefined }))).toThrow(/"Featured"/);
    });
});

describe('asset localizer', () => {
    // 1x1 PNG
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhWpniQAAAABJRU5ErkJggg==', 'base64');
    let publicDir: string;
    beforeEach(async () => {
        publicDir = await mkdtemp(path.join(tmpdir(), 'notion-assets-'));
        await writeFile(path.join(publicDir, 'shot.png'), png);
    });
    afterEach(() => rm(publicDir, { recursive: true, force: true }));

    const setup = (respond: () => Response) => {
        const fetch = vi.fn(async () => respond());
        const localize = createAssetLocalizer({ publicDir, siteUrl, warn: () => {}, fetch, retryDelayMs: 0 });
        return { fetch, localize };
    };

    it('uses the public/ copy for root-relative and own-origin URLs without fetching', async () => {
        const { fetch, localize } = setup(() => new Response(null, { status: 500 }));
        for (const src of ['/shot.png', 'https://tannerbarcelos.com/shot.png', 'https://www.tannerbarcelos.com/shot.png']) {
            expect(await localize(src, 'relay', 'image'), src).toEqual({ src: '/shot.png', width: 1, height: 1 });
        }
        expect(fetch).not.toHaveBeenCalled();
    });

    it('downloads remote images to a path that ignores the signature', async () => {
        const { localize } = setup(() => new Response(png));
        const first = await localize('https://s3.example/a/photo?X-Amz-Signature=one', 'relay', 'image');
        const second = await localize('https://s3.example/a/photo?X-Amz-Signature=two', 'relay', 'image');
        expect(first.src).toMatch(/^\/cms\/projects\/relay\/[0-9a-f]{16}\.png$/);
        expect(second.src).toBe(first.src);
        expect(await readFile(path.join(publicDir, first.src))).toEqual(png);
    });

    it('does not read outside public/ for /../ paths', async () => {
        // A real image next to public/, so reading it would show up as dimensions.
        const outside = `${publicDir}-outside.png`;
        await writeFile(outside, png);
        try {
            const warn = vi.fn();
            const fetch = vi.fn(async () => new Response(null, { status: 404 }));
            const localize = createAssetLocalizer({ publicDir, siteUrl, warn, fetch, retryDelayMs: 0 });
            const src = `/../${path.basename(outside)}`;
            expect(await localize(src, 'relay', 'image')).toEqual({ src });
            expect(warn).toHaveBeenCalledWith(expect.stringContaining('does not exist in public/'));
            // Encoded slashes survive URL parsing, so this one reaches the public/ lookup too.
            await expect(localize(`${siteUrl}..%2F${path.basename(outside)}`, 'relay', 'image')).rejects.toThrow('HTTP 404');
        } finally {
            await rm(outside, { force: true });
        }
    });

    it('treats a malformed percent-escape as a missing file', async () => {
        const { localize } = setup(() => new Response(null, { status: 500 }));
        expect(await localize('/bad%E0.png', 'relay', 'image')).toEqual({ src: '/bad%E0.png' });
    });

    it('names the project when an asset URL is not absolute, without its query string', async () => {
        const { localize } = setup(() => new Response(png));
        const result = localize('images/a.png?token=secret', 'relay', 'image');
        await expect(result).rejects.toThrow('relay: asset URL must be absolute or start with "/" (got "images/a.png")');
    });

    it('fails on a bad response or a non-image, without logging the signature', async () => {
        const url = 'https://s3.example/photo.png?X-Amz-Signature=secret';
        const forbidden = setup(() => new Response(null, { status: 403 }));
        await expect(forbidden.localize(url, 'relay', 'image')).rejects.toThrow('https://s3.example/photo.png: HTTP 403');
        await expect(forbidden.localize(url, 'relay', 'image')).rejects.not.toThrow('secret');
        await expect(setup(() => new Response('<html>')).localize(url, 'relay', 'image')).rejects.toThrow(/not an image/);

        const flaky = setup(() => new Response(null, { status: 503 }));
        await expect(flaky.localize(url, 'relay', 'image')).rejects.toThrow('HTTP 503');
        expect(flaky.fetch).toHaveBeenCalledTimes(3);
    });
});
