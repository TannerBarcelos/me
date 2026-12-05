/**
 * Notion blocks to markdown. Output is plain markdown wherever possible because `/webmcp.json`
 * serves the same source to agents and splits it on `##` / `###` headings.
 */
import type { BlockObjectResponse, RichTextItemResponse } from '@notionhq/client';
import type { AssetKind, LocalAsset } from './assets';

export type NotionBlock = BlockObjectResponse & { children?: NotionBlock[] };

export type MarkdownContext = {
    /** Source URL from Notion to its local copy, for every URL `collectAssets` returns. */
    assets: Map<string, LocalAsset>;
    siteUrl?: URL;
    /** Alt text for an image without a caption. */
    altFor: (src: string) => string | undefined;
    warn: (message: string) => void;
};

type FileSource = { type: 'external'; external: { url: string } } | { type: 'file'; file: { url: string } };

const fileUrl = (file: FileSource) => (file.type === 'external' ? file.external.url : file.file.url);

/** Images always get downloaded; other media only when Notion hosts it (external embeds stay links). */
export function collectAssets(blocks: NotionBlock[]): { url: string; kind: AssetKind }[] {
    return blocks.flatMap((block) => {
        const own: { url: string; kind: AssetKind }[] = [];
        if (block.type === 'image') own.push({ url: fileUrl(block.image), kind: 'image' });
        const media =
            block.type === 'file'
                ? block.file
                : block.type === 'pdf'
                  ? block.pdf
                  : block.type === 'video'
                    ? block.video
                    : block.type === 'audio'
                      ? block.audio
                      : undefined;
        if (media?.type === 'file') own.push({ url: media.file.url, kind: 'file' });
        return [...own, ...collectAssets(block.children ?? [])];
    });
}

const plainText = (items: RichTextItemResponse[]) => items.map((item) => item.plain_text).join('');

const escapeHtml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

/** Escape only what markdown would otherwise interpret, so the source stays readable. */
function escapeText(text: string): string {
    let out = text
        .replace(/[\\`*]/g, '\\$&')
        .replace(/(?<![\p{L}\p{N}])_|_(?![\p{L}\p{N}])/gu, '\\_')
        .replace(/<(?=[a-zA-Z/!?])/g, '\\<')
        .replace(/&(?=#?\w+;)/g, '\\&');
    if (out.includes('](') || out.includes('][')) out = out.replace(/[[\]]/g, '\\$&');
    if (out.split('~').length > 2) out = out.replaceAll('~', '\\~');
    return out;
}

/** Stop paragraph text from being read as a heading, quote or list. */
const escapeLineStarts = (markdown: string) => markdown.replace(/^[ \t]+/gm, '').replace(/^(?=[#>]|[-+](?:\s|$)|=+\s*$|-{3,}\s*$)|^(\d+)(?=[.)]\s)/gm, '$1\\');

function codeSpan(text: string): string {
    const longest = Math.max(0, ...(text.match(/`+/g) ?? []).map((run) => run.length));
    const fence = '`'.repeat(longest + 1);
    const pad = text.startsWith('`') || text.endsWith('`') ? ' ' : '';
    return `${fence}${pad}${text}${pad}${fence}`;
}

const linkTarget = (url: string) => url.replaceAll(' ', '%20').replaceAll('(', '%28').replaceAll(')', '%29');

/** http, https, mailto and root-relative only; `//host` and `/\\host` leave the site, so they don't count. */
const isAllowedHref = (href: string) => /^(?:https?:|mailto:|\/(?![/\\]))/i.test(href);

