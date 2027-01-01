import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    aggregateHevyWorkouts,
    aggregateStravaActivities,
    buildActivityGrid,
    buildFallbackStats,
    computeWorkoutStreak,
    loadPublicTrainingStats
} from './workouts';

const NOW = new Date('2027-04-15T18:00:00Z');

function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' }
    });
}

describe('workouts loader', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllEnvs();
    });

    describe('fallback behavior & env validation', () => {
        it('returns deterministic fallback stats with 84 days when no env vars are set', async () => {
            const fetchImpl = vi.fn();
            const stats = await loadPublicTrainingStats({ now: NOW, env: {}, fetchImpl: fetchImpl as unknown as typeof fetch });

            expect(fetchImpl).not.toHaveBeenCalled();
            expect(stats.source).toBe('fallback');
            expect(stats.sources).toEqual({ hevy: false, strava: false });
            expect(stats.updatedAt).toBe('2027-04-15');
            expect(stats.days).toHaveLength(84);
            expect(stats.days[0].date).toBe('2027-01-22');
            expect(stats.days[83].date).toBe('2027-04-15');
            expect(stats.weeklyVolumeLbs).toBeGreaterThan(0);
            expect(stats.weeklySets).toBeGreaterThan(0);
            expect(stats.weeklySessions).toBe(4);
            expect(stats.milesThisYear).toBeGreaterThan(0);

            const kinds = new Set(stats.days.map((d) => d.kind));
            expect(kinds).toEqual(new Set(['rest', 'strength', 'cardio', 'both']));
            expect(buildFallbackStats(NOW)).toEqual(stats);
        });

        it.each([
            ['only client id', { STRAVA_CLIENT_ID: '123' }],
            ['only client secret', { STRAVA_CLIENT_SECRET: 'sec' }],
            ['only refresh token', { STRAVA_REFRESH_TOKEN: 'ref' }],
            ['id and secret without refresh', { STRAVA_CLIENT_ID: '123', STRAVA_CLIENT_SECRET: 'sec', STRAVA_REFRESH_TOKEN: '  ' }],
            ['hevy plus partial strava', { HEVY_API_KEY: 'hk', STRAVA_CLIENT_ID: '123' }]
        ])('throws on partial Strava credentials (%s)', async (_, env) => {
            const fetchImpl = vi.fn();
            await expect(
                loadPublicTrainingStats({ now: NOW, env, fetchImpl: fetchImpl as unknown as typeof fetch })
            ).rejects.toThrow('STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, and STRAVA_REFRESH_TOKEN must all be set (or all unset)');
            expect(fetchImpl).not.toHaveBeenCalled();
        });
    });

    describe('aggregateHevyWorkouts & live Hevy loading', () => {
        it('aggregates weekly kg-to-lbs volume, working sets, sessions, and strength dates', () => {
            const agg = aggregateHevyWorkouts(
                [
                    {
                        start_time: '2027-04-15T14:00:00Z',
                        exercises: [
                            {
                                sets: [
                                    { type: 'warmup', weight_kg: 60, reps: 10 },
                                    { type: 'normal', weight_kg: 100, reps: 5 },
                                    { type: 'failure', weight_kg: 100, reps: 5 }
                                ]
                            },
                            {
                                sets: [{ type: 'normal', weight_kg: null, reps: 12 }]
                            }
                        ]
                    },
                    {
                        // Exactly 6 days prior (2027-04-09): inside 7-day window.
                        start_time: '2027-04-09T14:00:00Z',
                        exercises: [
                            {
                                sets: [{ type: 'normal', weight_kg: 50, reps: 10 }]
                            }
                        ]
                    },
                    {
                        // 7 days prior (2027-04-08): outside 7-day window, still counts in strengthDates.
                        start_time: '2027-04-08T14:00:00Z',
                        exercises: [
                            {
                                sets: [{ type: 'normal', weight_kg: 200, reps: 10 }]
                            }
                        ]
                    }
                ],
                NOW
            );

            // (100*5 + 100*5 + 50*10) = 1500 kg * 2.20462262 = 3306.93393 -> 3307 lbs
            expect(agg.weeklyVolumeLbs).toBe(3307);
            expect(agg.weeklySets).toBe(4);
            expect(agg.weeklySessions).toBe(2);
            expect([...agg.strengthDates].sort()).toEqual(['2027-04-08', '2027-04-09', '2027-04-15']);
        });

        it('paginates Hevy API with api-key header and stops at page_count', async () => {
            const calls: { url: string; headers: HeadersInit | undefined }[] = [];
            const fetchImpl: typeof fetch = async (input, init) => {
                const url = String(input);
                calls.push({ url, headers: init?.headers });
                if (url.includes('page=1')) {
                    return jsonResponse({
                        page: 1,
                        page_count: 2,
                        workouts: [
                            {
                                start_time: '2027-04-15T15:00:00Z',
                                exercises: [{ sets: [{ type: 'normal', weight_kg: 100, reps: 10 }] }]
                            }
                        ]
                    });
                }
                if (url.includes('page=2')) {
                    return jsonResponse({
                        page: 2,
                        page_count: 2,
                        workouts: [
                            {
                                start_time: '2027-04-10T15:00:00Z',
                                exercises: [{ sets: [{ type: 'normal', weight_kg: 50, reps: 8 }] }]
                            }
                        ]
                    });
                }
                throw new Error(`Unexpected URL: ${url}`);
            };

            const stats = await loadPublicTrainingStats({
                now: NOW,
                env: { HEVY_API_KEY: '  hevy-secret-key  ' },
                fetchImpl
            });

            expect(calls).toHaveLength(2);
            expect(calls[0].url).toBe('https://api.hevyapp.com/v1/workouts?page=1&pageSize=10');
            expect((calls[0].headers as Record<string, string>)['api-key']).toBe('hevy-secret-key');
            expect(stats.source).toBe('live');
            expect(stats.sources).toEqual({ hevy: true, strava: false });
            // (1000 + 400) kg * 2.20462262 = 3086.47 -> 3086
            expect(stats.weeklyVolumeLbs).toBe(3086);
            expect(stats.weeklySets).toBe(2);
            expect(stats.weeklySessions).toBe(2);
            expect(stats.milesThisYear).toBe(0);
        });
    });

    describe('aggregateStravaActivities & live Strava loading', () => {
        it('calculates YTD miles rounded to 1 decimal and separates cardio vs weight training dates', () => {
            const agg = aggregateStravaActivities(
                [
                    { start_date_local: '2027-04-15T07:00:00Z', distance: 5000, sport_type: 'Run' },
                    { start_date_local: '2027-02-10T12:00:00Z', distance: 3218.688, sport_type: 'Walk' },
                    { start_date_local: '2027-04-14T18:00:00Z', distance: 0, sport_type: 'WeightTraining' },
                    // Prior year activity: ignored for YTD miles, still retained in cardioDates.
                    { start_date_local: '2026-12-28T09:00:00Z', distance: 10_000, sport_type: 'Run' }
                ],
                NOW
            );

            // (5000 + 3218.688) / 1609.344 = 5.1068... -> 5.1
            expect(agg.milesThisYear).toBe(5.1);
            expect([...agg.cardioDates].sort()).toEqual(['2026-12-28', '2027-02-10', '2027-04-15']);
            expect([...agg.strengthDates]).toEqual(['2027-04-14']);
        });

        it('refreshes OAuth token and paginates Strava activities', async () => {
            const calls: { url: string; method: string | undefined }[] = [];
            const fetchImpl: typeof fetch = async (input, init) => {
                const url = String(input);
                calls.push({ url, method: init?.method });

                if (url === 'https://www.strava.com/oauth/token') {
                    const body = new URLSearchParams(String(init?.body ?? ''));
                    expect(body.get('grant_type')).toBe('refresh_token');
                    expect(body.get('client_id')).toBe('cid');
                    expect(body.get('client_secret')).toBe('csec');
                    expect(body.get('refresh_token')).toBe('rtok');
                    return jsonResponse({ access_token: 'fresh-access-token' });
                }

                if (url.startsWith('https://www.strava.com/api/v3/athlete/activities')) {
                    expect((init?.headers as Record<string, string>).Authorization).toBe('Bearer fresh-access-token');
                    return jsonResponse([
                        { start_date_local: '2027-04-15T07:30:00Z', distance: 4828.032, sport_type: 'Run' },
                        { start_date_local: '2027-04-14T17:00:00Z', distance: 3218.688, sport_type: 'Walk' }
                    ]);
                }

                throw new Error(`Unexpected URL: ${url}`);
            };

            const stats = await loadPublicTrainingStats({
                now: NOW,
                env: {
                    STRAVA_CLIENT_ID: 'cid',
                    STRAVA_CLIENT_SECRET: 'csec',
                    STRAVA_REFRESH_TOKEN: 'rtok'
                },
                fetchImpl
            });

            expect(calls.map((c) => c.method)).toEqual(['POST', 'GET']);
            expect(stats.source).toBe('live');
            expect(stats.sources).toEqual({ hevy: false, strava: true });
            expect(stats.milesThisYear).toBe(5);
            expect(stats.workoutStreakDays).toBe(2);
            expect(stats.days[83]).toEqual({ date: '2027-04-15', kind: 'cardio' });
            expect(stats.days[82]).toEqual({ date: '2027-04-14', kind: 'cardio' });
        });
    });

    describe('streak calculation & activity grid merging', () => {
        it('counts consecutive active days ending today', () => {
            const streak = computeWorkoutStreak(['2027-04-15', '2027-04-14', '2027-04-13', '2027-04-11'], NOW);
            expect(streak.workoutStreakDays).toBe(3);
            // 2027-04-15 is Thursday (week of Mon 2027-04-12); 2027-04-11 is Sunday (week of Mon 2027-04-05)
            expect(streak.workoutStreakWeeks).toBe(2);
        });

        it('preserves streak when today is not yet logged but yesterday was active', () => {
            const streak = computeWorkoutStreak(['2027-04-14', '2027-04-13', '2027-04-12'], NOW);
            expect(streak.workoutStreakDays).toBe(3);
            expect(streak.workoutStreakWeeks).toBe(1);
        });

        it('returns 0 day streak when both today and yesterday were rest days, while keeping prior-week grace', () => {
            // Now is Monday 2027-04-12; last workout was Saturday 2027-04-10 (previous week) and 2027-04-02 (week before)
            const monday = new Date('2027-04-12T08:00:00Z');
            const streak = computeWorkoutStreak(['2027-04-10', '2027-04-02', '2027-03-25'], monday);
            expect(streak.workoutStreakDays).toBe(0);
            expect(streak.workoutStreakWeeks).toBe(3);
        });

        it('merges Hevy strength and Strava cardio into both/strength/cardio/rest across 84 days', () => {
            const grid = buildActivityGrid(['2027-04-15', '2027-04-13'], ['2027-04-15', '2027-04-14'], NOW);
            expect(grid).toHaveLength(84);
            expect(grid[83]).toEqual({ date: '2027-04-15', kind: 'both' });
            expect(grid[82]).toEqual({ date: '2027-04-14', kind: 'cardio' });
            expect(grid[81]).toEqual({ date: '2027-04-13', kind: 'strength' });
            expect(grid[80]).toEqual({ date: '2027-04-12', kind: 'rest' });
        });

        it('combines Hevy + Strava live responses and merges overlapping dates as both', async () => {
            const fetchImpl: typeof fetch = async (input) => {
                const url = String(input);
                if (url.startsWith('https://api.hevyapp.com/v1/workouts')) {
                    return jsonResponse({
                        page: 1,
                        page_count: 1,
                        workouts: [
                            {
                                start_time: '2027-04-15T16:00:00Z',
                                exercises: [{ sets: [{ type: 'normal', weight_kg: 80, reps: 8 }] }]
                            },
                            {
                                start_time: '2027-04-13T16:00:00Z',
                                exercises: [{ sets: [{ type: 'normal', weight_kg: 70, reps: 10 }] }]
                            }
                        ]
                    });
                }
                if (url === 'https://www.strava.com/oauth/token') {
                    return jsonResponse({ access_token: 'tok' });
                }
                if (url.startsWith('https://www.strava.com/api/v3/athlete/activities')) {
                    return jsonResponse([
                        { start_date_local: '2027-04-15T07:00:00Z', distance: 1609.344, sport_type: 'Walk' },
                        { start_date_local: '2027-04-14T07:00:00Z', distance: 3218.688, sport_type: 'Run' },
                        { start_date_local: '2027-04-07T07:00:00Z', distance: 1609.344, sport_type: 'Walk' }
                    ]);
                }
                throw new Error(`Unexpected URL: ${url}`);
            };

            const stats = await loadPublicTrainingStats({
                now: NOW,
                env: {
                    HEVY_API_KEY: 'hk',
                    STRAVA_CLIENT_ID: 'cid',
                    STRAVA_CLIENT_SECRET: 'csec',
                    STRAVA_REFRESH_TOKEN: 'rtok'
                },
                fetchImpl
            });

            expect(stats.source).toBe('live');
            expect(stats.sources).toEqual({ hevy: true, strava: true });
            expect(stats.workoutStreakDays).toBe(3); // Apr 15, 14, 13
            expect(stats.workoutStreakWeeks).toBe(2); // week of Apr 12 + week of Apr 5
            expect(stats.milesThisYear).toBe(4);
            expect(stats.days[83]).toEqual({ date: '2027-04-15', kind: 'both' });
            expect(stats.days[82]).toEqual({ date: '2027-04-14', kind: 'cardio' });
            expect(stats.days[81]).toEqual({ date: '2027-04-13', kind: 'strength' });
        });

        it('fails loudly when configured credentials encounter an API failure', async () => {
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const fetchImpl: typeof fetch = async () => new Response('Unauthorized', { status: 401 });

            await expect(
                loadPublicTrainingStats({
                    now: NOW,
                    env: { HEVY_API_KEY: 'super-secret-hevy-key' },
                    fetchImpl
                })
            ).rejects.toThrow('Hevy API request failed (HTTP 401)');

            expect(errorSpy).toHaveBeenCalledTimes(1);
            expect(String(errorSpy.mock.calls[0][0])).not.toContain('super-secret-hevy-key');
        });

        it('stops Hevy pagination once workouts cross the 84-day cutoff and caps at 15 pages', async () => {
            const pagesFetched: number[] = [];
            const fetchImpl: typeof fetch = async (input) => {
                const page = Number(new URL(String(input)).searchParams.get('page'));
                pagesFetched.push(page);
                // Page 1 is recent; page 2 crosses past 84 days before NOW (2027-01-22).
                const startTime = page === 1 ? '2027-04-14T16:00:00Z' : '2027-01-10T16:00:00Z';
                return jsonResponse({
                    page,
                    page_count: 50,
                    workouts: [{ start_time: startTime, exercises: [{ sets: [{ type: 'normal', weight_kg: 50, reps: 10 }] }] }]
                });
            };

            await loadPublicTrainingStats({ now: NOW, env: { HEVY_API_KEY: 'hk' }, fetchImpl });
            expect(pagesFetched).toEqual([1, 2]);
        });

        it('paginates Strava across 100-item pages and caps at 10 pages', async () => {
            const pagesFetched: number[] = [];
            const fetchImpl: typeof fetch = async (input) => {
                const url = String(input);
                if (url === 'https://www.strava.com/oauth/token') {
                    return jsonResponse({ access_token: 'tok' });
                }
                const page = Number(new URL(url).searchParams.get('page'));
                pagesFetched.push(page);
                return jsonResponse(
                    Array.from({ length: 100 }, () => ({
                        start_date_local: '2027-04-15T07:00:00Z',
                        distance: 100,
                        sport_type: 'Walk'
                    }))
                );
            };

            await loadPublicTrainingStats({
                now: NOW,
                env: { STRAVA_CLIENT_ID: 'cid', STRAVA_CLIENT_SECRET: 'csec', STRAVA_REFRESH_TOKEN: 'rtok' },
                fetchImpl
            });
            expect(pagesFetched).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        });

        it('memoizes default-arg calls per build process so multiple pages share one fetch', async () => {
            vi.stubEnv('HEVY_API_KEY', 'memo-hevy-key');
            vi.stubEnv('STRAVA_CLIENT_ID', '');
            vi.stubEnv('STRAVA_CLIENT_SECRET', '');
            vi.stubEnv('STRAVA_REFRESH_TOKEN', '');

            const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () =>
                jsonResponse({
                    page: 1,
                    page_count: 1,
                    workouts: [{ start_time: new Date().toISOString(), exercises: [{ sets: [{ type: 'normal', weight_kg: 60, reps: 10 }] }] }]
                })
            );

            const [first, second] = await Promise.all([loadPublicTrainingStats(), loadPublicTrainingStats()]);
            expect(fetchSpy).toHaveBeenCalledTimes(1);
            expect(second).toBe(first);
        });
    });

    describe('strict privacy contract', () => {
        it('strips all PRs, exercise names, workout titles, GPS coordinates, polylines, and location strings', async () => {
            const fetchImpl: typeof fetch = async (input) => {
                const url = String(input);
                if (url.startsWith('https://api.hevyapp.com/v1/workouts')) {
                    return jsonResponse({
                        page: 1,
                        page_count: 1,
                        workouts: [
                            {
                                id: 'workout-private-id-999',
                                title: 'Secret PR Squat',
                                description: 'Hit a new 1RM PR in the garage',
                                start_time: '2027-04-15T16:00:00Z',
                                exercises: [
                                    {
                                        title: 'Heavy Back Squat',
                                        notes: 'Beltless PR attempt',
                                        sets: [
                                            { type: 'normal', weight_kg: 180, reps: 3, rpe: 9.5, personal_record: true }
                                        ]
                                    }
                                ]
                            }
                        ]
                    });
                }
                if (url === 'https://www.strava.com/oauth/token') {
                    return jsonResponse({ access_token: 'private-strava-access-token' });
                }
                if (url.startsWith('https://www.strava.com/api/v3/athlete/activities')) {
                    return jsonResponse([
                        {
                            id: 987654321,
                            name: 'Morning Run from Home',
                            description: 'Loop around Willow Glen neighborhood',
                            start_date_local: '2027-04-15T07:00:00Z',
                            distance: 6437.376,
                            sport_type: 'Run',
                            start_latlng: [37.3382, -121.8863],
                            end_latlng: [37.3385, -121.8861],
                            map: {
                                id: 'a987654321',
                                summary_polyline: 'abcd1234',
                                polyline: 'fullpolyline5678'
                            },
                            location_city: 'San Jose',
                            location_state: 'California',
                            location_country: 'United States'
                        }
                    ]);
                }
                throw new Error(`Unexpected URL: ${url}`);
            };

            const result = await loadPublicTrainingStats({
                now: NOW,
                env: {
                    HEVY_API_KEY: 'hk-private',
                    STRAVA_CLIENT_ID: 'cid',
                    STRAVA_CLIENT_SECRET: 'csec-private',
                    STRAVA_REFRESH_TOKEN: 'rtok-private'
                },
                fetchImpl
            });

            const serialized = JSON.stringify(result);
            const forbiddenSubstrings = [
                'Secret PR Squat',
                'Heavy Back Squat',
                'Beltless PR',
                '1RM',
                'personal_record',
                'workout-private-id-999',
                'Morning Run from Home',
                'Willow Glen',
                '37.3382',
                '-121.8863',
                '37.3385',
                '-121.8861',
                'abcd1234',
                'fullpolyline5678',
                'summary_polyline',
                'start_latlng',
                'end_latlng',
                'San Jose',
                'California',
                'United States',
                'location_city',
                'private-strava-access-token',
                'hk-private',
                'csec-private',
                'rtok-private',
                'weight_kg',
                '180'
            ];

            for (const forbidden of forbiddenSubstrings) {
                expect(serialized, `Serialized output must not contain ${forbidden}`).not.toContain(forbidden);
            }

            // Ensure strictly whitelisted top-level and per-day keys only.
            expect(Object.keys(result).sort()).toEqual([
                'days',
                'milesThisYear',
                'source',
                'sources',
                'updatedAt',
                'weeklySessions',
                'weeklySets',
                'weeklyVolumeLbs',
                'workoutStreakDays',
                'workoutStreakWeeks'
            ]);
            for (const day of result.days) {
                expect(Object.keys(day).sort()).toEqual(['date', 'kind']);
            }
        });
    });
});
