import type { ActivityDay, ActivityDayKind, PublicTrainingStats } from '../data/life/types';

export const DAY_KIND_LABEL: Record<ActivityDayKind, string> = {
    rest: 'Rest',
    strength: 'Lifting',
    cardio: 'Cardio',
    both: 'Lifting & cardio'
};

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
});

function formatShortDate(isoDate: string): string {
    return shortDateFormatter.format(new Date(`${isoDate}T00:00:00Z`));
}

export type TrainingViewModel = {
    sourceStatus: string;
    volumeValue: string;
    secondaryLabel: string;
    secondaryValue: string;
    streakValue: string;
    activeValue: string;
    activeDays: number;
    dateRangeLabel: string;
    gridAriaLabel: string;
};

export function formatTrainingViewModel(stats: PublicTrainingStats): TrainingViewModel {
    const activeDays = stats.days.filter((day) => day.kind !== 'rest').length;
    const sourceStatus =
        stats.source === 'fallback'
            ? 'Sample snapshot · connects to Hevy & Strava'
            : stats.sources.hevy && stats.sources.strava
              ? 'Hevy + Strava'
              : stats.sources.hevy
                ? 'Hevy'
                : 'Strava';

    const firstDay = stats.days[0]?.date;
    const lastDay = stats.days[stats.days.length - 1]?.date;
    const dateRangeLabel = firstDay && lastDay ? `${formatShortDate(firstDay)} – ${formatShortDate(lastDay)}` : 'Last 12 weeks';

    const hevyOnly = stats.sources.hevy && !stats.sources.strava;

    return {
        sourceStatus,
        volumeValue: `${stats.weeklyVolumeLbs.toLocaleString('en-US')} lb · ${stats.weeklySets} ${stats.weeklySets === 1 ? 'set' : 'sets'}`,
        secondaryLabel: hevyOnly ? 'Sessions (7d)' : 'Miles this year',
        secondaryValue: hevyOnly
            ? `${stats.weeklySessions} ${stats.weeklySessions === 1 ? 'session' : 'sessions'}`
            : `${stats.milesThisYear.toFixed(1)} mi`,
        streakValue: `${stats.workoutStreakDays} ${stats.workoutStreakDays === 1 ? 'day' : 'days'} · ${stats.workoutStreakWeeks} ${stats.workoutStreakWeeks === 1 ? 'wk' : 'wks'}`,
        activeValue: `${activeDays} / ${stats.days.length}`,
        activeDays,
        dateRangeLabel,
        gridAriaLabel: `12-week training activity grid (${dateRangeLabel}): ${activeDays} of ${stats.days.length} active days`
    };
}

export function formatDayTitle(day: ActivityDay): string {
    return `${day.date} · ${DAY_KIND_LABEL[day.kind]}`;
}

export function isPublicTrainingStats(value: unknown): value is PublicTrainingStats {
    if (!value || typeof value !== 'object') return false;
    const candidate = value as Record<string, unknown>;
    if (candidate.source !== 'live' && candidate.source !== 'fallback') return false;
    if (!candidate.sources || typeof candidate.sources !== 'object') return false;
    const sources = candidate.sources as Record<string, unknown>;
    if (typeof sources.hevy !== 'boolean' || typeof sources.strava !== 'boolean') return false;
    if (
        typeof candidate.updatedAt !== 'string' ||
        typeof candidate.weeklyVolumeLbs !== 'number' ||
        typeof candidate.weeklySets !== 'number' ||
        typeof candidate.weeklySessions !== 'number' ||
        typeof candidate.milesThisYear !== 'number' ||
        typeof candidate.workoutStreakDays !== 'number' ||
        typeof candidate.workoutStreakWeeks !== 'number' ||
        !Array.isArray(candidate.days)
    ) {
        return false;
    }

    return candidate.days.every((day) => {
        if (!day || typeof day !== 'object') return false;
        const item = day as Record<string, unknown>;
        return (
            typeof item.date === 'string' &&
            (item.kind === 'rest' || item.kind === 'strength' || item.kind === 'cardio' || item.kind === 'both')
        );
    });
}

/**
 * Hydrates the `/life/health/` training summary and 12-week grid from `/api/workouts`
 * without using `innerHTML`.
 */
export function applyTrainingStats(doc: Document, stats: PublicTrainingStats): boolean {
    const grid = doc.querySelector<HTMLElement>('[data-health-grid]');
    if (!grid) return false;

    const vm = formatTrainingViewModel(stats);

    const setText = (selector: string, text: string) => {
        const el = doc.querySelector<HTMLElement>(selector);
        if (el) el.textContent = text;
    };

    setText('[data-health-source]', vm.sourceStatus);
    setText('[data-health-metric="volume"]', vm.volumeValue);
    setText('[data-health-metric-label="secondary"]', vm.secondaryLabel);
    setText('[data-health-metric="secondary"]', vm.secondaryValue);
    setText('[data-health-metric="streak"]', vm.streakValue);
    setText('[data-health-metric="active"]', vm.activeValue);
    setText('[data-health-range]', vm.dateRangeLabel);

    grid.setAttribute('aria-label', vm.gridAriaLabel);

    const existingCells = [...grid.querySelectorAll<HTMLElement>('.health-cell')];
    if (existingCells.length === stats.days.length) {
        for (let i = 0; i < stats.days.length; i += 1) {
            const day = stats.days[i];
            const cell = existingCells[i];
            cell.dataset.dayKind = day.kind;
            cell.title = formatDayTitle(day);
        }
    } else {
        const fragment = doc.createDocumentFragment();
        for (const day of stats.days) {
            const cell = doc.createElement('span');
            cell.className = 'health-cell';
            cell.dataset.dayKind = day.kind;
            cell.title = formatDayTitle(day);
            fragment.appendChild(cell);
        }
        grid.replaceChildren(fragment);
    }

    return true;
}
