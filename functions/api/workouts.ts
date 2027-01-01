/**
 * Cloudflare Pages Function serving `GET /api/workouts`.
 *
 * Calls Hevy Pro (and optionally Strava v3) server-side using secrets stored in
 * Cloudflare Pages → Settings → Variables and Secrets, strips every private field
 * via `loadPublicTrainingStats`, and edge-caches the sanitized summary for 15 minutes.
 */
import type { ActivityDay, PublicTrainingStats } from '../../src/data/life/types';
import { loadPublicTrainingStats } from '../../src/loaders/workouts';

export interface WorkoutsFunctionEnv {
    HEVY_API_KEY?: string;
    STRAVA_CLIENT_ID?: string;
    STRAVA_CLIENT_SECRET?: string;
    STRAVA_REFRESH_TOKEN?: string;
}

interface EdgeCache {
    match(request: Request | string): Promise<Response | undefined>;
    put(request: Request | string, response: Response): Promise<void>;
}

export interface WorkoutsFunctionContext {
    request: Request;
    env: WorkoutsFunctionEnv;
    waitUntil?: (promise: Promise<unknown>) => void;
    now?: Date;
    fetchImpl?: typeof fetch;
    cache?: EdgeCache | null;
}

const EDGE_CACHE_KEY = 'https://workouts.internal/api/workouts/v1';
const LIVE_CACHE_CONTROL = 'public, max-age=300, s-maxage=900, stale-while-revalidate=3600';
const LIVE_EDGE_TTL_SECONDS = 900;
const FALLBACK_CACHE_CONTROL = 'public, max-age=60, s-maxage=60';

function getEdgeCache(override?: EdgeCache | null): EdgeCache | undefined {
    if (override !== undefined) return override ?? undefined;
    const storage = (globalThis as { caches?: { default?: EdgeCache } }).caches;
    return storage?.default;
}

/**
 * Defense-in-depth allowlist serializer guaranteeing only public aggregate metrics
 * and coarse calendar day kinds ever leave the edge function.
 */
function serializePublicTrainingStats(stats: PublicTrainingStats): PublicTrainingStats {
    const days: ActivityDay[] = stats.days.map((day) => ({
        date: day.date,
        kind: day.kind
    }));

    return {
        source: stats.source,
        sources: {
            hevy: Boolean(stats.sources.hevy),
            strava: Boolean(stats.sources.strava)
        },
        updatedAt: stats.updatedAt,
        weeklyVolumeLbs: stats.weeklyVolumeLbs,
        weeklySets: stats.weeklySets,
        weeklySessions: stats.weeklySessions,
        milesThisYear: stats.milesThisYear,
        workoutStreakDays: stats.workoutStreakDays,
        workoutStreakWeeks: stats.workoutStreakWeeks,
        days
    };
}

function jsonResponse(body: unknown, status: number, cacheControl: string): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': cacheControl
        }
    });
}

export async function handleWorkoutsRequest(context: WorkoutsFunctionContext): Promise<Response> {
    const edgeCache = getEdgeCache(context.cache);

    if (edgeCache) {
        const cached = await edgeCache.match(EDGE_CACHE_KEY);
        if (cached) {
            return new Response(cached.body, {
                status: cached.status,
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': LIVE_CACHE_CONTROL
                }
            });
        }
    }

    try {
        const env: Record<string, string | undefined> = {
            HEVY_API_KEY: context.env?.HEVY_API_KEY,
            STRAVA_CLIENT_ID: context.env?.STRAVA_CLIENT_ID,
            STRAVA_CLIENT_SECRET: context.env?.STRAVA_CLIENT_SECRET,
            STRAVA_REFRESH_TOKEN: context.env?.STRAVA_REFRESH_TOKEN
        };

        const raw = await loadPublicTrainingStats({
            now: context.now ?? new Date(),
            env,
            fetchImpl: context.fetchImpl ?? fetch
        });
        const sanitized = serializePublicTrainingStats(raw);
        const isLive = sanitized.source === 'live';
        const response = jsonResponse(sanitized, 200, isLive ? LIVE_CACHE_CONTROL : FALLBACK_CACHE_CONTROL);

        if (isLive && edgeCache) {
            const cacheEntry = jsonResponse(sanitized, 200, `public, max-age=${LIVE_EDGE_TTL_SECONDS}`);
            const putPromise = edgeCache.put(EDGE_CACHE_KEY, cacheEntry);
            if (typeof context.waitUntil === 'function') {
                context.waitUntil(putPromise);
            } else {
                await putPromise;
            }
        }

        return response;
    } catch {
        return jsonResponse({ error: 'Unable to load workout stats' }, 502, 'no-store');
    }
}

export const onRequestGet = (context: WorkoutsFunctionContext): Promise<Response> => handleWorkoutsRequest(context);
