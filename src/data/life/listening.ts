import type { ListeningData } from './types';

/**
 * Personal podcasts, favorite YouTube channels, and work-side engineering shows.
 * Audiobooks are pulled automatically on `/life/listening/` from `src/content/reads/` (`shelf: 'leisure'`, `medium: 'audiobook'`).
 */
export const listeningData: ListeningData = {
    intro: 'Podcasts, YouTube channels, and audiobooks fill morning walks, garage workouts, errands, and drives out of town. Most of my rotation is off-the-clock — long interviews, mysteries, storytelling, coffee, Bay Area sports, BBQ, and home gym builds — with a small engineering queue kept separate at the bottom.',
    podcasts: [
        {
            title: 'Shawn Ryan Show',
            host: 'Shawn Ryan',
            queue: 'interviews',
            cadence: 'Weekly · long-form',
            summary: 'Long-form, unhurried interviews spanning military, intelligence, current events, and personal stories.',
            url: 'https://shawnryanshow.com/'
        },
        {
            title: 'The Joe Rogan Experience',
            host: 'Joe Rogan',
            queue: 'interviews',
            cadence: 'Multiple / week',
            summary: 'Wide-ranging long-form conversations across comedy, sports, science, and culture — easy company on long drives.',
            url: 'https://www.joerogan.com/'
        },
        {
            title: 'The Casual Criminalist',
            host: 'Simon Whistler',
            queue: 'mystery',
            cadence: 'Weekly',
            summary: 'Cold-read true crime stories delivered with dry commentary and thorough research.',
            url: 'https://www.youtube.com/@TheCasualCriminalist'
        },
        {
            title: 'Decoding the Unknown',
            host: 'Simon Whistler',
            queue: 'mystery',
            cadence: 'Weekly',
            summary: 'Deep dives into unsolved mysteries, strange historical events, and conspiracy lore through a skeptical lens.',
            url: 'https://www.youtube.com/@decodingtheunknown2373'
        },
        {
            title: 'MrBallen Podcast',
            host: 'John Allen (MrBallen)',
            queue: 'storytelling',
            cadence: 'Twice weekly',
            summary: 'Tightly told stories of the strange, dark, and mysterious that fly by on daily walks.',
            url: 'https://ballenstudios.com/'
        },
        {
            title: 'Primary Technology',
            host: 'Stephen Robles & Jason Aten',
            queue: 'tech',
            cadence: 'Weekly',
            summary: 'Weekly check-in on Apple hardware, software, AI tools, and personal tech without getting bogged down.',
            url: 'https://primarytech.fm/'
        }
    ],
    youtube: [
        {
            title: 'Artisti Coffee Roasters',
            topic: 'coffee',
            summary: 'Practical espresso dial-in guides, grinder comparisons, and home bar workflow tips.',
            url: 'https://www.youtube.com/@ArtistiCoffeeRoasters'
        },
        {
            title: 'The Krueg Show',
            topic: 'sports',
            summary: 'Bay Area and 49ers sports talk, roster breakdowns, and game-week coverage.',
            url: 'https://www.youtube.com/@TheKruegShow'
        },
        {
            title: 'Ridddle',
            topic: 'mystery',
            summary: 'Space, science, and strange-world explainers built around big what-if questions.',
            url: 'https://www.youtube.com/@ridddlen'
        },
        {
            title: 'The Mystorian',
            topic: 'history',
            summary: 'Story-driven historical deep dives and lesser-known chapters from the past.',
            url: 'https://www.youtube.com/@the_mystorian'
        },
        {
            title: 'The Why Files',
            topic: 'mystery',
            summary: 'Long-form storytelling through mysteries, folklore, and unexplained claims — followed by what actually holds up.',
            url: 'https://www.youtube.com/@TheWhyFiles'
        },
        {
            title: 'Meat Church BBQ',
            topic: 'cooking',
            summary: 'Straightforward smoking and grilling recipes for weekend BBQ and cooking at home.',
            url: 'https://www.youtube.com/@MeatChurchBBQ'
        },
        {
            title: 'Garage Gym Reviews',
            topic: 'health',
            summary: 'Hands-on testing and honest reviews of home gym racks, benches, bikes, and attachments.',
            url: 'https://www.youtube.com/@GarageGymReviews'
        },
        {
            title: 'Nick Bare',
            topic: 'health',
            summary: 'Hybrid training vlogs mixing strength work, endurance running, and daily discipline.',
            url: 'https://www.youtube.com/@nickbarefitness'
        }
    ],
    workPodcasts: [
        {
            title: 'Syntax.fm',
            host: 'Wes Bos, Scott Tolinski & CJ Reynolds',
            queue: 'tech',
            cadence: 'Twice weekly',
            summary: 'Practical web development, TypeScript, CSS, and frontend tooling from builders still shipping every week.',
            url: 'https://syntax.fm/'
        },
        {
            title: 'The Pragmatic Engineer',
            host: 'Gergely Orosz',
            queue: 'tech',
            cadence: 'Weekly',
            summary: 'Engineering leadership, systems architecture, and how real product teams operate across startups and big tech.',
            url: 'https://pragmaticpodcast.com/'
        },
        {
            title: 'The Stack Overflow Podcast',
            host: 'Stack Overflow',
            queue: 'tech',
            cadence: 'Weekly',
            summary: 'Conversations with engineers and leaders across software architecture, developer tools, and AI.',
            url: 'https://stackoverflow.blog/podcast/'
        }
    ]
};
