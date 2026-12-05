/**
 * Turns image and file URLs from Notion into stable, root-relative paths. Notion-hosted URLs are
 * signed and expire, so anything not already in `public/` is downloaded into `public/cms/projects/`,
 * which Astro then copies into `dist/`.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { imageMetadata } from 'astro/assets/utils';

/** Relative to `public/`. Generated on every build and gitignored. */
export const ASSET_DIR = 'cms/projects';

export type AssetKind = 'image' | 'file';
export type LocalAsset = { src: string; width?: number; height?: number };

type Options = {
    publicDir: string;
    siteUrl?: URL;
    warn: (message: string) => void;
    fetch?: typeof fetch;
    retryDelayMs?: number;
};

/** Signed URLs carry credentials in the query string, so it never reaches logs or errors. */
const redact = (url: URL) => `${url.origin}${url.pathname}`;

export function createAssetLocalizer({ publicDir, siteUrl, warn, fetch: fetchImpl = fetch, retryDelayMs = 1000 }: Options) {
    const root = path.resolve(publicDir);
    const siteHost = siteUrl?.hostname.replace(/^www\./, '');

    async function publicFile(pathname: string): Promise<string | undefined> {
        let decoded: string;
        try {
            decoded = decodeURIComponent(pathname);
        } catch (error) {
            if (error instanceof URIError) return undefined;
            throw error;
        }
        const file = path.join(root, decoded);
        if (!file.startsWith(root + path.sep)) return undefined;
        const info = await stat(file).catch(() => undefined);
        return info?.isFile() ? file : undefined;
    }

    async function dimensions(data: Uint8Array, src: string) {
        return imageMetadata(data, src).catch(() => undefined);
    }

    async function fromPublic(src: string, file: string, kind: AssetKind): Promise<LocalAsset> {
        const meta = kind === 'image' ? await dimensions(await readFile(file), src) : undefined;
        return { src, width: meta?.width, height: meta?.height };
    }

    async function download(url: URL) {
        for (let attempt = 1; ; attempt++) {
            let failure: string;
            let retryable = true;
            try {
                const response = await fetchImpl(url, { signal: AbortSignal.timeout(30_000) });
                if (response.ok) {
                    return {
                        data: new Uint8Array(await response.arrayBuffer()),
                        type: response.headers.get('content-type') ?? ''
                    };
                }
                failure = `HTTP ${response.status}`;
                retryable = response.status === 429 || response.status >= 500;
            } catch (error) {
                failure = error instanceof Error ? error.name : 'network error';
            }
            if (!retryable || attempt === 3) throw new Error(`Could not download ${redact(url)}: ${failure}`);
            await new Promise((resolve) => setTimeout(resolve, attempt * retryDelayMs));
        }
    }

    return async function localize(source: string, slug: string, kind: AssetKind): Promise<LocalAsset> {
        if (source.startsWith('/') && !source.startsWith('//')) {
            const file = await publicFile(source);
            if (file) return fromPublic(source, file, kind);
            warn(`${slug}: ${source} does not exist in public/`);
            return { src: source };
        }

        let url: URL;
        try {
            url = new URL(source);
        } catch {
            // Same rule as `redact`: the query string stays out of errors.
            throw new Error(`${slug}: asset URL must be absolute or start with "/" (got "${source.split(/[?#]/)[0]}")`);
        }
        if (url.protocol !== 'https:' && url.protocol !== 'http:') {
            throw new Error(`${slug}: unsupported asset URL scheme "${url.protocol}"`);
        }

        // Our own origin: prefer the copy in public/, so the build never depends on the live site.
        if (siteHost && url.hostname.replace(/^www\./, '') === siteHost) {
            const file = await publicFile(url.pathname);
            if (file) return fromPublic(url.pathname, file, kind);
        }

        const { data, type } = await download(url);
        let extension = path.extname(url.pathname).toLowerCase();
        let meta: Awaited<ReturnType<typeof dimensions>>;
        if (kind === 'image') {
            meta = await dimensions(data, redact(url));
            if (!meta) throw new Error(`${slug}: ${redact(url)} is not an image (content-type "${type}")`);
            extension = `.${meta.format === 'jpeg' ? 'jpg' : meta.format}`;
        } else if (!/^\.[a-z0-9]{1,8}$/.test(extension)) {
            extension = '';
        }

        // Named by content, so the path only changes when the file does.
        const name = `${createHash('sha256').update(data).digest('hex').slice(0, 16)}${extension}`;
        const directory = path.join(root, ASSET_DIR, slug);
        await mkdir(directory, { recursive: true });
        await writeFile(path.join(directory, name), data);
        return { src: `/${ASSET_DIR}/${slug}/${name}`, width: meta?.width, height: meta?.height };
    };
}
