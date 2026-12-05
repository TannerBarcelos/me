import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import siteConfig from '../data/site-config';
import { sortItemsByDateDesc } from '../utils/data-utils';

export const GET: APIRoute = async ({ site }) => {
    const projects = (await getCollection('projects')).sort(sortItemsByDateDesc);

    return rss({
        title: `${siteConfig.title} | Projects`,
        description: `Projects by ${siteConfig.title}`,
        // `site` is set in astro.config.mjs; item links below are resolved against it.
        site: site!,
        items: projects.map((project) => ({
            title: project.data.title,
            description: project.data.description,
            link: `/projects/${project.slug}/`,
            pubDate: project.data.publishDate
        })),
        customData: '<language>en-us</language>'
    });
};
