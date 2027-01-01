/**
 * Loader for strictly sanitized public lifting stats from Hevy Pro.
 *
 * Privacy contract (non-negotiable):
 * - Allowed public data: weekly training volume/sets/sessions, workout streak,
 *   and an 84-day (12-week) coarse activity grid (`rest | strength`).
 * - NEVER persist, return, render, or log: PRs, exercise names/weights/reps breakdowns,
 *   workout titles, descriptions, or notes.
 *
 * Without `HEVY_API_KEY`, returns a deterministic fallback snapshot so local dev and CI builds
 * stay self-contained. When `HEVY_API_KEY` is configured, API failures log a sanitized error
 * and throw rather than silently shipping stale fallback numbers.
 */
import type { ActivityDay, ActivityDayKind, PublicTrainingStats } from '../data/life/types';

const KG_TO_LBS = 2.20462262;
const GRID_DAYS = 84;
const HEVY_MAX_PAGES = 15;
const HEVY_PAGE_SIZE = 10;
const ISO_DATE_PREFIX = /^(\d{4}-\d{2}-\d{2})/;

export type HevySetInput = {
    type?: string | null;
    weight_kg?: number | null;
    reps?: number | null;
};

export type HevyExerciseInput = {
    sets?: readonly HevySetInput[] | null;
};

export type HevyWorkoutInput = {
    start_time?: string | null;
    exercises?: readonly HevyExerciseInput[] | null;
};

export type HevyAggregate = {
    weeklyVolumeLbs: number;
    weeklySets: number;
    weeklySessions: number;
    strengthDates: Set<string>;
};

export type LoadPublicTrainingStatsOptions = {
    now?: Date;
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
};

function toIsoDate(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function parseIsoDateUtc(isoDate: string): Date {
    return new Date(`${isoDate}T00:00:00Z`);
}

function extractIsoDate(value: string | null | undefined): string | null {
    if (typeof value !== 'string') return null;
    const match = ISO_DATE_PREFIX.exec(value.trim());
    if (!match) return null;
    const iso = match[1];
    const parsed = parseIsoDateUtc(iso);
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) return null;
    return iso;
}

function addDaysUtc(isoDate: string, deltaDays: number): string {
    const parsed = parseIsoDateUtc(isoDate);
    parsed.setUTCDate(parsed.getUTCDate() + deltaDays);
    return toIsoDate(parsed);
}

function isoWeekMonday(isoDate: string): string {
    const parsed = parseIsoDateUtc(isoDate);
    const daysSinceMonday = (parsed.getUTCDay() + 6) % 7;
    return addDaysUtc(isoDate, -daysSinceMonday);
}

/**
 * Extracts strictly coarse lifting metrics from raw Hevy workouts.
 * Immediately discards titles, descriptions, exercise names, notes, and per-set details.
 */
export function aggregateHevyWorkouts(workouts: readonly HevyWorkoutInput[], now: Date = new Date()): HevyAggregate {
    const todayIso = toIsoDate(now);
    const weekStartIso = addDaysUtc(todayIso, -6);
    const strengthDates = new Set<string>();
    let weeklyVolumeRaw = 0;
    let weeklySets = 0;
    let weeklySessions = 0;

    for (const workout of workouts) {
        const date = extractIsoDate(workout?.start_time);
        if (!date || date > todayIso) continue;
        strengthDates.add(date);

        if (date < weekStartIso) continue;
        weeklySessions += 1;

        const exercises = Array.isArray(workout?.exercises) ? workout.exercises : [];
        for (const exercise of exercises) {
            const sets = Array.isArray(exercise?.sets) ? exercise.sets : [];
            for (const set of sets) {
                const setType = typeof set?.type === 'string' ? set.type.trim().toLowerCase() : '';
                if (setType === 'warmup') continue;
                weeklySets += 1;

                const weightKg = set?.weight_kg;
                const reps = set?.reps;
                if (
                    typeof weightKg === 'number' &&
                    Number.isFinite(weightKg) &&
                    weightKg > 0 &&
                    typeof reps === 'number' &&
                    Number.isFinite(reps) &&
                    reps > 0
                ) {
                    weeklyVolumeRaw += weightKg * reps * KG_TO_LBS;
                }
            }
        }
    }

    return {
        weeklyVolumeLbs: Math.round(weeklyVolumeRaw),
        weeklySets,
        weeklySessions,
        strengthDates
    };
}

/**
 * Computes consecutive active days (ending today, or yesterday if today is not yet logged)
 * and consecutive Mon–Sun calendar weeks with at least one logged session.
 */
