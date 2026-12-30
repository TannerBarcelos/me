import { type CollectionEntry } from 'astro:content';

/** Newest first; same-day projects fall back to id, so the order never depends on load order. */
export function sortItemsByDateDesc(itemA: CollectionEntry<'projects'>, itemB: CollectionEntry<'projects'>) {
    return new Date(itemB.data.publishDate).getTime() - new Date(itemA.data.publishDate).getTime() || itemA.id.localeCompare(itemB.id);
}

/** Everything that is not archived. Lists, lanes, counts and featured slots start from here. */
export function activeProjects(projects: CollectionEntry<'projects'>[]) {
    return projects.filter(({ data }) => !data.archived);
}

/** Paused or back-burner projects, newest first. Empty while nothing is archived. */
export function archivedProjects(projects: CollectionEntry<'projects'>[]) {
    return projects.filter(({ data }) => data.archived).sort(sortItemsByDateDesc);
}

/** Curated order first; unranked projects and ties fall back to publication date. */
export function sortFeaturedProjects(itemA: CollectionEntry<'projects'>, itemB: CollectionEntry<'projects'>) {
    const orderA = itemA.data.featuredOrder ?? Number.MAX_SAFE_INTEGER;
    const orderB = itemB.data.featuredOrder ?? Number.MAX_SAFE_INTEGER;
    return orderA - orderB || sortItemsByDateDesc(itemA, itemB);
}

export function sortReadsByAddedDesc(itemA: CollectionEntry<'reads'>, itemB: CollectionEntry<'reads'>) {
    return new Date(itemB.data.addedDate).getTime() - new Date(itemA.data.addedDate).getTime() || itemA.id.localeCompare(itemB.id);
}

/** Homepage “reading now” strip: explicit order, then newer addedDate first. */
export function sortReadsReadingNow(itemA: CollectionEntry<'reads'>, itemB: CollectionEntry<'reads'>) {
    const oa = itemA.data.readingNowOrder ?? 999;
    const ob = itemB.data.readingNowOrder ?? 999;
    if (oa !== ob) return oa - ob;
    return sortReadsByAddedDesc(itemA, itemB);
}

/** Leisure shelf: actively reading first, then finished, then queued / unset. */
export function sortLeisureReads(itemA: CollectionEntry<'reads'>, itemB: CollectionEntry<'reads'>) {
    const rank = (r: CollectionEntry<'reads'>) => {
        const p = r.data.readProgress;
        if (p === 'reading' || r.data.readingNow) return 0;
        if (p === 'finished') return 1;
        if (p === 'queued') return 2;
        return 1;
    };
    const ra = rank(itemA);
    const rb = rank(itemB);
    if (ra !== rb) return ra - rb;
    if (ra === 0) {
        const oa = itemA.data.readingNowOrder ?? 999;
        const ob = itemB.data.readingNowOrder ?? 999;
        if (oa !== ob) return oa - ob;
    }
    return sortReadsByAddedDesc(itemA, itemB);
}
