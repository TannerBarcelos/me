import type { ListeningData } from './types';

/**
 * Podcast queues and albums in steady rotation.
 * Audiobooks are pulled automatically on `/life/listening/` from `src/content/reads/` (`shelf: 'leisure'`, `medium: 'audiobook'`).
 */
export const listeningData: ListeningData = {
    intro: 'Podcasts and audiobooks fill morning walks, errands, and the drive down Highway 101 toward the coast. I keep separate mental queues depending on whether I want engineering depth, long-form history, or something lighter.',
    podcasts: [
        {
            title: 'Latent Space',
            host: 'swyx & Alessio',
            queue: 'tech',
            cadence: 'Weekly',
            summary: 'Practical conversations with AI engineers shipping models, evals, and agent harnesses in production.',
            url: 'https://www.latent.space/podcast'
        },
        {
            title: 'Accidental Tech Podcast',
            host: 'Marco Arment, Casey Liss & John Siracusa',
            queue: 'tech',
            cadence: 'Weekly',
            summary: 'Long-running weekly check-in on Apple platforms, Swift, hardware trade-offs, and software craft.',
            url: 'https://atp.fm/'
        },
        {
            title: 'Hardcore History',
            host: 'Dan Carlin',
            queue: 'history',
            cadence: 'Occasional · 4+ hrs',
            summary: 'Multi-hour narrative deep dives built for long towing drives through the Central Valley or up into the Sierra.',
            url: 'https://www.dancarlin.com/hardcore-history-series/'
        },
        {
            title: 'The Rest Is History',
            host: 'Tom Holland & Dominic Sandbrook',
            queue: 'history',
            cadence: 'Twice weekly',
            summary: 'Sharp, funny, well-researched history series that stay engaging in easy 45-minute episodes.',
            url: 'https://therestishistory.com/'
        },
        {
            title: 'Stronger By Science',
            host: 'Greg Nuckols & Eric Trexler',
            queue: 'health',
            cadence: 'Biweekly',
            summary: 'Evidence-based strength and nutrition breakdowns without supplement hype or fear-mongering.',
            url: 'https://www.strongerbyscience.com/podcast/'
        },
        {
            title: 'The Coffee Podcast',
            host: 'Jesse Hartman',
            queue: 'coffee',
            cadence: 'Weekly',
            summary: 'Thoughtful conversations with roasters, green buyers, and cafe owners on sourcing, water, and craft.',
            url: 'https://thecoffeepodcast.org/'
        },
        {
            title: '99% Invisible',
            host: 'Roman Mars',
            queue: 'storytelling',
            cadence: 'Weekly',
            summary: 'Crisply produced stories about everyday design, architecture, and infrastructure hiding in plain sight.',
            url: 'https://99percentinvisible.org/'
        }
    ],
    rotation: [
        {
            title: 'In Rainbows',
            artist: 'Radiohead',
            note: 'Late-evening focus record when writing specs or refactoring',
            url: 'https://www.radiohead.com/'
        },
        {
            title: 'Live at Sydney Opera House',
            artist: 'Khruangbin',
            note: 'Unhurried weekend morning coffee music',
            url: 'https://www.khruangbin.com/'
        },
        {
            title: 'A Deeper Understanding',
            artist: 'The War on Drugs',
            note: 'Default highway-driving album heading down toward Big Sur',
            url: 'https://www.thewarondrugs.net/'
        },
        {
            title: 'Kind of Blue',
            artist: 'Miles Davis',
            note: 'Cooking dinner or dialing in a quiet Sunday pour-over',
            url: 'https://www.milesdavis.com/'
        },
        {
            title: 'Bon Iver, Bon Iver',
            artist: 'Bon Iver',
            note: 'Early camp mornings in the trees before the loop wakes up',
            url: 'https://boniver.org/'
        }
    ]
};
