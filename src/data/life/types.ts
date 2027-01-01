/**
 * Shared TypeScript contracts for Personal ("Life") data modules.
 * Consumed by both `/life/*` Astro pages and `/webmcp.json` (`src/pages/webmcp.json.ts`).
 */
import type {
    CampTripStatus,
    CoffeeBeanStatus,
    CoffeeGearCategory,
    CoffeeProcess,
    HomeGymCategory,
    ListeningQueueId
} from '../life-tags';

export type FactItem = { label: string; value: string };

export type LifeNowData = {
    updated: string;
    headline: string;
    intro: string;
    details: FactItem[];
    snapshot: FactItem[];
};

export type CoffeeGearItem = {
    name: string;
    category: CoffeeGearCategory;
    role: string;
    summary: string;
    notes: string[];
};

export type CoffeeRecipe = {
    name: string;
    method: CoffeeGearCategory;
    specs: string;
    summary: string;
    steps: string[];
};

export type CoffeeBeanEntry = {
    roaster: string;
    coffee: string;
    origin: string;
    process: CoffeeProcess;
    status: CoffeeBeanStatus;
    tastingNotes: string[];
    summary: string;
    url?: string;
};

export type CoffeeCafeEntry = {
    name: string;
    location: string;
    order: string;
    url?: string;
};

export type CoffeeData = {
    intro: string;
    facts: FactItem[];
    gear: CoffeeGearItem[];
    recipes: CoffeeRecipe[];
    beans: CoffeeBeanEntry[];
    cafes: CoffeeCafeEntry[];
};

export type CampTripEntry = {
    campground: string;
    region: string;
    dates: string;
    status: CampTripStatus;
    site?: string;
    summary: string;
    notes: string[];
};

export type CampHabitItem = {
    title: string;
    body: string;
};

export type CampingData = {
    intro: string;
    facts: FactItem[];
    trips: CampTripEntry[];
    rituals: CampHabitItem[];
    kit: CampHabitItem[];
};

export type HomeGymItem = {
    name: string;
    category: HomeGymCategory;
    role: string;
    summary: string;
    notes: string[];
};

export type HealthPhase = {
    phase: string;
    period: string;
    focus: string;
    highlights: string[];
};

export type HealthBlock = {
    title: string;
    body: string;
};

export type HealthData = {
    intro: string;
    facts: FactItem[];
    gym: HomeGymItem[];
    journey: HealthPhase[];
    routine: HealthBlock[];
    principles: HealthBlock[];
};

export type ActivityDayKind = 'rest' | 'strength' | 'cardio' | 'both';

export type ActivityDay = {
    /** ISO calendar date YYYY-MM-DD. */
    date: string;
    kind: ActivityDayKind;
};

/**
 * Strictly sanitized public workout stats built from Hevy + Strava (or local fallback when unset).
 * Privacy rule: NEVER include PRs, exercise weights/names, workout titles, GPS coordinates, or route polylines.
 */
export type PublicTrainingStats = {
    source: 'live' | 'fallback';
    sources: { hevy: boolean; strava: boolean };
    updatedAt: string;
    weeklyVolumeLbs: number;
    weeklySets: number;
    weeklySessions: number;
    milesThisYear: number;
    workoutStreakDays: number;
    workoutStreakWeeks: number;
    /** Last 12 weeks (84 days), oldest to newest. */
    days: ActivityDay[];
};

export type PodcastEntry = {
    title: string;
    host: string;
    queue: ListeningQueueId;
    cadence: string;
    summary: string;
    url?: string;
};

export type YouTubeChannelEntry = {
    title: string;
    topic: ListeningQueueId;
    summary: string;
    url?: string;
};

export type ListeningData = {
    intro: string;
    podcasts: PodcastEntry[];
    youtube: YouTubeChannelEntry[];
    workPodcasts: PodcastEntry[];
};
