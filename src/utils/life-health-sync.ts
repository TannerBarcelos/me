/**
 * Applies `?view=combined|strength|cardio` to the Health & training 12-week activity grid.
 * Static pages cannot read query params at build time.
 *
 * `src/pages/life/health.astro` also prints this function inline via `toString()` so deep links
 * highlight the requested view before first paint.
 * Keep this function 100% self-contained: no imports and no references to outer-scope variables.
 */
export function syncLifeHealth(doc: Document, url: URL) {
    const root = doc.querySelector<HTMLElement>('[data-health-activity-root]');
    if (!root) return;

    const requested = url.searchParams.get('view')?.trim() || 'combined';
    const view = requested === 'strength' || requested === 'cardio' ? requested : 'combined';
    const path = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;

    root.dataset.activityView = view;

    const tabs = [...root.querySelectorAll<HTMLAnchorElement>('[data-activity-view-tab]')];
    for (const tab of tabs) {
        const tabView = tab.dataset.activityViewTab || 'combined';
        const active = tabView === view;
        if (active) tab.setAttribute('aria-current', 'page');
        else tab.removeAttribute('aria-current');

        const next = new URL(url);
        next.pathname = path;
        if (tabView === 'combined') next.searchParams.delete('view');
        else next.searchParams.set('view', tabView);
        tab.href = next.pathname + next.search + next.hash;
    }

    const cells = [...root.querySelectorAll<HTMLElement>('[data-day-kind]')];
    let matchingCount = 0;

    for (const cell of cells) {
        const kind = cell.dataset.dayKind || 'rest';
        if (view === 'combined') {
            delete cell.dataset.dimmed;
            delete cell.dataset.matched;
            if (kind !== 'rest') matchingCount += 1;
            continue;
        }

        const matches = view === 'strength' ? kind === 'strength' || kind === 'both' : kind === 'cardio' || kind === 'both';
        if (matches) {
            matchingCount += 1;
            cell.dataset.matched = 'true';
            delete cell.dataset.dimmed;
        } else {
            cell.dataset.dimmed = 'true';
            delete cell.dataset.matched;
        }
    }

    const summary = root.querySelector<HTMLElement>('[data-activity-view-summary]');
    if (summary) {
        if (view === 'strength') {
            summary.textContent = `${matchingCount} / ${cells.length} lifting days`;
        } else if (view === 'cardio') {
            summary.textContent = `${matchingCount} / ${cells.length} cardio days`;
        } else {
            summary.textContent = `${matchingCount} / ${cells.length} active days`;
        }
    }
}