export function computeWorkoutStreak(
    activeDates: Iterable<string>,
    now: Date = new Date()
): { workoutStreakDays: number; workoutStreakWeeks: number } {
    const todayIso = toIsoDate(now);
    const dateSet = new Set<string>();
    const activeWeeks = new Set<string>();

    for (const raw of activeDates) {
        const iso = extractIsoDate(raw);
        if (!iso || iso > todayIso) continue;
        dateSet.add(iso);
        activeWeeks.add(isoWeekMonday(iso));
    }

    let workoutStreakDays = 0;
    const yesterdayIso = addDaysUtc(todayIso, -1);
    let dayCursor = dateSet.has(todayIso) ? todayIso : dateSet.has(yesterdayIso) ? yesterdayIso : null;
    while (dayCursor && dateSet.has(dayCursor)) {
        workoutStreakDays += 1;
        dayCursor = addDaysUtc(dayCursor, -1);
    }

    let workoutStreakWeeks = 0;
    const thisWeekMonday = isoWeekMonday(todayIso);
    const prevWeekMonday = addDaysUtc(thisWeekMonday, -7);
    let weekCursor = activeWeeks.has(thisWeekMonday) ? thisWeekMonday : activeWeeks.has(prevWeekMonday) ? prevWeekMonday : null;
    while (weekCursor && activeWeeks.has(weekCursor)) {
        workoutStreakWeeks += 1;
        weekCursor = addDaysUtc(weekCursor, -7);
    }

    return { workoutStreakDays, workoutStreakWeeks };
}

/**
 * Builds an oldest-to-newest 84-day (12-week) coarse lifting grid ending on `now`.
 */
export function buildActivityGrid(
    strengthDates: Iterable<string>,
    now: Date = new Date(),
    totalDays: number = GRID_DAYS
): ActivityDay[] {
    const todayIso = toIsoDate(now);
    const strengthSet = new Set<string>();

    for (const raw of strengthDates) {
        const iso = extractIsoDate(raw);
        if (iso) strengthSet.add(iso);
    }

    const days: ActivityDay[] = [];
    for (let offset = totalDays - 1; offset >= 0; offset -= 1) {
        const date = addDaysUtc(todayIso, -offset);
        const kind: ActivityDayKind = strengthSet.has(date) ? 'strength' : 'rest';
        days.push({ date, kind });
    }
    return days;
}

/**
 * Deterministic fallback snapshot matching a 4x/week PPL lifting rhythm
 * for local development and CI builds where `HEVY_API_KEY` is unset.
 */
export function buildFallbackStats(now: Date = new Date()): PublicTrainingStats {
    const todayIso = toIsoDate(now);
    const strengthDates = new Set<string>();

    for (let offset = GRID_DAYS - 1; offset >= 0; offset -= 1) {
        const date = addDaysUtc(todayIso, -offset);
        const dow = parseIsoDateUtc(date).getUTCDay(); // 0 Sun .. 6 Sat
        const weekIndex = Math.floor((GRID_DAYS - 1 - offset) / 7);

        // 4x/week lifting (Mon, Tue, Thu, Fri) with one realistic light week mid-block.
        const isDeloadSkip = weekIndex === 4 && dow === 5;
        if ((dow === 1 || dow === 2 || dow === 4 || dow === 5) && !isDeloadSkip) {
            strengthDates.add(date);
        }
    }

    const days = buildActivityGrid(strengthDates, now, GRID_DAYS);
    const { workoutStreakDays, workoutStreakWeeks } = computeWorkoutStreak(strengthDates, now);

    return {
        source: 'fallback',
        updatedAt: todayIso,
        weeklyVolumeLbs: 42_800,
        weeklySets: 64,
        weeklySessions: 4,
        workoutStreakDays,
        workoutStreakWeeks,
        days
    };
}

