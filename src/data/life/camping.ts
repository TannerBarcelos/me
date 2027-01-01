import type { CampingData } from './types';

/**
 * Travel trailer camping log, camp rituals, and permanent trailer kit.
 * Add new trips to the top of `trips` with `status: 'favorite' | 'would-go-back' | 'planned'`.
 */
export const campingData: CampingData = {
    intro: 'Most weekends we get away, we hitch up the travel trailer and head for the coast or the Sierra. Long stretches of two-lane highway and zero cell signal are the whole point.',
    facts: [
        { label: 'Setup', value: 'Towable travel trailer' },
        { label: 'Home base', value: 'San Jose, CA' },
        { label: 'Go-to radius', value: '2–4 hours — coast & Sierra' },
        { label: 'Connectivity', value: 'Offline first' }
    ],
    trips: [
        {
            campground: 'Pfeiffer Big Sur State Park',
            region: 'Big Sur Coast, CA',
            dates: 'Oct 2025',
            status: 'favorite',
            site: 'Loop C · Site 118',
            summary: 'Redwoods along the Big Sur River, crisp 45°F mornings, and complete quiet once day-trippers leave Highway 1.',
            notes: [
                'Zero cell signal inside the park — download maps, booking confirmations, and trailer checklists before leaving Carmel.',
                'Approach turns near the lower loops are tight with low branches; take them slow with a spotter.',
                'Wood smoke settles into the canyon at dusk, and the river trail starts a five-minute walk from camp.'
            ]
        },
        {
            campground: 'Sunset State Beach',
            region: 'Monterey Bay, CA',
            dates: 'Aug 2025',
            status: 'would-go-back',
            site: 'Dunes Loop · Site 42',
            summary: 'Easy 75-minute tow from San Jose with wide back-in pads, dune trails straight to the surf, and reliable marine fog.',
            notes: [
                'Afternoon wind picks up around 2 p.m. — pull the awning in before heading down to the beach.',
                'Pack sweatshirts and a beanie even in August once the fog rolls back over the dunes.',
                'The dump station line builds quickly after 9:30 a.m. on Sunday; pack up early if heading straight home.'
            ]
        },
        {
            campground: 'Pinecrest Campground',
            region: 'Stanislaus National Forest, CA',
            dates: 'Jul 2025',
            status: 'favorite',
            site: 'Loop B · Site 64',
            summary: 'High-country pines at 5,600 feet, clear granite water, and the four-mile trail around Pinecrest Lake before the crowd wakes up.',
            notes: [
                'Summer weekends book out within seconds six months ahead on Recreation.gov.',
                'Heavy pine shade keeps the trailer cool all afternoon without needing shore power or A/C.',
                'Strict bear-box discipline — nothing scented stays out on the picnic table overnight.'
            ]
        },
        {
            campground: 'Pinnacles Campground',
            region: 'Pinnacles National Park, CA',
            dates: 'Apr 2025',
            status: 'would-go-back',
            site: 'Loop D · Site 91',
            summary: 'Spring wildflowers, talus caves, and wide-open desert skies less than two hours south of San Jose.',
            notes: [
                'Best visited in spring or late fall — summer valley heat clears 100°F by early afternoon.',
                'Pack headlamps with fresh batteries for Bear Gulch Cave and start the High Peaks loop early.',
                'Raccoons and coyotes make rounds through the loop right after dark; stow cooler latches and trash.'
            ]
        },
        {
            campground: 'Kirk Creek Campground',
            region: 'Southern Big Sur, CA',
            dates: 'Fall 2026',
            status: 'planned',
            site: 'Ocean bluff target',
            summary: 'Cliffside sites perched straight above the Pacific on Highway 1 — high on the list once reservations and coastal road status line up.',
            notes: [
                'Dry camping only with no hookups; top off fresh water and empty tanks before turning onto Highway 1.',
                'Length limits are strict on bluff pads — verify exact pad length and turn radius before booking.',
                'Exposed coastal wind means stove windscreens and extra layers are mandatory.'
            ]
        }
    ],
    rituals: [
        {
            title: 'Arrival checklist',
            body: 'Chock the wheels before touching the hitch, level side-to-side first, feel the tires and hubs for heat, then connect power and water in the same order every trip.'
        },
        {
            title: 'Morning camp coffee',
            body: 'Boil kettle water on the stove while the fog clears, hand-grind 16g on the Comandante, and press an AeroPress before looking at the day’s trail map.'
        },
        {
            title: 'Evening wind-down',
            body: 'Cook something simple in cast iron, clear food away before dusk, walk the campground loop once lanterns come on, and read a few chapters in print without a phone.'
        },
        {
            title: 'Teardown & walk-around',
            body: 'Work the teardown list line by line: latches, roof vents, stabilizers, chocks, breakaway cable, brake lights, and one slow walk around the whole rig before rolling out.'
        }
    ],
    kit: [
        {
            title: 'Leveling & hitch gear',
            body: 'Wheel chocks, curved leveling blocks, tongue jack pad, torque wrench for lug checks, and a headlamp that never leaves the front pass-through bin.'
        },
        {
            title: 'Offline manuals & docs',
            body: 'Printed registration, insurance, and trailer manual backed up on the phone so fuse maps and water-heater steps are always reachable with zero signal.'
        },
        {
            title: 'Camp kitchen',
            body: '10-inch cast iron skillet, stovetop kettle, AeroPress, Comandante hand grinder, one sharp chef’s knife, and biodegradable soap that rinses fast on limited tank water.'
        },
        {
            title: 'Power, water & spares',
            body: 'Surge protector with polarity check, 30-to-15-amp dogbone adapter, 50-foot drinking-water hose with inline carbon filter, extra fuses, and a basic socket set.'
        }
    ]
};
