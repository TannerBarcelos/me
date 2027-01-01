import type { CampingData } from './types';

/**
 * Travel trailer camping log, camp rituals, and permanent trailer kit.
 * Add new trips to the top of `trips` with `status: 'favorite' | 'would-go-back' | 'planned'`.
 */
export const campingData: CampingData = {
    intro: 'When we want a weekend out of town, we hitch the 2021 Forest River No Boundaries NB19.8 to the Tahoe and head for Bay Area parks, redwoods, or the coast. Cooking outdoors, making camp coffee, and sitting by the fire with little or no cell service is the whole point.',
    facts: [
        { label: 'Trailer', value: '2021 Forest River No Boundaries NB19.8, Rogue River Edition' },
        { label: 'Tow vehicle', value: '2017 Chevy Tahoe LT 5.3L V8' },
        { label: 'Key upgrade', value: 'Weight-distribution hitch' },
        { label: 'Never without', value: 'Camp coffee, fire pit & outdoor cook kit' }
    ],
    trips: [
        {
            campground: 'Del Valle Regional Park',
            region: 'Livermore, CA',
            dates: 'Oct 2026',
            status: 'favorite',
            site: 'Sites 080–081',
            summary:
                'Returned to Del Valle for a fall weekend across sites 080–081 — an easy tow from San Jose with quiet hills, lake views, and crisp October nights.',
            notes: [
                'First trip back after our Sep 2025 stay at Site 034 — and an ideal shakedown run right after picking up the 2021 NB19.8 in October 2026.',
                'Short tow from home makes it easy to pull in before dark and settle straight into camp.',
                'Cool autumn evenings are ideal for the fire pit and cooking dinner outside on the two-burner stove.'
            ]
        },
        {
            campground: 'Harbor Village RV Park',
            region: 'Half Moon Bay, CA',
            dates: 'Jul 2026',
            status: 'would-go-back',
            summary:
                'Coastal summer getaway right next to Pillar Point Harbor — cool ocean air when the South Bay heats up, with easy access to the harbor and coastal trail.',
            notes: [
                'Pack layers even in July once the marine fog settles over Half Moon Bay.',
                'Bringing bikes on the 4-bike hitch rack makes getting around the harbor and coastal path effortless.'
            ]
        },
        {
            campground: 'Cotillion Gardens RV Park',
            region: 'Felton, CA',
            dates: 'Apr 2026',
            status: 'would-go-back',
            site: 'Site T4',
            summary: 'Tucked under Santa Cruz Mountains redwoods in Felton, minutes from Henry Cowell and a quick trip over Highway 17 from San Jose.',
            notes: [
                'Tall redwood shade keeps the site cool and quiet throughout the weekend.',
                'Weight-distribution hitch earns its keep climbing and descending Highway 17 into the redwoods.'
            ]
        },
        {
            campground: 'Uvas Canyon County Park',
            region: 'Morgan Hill, CA',
            dates: 'Apr 2026',
            status: 'would-go-back',
            site: 'Site 18',
            summary: 'Spring creekside weekend close to home in the eastern Santa Cruz Mountains, with waterfall trails starting right from camp.',
            notes: [
                'April is prime time for the canyon trails while the creeks and waterfalls are running.',
                'Cell service drops out heading up the canyon — keep bookings and setup checklists offline before turning off the main road.'
            ]
        },
        {
            campground: 'Casa de Fruta RV Park',
            region: 'Hollister, CA',
            dates: 'Oct 2025',
            status: 'would-go-back',
            summary:
                'Easy early-fall weekend off Pacheco Pass — straightforward drive, full hookups, and low-stress setup.',
            notes: [
                'Simple route and level pads make it an easy weekend trip when you just want to get outside.',
                'Good spot to dial in the outdoor kitchen flow and camp pour-over routine.'
            ]
        },
        {
            campground: 'Del Valle Regional Park',
            region: 'Livermore, CA',
            dates: 'Sep 2025',
            status: 'would-go-back',
            site: 'Site 034',
            summary:
                'Late-summer weekend in the East Bay hills — close enough to San Jose for an easy Friday evening arrival and a full weekend outside.',
            notes: [
                'Easy drive from the South Bay with quiet evenings and trails around the reservoir.',
                'Good enough stay that Del Valle became a repeat favorite the next fall.'
            ]
        }
    ],
    rituals: [
        {
            title: 'Hitch & wheel-chock arrival',
            body: 'Wheel chocks go down before touching the weight-distribution hitch, followed by leveling and hookups in the same order every trip — the offline checklist habit that led directly to building RoamReady.'
        },
        {
            title: 'Morning camp coffee',
            body: 'Boil water on the Coleman two-burner in the Sea to Summit Frontier 1.1L kettle, hand-grind beans from the AirScape canister with the COLETTI Crag, and pour a Vandroop V60 while camp is still quiet.'
        },
        {
            title: 'Cooking outdoors',
            body: 'Set up the Mountain Summit Gear roll-top table outside with the Coleman Triton stove and Stanley Wildfare Go cook set so breakfast and dinner stay in the open air.'
        },
        {
            title: 'Fire pit evenings',
            body: 'Phones stay put away after dusk — a good fire pit, cool night air, and an unhurried teardown walk-around the next morning.'
        }
    ],
    kit: [
        {
            title: 'Hitch, chocks & bikes',
            body: 'Weight-distribution hitch for steady towing behind the 2017 Chevy Tahoe LT 5.3L V8, heavy-duty wheel chocks, and a 4-bike hitch rack for campground loops and coastal paths.'
        },
        {
            title: 'Outdoor kitchen',
            body: 'Coleman Triton 2-burner stove, Mountain Summit Gear roll-top table, and Stanley Wildfare Go cook set — everything needed to cook outdoors without crowding the trailer.'
        },
        {
            title: 'Camp coffee kit',
            body: 'Vandroop collapsible dripper, COLETTI Crag hand grinder, Sea to Summit Frontier 1.1L kettle, and an AirScape canister to keep whole beans fresh all weekend.'
        },
        {
            title: 'Fire pit & offline docs',
            body: 'Fire pit essentials, camp chairs, hookup basics, and offline manuals, bookings, and setup checklists saved on-device in RoamReady.'
        }
    ]
};
