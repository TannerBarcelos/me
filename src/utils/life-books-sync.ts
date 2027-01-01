/**
 * Applies `?status=` and `?topic=` to the personal Books page (`/life/books/`). Static pages cannot read query params at build time.
 *
 * `src/pages/life/books.astro` also prints this function inline via `toString()` so deep links filter before first paint.
 * Keep this function 100% self-contained: no imports and no references to outer-scope variables.
 */
export function syncLifeBooks(doc: Document, url: URL) {
    const root = doc.querySelector<HTMLElement>('[data-life-books-root]');
    if (!root) return;
    const query = url.searchParams;
    const path = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;

    const statusTabs = [...root.querySelectorAll<HTMLAnchorElement>('[data-book-status-tab]')];
    const requestedStatus = query.get('status')?.trim() || null;
    const matchedStatusTab = requestedStatus ? statusTabs.find((tab) => tab.dataset.bookStatusTab === requestedStatus) : undefined;
    const status = matchedStatusTab?.dataset.bookStatusTab || null;
    const topic = query.get('topic')?.trim() || null;

    const current = (link: HTMLAnchorElement, active: boolean) => {
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    };
    const href = (changes: Record<string, string | null | undefined>) => {
        const next = new URL(url);
        next.pathname = path;
        for (const [key, value] of Object.entries(changes)) {
            if (value) next.searchParams.set(key, value);
            else next.searchParams.delete(key);
        }
        return next.pathname + next.search + next.hash;
    };

    let statusLabel: string | undefined;
    for (const tab of statusTabs) {
        const value = tab.dataset.bookStatusTab ?? '';
        const active = value === (status ?? '');
        if (active && value) statusLabel = tab.dataset.bookStatusLabel || value;
        current(tab, active);
        tab.href = href({ status: value || null, topic });
    }

    let topicLabel = topic?.replaceAll('-', ' ');
    for (const chip of root.querySelectorAll<HTMLAnchorElement>('[data-book-topic-slug]')) {
        const slug = chip.dataset.bookTopicSlug!;
        const active = topic === slug;
        if (active) topicLabel = chip.dataset.bookTopicLabel || slug;
        current(chip, active);
        chip.href = href({ status, topic: active ? null : slug });
    }

    const filters = root.querySelector<HTMLDetailsElement>('[data-life-books-filters]');
    if (filters) filters.open = Boolean(topic);

    const summary = root.querySelector<HTMLElement>('[data-active-filters]');
    if (summary) {
        const activeLabels = [statusLabel, topicLabel].filter(Boolean);
        summary.hidden = activeLabels.length === 0;
        const labelsEl = summary.querySelector('[data-active-filter-labels]');
        if (labelsEl) labelsEl.textContent = activeLabels.join(', ');
        const clearLink = summary.querySelector('a');
        if (clearLink) clearLink.href = path;
    }

    const rows = [...root.querySelectorAll<HTMLElement>('[data-book-row]')];
    for (const row of rows) {
        const wrongStatus = status !== null && row.dataset.bookStatus !== status;
        const wrongTopic = topic !== null && !(row.dataset.bookTopicSlugs || '').split(' ').includes(topic);
        row.hidden = wrongStatus || wrongTopic;
    }

    const empty = root.querySelector<HTMLElement>('[data-no-results]');
    if (empty) empty.hidden = !rows.length || rows.some((row) => !row.hidden);
}
