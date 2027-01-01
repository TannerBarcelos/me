import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    aggregateHevyWorkouts,
    buildActivityGrid,
    buildFallbackStats,
    computeWorkoutStreak,
    loadPublicTrainingStats
} from './workouts';

const NOW = new Date('2026-06-15T12:00:00Z'); // Monday

function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' }
    });
}

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
});

describe('workouts loader (Hevy Pro)', () => {
    describe('fallback snapshot when HEVY_API_KEY is unset', () => {
        it('returns deterministic fallback stats without making any network calls', async () => {
            const fetchImpl = vi.fn();
            const stats = await loadPublicTrainingStats({ now: NOW, env: {}, fetchImpl: fetchImpl as unknown as typeof fetch });

            expect(fetchImpl).not.toHaveBeenCalled();
            expect(stats.source).toBe('fallback');
            expect(stats.updatedAt).toBe('2026-06-15');
            expect(stats.days).toHaveLength(84);
            expect(stats.days[0].date).toBe('2026-03-24');
            expect(stats.days[83].date).toBe('2026-06-15');
            expect(stats.weeklyVolumeLbs).toBeGreaterThan(0);
            expect(stats.weeklySets).toBeGreaterThan(0);
            expect(stats.weeklySessions).toBeGreaterThan(0);
            expect(stats.workoutStreakWeeks).toBeGreaterThan(0);

            expect(stats).toEqual(buildFallbackStats(NOW));
        });
    });

    describe('aggregateHevyWorkouts & live Hevy loading', () => {
        it('sums non-warmup working sets over the rolling 7-day window and converts kg to lbs', () => {
            const agg = aggregateHevyWorkouts(
                [
                    {
                        start_time: '2026-06-15T06:00:00Z',
                        exercises: [
                            {
                                sets: [
                                    { type: 'warmup', weight_kg: 60, reps: 10 },
                                    { type: 'normal', weight_kg: 100, reps: 5 },
                                    { type: 'normal', weight_kg: 100, reps: 5 }
                                ]
                            },
                            {
                                sets: [{ type: 'normal', weight_kg: null, reps: 12 }] // bodyweight working set
                            }
                        ]
                    },
                    {
                        // Exactly 6 days prior (inclusive boundary of 7-day window)
                        start_time: '2026-06-09T06:00:00Z',
                        exercises: [{ sets: [{ type: 'failure', weight_kg: 50, reps: 10 }] }]
                    },
                    {
                        // 7 days prior (outside rolling 7-day window, still counts for grid/streak)
                        start_time: '2026-06-08T06:00:00Z',
                        exercises: [{ sets: [{ type: 'normal', weight_kg: 200, reps: 5 }] }]
                    }
                ],
                NOW
            );

            // (100*5 + 100*5 + 50*10) * 2.20462262 = 1500 * 2.20462262 = 3306.93393 -> 3307
            expect(agg.weeklyVolumeLbs).toBe(3307);
            expect(agg.weeklySets).toBe(4);
            expect(agg.weeklySessions).toBe(2);
            expect([...agg.strengthDates].sort()).toEqual(['2026-06-08', '2026-06-09', '2026-06-15']);
        });

        it('fetches paginated Hevy workouts and stops once dates precede the 84-day grid window', async () => {
            const requests: string[] = [];
            const fetchImpl = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
                const url = String(input);
                requests.push(url);
                expect((init?.headers as Record<string, string>)['api-key']).toBe('hevy-test-key');

                if (url.includes('page=1')) {
                    return jsonResponse({
                        page_count: 5,
                        workouts: [
                            {
                                id: 'w1',
                                title: 'Private Push PR Session',
                                start_time: '2026-06-15T05:45:00Z',
                                exercises: [{ title: 'Bench Press', sets: [{ type: 'normal', weight_kg: 100, reps: 5 }] }]
                            },
                            {
                                id: 'w2',
                                title: 'Private Pull',
                                start_time: '2026-06-14T05:45:00Z',
                                exercises: [{ title: 'Barbell Row', sets: [{ type: 'normal', weight_kg: 80, reps: 8 }] }]
                            }
                        ]
                    });
                }

                return jsonResponse({
                    page_count: 5,
                    workouts: [
                        {
                            id: 'w3',
                            title: 'Old Workout Before Grid',
                            start_time: '2026-03-01T06:00:00Z',
                            exercises: [{ title: 'Squat', sets: [{ type: 'normal', weight_kg: 120, reps: 5 }] }]
                        }
                    ]
                });
            });

            const stats = await loadPublicTrainingStats({
                now: NOW,
                env: { HEVY_API_KEY: 'hevy-test-key' },
                fetchImpl: fetchImpl as unknown as typeof fetch
            });

            expect(requests).toHaveLength(2);
            expect(stats.source).toBe('live');
            expect(stats.weeklySessions).toBe(2);
            expect(stats.weeklySets).toBe(2);
            expect(stats.weeklyVolumeLbs).toBe(Math.round((500 + 640) * 2.20462262));
            expect(stats.workoutStreakDays).toBe(2);
            expect(stats.days.find((d) => d.date === '2026-06-15')?.kind).toBe('strength');
            expect(stats.days.find((d) => d.date === '2026-06-14')?.kind).toBe('strength');
            expect(stats.days.find((d) => d.date === '2026-06-13')?.kind).toBe('rest');
        });
    });

    describe('computeWorkoutStreak & buildActivityGrid', () => {
        it('counts consecutive active days ending yesterday when today is not yet logged', () => {
            const streak = computeWorkoutStreak(['2026-06-14', '2026-06-13', '2026-06-12', '2026-06-05'], NOW);
            expect(streak.workoutStreakDays).toBe(3);
            expect(streak.workoutStreakWeeks).toBe(2);
        });

        it('resets daily streak to 0 when neither today nor yesterday has activity', () => {
            const streak = computeWorkoutStreak(['2026-06-13', '2026-06-12'], NOW);
            expect(streak.workoutStreakDays).toBe(0);
            expect(streak.workoutStreakWeeks).toBe(1);
        });

        it('maps Hevy lifting dates across 84 days as strength or rest', () => {
            const grid = buildActivityGrid(['2026-06-15', '2026-06-14'], NOW);
            expect(grid).toHaveLength(84);
            expect(grid[0].date).toBe('2026-03-24');
            expect(grid[83]).toEqual({ date: '2026-06-15', kind: 'strength' });
            expect(grid[82]).toEqual({ date: '2026-06-14', kind: 'strength' });
            expect(grid[81]).toEqual({ date: '2026-06-13', kind: 'rest' });
        });
    });

    describe('error handling, pagination caps, and memoization', () => {
        it('throws on upstream API errors when credentials are set and never logs credentials', async () => {
            const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
            const fetchImpl = vi.fn(async () => new Response('Unauthorized', { status: 401 }));

            await expect(
                loadPublicTrainingStats({
                    now: NOW,
                    env: { HEVY_API_KEY: 'super-secret-hevy-token' },
                    fetchImpl: fetchImpl as unknown as typeof fetch
                })
            ).rejects.toThrow('Hevy API request failed (HTTP 401)');

            expect(errorSpy).toHaveBeenCalled();
            const logged = errorSpy.mock.calls.map((args) => args.join(' ')).join('\n');
            expect(logged).not.toContain('super-secret-hevy-token');
        });

        it('caps Hevy pagination at 15 pages even when page_count is higher', async () => {
            let calls = 0;
            const fetchImpl = vi.fn(async () => {
                calls += 1;
                return jsonResponse({
                    page_count: 99,
                    workouts: [{ start_time: '2026-06-15T06:00:00Z', exercises: [] }]
                });
            });

            await loadPublicTrainingStats({
                now: NOW,
                env: { HEVY_API_KEY: 'hk' },
                fetchImpl: fetchImpl as unknown as typeof fetch
            });
            expect(calls).toBe(15);
        });

        it('memoizes default calls per process so health.astro and webmcp.json.ts share one fetch', async () => {
            vi.stubEnv('HEVY_API_KEY', 'memoized-hevy-key');

            const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
                jsonResponse({
                    page_count: 1,
                    workouts: [{ start_time: new Date().toISOString(), exercises: [] }]
                })
            );

            const [first, second] = await Promise.all([loadPublicTrainingStats(), loadPublicTrainingStats()]);
            expect(first).toBe(second);
            expect(fetchSpy).toHaveBeenCalledTimes(1);
        });
    });

    describe('strict privacy contract', () => {
        it('strips all private Hevy workout titles, exercise names, notes, and PRs from output', async () => {
            const sensitiveTokens = [
                'SECRET_HEVY_WORKOUT_TITLE',
                'PRIVATE_WORKOUT_DESCRIPTION',
                'Incline Bench Press 315lb PR',
                'SECRET_EXERCISE_NOTE'
            ];

            const fetchImpl = vi.fn(async () =>
                jsonResponse({
                    page_count: 1,
                    workouts: [
                        {
                            id: 'hevy-999',
                            title: 'SECRET_HEVY_WORKOUT_TITLE',
                            description: 'PRIVATE_WORKOUT_DESCRIPTION',
                            start_time: '2026-06-15T06:00:00Z',
                            exercises: [
                                {
                                    title: 'Incline Bench Press 315lb PR',
                                    notes: 'SECRET_EXERCISE_NOTE',
                                    sets: [{ type: 'normal', weight_kg: 142.8, reps: 1, rpe: 10 }]
                                }
                            ]
                        }
                    ]
                })
            );

            const result = await loadPublicTrainingStats({
                now: NOW,
                env: { HEVY_API_KEY: 'hk' },
                fetchImpl: fetchImpl as unknown as typeof fetch
            });

            const serialized = JSON.stringify(result);
            for (const token of sensitiveTokens) {
                expect(serialized).not.toContain(token);
            }

            expect(Object.keys(result).sort()).toEqual([
                'days',
                'source',
                'updatedAt',
                'weeklySessions',
                'weeklySets',
                'weeklyVolumeLbs',
                'workoutStreakDays',
                'workoutStreakWeeks'
            ]);

            for (const day of result.days) {
                expect(Object.keys(day).sort()).toEqual(['date', 'kind']);
                expect(['rest', 'strength']).toContain(day.kind);
            }
        });
    });
});
