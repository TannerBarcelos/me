/**
 * Shared TypeScript contracts for Personal ("Life") data modules.
 * Consumed by both `/life/*` Astro pages and `/webmcp.json` (`src/pages/webmcp.json.ts`).
 */
import type {
    CampTripStatus,
    CoffeeBeanStatus,
    CoffeeGearCategory,
    CoffeeProcess,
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
    journey: HealthPhase[];
    routine: HealthBlock[];
    principles: HealthBlock[];
};

export type PodcastEntry = {
    title: string;
    host: string;
    queue: ListeningQueueId;
    cadence: string;
    summary: string;
    url?: string;
};

export type RotationRecord = {
    title: string;
    artist: string;
    note: string;
    url?: string;
};

export type ListeningData = {
    intro: string;
    podcasts: PodcastEntry[];
    rotation: RotationRecord[];
};