export function richText(items: RichTextItemResponse[], ctx: Pick<MarkdownContext, 'siteUrl'>): string {
    type Run = { text: string; href: string | null; bold: boolean; italic: boolean; strike: boolean; code: boolean };
    const runs: Run[] = [];
    for (const item of items) {
        // A page mention links into the private workspace, so only its title is kept.
        const privateMention = item.type === 'mention' && item.mention.type !== 'link_preview' && item.mention.type !== 'link_mention';
        const run: Run = {
            text: item.plain_text,
            href: privateMention ? null : item.href,
            bold: item.annotations.bold,
            italic: item.annotations.italic,
            strike: item.annotations.strikethrough,
            code: item.annotations.code || item.type === 'equation'
        };
        const last = runs.at(-1);
        const same = last && (['href', 'bold', 'italic', 'strike', 'code'] as const).every((key) => last[key] === run[key]);
        if (same) last.text += run.text;
        else runs.push(run);
    }

    return runs
        .map((run) => {
            // Emphasis markers can't touch whitespace, so it stays outside them.
            const [, lead, core, trail] = /^(\s*)([\s\S]*?)(\s*)$/.exec(run.text)!;
            if (!core) return run.text;
            let out = run.code ? codeSpan(core) : escapeText(core);
            if (run.strike) out = `~~${out}~~`;
            if (run.italic) out = `*${out}*`;
            if (run.bold) out = `**${out}**`;
            if (run.href) {
                let href = run.href;
                if (ctx.siteUrl && href.startsWith(`${ctx.siteUrl.origin}/`)) href = href.slice(ctx.siteUrl.origin.length);
                if (isAllowedHref(href)) out = `[${out}](${linkTarget(href)})`;
            }
            return `${lead}${out}${trail}`;
        })
        .join('');
}

const quote = (markdown: string) =>
    markdown
        .split('\n')
        .map((line) => (line ? `> ${line}` : '>'))
        .join('\n');

const indent = (markdown: string, width: number) => markdown.replace(/^(?=.)/gm, ' '.repeat(width));

/** Shift+Enter in Notion is a visible line break. */
const hardBreaks = (markdown: string) => markdown.replace(/\n+$/, '').replaceAll('\n', '\\\n');

const CODE_LANGUAGES: Record<string, string> = { 'plain text': '', 'c++': 'cpp', 'c#': 'csharp', 'f#': 'fsharp' };

function table(block: NotionBlock & { type: 'table' }, ctx: MarkdownContext): string {
    const rows = (block.children ?? []).flatMap((row) =>
        row.type === 'table_row' ? [row.table_row.cells.map((cell) => richText(cell, ctx).replaceAll('|', '\\|').replaceAll('\n', '<br>'))] : []
    );
    const header = block.table.has_column_header ? (rows.shift() ?? []) : Array<string>(block.table.table_width).fill('');
    const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
    return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}

function image(source: FileSource, caption: string, ctx: MarkdownContext): string {
    const asset = ctx.assets.get(fileUrl(source));
    if (!asset) throw new Error('Image was not downloaded before rendering');
    const alt = (caption || ctx.altFor(asset.src) || '').replaceAll('\n', ' ');
    // Phone screenshots would fill the whole column; cap them the way the markdown projects do.
    if (asset.width && asset.height && asset.height >= asset.width * 1.5) {
        return `<img src="${escapeHtml(asset.src)}" alt="${escapeHtml(alt)}" width="${asset.width}" height="${asset.height}" style="width: 100%; max-width: 300px; height: auto; margin-inline: auto;" />`;
    }
    return `![${alt.replace(/[\\[\]]/g, '\\$&')}](${linkTarget(asset.src)})`;
}

function link(url: string, caption: RichTextItemResponse[], ctx: MarkdownContext): string {
    const label = escapeText(plainText(caption) || url);
    return isAllowedHref(url) ? `[${label}](${linkTarget(url)})` : escapeLineStarts(label);
}

