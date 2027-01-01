import type { LifeNowData } from './types';

/**
 * Current personal snapshot for `/life/` (and `/webmcp.json`).
 * Swap `updated` and `snapshot` entries whenever seasons, bags, trips, or training blocks shift.
 */
export const lifeNow: LifeNowData = {
    updated: 'Jan 2027',
    headline: 'Home espresso, trailer weekends, garage gym training, and long novels.',
    intro: 'The off-the-clock side of the site: the home coffee bar, travel trailer trips, garage gym training, and what I am reading, watching, and listening to.',
    details: [
        { label: 'Based in', value: 'San Jose, CA' },
        { label: 'Mornings', value: '5:30 AM · Garage gym & espresso' },
        { label: 'Weekends', value: 'NB19.8 trailer trips & BBQ' }
    ],
    snapshot: [
        { label: 'Dialing in', value: 'Chromatic Opus Blend & Big Mug House Blend on the Breville Barista Express + Niche Zero' },
        { label: 'On the nightstand', value: 'Lonesome Dove, Red Rising, and The Three-Body Problem' },
        { label: 'Training', value: 'Push / pull / legs 4x/week in the garage gym, daily walks, and Echo Bike intervals (5:30 AM wake)' },
        { label: 'Next camp trip', value: 'Planning the next run with the No Boundaries NB19.8 & Tahoe' },
        { label: 'Listening to', value: 'Shawn Ryan Show, Primary Technology, The Casual Criminalist, and Nuclear War: A Scenario' },
        { label: 'What I’m cooking', value: 'Cooking daily for the 2027 reset — simple high-protein meals and weekend BBQ' }
    ]
};
