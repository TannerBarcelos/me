/**
 * Sharp-corner badge styles for the Personal ("Life") sub-site.
 * Strictly mirrors `project-tags.ts` and `read-kinds.ts`: border + low-opacity tint + dark: pairs, zero border-radius.
 * Every utility string reuses an existing palette entry from `project-tags.ts` or `read-kinds.ts` so inline CSS stays lean.
 */

export type BadgeSpec = { label: string; classes: string };

const emerald =
    'border border-emerald-600/35 bg-emerald-500/[0.06] text-emerald-800 dark:border-emerald-400/25 dark:bg-emerald-400/[0.05] dark:text-emerald-400';
const sky =
    'border border-sky-600/35 bg-sky-500/[0.06] text-sky-800 dark:border-sky-400/25 dark:bg-sky-400/[0.06] dark:text-sky-300';
const cyan =
    'border border-cyan-600/35 bg-cyan-500/[0.06] text-cyan-800 dark:border-cyan-400/25 dark:bg-cyan-400/[0.06] dark:text-cyan-300';
const indigo =
    'border border-indigo-600/35 bg-indigo-500/[0.06] text-indigo-800 dark:border-indigo-400/25 dark:bg-indigo-400/[0.06] dark:text-indigo-300';
const violet =
    'border border-violet-600/35 bg-violet-500/[0.06] text-violet-800 dark:border-violet-400/25 dark:bg-violet-400/[0.06] dark:text-violet-300';
const amber =
    'border border-amber-600/35 bg-amber-500/[0.06] text-amber-800 dark:border-amber-400/25 dark:bg-amber-400/[0.08] dark:text-amber-300';
const orange =
    'border border-orange-600/35 bg-orange-500/[0.06] text-orange-800 dark:border-orange-400/25 dark:bg-orange-400/[0.08] dark:text-orange-300';
const stone =
    'border border-stone-500/35 bg-stone-500/[0.06] text-stone-600 dark:border-stone-400/25 dark:bg-stone-400/[0.05] dark:text-stone-400';
const zinc =
    'border border-zinc-500/30 bg-zinc-400/[0.05] text-zinc-700 dark:border-zinc-500/25 dark:bg-zinc-400/[0.04] dark:text-zinc-300';

export const BOOK_MEDIUM_IDS = ['print', 'kindle', 'audiobook'] as const;
export type BookMedium = (typeof BOOK_MEDIUM_IDS)[number];

export const bookMediumBadge: Record<BookMedium, BadgeSpec> = {
    print: { label: 'print', classes: sky },
    kindle: { label: 'kindle', classes: cyan },
    audiobook: { label: 'audiobook', classes: orange }
};

export const COFFEE_GEAR_CATEGORY_IDS = ['espresso', 'grinder', 'pour-over', 'kettle', 'scale', 'camp', 'daily-driver'] as const;
export type CoffeeGearCategory = (typeof COFFEE_GEAR_CATEGORY_IDS)[number];

export const coffeeGearBadge: Record<CoffeeGearCategory, BadgeSpec> = {
    espresso: { label: 'espresso', classes: amber },
    grinder: { label: 'grinder', classes: orange },
    'pour-over': { label: 'pour-over', classes: sky },
    kettle: { label: 'kettle', classes: cyan },
    scale: { label: 'scale', classes: zinc },
    camp: { label: 'camp', classes: emerald },
    'daily-driver': { label: 'daily driver', classes: indigo }
};

export const COFFEE_PROCESS_IDS = ['blend', 'washed', 'natural', 'honey', 'anaerobic'] as const;
export type CoffeeProcess = (typeof COFFEE_PROCESS_IDS)[number];

export const coffeeProcessBadge: Record<CoffeeProcess, BadgeSpec> = {
    blend: { label: 'blend', classes: amber },
    washed: { label: 'washed', classes: sky },
    natural: { label: 'natural', classes: orange },
    honey: { label: 'honey', classes: stone },
    anaerobic: { label: 'anaerobic', classes: violet }
};

export const COFFEE_BEAN_STATUS_IDS = ['in-rotation', 'favorite', 'archive'] as const;
export type CoffeeBeanStatus = (typeof COFFEE_BEAN_STATUS_IDS)[number];

export const coffeeBeanStatusBadge: Record<CoffeeBeanStatus, BadgeSpec> = {
    'in-rotation': { label: 'in rotation', classes: emerald },
    favorite: { label: 'favorite', classes: amber },
    archive: { label: 'archive', classes: stone }
};

export const CAMP_TRIP_STATUS_IDS = ['would-go-back', 'favorite', 'planned'] as const;
export type CampTripStatus = (typeof CAMP_TRIP_STATUS_IDS)[number];

export const campTripStatusBadge: Record<CampTripStatus, BadgeSpec> = {
    'would-go-back': { label: 'would go back', classes: emerald },
    favorite: { label: 'favorite', classes: amber },
    planned: { label: 'planned', classes: zinc }
};

export const HOME_GYM_CATEGORY_IDS = ['strength', 'cardio', 'accessories'] as const;
export type HomeGymCategory = (typeof HOME_GYM_CATEGORY_IDS)[number];

export const homeGymBadge: Record<HomeGymCategory, BadgeSpec> = {
    strength: { label: 'strength', classes: amber },
    cardio: { label: 'cardio', classes: emerald },
    accessories: { label: 'accessories', classes: zinc }
};

export const LISTENING_QUEUE_IDS = [
    'interviews',
    'mystery',
    'tech',
    'history',
    'health',
    'coffee',
    'sports',
    'cooking',
    'storytelling'
] as const;
export type ListeningQueueId = (typeof LISTENING_QUEUE_IDS)[number];

export const listeningQueueBadge: Record<ListeningQueueId, BadgeSpec> = {
    interviews: { label: 'interviews', classes: sky },
    mystery: { label: 'mystery', classes: violet },
    tech: { label: 'tech', classes: indigo },
    history: { label: 'history', classes: amber },
    health: { label: 'health & gym', classes: emerald },
    coffee: { label: 'coffee', classes: orange },
    sports: { label: 'sports', classes: cyan },
    cooking: { label: 'bbq & food', classes: amber },
    storytelling: { label: 'stories', classes: sky }
};