function renderBlock(block: NotionBlock, ctx: MarkdownContext, number: number): string {
    const children = () => blocksToMarkdown(block.children ?? [], ctx);
    const text = (items: RichTextItemResponse[]) => richText(items, ctx);
    const withChildren = (own: string) => [own, children()].filter(Boolean).join('\n\n');
    const listItem = (marker: string, items: RichTextItemResponse[], width = marker.length) => {
        const body = indent(hardBreaks(text(items)), width).slice(width);
        const nested = children();
        // A nested list stays tight; anything else needs a blank line to stay a separate block.
        const gap = /^(?:[-*+]|\d+\.) /.test(nested) ? '\n' : '\n\n';
        return `${marker}${body}${nested ? gap + indent(nested, width) : ''}`;
    };
    // The page title is the only h1, so Notion's "Heading 1" starts at h2.
    const heading = (level: number, items: RichTextItemResponse[]) => withChildren(`${'#'.repeat(level)} ${text(items).replaceAll('\n', ' ')}`);

    switch (block.type) {
        case 'paragraph':
            return withChildren(escapeLineStarts(hardBreaks(text(block.paragraph.rich_text))));
        case 'heading_1':
            return heading(2, block.heading_1.rich_text);
        case 'heading_2':
            return heading(2, block.heading_2.rich_text);
        case 'heading_3':
            return heading(3, block.heading_3.rich_text);
        case 'bulleted_list_item':
            return listItem('- ', block.bulleted_list_item.rich_text);
        case 'numbered_list_item':
            return listItem(`${number}. `, block.numbered_list_item.rich_text);
        case 'to_do':
            return listItem(`- [${block.to_do.checked ? 'x' : ' '}] `, block.to_do.rich_text, 2);
        case 'quote':
            return quote(withChildren(hardBreaks(text(block.quote.rich_text))));
        case 'callout': {
            const icon = block.callout.icon?.type === 'emoji' ? `${block.callout.icon.emoji} ` : '';
            return quote(withChildren(icon + hardBreaks(text(block.callout.rich_text))));
        }
        case 'toggle':
            return `<details>\n<summary>${escapeHtml(plainText(block.toggle.rich_text))}</summary>\n\n${children()}\n\n</details>`;
        case 'code': {
            const code = plainText(block.code.rich_text);
            const longest = Math.max(2, ...(code.match(/`+/g) ?? []).map((run) => run.length));
            const fence = '`'.repeat(longest + 1);
            const language = CODE_LANGUAGES[block.code.language] ?? block.code.language.replaceAll(' ', '-');
            return `${fence}${language}\n${code}\n${fence}`;
        }
        case 'equation':
            return `\`\`\`\n${block.equation.expression}\n\`\`\``;
        case 'divider':
            return '---';
        case 'table':
            return table(block, ctx);
        case 'image':
            return image(block.image, plainText(block.image.caption), ctx);
        case 'file':
        case 'pdf':
        case 'video':
        case 'audio': {
            const media = block.type === 'file' ? block.file : block.type === 'pdf' ? block.pdf : block.type === 'video' ? block.video : block.audio;
            const source = fileUrl(media);
            const url = ctx.assets.get(source)?.src ?? source;
            const label = plainText(media.caption) || (block.type === 'file' ? block.file.name : `Download ${block.type}`);
            return `[${escapeText(label)}](${linkTarget(url)})`;
        }
        case 'bookmark':
            return link(block.bookmark.url, block.bookmark.caption, ctx);
        case 'embed':
            return link(block.embed.url, block.embed.caption, ctx);
        case 'link_preview':
            return link(block.link_preview.url, [], ctx);
        case 'column_list':
        case 'column':
        case 'synced_block':
            return children();
        case 'table_of_contents':
        case 'breadcrumb':
            return '';
        default:
            ctx.warn(`skipped unsupported Notion block "${block.type}"`);
            return '';
    }
}

const LIST_TYPES = new Set(['bulleted_list_item', 'numbered_list_item', 'to_do']);

export function blocksToMarkdown(blocks: NotionBlock[], ctx: MarkdownContext): string {
    let out = '';
    let previous: string | undefined;
    let number = 0;
    for (const block of blocks) {
        // Notion sets `list_start_index` when a list resumes after other content.
        number = block.type === 'numbered_list_item' ? (block.numbered_list_item.list_start_index ?? number + 1) : 0;
        const markdown = renderBlock(block, ctx, number);
        if (!markdown) continue;
        // Consecutive items of one list sit on adjacent lines (a "tight" list).
        if (out) out += LIST_TYPES.has(block.type) && block.type === previous ? '\n' : '\n\n';
        out += markdown;
        previous = block.type;
    }
    return out;
}
