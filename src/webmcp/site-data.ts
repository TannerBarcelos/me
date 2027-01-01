/**
 * Shape of `/webmcp.json`: a build-time snapshot of the site's content collections
 * that the in-browser WebMCP tools query. Everything here is authored by the site owner.
 */
import type { ProjectLane } from '../data/project-lanes';
import type { ProjectTagId } from '../data/project-tags';
import type { ReadKind } from '../data/read-kinds';
import type { ReadShelf } from '../data/read-shelves';
import type { ReadProgress } from '../data/read-progress';
import type { BookMedium } from '../data/life-tags';

export type ContentSection = { heading: string; text: string };

export type ProjectRecord = {
    slug: string;
    title: string;
    description: string;
    url: string;
    lane: ProjectLane;
    statuses: ProjectTagId[];
    technologies: string[];
    isWorkProject: boolean;
    isFeatured: boolean;
    featuredOrder: number | null;
    /** Paused or on the back burner. Reported as the status "archived" in place of `statuses`. */
    archived: boolean;
    github: string | null;
    liveUrl: string | null;
    published: string;
    /** Markdown body split at `##` / `###` headings; the first section's heading is "Overview". */
    sections: ContentSection[];
};

export type ReadRecord = {
    slug: string;
    title: string;
    authors: string[];
    kind: ReadKind;
    shelf: ReadShelf;
    medium?: BookMedium | null;
    progress: ReadProgress | null;
    readingNow: boolean;
    readingNowOrder: number | null;
    year: number | null;
    source: string | null;
    topics: string[];
    description: string;
    notes: string;
    /** On-site bookshelf page that lists this read. */
    url: string;
    externalUrl: string | null;
    added: string;
};

export type ExperienceRecord = {
    company: string;
    role: string;
    period: string;
    location: string | null;
    highlights: string[];
};

export type StackRanking = { rank: string; name: string; tags: string[]; summary: string; pros: string[]; cons: string[] };
export type StackMention = { name: string; use: string };

export type LifeData = {
    now: {
        updated: string;
        headline: string;
        intro: string;
        snapshot: { label: string; value: string }[];
    };
    coffee: {
        intro: string;
        facts: { label: string; value: string }[];
        gear: { name: string; category: string; role: string; summary: string }[];
        recipes: { name: string; method: string; specs: string; summary: string }[];
        beans: {
            roaster: string;
            coffee: string;
            origin: string;
            process: string;
            status: string;
            tastingNotes: string[];
            summary: string;
        }[];
        cafes: { name: string; location: string; order: string }[];
    };
    camping: {
        intro: string;
        facts: { label: string; value: string }[];
        trips: { campground: string; region: string; dates: string; status: string; site: string | null; summary: string }[];
        rituals: { title: string; body: string }[];
        kit: { title: string; body: string }[];
    };
    health: {
        intro: string;
        facts: { label: string; value: string }[];
        stats: {
            source: 'live' | 'fallback';
            updatedAt: string;
            weeklyVolumeLbs: number;
            weeklySets: number;
            weeklySessions: number;
            milesThisYear: number;
            workoutStreakDays: number;
            workoutStreakWeeks: number;
        };
        gym: { name: string; category: string; role: string; summary: string }[];
        journey: { phase: string; period: string; focus: string; highlights: string[] }[];
        routine: { title: string; body: string }[];
        principles: { title: string; body: string }[];
    };
    listening: {
        intro: string;
        podcasts: { title: string; host: string; queue: string; cadence: string; summary: string }[];
        youtube: { title: string; topic: string; summary: string }[];
        workPodcasts: { title: string; host: string; queue: string; cadence: string; summary: string }[];
    };
};

export type SiteData = {
    profile: {
        name: string;
        headline: string;
        summary: string[];
        facts: { label: string; value: string }[];
        focus: { title: string; body: string; projects: string[] }[];
        principles: { title: string; body: string }[];
        links: { label: string; url: string }[];
    };
    experience: ExperienceRecord[];
    metrics: { value: string; label: string }[];
    education: { school: string; degree: string; year: string } | null;
    projects: ProjectRecord[];
    reads: ReadRecord[];
    stack: {
        software: { category: string; summary: string; items: { tools: string; detail: string }[] }[];
        models: StackRanking[];
        modelMentions: StackMention[];
        ade?: StackRanking;
        harnesses: StackRanking[];
        harnessMentions: StackMention[];
        personalAgents?: StackRanking[];
    };
    life: LifeData;
};
