/**
 * Zero-dependency Cloudflare Worker webhook receiver for Strava & Hevy.
 * Triggers a debounced site rebuild whenever new workouts are logged, without storing
 * or logging any workout details.
 *
 * Supports two rebuild targets (configure either one):
 * 1. GitHub Actions `repository_dispatch` (`GITHUB_TOKEN` + `GITHUB_REPO`, e.g. `tannerbarcelos/me`)
 *    → triggers `.github/workflows/workout-rebuild.yaml` (runs check, build, test, and deploys to Pages).
 * 2. Direct Cloudflare Pages Deploy Hook (`CLOUDFLARE_PAGES_DEPLOY_HOOK`).
 */

interface KvStore {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface WorkerCache {
    match(request: Request | string): Promise<Response | undefined>;
    put(request: Request | string, response: Response): Promise<void>;
}

interface WorkerExecutionContext {
    waitUntil(promise: Promise<unknown>): void;
}

export interface Env {
    /** Option 1 (recommended if using GitHub Actions): fine-grained PAT with Contents: Read & Write. */
    GITHUB_TOKEN?: string;
    /** Repo slug in `owner/repo` form, e.g. `tannerbarcelos/me`. */
    GITHUB_REPO?: string;
    /** Option 2: direct Cloudflare Pages deploy hook URL. */
    CLOUDFLARE_PAGES_DEPLOY_HOOK?: string;
    STRAVA_VERIFY_TOKEN: string;
    STRAVA_SUBSCRIPTION_ID?: string;
    HEVY_WEBHOOK_SECRET: string;
    DEBOUNCE_SECONDS?: string;
    WEBHOOK_KV?: KvStore;
}

const DEFAULT_DEBOUNCE_SECONDS = 120;
const CACHE_DEBOUNCE_URL = 'https://workout-webhook.internal/debounce/deploy';
const KV_DEBOUNCE_KEY = 'debounce:deploy';

function json(body: Record<string, unknown>, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

function timingSafeEqual(a: string, b: string): boolean {
    const encoder = new TextEncoder();
    const bytesA = encoder.encode(a);
    const bytesB = encoder.encode(b);
    const maxLen = Math.max(bytesA.length, bytesB.length);
    let diff = bytesA.length ^ bytesB.length;
    for (let i = 0; i < maxLen; i += 1) {
        diff |= (bytesA[i] ?? 0) ^ (bytesB[i] ?? 0);
    }
    return diff === 0;
}

function parseDebounceSeconds(raw?: string): number {
    if (!raw) return DEFAULT_DEBOUNCE_SECONDS;
    const parsed = Number.parseInt(raw.trim(), 10);
    if (!Number.isFinite(parsed) || parsed < 0) return DEFAULT_DEBOUNCE_SECONDS;
    return parsed;
}

function getDefaultCache(): WorkerCache | undefined {
    const storage = (globalThis as { caches?: { default?: WorkerCache } }).caches;
    return storage?.default;
}

async function isDebounced(env: Env, debounceSeconds: number): Promise<boolean> {
    if (debounceSeconds <= 0) return false;
    if (env.WEBHOOK_KV) {
        return (await env.WEBHOOK_KV.get(KV_DEBOUNCE_KEY)) !== null;
    }
    const cache = getDefaultCache();
    if (!cache) return false;
    return (await cache.match(CACHE_DEBOUNCE_URL)) !== undefined;
}

async function markDebounced(env: Env, ctx: WorkerExecutionContext, debounceSeconds: number): Promise<void> {
    if (debounceSeconds <= 0) return;
    if (env.WEBHOOK_KV) {
        const ttl = Math.max(60, debounceSeconds);
        ctx.waitUntil(env.WEBHOOK_KV.put(KV_DEBOUNCE_KEY, String(Date.now()), { expirationTtl: ttl }));
        return;
    }
    const cache = getDefaultCache();
    if (!cache) return;
    const marker = new Response('1', {
        headers: { 'Cache-Control': `public, max-age=${debounceSeconds}` }
    });
    ctx.waitUntil(cache.put(CACHE_DEBOUNCE_URL, marker));
}

async function triggerDebouncedRebuild(env: Env, ctx: WorkerExecutionContext, source: 'strava' | 'hevy'): Promise<Response> {
    const githubToken = env.GITHUB_TOKEN?.trim();
    const githubRepo = env.GITHUB_REPO?.trim();
    const hookUrl = env.CLOUDFLARE_PAGES_DEPLOY_HOOK?.trim();

    if (!(githubToken && githubRepo) && !hookUrl) {
        return json({ error: 'Rebuild target not configured (set GITHUB_TOKEN + GITHUB_REPO or CLOUDFLARE_PAGES_DEPLOY_HOOK)' }, 500);
    }

    const debounceSeconds = parseDebounceSeconds(env.DEBOUNCE_SECONDS);
    if (await isDebounced(env, debounceSeconds)) {
        return json({ ok: true, triggered: false, debounced: true }, 202);
    }

    if (githubToken && githubRepo) {
        const dispatchResponse = await fetch(`https://api.github.com/repos/${githubRepo}/dispatches`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${githubToken}`,
                Accept: 'application/vnd.github+json',
                'User-Agent': 'tannerbarcelos-workout-webhook',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                event_type: 'workout-logged',
                client_payload: { source }
            })
        });
        if (!dispatchResponse.ok) {
            return json({ error: 'GitHub dispatch failed', status: dispatchResponse.status }, 502);
        }
        await markDebounced(env, ctx, debounceSeconds);
        return json({ ok: true, triggered: true, target: 'github-actions', debounced: false }, 200);
    }

    const hookResponse = await fetch(hookUrl!, { method: 'POST' });
    if (!hookResponse.ok) {
        return json({ error: 'Deploy hook failed', status: hookResponse.status }, 502);
    }

    await markDebounced(env, ctx, debounceSeconds);
    return json({ ok: true, triggered: true, target: 'cloudflare-pages', debounced: false }, 200);
}

async function handleStravaGet(url: URL, env: Env): Promise<Response> {
    const expectedToken = env.STRAVA_VERIFY_TOKEN?.trim();
    if (!expectedToken) {
        return json({ error: 'Strava verify token not configured' }, 500);
    }

    const mode = url.searchParams.get('hub.mode') ?? '';
    const verifyToken = url.searchParams.get('hub.verify_token') ?? '';
    const challenge = url.searchParams.get('hub.challenge') ?? '';

    if (mode !== 'subscribe' || !challenge || !timingSafeEqual(verifyToken, expectedToken)) {
        return json({ error: 'Forbidden' }, 403);
    }

    return json({ 'hub.challenge': challenge }, 200);
}

async function handleStravaPost(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
    let payload: unknown;
    try {
        payload = await request.json();
    } catch {
        return json({ error: 'Invalid JSON payload' }, 400);
    }

    if (!payload || typeof payload !== 'object') {
        return json({ error: 'Invalid event payload' }, 400);
    }

    const event = payload as Record<string, unknown>;
    const expectedSubId = env.STRAVA_SUBSCRIPTION_ID?.trim();
    if (expectedSubId) {
        const receivedSubId = event.subscription_id === undefined || event.subscription_id === null ? '' : String(event.subscription_id);
        if (!timingSafeEqual(receivedSubId, expectedSubId)) {
            return json({ error: 'Invalid subscription' }, 403);
        }
    }

    if (event.object_type !== 'activity') {
        return json({ ok: true, triggered: false, ignored: true }, 200);
    }

    return triggerDebouncedRebuild(env, ctx, 'strava');
}

async function handleHevyPost(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
    const expectedSecret = env.HEVY_WEBHOOK_SECRET?.trim();
    if (!expectedSecret) {
        return json({ error: 'Hevy webhook secret not configured' }, 500);
    }

    const authHeader = request.headers.get('Authorization')?.trim() ?? '';
    const bearerSecret = `Bearer ${expectedSecret}`;
    const authorized = timingSafeEqual(authHeader, bearerSecret) || timingSafeEqual(authHeader, expectedSecret);
    if (!authorized) {
        return json({ error: 'Unauthorized' }, 401);
    }

    return triggerDebouncedRebuild(env, ctx, 'hevy');
}

export default {
    async fetch(request: Request, env: Env, ctx: WorkerExecutionContext): Promise<Response> {
        const url = new URL(request.url);
        const pathname = url.pathname.replace(/\/+$/, '') || '/';

        if (pathname === '/health' && request.method === 'GET') {
            return json({ ok: true }, 200);
        }

        if (pathname === '/strava') {
            if (request.method === 'GET') return handleStravaGet(url, env);
            if (request.method === 'POST') return handleStravaPost(request, env, ctx);
            return json({ error: 'Method not allowed' }, 405);
        }

        if (pathname === '/hevy') {
            if (request.method === 'POST') return handleHevyPost(request, env, ctx);
            return json({ error: 'Method not allowed' }, 405);
        }

        return json({ error: 'Not found' }, 404);
    }
};
