/**
 * Applies `?shelf=`, `?kind=` and `?topic=` to the bookshelf markup. Static pages cannot know search params.
 *
 * `BookshelfShelfToggle.astro` also prints this function into the page with `toString()`, so a direct load is filtered
 * before first paint instead of jumping afterwards. Keep it self-contained: no imports or outside variables.
 */
export function syncBookshelf(doc: Document, url: URL) {
    const root = doc.querySelector<HTMLElement>('[data-bookshelf-root]');
    if (!root) return;
    const query = url.searchParams;
    const shelfPath = (id: string) => `/reads/shelf/${id}/`;
    const tabs = [...root.querySelectorAll<HTMLAnchorElement>('[data-shelf-tab]')];
    const onShelfPage = root.hasAttribute('data-shelf-page');
    const requestedShelf = tabs.find((tab) => tab.dataset.shelfTab === query.get('shelf'));
    const shelf = (!onShelfPage && requestedShelf?.dataset.shelfTab) || root.dataset.defaultShelf!;
    const panel = root.querySelector<HTMLElement>(`[data-bookshelf-panel="${shelf}"]`);
    if (!panel) return;
    for (const item of root.querySelectorAll<HTMLElement>('[data-bookshelf-panel]')) item.hidden = item !== panel;

    const formats = [...panel.querySelectorAll<HTMLAnchorElement>('[data-kind-tab]')];
    const requestedKind = query.get('kind');
    const kind = requestedKind && formats.some((link) => link.dataset.kindTab === requestedKind) ? requestedKind : null;
    const topic = query.get('topic')?.trim() || null;

    const current = (link: HTMLAnchorElement, active: boolean) => {
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    };
    const href = (path: string, changes: Record<string, string | null | undefined>) => {
        const next = new URL(url);
        next.pathname = path;
        for (const [key, value] of Object.entries(changes)) {
            if (value) next.searchParams.set(key, value);
            else next.searchParams.delete(key);
        }
        return next.pathname + next.search + next.hash;
    };

    for (const tab of tabs) {
        const id = tab.dataset.shelfTab!;
        current(tab, id === shelf);
        tab.href = href(onShelfPage ? shelfPath(id) : url.pathname, { shelf: onShelfPage ? null : id, kind });
    }
    for (const link of formats) {
        const value = link.dataset.kindTab;
        current(link, value === (kind ?? ''));
        link.href = href(url.pathname, { kind: value });
    }
    // A topic carried over from the other shelf has no link here to take its label from.
    let topicLabel = topic?.replaceAll('-', ' ');
    for (const link of panel.querySelectorAll<HTMLAnchorElement>('[data-topic-slug]')) {
        const slug = link.dataset.topicSlug!;
        const active = onShelfPage ? topic === slug : url.pathname === `/reads/topic/${slug}/`;
        if (active) topicLabel = link.dataset.topicLabel!;
        current(link, active);
        // Less common topics stay hidden until one of them is the active filter.
        link.hidden = link.hasAttribute('data-topic-extra') && !active;
        link.href = onShelfPage
            ? href(url.pathname, { topic: active ? null : slug, kind })
            : href(active ? shelfPath(shelf) : `/reads/topic/${slug}/`, { shelf: active ? null : shelf, kind, topic: null });
    }
    const index = panel.querySelector<HTMLAnchorElement>('[data-topics-index-link]');
    if (index) index.href = href(`/reads/topics/${shelf}/`, { shelf: null, topic: null, kind });

    const filters = panel.querySelector('details');
    if (filters) filters.open = Boolean(kind || topic);
    const summary = panel.querySelector<HTMLElement>('[data-active-filters]');
    if (summary) {
        const active = [topicLabel, kind].filter(Boolean);
        summary.hidden = active.length === 0;
        summary.querySelector('[data-active-filter-labels]')!.textContent = active.join(', ');
        summary.querySelector('a')!.href = shelfPath(shelf);
    }

    const rows = [...panel.querySelectorAll<HTMLElement>('.read-preview')];
    for (const row of rows) {
        const wrongKind = kind !== null && row.dataset.readKind !== kind;
        const wrongTopic = topic !== null && !row.dataset.readTopicSlugs?.split(' ').includes(topic);
        row.hidden = wrongKind || wrongTopic;
    }
    root.querySelector<HTMLElement>('[data-no-results]')!.hidden = !rows.length || rows.some((row) => !row.hidden);
}