async function fetchHevyWorkouts(apiKey: string, now: Date, fetchImpl: typeof fetch): Promise<HevyWorkoutInput[]> {
    const gridStartIso = addDaysUtc(toIsoDate(now), -(GRID_DAYS - 1));
    const collected: HevyWorkoutInput[] = [];

    for (let page = 1; page <= HEVY_MAX_PAGES; page += 1) {
        const url = `https://api.hevyapp.com/v1/workouts?page=${page}&pageSize=${HEVY_PAGE_SIZE}`;
        const response = await fetchImpl(url, {
            method: 'GET',
            headers: {
                'api-key': apiKey,
                Accept: 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error(`Hevy API request failed (HTTP ${response.status})`);
        }

        const payload = (await response.json()) as {
            workouts?: unknown[];
            page_count?: unknown;
        };
        const workouts = Array.isArray(payload?.workouts) ? payload.workouts : [];
        if (workouts.length === 0) break;

        let oldestOnPage: string | null = null;
        for (const item of workouts) {
            if (!item || typeof item !== 'object') continue;
            const raw = item as Record<string, unknown>;
            const startTime = typeof raw.start_time === 'string' ? raw.start_time : null;
            const iso = extractIsoDate(startTime);
            if (iso && (!oldestOnPage || iso < oldestOnPage)) {
                oldestOnPage = iso;
            }

            // Immediately strip every private field (title, description, exercise names, notes, PRs).
            const rawExercises = Array.isArray(raw.exercises) ? raw.exercises : [];
            const sanitizedExercises: HevyExerciseInput[] = rawExercises.map((ex) => {
                const rawSets =
                    ex && typeof ex === 'object' && Array.isArray((ex as Record<string, unknown>).sets)
                        ? ((ex as Record<string, unknown>).sets as unknown[])
                        : [];
                const sanitizedSets: HevySetInput[] = rawSets.map((set) => {
                    if (!set || typeof set !== 'object') return {};
                    const s = set as Record<string, unknown>;
                    return {
                        type: typeof s.type === 'string' ? s.type : null,
                        weight_kg: typeof s.weight_kg === 'number' ? s.weight_kg : null,
                        reps: typeof s.reps === 'number' ? s.reps : null
                    };
                });
                return { sets: sanitizedSets };
            });

            collected.push({ start_time: startTime, exercises: sanitizedExercises });
        }

        if (oldestOnPage && oldestOnPage < gridStartIso) break;
        if (typeof payload?.page_count === 'number' && Number.isFinite(payload.page_count) && page >= payload.page_count) break;
    }

    return collected;
}

async function resolvePublicTrainingStats({
    now,
    env,
    fetchImpl
}: {
    now: Date;
    env: Record<string, string | undefined>;
    fetchImpl: typeof fetch;
}): Promise<PublicTrainingStats> {
    const hevyApiKey = env.HEVY_API_KEY?.trim() ?? '';
    if (!hevyApiKey) {
        return buildFallbackStats(now);
    }

    try {
        const hevyWorkouts = await fetchHevyWorkouts(hevyApiKey, now, fetchImpl);
        const hevyAgg = aggregateHevyWorkouts(hevyWorkouts, now);
        const { workoutStreakDays, workoutStreakWeeks } = computeWorkoutStreak(hevyAgg.strengthDates, now);
        const days = buildActivityGrid(hevyAgg.strengthDates, now, GRID_DAYS);

        return {
            source: 'live',
            updatedAt: toIsoDate(now),
            weeklyVolumeLbs: hevyAgg.weeklyVolumeLbs,
            weeklySets: hevyAgg.weeklySets,
            weeklySessions: hevyAgg.weeklySessions,
            workoutStreakDays,
            workoutStreakWeeks,
            days
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`[workouts-loader] Failed to load live workout stats: ${message}`);
        throw error;
    }
}

let cachedEnvKey: string | undefined;
let cachedDefaultPromise: Promise<PublicTrainingStats> | undefined;

/**
 * Loads strictly sanitized public lifting stats for the site build or edge function.
 * Default calls (no custom options) are memoized per process so `health.astro` and `webmcp.json.ts`
 * share a single API fetch per build.
 */
export async function loadPublicTrainingStats(options: LoadPublicTrainingStatsOptions = {}): Promise<PublicTrainingStats> {
    const useCache = options.now === undefined && options.env === undefined && options.fetchImpl === undefined;
    const env = options.env ?? (typeof process !== 'undefined' ? process.env : {});

    if (useCache) {
        const envKey = env.HEVY_API_KEY?.trim() ?? '';

        if (cachedDefaultPromise && cachedEnvKey === envKey) {
            return cachedDefaultPromise;
        }

        cachedEnvKey = envKey;
        cachedDefaultPromise = resolvePublicTrainingStats({
            now: new Date(),
            env,
            fetchImpl: fetch
        }).catch((error) => {
            if (cachedEnvKey === envKey) {
                cachedEnvKey = undefined;
                cachedDefaultPromise = undefined;
            }
            throw error;
        });

        return cachedDefaultPromise;
    }

    return resolvePublicTrainingStats({
        now: options.now ?? new Date(),
        env,
        fetchImpl: options.fetchImpl ?? fetch
    });
}
