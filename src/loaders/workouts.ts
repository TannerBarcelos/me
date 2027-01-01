/**
 * Build-time loader for strictly sanitized public workout stats from Hevy Pro + Strava v3.
 *
 * Privacy contract (non-negotiable):
 * - Allowed public data: weekly training volume/sets/sessions, YTD miles, workout streak,
 *   and an 84-day (12-week) coarse activity grid (`rest | strength | cardio | both`).
 * - NEVER persist, return, render, or log: PRs, exercise names/weights/reps breakdowns,
 *   workout titles, Strava activity names/descriptions, GPS coordinates, polylines, or locations.
 *
 * Without credentials (`HEVY_API_KEY` and all three `STRAVA_*` env vars unset), returns a
 * deterministic fallback snapshot so local dev and CI builds stay self-contained.
 * Setting only a subset of the three Strava credentials is a configuration mistake and throws.
 * When credentials are configured, API failures log a sanitized error and fail the build.
 */
import type { ActivityDay, ActivityDayKind, PublicTrainingStats } from '../data/life/types';

const KG_TO_LBS = 2.20462262;
const METERS_PER_MILE = 1609.344;
const MS_PER_DAY = 86_400_000;
const GRID_DAYS = 84;
const HEVY_MAX_PAGES = 15;
const HEVY_PAGE_SIZE = 10;
const STRAVA_MAX_PAGES = 10;
const STRAVA_PER_PAGE = 100;
const ISO_DATE_PREFIX = /^(\d{4}-\d{2}-\d{2})/;
const STRAVA_STRENGTH_TYPES = new Set(['weighttraining', 'weight_training']);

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

export type StravaActivityInput = {
    start_date_local?: string | null;
    start_date?: string | null;
    distance?: number | null;
    sport_type?: string | null;
    type?: string | null;
};

