/**
 * Applies `?status=` and `?process=` to the Coffee bean log markup. Static pages cannot read query params at build time.
 *
 * `src/pages/life/coffee.astro` also prints this function inline via `toString()` so deep links filter before first paint.
 * Keep this function 100% self-contained: no imports and no references to outer-scope variables.
 */
export function syncLifeCoffee(doc: Document, url: URL) {
    const root = doc.querySelector<HTMLElement>('[data-coffee-log-root]');
    if (!root) return;
    const query = url.searchParams;
    const path = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;

    const statusTabs = [...root.querySelectorAll<HTMLAnchorElement>('[data-bean-status-tab]')];
    const requestedStatus = query.get('status')?.trim() || null;
    const matchedStatusTab = requestedStatus ? statusTabs.find((tab) => tab.dataset.beanStatusTab === requestedStatus) : undefined;
    const status = matchedStatusTab?.dataset.beanStatusTab || null;

    const processChips = [...root.querySelectorAll<HTMLAnchorElement>('[data-bean-process]')];
    const requestedProcess = query.get('process')?.trim() || null;
    const process = requestedProcess && processChips.some((chip) => chip.dataset.beanProcess === requestedProcess) ? requestedProcess : null;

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
        const value = tab.dataset.beanStatusTab ?? '';
        const active = value === (status ?? '');
        if (active && value) statusLabel = tab.dataset.beanStatusLabel || value.replaceAll('-', ' ');
        current(tab, active);
        tab.href = href({ status: value || null, process });
    }

    let processLabel: string | undefined;
    for (const chip of processChips) {
        const value = chip.dataset.beanProcess!;
        const active = process === value;
        if (active) processLabel = chip.dataset.beanProcessLabel || value;
        current(chip, active);
        chip.href = href({ status, process: active ? null : value });
    }

    const filters = root.querySelector<HTMLDetailsElement>('[data-coffee-filters]');
    if (filters) filters.open = Boolean(process);

    const summary = root.querySelector<HTMLElement>('[data-active-filters]');
    if (summary) {
        const activeLabels = [statusLabel, processLabel].filter(Boolean);
        summary.hidden = activeLabels.length === 0;
        const labelsEl = summary.querySelector('[data-active-filter-labels]');
        if (labelsEl) labelsEl.textContent = activeLabels.join(', ');
        const clearLink = summary.querySelector('a');
        if (clearLink) clearLink.href = path;
    }

    const rows = [...root.querySelectorAll<HTMLElement>('[data-bean-row]')];
    for (const row of rows) {
        const wrongStatus = status !== null && row.dataset.beanStatus !== status;
        const wrongProcess = process !== null && row.dataset.beanProcess !== process;
        row.hidden = wrongStatus || wrongProcess;
    }

    const empty = root.querySelector<HTMLElement>('[data-no-results]');
    if (empty) empty.hidden = !rows.length || rows.some((row) => !row.hidden);
}
