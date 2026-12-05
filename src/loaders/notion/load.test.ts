import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EXPIRING_URL, loadNotionProjects } from './load';

/** What the fake Notion client serves: one page per slug, with the blocks under its id. */
const notion = vi.hoisted(() => ({ pages: [] as unknown[], blocks: new Map<string, unknown[]>() }));

vi.mock('@notionhq/client', async (importOriginal) => {
    const list = (results: unknown[]) => ({ results, has_more: false, next_cursor: null });
    return {
        ...(await importOriginal<typeof import('@notionhq/client')>()),
        Client: class {
            databases = { retrieve: async () => ({ object: 'database', title: [], data_sources: [{ id: 'ds' }] }) };
            dataSources = { query: async () => list(notion.pages) };
            blocks = { children: { list: async ({ block_id }: { block_id: string }) => list(notion.blocks.get(block_id) ?? []) } };
        }
    };
});

const rich = (value: string, href: string | null = null) => ({
    type: 'text',
    plain_text: value,
    href,
    annotations: { bold: false, italic: false, strikethrough: false, underline: false, code: false }
});

function addPage(slug: string, blocks: unknown[] = [], id = `page-${slug}`) {
    const text = (value: string) => ({ type: 'rich_text', rich_text: value ? [rich(value)] : [] });
    notion.pages.push({
        object: 'page',
        id,
        url: 'https://notion.so/page',
        properties: {
            Name: { type: 'title', title: [rich(slug)] },
            Slug: text(slug),
            Description: text(''),
            'Publish Date': { type: 'date', date: { start: '2026-08-04' } },
            Featured: { type: 'checkbox', checkbox: false },
            'Featured Order': { type: 'number', number: null },
            'Work Project': { type: 'checkbox', checkbox: false },
            GitHub: { type: 'url', url: null },
            Technologies: { type: 'multi_select', multi_select: [] },
            Lane: { type: 'select', select: null },
            Tags: { type: 'multi_select', multi_select: [] },
            'SEO Title': text(''),
            'SEO Description': text(''),
            'SEO Image Src': text(''),
            'SEO Image Alt': text(''),
            'SEO Page Type': { type: 'select', select: null }
        }
    });
    notion.blocks.set(id, blocks);
}

const block = (type: string, value: object) => ({ object: 'block', id: type, type, has_children: false, [type]: value });
const paragraph = (value: string, href: string | null = null) => block('paragraph', { rich_text: [rich(value, href)] });

/** A store that starts with a previous build's entry. */
function setup(renderMarkdown = async (body: string) => ({ html: body })) {
    const entries = new Map<string, unknown>([['previous', {}]]);
    const store = {
        clear: vi.fn(() => entries.clear()),
        set: vi.fn((entry: { id: string }) => entries.set(entry.id, entry))
    };
    const context = {
        store,
        renderMarkdown,
        parseData: async ({ data }: { data: unknown }) => data,
        generateDigest: () => 'digest',
        logger: { info: vi.fn(), warn: vi.fn() },
        config: { site: 'https://tannerbarcelos.com' }
    };
    const load = () => loadNotionProjects(context as any, { token: 'token', databaseId: 'db', publicDir: '/nonexistent' });
    const untouched = () => {
        expect(store.clear).not.toHaveBeenCalled();
        expect(store.set).not.toHaveBeenCalled();
        expect([...entries.keys()]).toEqual(['previous']);
    };
    return { load, store, entries, untouched };
}

beforeEach(() => {
    notion.pages.length = 0;
    notion.blocks.clear();
});

describe('loadNotionProjects', () => {
    it('replaces the store, in slug order, once every project has loaded', async () => {
        addPage('relay', [paragraph('Hello')]);
        addPage('kiln');
        const { load, store, entries } = setup();
        await load();
        expect(store.clear).toHaveBeenCalledTimes(1);
        expect(store.clear.mock.invocationCallOrder[0]).toBeLessThan(store.set.mock.invocationCallOrder[0]);
        expect([...entries.keys()]).toEqual(['kiln', 'relay']);
        expect(entries.get('relay')).toMatchObject({ body: 'Hello' });
    });

    it('keeps the previous store when two projects share a slug', async () => {
        addPage('relay');
        addPage('relay', [], 'page-copy');
        const { load, untouched } = setup();
        await expect(load()).rejects.toThrow('share the slug "relay"');
        untouched();
    });

    it('keeps the previous store when nothing is published', async () => {
        const { load, untouched } = setup();
        await expect(load()).rejects.toThrow('no Published projects');
        untouched();
    });

    const expiring = 'https://file.notion.so/f/f/ws/id/a.pdf?expirationTimestamp=1&signature=abc';

    it('keeps the previous store when a later project links to an expiring URL', async () => {
        addPage('kiln', [paragraph('Fine')]);
        addPage('relay', [paragraph('Download', expiring)]);
        const { load, untouched } = setup();
        await expect(load()).rejects.toThrow(/relay: .*expiring Notion file URL/);
        untouched();
    });

    it('checks the markdown body, not only the rendered HTML', async () => {
        addPage('relay', [block('code', { rich_text: [rich(expiring)], language: 'plain text' })]);
        const { load } = setup(async () => ({ html: '' }));
        await expect(load()).rejects.toThrow(/expiring Notion file URL/);
    });

    it('checks the rendered HTML as well', async () => {
        addPage('relay');
        const { load } = setup(async () => ({ html: `<a href="${expiring}">x</a>` }));
        await expect(load()).rejects.toThrow(/expiring Notion file URL/);
    });
});

describe('EXPIRING_URL', () => {
    it.each([
        'https://bucket.s3.amazonaws.com/a.png?X-Amz-Signature=abc',
        'https://bucket.s3.amazonaws.com/a.png?X-Amz-Credential=abc',
        'https://prod-files-secure.s3.us-west-2.amazonaws.com/ws/a.png',
        'https://s3.us-west-2.amazonaws.com/secure.notion-static.com/id/a.png',
        'https://file.notion.so/f/f/ws/id/a.png',
        'https://img.notionusercontent.com/s3/prod-files-secure%2Fws%2Fid%2Fa.png',
        'https://img.notionusercontent.com/ext/a.png',
        'https://files.example/a.png?expirationTimestamp=1&signature=abc'
    ])('matches %s', (url) => {
        expect(EXPIRING_URL.test(url)).toBe(true);
    });

    it('leaves durable URLs alone', () => {
        for (const url of ['/cms/projects/relay/abc.png', 'https://tannerbarcelos.com/relay.png', 'https://www.notion.so/a-page']) {
            expect(EXPIRING_URL.test(url), url).toBe(false);
        }
    });
});
