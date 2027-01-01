import { describe, expect, it, vi } from 'vitest';
import { handleWorkoutsRequest } from '../../functions/api/workouts';
import { formatTrainingViewModel, isPublicTrainingStats } from '../utils/life-health-live';
import type { PublicTrainingStats } from '../data/life/types';

const NOW = new Date('2026-06-15T12:00:00Z');

function createMockCache() {
    const store = new Map<string, string>();
    return {
        store,
        match: vi.fn(async (key: Request | string) => {
            const k = typeof key === 'string' ? key : key.url;
            const body = store.get(k);
            if (!body) return undefined;
            return new Response(body, { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
        }),
        put: vi.fn(async (key: Request | string, response: Response) => {
            const k = typeof key === 'string' ? key : key.url;
            store.set(k, await response.text());
        })
    };
}

describe('functions/api/workouts Cloudflare Pages Function', () => {
    it('returns sanitized fallback stats with short cache TTL when no secrets are set', async () => {
        const cache = createMockCache();
        const fetchImpl = vi.fn();

        const res = await handleWorkoutsRequest({
            request: new Request('https://tannerbarcelos.com/api/workouts'),
            env: {},
            now: NOW,
            fetchImpl: fetchImpl as unknown as typeof fetch,
            cache
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('Cache-Control')).toContain('max-age=60');
        expect(fetchImpl).not.toHaveBeenCalled();
        expect(cache.put).not.toHaveBeenCalled();

        const body = (await res.json()) as PublicTrainingStats;
        expect(isPublicTrainingStats(body)).toBe(true);
        expect(body.source).toBe('fallback');
        expect(body.days).toHaveLength(84);
    });

    it('fetches Hevy-only live stats, strips every private field, and writes to the edge cache', async () => {
        const cache = createMockCache();
        const waitUntil = vi.fn((promise: Promise<unknown>) => {
            void promise;
        });

        const fetchImpl = vi.fn(async () =>
            new Response(
                JSON.stringify({
                    page_count: 1,
                    workouts: [
                        {
                            title: 'SECRET_HEVY_WORKOUT_TITLE',
                            description: 'PRIVATE_DIARY_NOTE',
                            start_time: '2026-06-15T06:00:00Z',
                            exercises: [
                                {
                                    title: 'Bench Press 315lb PR',
                                    notes: 'SECRET_PR_NOTES',
                                    sets: [{ type: 'normal', weight_kg: 100, reps: 5 }]
                                }
                            ]
                        }
                    ]
                }),
                { status: 200 }
            )
        );

        const res = await handleWorkoutsRequest({
            request: new Request('https://tannerbarcelos.com/api/workouts'),
            env: { HEVY_API_KEY: 'super-secret-hevy-key' },
            now: NOW,
            fetchImpl: fetchImpl as unknown as typeof fetch,
            cache,
            waitUntil
        });

        expect(res.status).toBe(200);
        expect(res.headers.get('Cache-Control')).toContain('s-maxage=900');

        const rawJson = await res.text();
        expect(rawJson).not.toContain('SECRET_HEVY_WORKOUT_TITLE');
        expect(rawJson).not.toContain('PRIVATE_DIARY_NOTE');
        expect(rawJson).not.toContain('Bench Press');
        expect(rawJson).not.toContain('SECRET_PR_NOTES');
        expect(rawJson).not.toContain('super-secret-hevy-key');

        const body = JSON.parse(rawJson) as PublicTrainingStats;
        expect(isPublicTrainingStats(body)).toBe(true);
        expect(body.source).toBe('live');
        expect(body.sources).toEqual({ hevy: true, strava: false });
        expect(body.weeklySessions).toBe(1);
        expect(body.weeklySets).toBe(1);
        expect(body.weeklyVolumeLbs).toBe(Math.round(100 * 5 * 2.20462262));
        expect(waitUntil).toHaveBeenCalledTimes(1);
        expect(cache.put).toHaveBeenCalledTimes(1);
    });

    it('serves subsequent requests straight from the edge cache without hitting upstream APIs', async () => {
        const cache = createMockCache();
        const fetchImpl = vi.fn(async () =>
            new Response(
                JSON.stringify({
                    page_count: 1,
                    workouts: [{ start_time: '2026-06-15T06:00:00Z', exercises: [{ sets: [{ type: 'normal', weight_kg: 60, reps: 10 }] }] }]
                }),
                { status: 200 }
            )
        );

        const first = await handleWorkoutsRequest({
            request: new Request('https://tannerbarcelos.com/api/workouts'),
            env: { HEVY_API_KEY: 'hk' },
            now: NOW,
            fetchImpl: fetchImpl as unknown as typeof fetch,
            cache
        });
        expect(first.status).toBe(200);
        expect(fetchImpl).toHaveBeenCalledTimes(1);

        // Query parameters must not bypass the normalized cache key.
        const second = await handleWorkoutsRequest({
            request: new Request('https://tannerbarcelos.com/api/workouts?bust=123'),
            env: { HEVY_API_KEY: 'hk' },
            now: NOW,
            fetchImpl: fetchImpl as unknown as typeof fetch,
            cache
        });
        expect(second.status).toBe(200);
        expect(fetchImpl).toHaveBeenCalledTimes(1);
        const cachedPayload = (await second.json()) as PublicTrainingStats;
        expect(cachedPayload.source).toBe('live');
        expect(cachedPayload.weeklySets).toBe(1);
    });

    it('returns a sanitized 502 with no-store when upstream fails and never leaks credentials', async () => {
        const cache = createMockCache();
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        const fetchImpl = vi.fn(async () => new Response('Unauthorized', { status: 401 }));

        try {
            const res = await handleWorkoutsRequest({
                request: new Request('https://tannerbarcelos.com/api/workouts'),
                env: { HEVY_API_KEY: 'secret-token-should-never-leak' },
                now: NOW,
                fetchImpl: fetchImpl as unknown as typeof fetch,
                cache
            });

            expect(res.status).toBe(502);
            expect(res.headers.get('Cache-Control')).toBe('no-store');
            const text = await res.text();
            expect(text).toBe(JSON.stringify({ error: 'Unable to load workout stats' }));
            expect(text).not.toContain('secret-token-should-never-leak');
        } finally {
            consoleErrorSpy.mockRestore();
        }
    });
});

describe('life-health-live view model', () => {
    it('shows Sessions (7d) instead of 0.0 mi when only Hevy is connected', () => {
        const stats: PublicTrainingStats = {
            source: 'live',
            sources: { hevy: true, strava: false },
            updatedAt: '2026-06-15',
            weeklyVolumeLbs: 41_200,
            weeklySets: 58,
            weeklySessions: 4,
            milesThisYear: 0,
            workoutStreakDays: 3,
            workoutStreakWeeks: 8,
            days: [
                { date: '2026-06-14', kind: 'rest' },
                { date: '2026-06-15', kind: 'strength' }
            ]
        };

        const vm = formatTrainingViewModel(stats);
        expect(vm.sourceStatus).toBe('Hevy');
        expect(vm.secondaryLabel).toBe('Sessions (7d)');
        expect(vm.secondaryValue).toBe('4 sessions');
    });

    it('shows Miles this year when Strava is connected alongside Hevy', () => {
        const stats: PublicTrainingStats = {
            source: 'live',
            sources: { hevy: true, strava: true },
            updatedAt: '2026-06-15',
            weeklyVolumeLbs: 41_200,
            weeklySets: 58,
            weeklySessions: 4,
            milesThisYear: 142.5,
            workoutStreakDays: 5,
            workoutStreakWeeks: 8,
            days: [{ date: '2026-06-15', kind: 'both' }]
        };

        const vm = formatTrainingViewModel(stats);
        expect(vm.sourceStatus).toBe('Hevy + Strava');
        expect(vm.secondaryLabel).toBe('Miles this year');
        expect(vm.secondaryValue).toBe('142.5 mi');
    });
});
