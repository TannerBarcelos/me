import type { LifeNowData } from './types';

/**
 * Current personal snapshot for `/life/` (and `/webmcp.json`).
 * Swap `updated` and `snapshot` entries whenever seasons, bags, trips, or training blocks shift.
 */
export const lifeNow: LifeNowData = {
    updated: 'Apr 2026',
    headline: 'Coffee at home, trailer trips along the coast, steady training, and long novels.',
    intro: 'The off-the-clock side of the site: the home espresso bar, campgrounds worth booking again, how I stay healthy around a desk job, and what I am reading and listening to.',
    details: [
        { label: 'Based in', value: 'San Jose, CA' },
        { label: 'Mornings', value: 'Espresso & pour-over' },
        { label: 'Weekends', value: 'Coast & Sierra camp trips' }
    ],
    snapshot: [
        { label: 'Dialing in', value: 'Chromatic Gamut espresso & Sey washed Ethiopian filter' },
        { label: 'Next camp trip', value: 'Big Sur coast — trailer packed for a long weekend' },
        { label: 'Training block', value: '3x full-body strength + Zone 2 easy miles' },
        { label: 'Listening to', value: 'Nuclear War: A Scenario & weekly tech/history queues' }
    ]
};