export type StravaAggregate = {
    milesThisYear: number;
    cardioDates: Set<string>;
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

function dayOfYearUtc(date: Date): number {
    const startOfYear = Date.UTC(date.getUTCFullYear(), 0, 1);
    const currentDay = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    return Math.floor((currentDay - startOfYear) / MS_PER_DAY) + 1;
}

/**
 * Extracts strictly coarse training metrics from raw Hevy workouts.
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
 * Extracts strictly coarse YTD mileage and active calendar dates from raw Strava activities.
 * Immediately discards names, descriptions, maps, polylines, GPS coordinates, and locations.
 */
export function aggregateStravaActivities(activities: readonly StravaActivityInput[], now: Date = new Date()): StravaAggregate {
    const todayIso = toIsoDate(now);
    const yearPrefix = `${now.getUTCFullYear()}-`;
    const cardioDates = new Set<string>();
    const strengthDates = new Set<string>();
    let totalMetersYtd = 0;

    for (const activity of activities) {
        const date = extractIsoDate(activity?.start_date_local) ?? extractIsoDate(activity?.start_date);
        if (!date || date > todayIso) continue;

        const sport = (activity?.sport_type ?? activity?.type ?? '').trim().toLowerCase();
        const isStrength = STRAVA_STRENGTH_TYPES.has(sport);
        if (isStrength) {
            strengthDates.add(date);
        } else {
            cardioDates.add(date);
            if (date.startsWith(yearPrefix)) {
                const meters = activity?.distance;
                if (typeof meters === 'number' && Number.isFinite(meters) && meters > 0) {
                    totalMetersYtd += meters;
                }
            }
        }
    }

    return {
        milesThisYear: Math.round((totalMetersYtd / METERS_PER_MILE) * 10) / 10,
        cardioDates,
        strengthDates
    };
}

/**
 * Computes consecutive active days (ending today, or yesterday if today is not yet logged)
 * and consecutive Mon–Sun calendar weeks with at least one active session.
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
 * Builds an oldest-to-newest 84-day (12-week) coarse activity grid ending on `now`.
 */
export function buildActivityGrid(
    strengthDates: Iterable<string>,
    cardioDates: Iterable<string>,
    now: Date = new Date(),
    totalDays: number = GRID_DAYS
): ActivityDay[] {
    const todayIso = toIsoDate(now);
    const strengthSet = new Set<string>();
    const cardioSet = new Set<string>();

    for (const raw of strengthDates) {
        const iso = extractIsoDate(raw);
        if (iso) strengthSet.add(iso);
    }
    for (const raw of cardioDates) {
        const iso = extractIsoDate(raw);
        if (iso) cardioSet.add(iso);
    }

    const days: ActivityDay[] = [];
    for (let offset = totalDays - 1; offset >= 0; offset -= 1) {
        const date = addDaysUtc(todayIso, -offset);
        const hasStrength = strengthSet.has(date);
        const hasCardio = cardioSet.has(date);
        const kind: ActivityDayKind = hasStrength && hasCardio ? 'both' : hasStrength ? 'strength' : hasCardio ? 'cardio' : 'rest';
        days.push({ date, kind });
    }
    return days;
}

/**
 * Deterministic fallback snapshot matching a 4x/week PPL lifting + daily walk/cardio rhythm
 * for local development and CI builds where API credentials are unset.
 */
export function buildFallbackStats(now: Date = new Date()): PublicTrainingStats {
    const todayIso = toIsoDate(now);
    const strengthDates = new Set<string>();
    const cardioDates = new Set<string>();

    for (let offset = GRID_DAYS - 1; offset >= 0; offset -= 1) {
        const date = addDaysUtc(todayIso, -offset);
        const dow = parseIsoDateUtc(date).getUTCDay(); // 0 Sun .. 6 Sat
        const weekIndex = Math.floor((GRID_DAYS - 1 - offset) / 7);

        // 4x/week lifting (Mon, Tue, Thu, Fri) with one realistic light week mid-block.
        const isDeloadSkip = weekIndex === 4 && dow === 5;
        if ((dow === 1 || dow === 2 || dow === 4 || dow === 5) && !isDeloadSkip) {
            strengthDates.add(date);
        }

        // Daily walks / Echo Bike / Zone 2 cardio: Mon, Wed, Thu, Sat + alternating Sundays.
        const sundayWalk = dow === 0 && weekIndex % 3 === 0;
        const tuesdayWalk = dow === 2 && weekIndex % 2 === 0;
        if (dow === 1 || dow === 3 || dow === 4 || dow === 6 || sundayWalk || tuesdayWalk) {
            cardioDates.add(date);
        }
    }

    // Ensure the recent window has a clean active rhythm regardless of build day of week.
    const days = buildActivityGrid(strengthDates, cardioDates, now, GRID_DAYS);
    const activeDates = new Set<string>([...strengthDates, ...cardioDates]);
    const { workoutStreakDays, workoutStreakWeeks } = computeWorkoutStreak(activeDates, now);

    // Deterministic YTD miles paced at ~2.1 mi/day across walks and conditioning.
    const milesThisYear = Math.round(Math.max(1, dayOfYearUtc(now)) * 2.1 * 10) / 10;

    return {
        source: 'fallback',
        sources: { hevy: false, strava: false },
        updatedAt: todayIso,
        weeklyVolumeLbs: 42_800,
        weeklySets: 64,
        weeklySessions: 4,
        milesThisYear,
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
                const rawSets = ex && typeof ex === 'object' && Array.isArray((ex as Record<string, unknown>).sets)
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

async function fetchStravaActivities(
    credentials: { clientId: string; clientSecret: string; refreshToken: string },
    now: Date,
    fetchImpl: typeof fetch
): Promise<StravaActivityInput[]> {
    const tokenBody = new URLSearchParams({
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
        grant_type: 'refresh_token',
        refresh_token: credentials.refreshToken
    });
    const tokenResponse = await fetchImpl('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json'
        },
        body: tokenBody.toString()
    });
    if (!tokenResponse.ok) {
        throw new Error(`Strava OAuth token refresh failed (HTTP ${tokenResponse.status})`);
    }

    const tokenPayload = (await tokenResponse.json()) as { access_token?: unknown };
    const accessToken = typeof tokenPayload?.access_token === 'string' ? tokenPayload.access_token.trim() : '';
    if (!accessToken) {
        throw new Error('Strava OAuth token refresh response did not include an access_token');
    }

    const jan1Epoch = Math.floor(Date.UTC(now.getUTCFullYear(), 0, 1) / 1000);
    const gridStartEpoch = Math.floor(parseIsoDateUtc(addDaysUtc(toIsoDate(now), -(GRID_DAYS - 1))).getTime() / 1000);
    const afterEpoch = Math.min(jan1Epoch, gridStartEpoch);

    const collected: StravaActivityInput[] = [];
    for (let page = 1; page <= STRAVA_MAX_PAGES; page += 1) {
        const url = `https://www.strava.com/api/v3/athlete/activities?after=${afterEpoch}&per_page=${STRAVA_PER_PAGE}&page=${page}`;
        const response = await fetchImpl(url, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/json'
            }
        });
        if (!response.ok) {
            throw new Error(`Strava activities request failed (HTTP ${response.status})`);
        }

        const payload = await response.json();
        if (!Array.isArray(payload) || payload.length === 0) break;

        // Immediately strip every private field (name, description, map, polyline, latlng, locations).
        for (const item of payload) {
            if (!item || typeof item !== 'object') continue;
            const raw = item as Record<string, unknown>;
            collected.push({
                start_date_local: typeof raw.start_date_local === 'string' ? raw.start_date_local : null,
                start_date: typeof raw.start_date === 'string' ? raw.start_date : null,
                distance: typeof raw.distance === 'number' ? raw.distance : null,
                sport_type: typeof raw.sport_type === 'string' ? raw.sport_type : null,
                type: typeof raw.type === 'string' ? raw.type : null
            });
        }

        if (payload.length < STRAVA_PER_PAGE) break;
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
    const stravaClientId = env.STRAVA_CLIENT_ID?.trim() ?? '';
    const stravaClientSecret = env.STRAVA_CLIENT_SECRET?.trim() ?? '';
    const stravaRefreshToken = env.STRAVA_REFRESH_TOKEN?.trim() ?? '';

    const stravaSetCount = [stravaClientId, stravaClientSecret, stravaRefreshToken].filter(Boolean).length;
    if (stravaSetCount > 0 && stravaSetCount < 3) {
        throw new Error('STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, and STRAVA_REFRESH_TOKEN must all be set (or all unset)');
    }

    const hasHevy = Boolean(hevyApiKey);
    const hasStrava = stravaSetCount === 3;

    if (!hasHevy && !hasStrava) {
        return buildFallbackStats(now);
    }

    try {
        const [hevyWorkouts, stravaActivities] = await Promise.all([
            hasHevy ? fetchHevyWorkouts(hevyApiKey, now, fetchImpl) : Promise.resolve<HevyWorkoutInput[]>([]),
            hasStrava
                ? fetchStravaActivities(
                      { clientId: stravaClientId, clientSecret: stravaClientSecret, refreshToken: stravaRefreshToken },
                      now,
                      fetchImpl
                  )
                : Promise.resolve<StravaActivityInput[]>([])
        ]);

        const hevyAgg = aggregateHevyWorkouts(hevyWorkouts, now);
        const stravaAgg = aggregateStravaActivities(stravaActivities, now);

        const allStrengthDates = new Set<string>([...hevyAgg.strengthDates, ...stravaAgg.strengthDates]);
        const allCardioDates = new Set<string>(stravaAgg.cardioDates);
        const allActiveDates = new Set<string>([...allStrengthDates, ...allCardioDates]);

        const { workoutStreakDays, workoutStreakWeeks } = computeWorkoutStreak(allActiveDates, now);
        const days = buildActivityGrid(allStrengthDates, allCardioDates, now, GRID_DAYS);

        return {
            source: 'live',
            sources: { hevy: hasHevy, strava: hasStrava },
            updatedAt: toIsoDate(now),
            weeklyVolumeLbs: hevyAgg.weeklyVolumeLbs,
            weeklySets: hevyAgg.weeklySets,
            weeklySessions: hevyAgg.weeklySessions,
            milesThisYear: stravaAgg.milesThisYear,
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
 * Loads strictly sanitized public training stats for the site build.
 * Default calls (no custom options) are memoized per process so `health.astro` and `webmcp.json.ts`
 * share a single API fetch per build.
 */
export async function loadPublicTrainingStats(options: LoadPublicTrainingStatsOptions = {}): Promise<PublicTrainingStats> {
    const useCache = options.now === undefined && options.env === undefined && options.fetchImpl === undefined;
    const env = options.env ?? (typeof process !== 'undefined' ? process.env : {});

    if (useCache) {
        const envKey = [
            env.HEVY_API_KEY?.trim() ?? '',
            env.STRAVA_CLIENT_ID?.trim() ?? '',
            env.STRAVA_CLIENT_SECRET?.trim() ?? '',
            env.STRAVA_REFRESH_TOKEN?.trim() ?? ''
        ].join('\0');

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
