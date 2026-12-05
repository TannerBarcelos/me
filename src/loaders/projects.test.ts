import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { projectsLoader } from './projects';

const { loadMarkdown, loadNotion } = vi.hoisted(() => ({ loadMarkdown: vi.fn(), loadNotion: vi.fn() }));
vi.mock('astro/loaders', () => ({ glob: () => ({ name: 'glob-loader', load: loadMarkdown }) }));
vi.mock('./notion/load', () => ({ loadNotionProjects: loadNotion }));

describe('projectsLoader source selection', () => {
    let publicDir: string;
    beforeEach(async () => {
        publicDir = await mkdtemp(path.join(tmpdir(), 'projects-loader-'));
        vi.clearAllMocks();
    });
    afterEach(async () => {
        vi.unstubAllEnvs();
        await rm(publicDir, { recursive: true, force: true });
    });

    const load = async (token: string | undefined, databaseId: string | undefined) => {
        vi.stubEnv('NOTION_TOKEN', token);
        vi.stubEnv('NOTION_PROJECTS_DB_ID', databaseId);
        const context = {
            config: { publicDir: pathToFileURL(`${publicDir}/`) },
            logger: { warn: vi.fn() },
            store: { clear: vi.fn() }
        };
        await projectsLoader().load(context as any);
        return context;
    };

    it.each([
        ['unset', undefined, undefined],
        ['empty', '', '  ']
    ])('loads markdown when both variables are %s', async (_, token, databaseId) => {
        const context = await load(token, databaseId);
        expect(loadMarkdown).toHaveBeenCalledWith(context);
        expect(context.store.clear).toHaveBeenCalled();
        expect(loadNotion).not.toHaveBeenCalled();
    });

    it.each([
        ['only the token', 'token', undefined],
        ['only the database id', '', 'db']
    ])('fails when %s is set', async (_, token, databaseId) => {
        await expect(load(token, databaseId)).rejects.toThrow('NOTION_TOKEN and NOTION_PROJECTS_DB_ID must both be set (or both unset)');
        expect(loadMarkdown).not.toHaveBeenCalled();
        expect(loadNotion).not.toHaveBeenCalled();
    });

    it('loads Notion when both are set, with the values trimmed', async () => {
        const context = await load(' token\n', ' db ');
        expect(loadNotion).toHaveBeenCalledWith(context, { token: 'token', databaseId: 'db', publicDir: `${publicDir}/` });
        expect(loadMarkdown).not.toHaveBeenCalled();
    });
});
