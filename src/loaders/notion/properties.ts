/** Maps a Notion row's properties onto the `projects` schema in `src/content/config.ts`. */
import type { PageObjectResponse } from '@notionhq/client';

type Property = PageObjectResponse['properties'][string];
type PropertyOf<T extends Property['type']> = Extract<Property, { type: T }>;

export type ProjectData = Record<string, unknown> & { seo?: Record<string, unknown> };

export type NotionProject = {
    slug: string;
    pageId: string;
    data: ProjectData;
    /** Kept apart from `data` because the src is downloaded before it is stored. */
    seoImage?: { src: string; alt?: string };
};

/** Slugs become URLs and directory names, so only the filename-style form is accepted. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function toProject(page: PageObjectResponse): NotionProject {
    const get = <T extends Property['type']>(name: string, type: T): PropertyOf<T> => {
        const property = page.properties[name];
        if (property?.type !== type) {
            throw new Error(`Notion property "${name}" must exist and be of type ${type} (page ${page.id})`);
        }
        return property as PropertyOf<T>;
    };
    const plain = (items: { plain_text: string }[]) =>
        items
            .map((item) => item.plain_text)
            .join('')
            .trim() || undefined;
    /** SEO columns may be text, URL or select; any of them reads as an optional string. */
    const optionalString = (name: string): string | undefined => {
        const property = page.properties[name];
        switch (property?.type) {
            case 'rich_text':
                return plain(property.rich_text);
            case 'url':
                return property.url?.trim() || undefined;
            case 'select':
                return property.select?.name;
            default:
                throw new Error(`Notion property "${name}" must exist and be text, URL or select (page ${page.id})`);
        }
    };
    const names = (name: string) => get(name, 'multi_select').multi_select.map((option) => option.name);

    const title = plain(get('Name', 'title').title);
    const slug = plain(get('Slug', 'rich_text').rich_text) ?? '';
    if (!SLUG.test(slug)) {
        throw new Error(`Published project "${title ?? page.id}" needs a lowercase, hyphenated Slug (got "${slug}")`);
    }
    const publishDate = get('Publish Date', 'date').date?.start;
    if (!publishDate) throw new Error(`Published project "${slug}" needs a Publish Date`);

    // Optional, so a database without the column still builds.
    const archived = page.properties['Archived'] ? get('Archived', 'checkbox').checkbox : undefined;
    const liveUrl = page.properties['Live URL'] ? get('Live URL', 'url').url || undefined : undefined;

    const tags = names('Tags');
    const data: ProjectData = {
        title,
        description: plain(get('Description', 'rich_text').rich_text),
        publishDate,
        isFeatured: get('Featured', 'checkbox').checkbox,
        featuredOrder: get('Featured Order', 'number').number ?? undefined,
        isWorkProject: get('Work Project', 'checkbox').checkbox,
        github: get('GitHub', 'url').url || undefined,
        liveUrl,
        technologies: names('Technologies'),
        lane: get('Lane', 'select').select?.name,
        // Left undefined when empty so the schema default (['planned']) applies.
        tags: tags.length > 0 ? tags : undefined,
        archived
    };

    const seo = {
        title: optionalString('SEO Title'),
        description: optionalString('SEO Description'),
        pageType: optionalString('SEO Page Type')
    };
    const imageSrc = optionalString('SEO Image Src');
    const imageAlt = optionalString('SEO Image Alt');
    if (imageSrc || Object.values(seo).some(Boolean)) data.seo = seo;

    return { slug, pageId: page.id, data, ...(imageSrc && { seoImage: { src: imageSrc, alt: imageAlt } }) };
}
