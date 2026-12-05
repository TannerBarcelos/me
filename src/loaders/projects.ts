/**
 * Content Layer loader for the `projects` collection.
 *
 * With `NOTION_TOKEN` and `NOTION_PROJECTS_DB_ID` set, published rows come from Notion. Without them
 * (CI, forks, local work) the markdown files in `src/content/projects/` are loaded instead.
 * Setting only one of the two is a configuration mistake and fails the build.
 * A Notion failure with credentials present fails the build: shipping stale markdown would be worse.
 */
import { rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { glob, type Loader } from 'astro/loaders';
import { ASSET_DIR } from './notion/assets';
import { loadNotionProjects } from './notion/load';

const markdown = glob({ pattern: '**/[^_]*.md', base: './src/content/projects' });

export function projectsLoader(): Loader {
    return {
        name: 'projects-loader',
        async load(context) {
            const token = process.env.NOTION_TOKEN?.trim();
            const databaseId = process.env.NOTION_PROJECTS_DB_ID?.trim();
            if (Boolean(token) !== Boolean(databaseId)) {
                throw new Error('NOTION_TOKEN and NOTION_PROJECTS_DB_ID must both be set (or both unset)');
            }
            const publicDir = fileURLToPath(context.config.publicDir);

            // Generated downloads only; never let a previous run's files ship.
            await rm(path.join(publicDir, ASSET_DIR), { recursive: true, force: true });

            if (!token || !databaseId) {
                context.logger.warn('NOTION_TOKEN / NOTION_PROJECTS_DB_ID not set: loading projects from src/content/projects/*.md');
                // The store is cached between builds, so drop anything an earlier Notion run left in it.
                context.store.clear();
                await markdown.load(context);
                return;
            }

            await loadNotionProjects(context, { token, databaseId, publicDir });
        }
    };
}
