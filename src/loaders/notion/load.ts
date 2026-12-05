/** Queries the "Site Projects" Notion database and writes published rows into the content store. */
import { Client, collectPaginatedAPI, isFullBlock, isFullDatabase, isFullPage, type PageObjectResponse } from '@notionhq/client';
import type { LoaderContext } from 'astro/loaders';
import { createAssetLocalizer, type LocalAsset } from './assets';
import { blocksToMarkdown, collectAssets, type NotionBlock } from './markdown';
import { toProject, type NotionProject } from './properties';

type Options = { token: string; databaseId: string; publicDir: string };

/** Notion/S3 file URLs expire, so one surviving into the output is a broken page. */
export const EXPIRING_URL =
    /X-Amz-(?:Signature|Credential)=|prod-files-secure|secure\.notion-static\.com|file\.notion\.so\/f\/|notionusercontent\.com|expirationTimestamp=/i;

async function queryPublished(notion: Client, databaseId: string): Promise<PageObjectResponse[]> {
    const database = await notion.databases.retrieve({ database_id: databaseId });
    if (!isFullDatabase(database) || database.data_sources.length !== 1) {
        throw new Error('NOTION_PROJECTS_DB_ID must be a database with exactly one data source that the integration can read');
    }
    const results = await collectPaginatedAPI(notion.dataSources.query, {
        data_source_id: database.data_sources[0].id,
        filter: { property: 'Status', status: { equals: 'Published' } }
    });
    return results.filter(isFullPage) as PageObjectResponse[];
}

async function fetchBlocks(notion: Client, blockId: string): Promise<NotionBlock[]> {
    const results = await collectPaginatedAPI(notion.blocks.children.list, { block_id: blockId });
    const blocks: NotionBlock[] = [];
    for (const block of results) {
        if (!isFullBlock(block)) continue;
        const nested = block.has_children && block.type !== 'child_page' && block.type !== 'child_database';
        blocks.push(nested ? { ...block, children: await fetchBlocks(notion, block.id) } : block);
    }
    return blocks;
}

export async function loadNotionProjects(context: LoaderContext, { token, databaseId, publicDir }: Options) {
    const { logger, store, parseData, renderMarkdown, generateDigest, config } = context;
    const notion = new Client({ auth: token });
    const siteUrl = config.site ? new URL(config.site) : undefined;
    const localize = createAssetLocalizer({ publicDir, siteUrl, warn: (message) => logger.warn(message) });

    const projects: NotionProject[] = (await queryPublished(notion, databaseId)).map(toProject);
    if (projects.length === 0) throw new Error('Notion returned no Published projects');
    // Insertion order is collection order, so keep it independent of Notion's result order.
    projects.sort((a, b) => a.slug.localeCompare(b.slug));

    const entries = new Map<string, Parameters<typeof store.set>[0]>();

    for (const { slug, pageId, data, seoImage } of projects) {
        if (entries.has(slug)) throw new Error(`Two published Notion projects share the slug "${slug}"`);

        const image = seoImage?.src ? await localize(seoImage.src, slug, 'image') : undefined;
        if (image) data.seo = { ...data.seo, image: { src: image.src, ...(seoImage?.alt && { alt: seoImage.alt }) } };

        const blocks = await fetchBlocks(notion, pageId);
        const assets = new Map<string, LocalAsset>();
        for (const { url, kind } of collectAssets(blocks)) {
            assets.set(url, await localize(url, slug, kind));
        }

        const body = blocksToMarkdown(blocks, {
            assets,
            siteUrl,
            altFor: (src) => (src === image?.src ? seoImage?.alt : undefined),
            warn: (message) => logger.warn(`${slug}: ${message}`)
        });
        const rendered = await renderMarkdown(body);
        if (EXPIRING_URL.test(body) || EXPIRING_URL.test(rendered.html)) {
            throw new Error(`${slug}: the page still links to an expiring Notion file URL; embed the file as a block instead`);
        }

        const parsed = await parseData({ id: slug, data });
        entries.set(slug, { id: slug, data: parsed, body, rendered, digest: generateDigest({ data: parsed, body }) });
    }

    // Swap the store only once everything has loaded.
    store.clear();
    for (const entry of entries.values()) store.set(entry);
    logger.info(`Loaded ${entries.size} published projects from Notion`);
}
