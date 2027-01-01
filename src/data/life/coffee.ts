import type { CoffeeData } from './types';

/**
 * Home espresso bar, dialed-in recipes, bean log, and standout cafes.
 * Add or rotate bags in `beans` by switching `status` between 'in-rotation', 'favorite', and 'archive'.
 */
export const coffeeData: CoffeeData = {
    intro: 'Mornings start at the bar before I open a laptop. Most weekdays are a straight espresso or a cortado; weekends slow down for washed filter coffee, and trailer trips get an AeroPress that packs flat and needs no outlet.',
    facts: [
        { label: 'Daily driver', value: 'Espresso & cortados' },
        { label: 'Filter brew', value: 'Hario V60 02' },
        { label: 'Roast lean', value: 'Light to medium, washed & honey' },
        { label: 'Water', value: 'Filtered, remineralized for balance' }
    ],
    gear: [
        {
            name: 'Profitec Pro 600',
            category: 'espresso',
            role: 'Dual-boiler espresso & steam',
            summary: 'PID-controlled dual boiler that holds brew temperature steady and steams milk at the same time without temperature surfing.',
            notes: [
                'Runs on a smart plug scheduled 20 minutes before my alarm so the group head is thoroughly warm by 6:30 a.m.',
                'Set to 93°C for everyday espresso blends and bumped to 94°C when pulling lighter washed single origins.',
                'Quick flush and wipe right after every shot keeps maintenance simple between backflushes.'
            ]
        },
        {
            name: 'DF64 Gen 2',
            category: 'grinder',
            role: '64mm flat-burr single-dose grinder',
            summary: 'Low-retention flat-burr grinder that switches cleanly between morning espresso and weekend pour-over without wasting beans.',
            notes: [
                'One light mist of water (RDT) before grinding keeps static and clumping to almost zero.',
                'Dials back to the exact espresso mark reliably after grinding coarse for V60 or AeroPress.',
                'Flat burrs keep fruit clarity and acidity clean on washed East African and Central American coffees.'
            ]
        },
        {
            name: 'Hario V60 02 (Ceramic)',
            category: 'pour-over',
            role: 'Weekend single-cup filter',
            summary: 'Simple, fast-draining cone dripper for slow mornings when a full mug beats a two-ounce shot.',
            notes: [
                'Always rinse the paper filter with hot tap or kettle water to preheat the ceramic walls.',
                'Cafec Abaca filters drain more evenly than standard tabbed papers and rarely stall on dense Ethiopian coffees.'
            ]
        },
        {
            name: 'Fellow Stagg EKG',
            category: 'kettle',
            role: 'Gooseneck electric kettle',
            summary: 'Slow, predictable pour rate with hold mode so bloom and second-pour temperatures never drift.',
            notes: [
                'Lives at 96°C for light-roast pour-overs and drops to 93°C for darker or natural-process bags.',
                'Restricted spout keeps agitation low without having to baby the wrist.'
            ]
        },
        {
            name: 'Acaia Lunar',
            category: 'scale',
            role: 'Espresso & pour-over scale',
            summary: 'Water-resistant scale with auto-tare and auto-start timer that fits cleanly on the espresso drip tray.',
            notes: [
                'Auto-start on first drip keeps the morning workflow quiet — dose, pull, watch yield and time without touching extra buttons.',
                'Doubles as the pour-over scale on weekends so one tool stays on the counter.'
            ]
        },
        {
            name: 'AeroPress + Comandante C40',
            category: 'camp',
            role: 'Travel trailer & road-trip kit',
            summary: 'Unbreakable manual setup that stays packed for coast and Sierra weekends where there is no shore power.',
            notes: [
                'Rinses clean with a splash from the kettle, which matters when conserving gray-tank water at dry campsites.',
                'Comandante clicks stay repeatable trip to trip — 22 clicks is the reliable AeroPress baseline.'
            ]
        }
    ],
    recipes: [
        {
            name: 'Everyday espresso',
            method: 'espresso',
            specs: '18g → 38g · 28s · 93°C',
            summary: 'Balanced 1:2.1 baseline for medium-light blends and forgiving single origins, served straight or cut with warm milk.',
            steps: [
                'Weigh 18g whole beans, give one light RDT mist, and grind directly into the dosing cup.',
                'Distribute with a WDT tool to break clumps, tap once on the mat, and tamp level to full compression.',
                'Pull for 27–30 seconds targeting 38g out; grind finer if it runs sour and thin, coarser if the finish dries out.'
            ]
        },
        {
            name: 'Single-cup V60',
            method: 'pour-over',
            specs: '15g → 250g · 2:45 · 96°C',
            summary: 'Clean, high-clarity 1:16.7 cup built around a steady bloom and two calm concentric pours.',
            steps: [
                'Rinse the filter thoroughly with hot water, add 15g medium-fine coffee, and make a shallow well in the center.',
                'Pour 45g water to saturate the bed, give a gentle swirl, and let it bloom until 0:40.',
                'Pour smoothly to 150g by 1:15, pause briefly, then finish to 250g by 1:45 with a small final swirl to level the bed.'
            ]
        },
        {
            name: 'Afternoon iced cortado',
            method: 'daily-driver',
            specs: '18g → 36g · 27s · 90g milk',
            summary: 'Warm San Jose afternoon staple: syrupy 1:2 shot cooled fast over one large ice cube and cold milk.',
            steps: [
                'Drop one large clear cube into a Gibraltar glass and pour 90g cold whole milk or barista oat milk.',
                'Pull an 18g → 36g shot straight into a chilled pitcher so the espresso does not melt half the ice on contact.',
                'Pour the shot over the milk, stir once, and drink before dilution catches up.'
            ]
        },
        {
            name: 'Camp AeroPress',
            method: 'camp',
            specs: '16g → 240g · 2:00 · 94°C',
            summary: 'No-scale-required fallback for cold mornings in the trailer; clean body with almost zero cleanup.',
            steps: [
                'Boil water on the camp stove, let it sit off the flame for 45 seconds, and grind 16g at 22 clicks on the Comandante.',
                'Brew upright with one paper filter: pour 240g water, stir gently for five seconds, and insert the plunger slightly to hold the seal.',
                'At 1:30, press slowly for 30 seconds directly into an insulated mug and pop the puck straight into the trash.'
            ]
        }
    ],
    beans: [
        {
            roaster: 'Chromatic Coffee',
            coffee: 'Gamut Espresso',
            origin: 'Colombia & Ethiopia blend',
            process: 'washed',
            status: 'in-rotation',
            tastingNotes: ['dark chocolate', 'candied orange', 'caramel'],
            summary: 'San Jose local staple that pulls reliably every morning and holds its sweetness through milk without tasting roasty.',
            url: 'https://www.chromaticcoffee.com/'
        },
        {
            roaster: 'Sey Coffee',
            coffee: 'Worka Sakaro',
            origin: 'Gedeb, Ethiopia',
            process: 'washed',
            status: 'in-rotation',
            tastingNotes: ['white peach', 'jasmine', 'bergamot'],
            summary: 'Bright, tea-like weekend pour-over that rewards resting two full weeks off roast and pushing water temperature to 96°C.',
            url: 'https://www.seycoffee.com/'
        },
        {
            roaster: 'Verve Coffee Roasters',
            coffee: 'Las Lajas Perla Negra',
            origin: 'Central Valley, Costa Rica',
            process: 'honey',
            status: 'in-rotation',
            tastingNotes: ['brown sugar', 'ripe plum', 'toasted almond'],
            summary: 'Syrupy black-honey lot from just over Highway 17; works equally well as a sweet 1:2.2 espresso or an easy camp AeroPress.',
            url: 'https://www.vervecoffee.com/'
        },
        {
            roaster: 'Moonwake Coffee Roasters',
            coffee: 'Volcan Azul',
            origin: 'West Valley, Costa Rica',
            process: 'honey',
            status: 'favorite',
            tastingNotes: ['apricot', 'honeycomb', 'black tea'],
            summary: 'Standout San Jose roaster doing crisp, light-hand roasting; clean sweetness from the first sip down to room temperature.',
            url: 'https://moonwakecoffeeroasters.com/'
        },
        {
            roaster: 'Verve Coffee Roasters',
            coffee: 'Sermon',
            origin: 'Ethiopia & Colombia',
            process: 'natural',
            status: 'favorite',
            tastingNotes: ['blueberry pie', 'cocoa', 'pecan'],
            summary: 'My go-to bag whenever I want berry-forward natural espresso that still dials in cleanly without finicky channeling.',
            url: 'https://www.vervecoffee.com/'
        },
        {
            roaster: 'Cat & Cloud Coffee',
            coffee: 'The Answer',
            origin: 'Brazil, Ethiopia & Colombia',
            process: 'natural',
            status: 'favorite',
            tastingNotes: ['milk chocolate', 'berry jam', 'hazelnut'],
            summary: 'Approachable Santa Cruz blend that keeps guests happy in cortados and pulls thick, forgiving shots straight.',
            url: 'https://catandcloud.com/'
        },
        {
            roaster: 'Black & White Coffee Roasters',
            coffee: 'El Paraíso Thermal Shock',
            origin: 'Cauca, Colombia',
            process: 'anaerobic',
            status: 'archive',
            tastingNotes: ['tropical punch', 'hibiscus', 'cinnamon'],
            summary: 'Wild, aromatic change-of-pace bag for slow Sunday pour-overs — fun for half a pound, though washed lots always pull me back.',
            url: 'https://www.blackwhiteroasters.com/'
        },
        {
            roaster: 'Sightglass Coffee',
            coffee: "Owl's Howl",
            origin: 'Guatemala & Ethiopia',
            process: 'washed',
            status: 'archive',
            tastingNotes: ['bittersweet cocoa', 'toasted walnut', 'meyer lemon'],
            summary: 'Classic Bay Area espresso profile with a crisp citrus snap; a solid reset whenever a bag of wild naturals wears out its welcome.',
            url: 'https://sightglasscoffee.com/'
        }
    ],
    cafes: [
        {
            name: 'Chromatic Coffee',
            location: 'San Jose, CA',
            order: 'Cortado or single-origin espresso at the Lincoln Ave cafe',
            url: 'https://www.chromaticcoffee.com/'
        },
        {
            name: 'Moonwake Coffee Roasters',
            location: 'San Jose, CA',
            order: 'Hand-poured washed or honey filter flight',
            url: 'https://moonwakecoffeeroasters.com/'
        },
        {
            name: 'Academic Coffee',
            location: 'Downtown San Jose, CA',
            order: 'Double espresso or seasonal batch brew',
            url: 'https://www.academiccoffee.com/'
        },
        {
            name: 'Verve Coffee Roasters',
            location: 'Santa Cruz, CA',
            order: 'Gibraltar on the way to the coast over Highway 17',
            url: 'https://www.vervecoffee.com/'
        },
        {
            name: 'Cat & Cloud Coffee',
            location: 'Santa Cruz, CA',
            order: 'The Answer as a cortado before a beach walk',
            url: 'https://catandcloud.com/'
        },
        {
            name: 'Saint Frank Coffee',
            location: 'San Francisco, CA',
            order: 'Washed Central American pour-over on Polk Street',
            url: 'https://www.saintfrankcoffee.com/'
        }
    ]
};
