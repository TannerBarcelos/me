import type { CoffeeData } from './types';

/**
 * Home coffee bar, dialed-in recipes, bean log, and favorite South Bay cafes.
 * Add or rotate bags in `beans` by switching `status` between 'in-rotation', 'favorite', and 'archive'.
 */
export const coffeeData: CoffeeData = {
    intro: 'Mornings start at the coffee bar before I open a laptop — usually a latte or cortado pulled on the Breville Barista Express and Niche Zero, or a Hario V60 pour-over when I want a full mug. I lean toward medium, chocolatey roasts at home and keep a manual pour-over kit packed for trailer trips.',
    facts: [
        { label: 'Daily driver', value: 'Latte, cortado & V60' },
        { label: 'Machine & grinder', value: 'Breville Barista Express + Niche Zero' },
        { label: 'Roast lean', value: 'Medium, chocolatey' },
        { label: 'Camp brew', value: 'Vandroop V60 + COLETTI Crag' }
    ],
    gear: [
        {
            name: 'Breville Barista Express',
            category: 'espresso',
            role: 'Espresso machine & steam wand',
            summary:
                'Dependable daily machine for morning lattes and cortados — handles brewing through a 54mm group head and milk steaming while the Niche Zero takes over all grinding.',
            notes: [
                'Paired with a 54mm bottomless portafilter and puck screen to make shot diagnostics and group cleanup simple.',
                'Steams milk in a Fellow Eddy pitcher for everyday cortados and lattes, followed by a quick steam-wand purge and wipe.',
                'Warming the portafilter with a blank flush before pulling keeps brew temperature steady on the first shot of the day.'
            ]
        },
        {
            name: 'Niche Zero (white)',
            category: 'grinder',
            role: 'Single-dose conical burr grinder',
            summary:
                'Low-retention single-dose conical burr grinder that brings out chocolatey body in medium roasts and moves cleanly between 54mm espresso and V60 filter.',
            notes: [
                'Conical burrs suit medium, chocolatey roasts well for milk drinks and balanced straight shots.',
                'Single-dosed with a light RDT mist into the Subminimal Subscale cup so retention stays close to zero.',
                'Stepless dial returns reliably to the espresso mark after switching coarse for morning pour-overs.'
            ]
        },
        {
            name: 'Normcore 54mm prep kit',
            category: 'espresso',
            role: 'Puck prep & extraction',
            summary:
                'Complete 54mm espresso workflow anchored by Normcore prep tools alongside Subminimal accessories, a compact timer scale, knock box, and Fellow Eddy pitcher.',
            notes: [
                'Normcore 54mm setup: 54mm bottomless portafilter, V4 spring-calibrated tamper, tamping station, dosing funnel, puck screen, RDT spray bottle, and barista brush.',
                'Dosing & distribution: Subminimal Flick WDT tool and Subscale dosing cup, paired with a mini coffee scale with timer on the drip tray.',
                'Cleanup & milk: IAOSEN knock box for spent pucks and a Fellow Eddy frothing pitcher for latte and cortado microfoam.'
            ]
        },
        {
            name: 'Hario V60 & Greater Goods Morning Bloom',
            category: 'pour-over',
            role: 'Filter coffee & gooseneck kettle',
            summary:
                'Simple manual pour-over setup for mornings when a full brewed cup sounds better than espresso — a Hario V60 dripper paired with a Greater Goods Morning Bloom Gooseneck Kettle (model 0449, a gift).',
            notes: [
                'Greater Goods Morning Bloom Gooseneck Kettle (model 0449) was a gift and delivers a calm, controlled pour rate.',
                'Pre-rinse the V60 paper filter thoroughly with hot water from the kettle to warm the dripper and rinse out paper taste.',
                'Ground fresh on the Niche Zero at a medium-fine filter setting for an even extraction and sweet finish.'
            ]
        },
        {
            name: 'Shahoo farmhouse sideboard & quick-cup bar',
            category: 'daily-driver',
            role: 'Home coffee bar setup',
            summary:
                'Dedicated coffee bar built on a Shahoo farmhouse sideboard, with a Keurig on a Mind Reader drawer base for fast cups and Monin syrups stocked for flavored lattes.',
            notes: [
                'Shahoo farmhouse sideboard holds the Barista Express, Niche Zero, kettle, and prep tools together with cabinet storage underneath.',
                'Keurig set on a Mind Reader drawer base handles quick single cups when mornings are rushed or guests drop by.',
                'Monin syrups on the bar: sugar-free vanilla and spiced brown sugar for easy flavored lattes.'
            ]
        },
        {
            name: 'Camp coffee kit',
            category: 'camp',
            role: 'Trailer & backcountry pour-over',
            summary: 'Manual pour-over kit packed for trailer trips so mornings at camp start with freshly ground coffee without needing shore power.',
            notes: [
                'Vandroop collapsible dripper packs flat alongside a COLETTI Crag hand grinder in the camp kitchen bin.',
                'Sea to Summit Frontier 1.1L kettle heats fast on the two-burner camp stove and stows cleanly.',
                'Whole beans ride in an AirScape canister to keep oxygen out over multi-day trips.'
            ]
        }
    ],
    recipes: [
        {
            name: 'Daily latte & cortado baseline',
            method: 'espresso',
            specs: '18g → 36g · ~28s · 54mm',
            summary:
                'Everyday 1:2 espresso baseline tuned for the Breville Barista Express 54mm basket, Niche Zero, and medium chocolatey roasts — finished as a cortado or latte, with optional Monin sugar-free vanilla or spiced brown sugar.',
            steps: [
                'Weigh 18g beans in the Subminimal Subscale dosing cup, give a light RDT mist, and single-dose through the Niche Zero.',
                'Attach the Normcore dosing funnel, rake with the Subminimal Flick WDT, tamp level with the V4 spring-calibrated tamper, and top with the puck screen.',
                'Pull on the Barista Express targeting ~36g out in 26–30 seconds using the mini timer scale.',
                'Steam milk in the Fellow Eddy pitcher — compact microfoam for a cortado, or stretched further for a latte over optional Monin sugar-free vanilla or spiced brown sugar.'
            ]
        },
        {
            name: 'Hario V60 pour-over',
            method: 'pour-over',
            specs: '15g → 250g · ~2:45 · 94°C',
            summary:
                'Balanced 1:16.7 single-cup V60 brewed with the Greater Goods Morning Bloom gooseneck kettle and Niche Zero, keeping medium-roast chocolate sweetness clean.',
            steps: [
                'Heat water to 94°C in the Greater Goods Morning Bloom kettle, rinse the V60 paper filter, and warm the mug.',
                'Grind 15g medium-fine on the Niche Zero and settle the coffee bed level in the cone.',
                'Bloom with ~45g water for 40 seconds, then make two steady concentric pours to 150g and 250g, finishing around 2:45.'
            ]
        },
        {
            name: 'Camp pour-over',
            method: 'camp',
            specs: '16g → 250g · Vandroop V60',
            summary:
                'Simple, reliable morning brew in the trailer using the Vandroop collapsible dripper, COLETTI Crag hand grinder, Sea to Summit Frontier 1.1L kettle, and beans from the AirScape canister.',
            steps: [
                'Boil water on the camp stove in the Sea to Summit Frontier 1.1L kettle and let it settle off the flame for 30–45 seconds.',
                'Scoop whole beans from the AirScape canister and grind medium-fine with the COLETTI Crag hand grinder.',
                'Rinse a filter in the Vandroop collapsible dripper, bloom briefly, and pour slowly in stages straight into an insulated mug.'
            ]
        }
    ],
    beans: [
        {
            roaster: 'Sightglass Coffee',
            coffee: "Owl's Howl",
            origin: 'Seasonal espresso blend',
            process: 'blend',
            status: 'in-rotation',
            tastingNotes: ['milk chocolate', 'caramel', 'balanced citrus'],
            summary:
                'Medium, chocolatey espresso blend on regular subscription — steady daily base for lattes and cortados on the Barista Express and Niche Zero.',
            url: 'https://sightglasscoffee.com/'
        },
        {
            roaster: 'Sightglass Coffee',
            coffee: 'Crown Point',
            origin: 'Seasonal blend',
            process: 'blend',
            status: 'in-rotation',
            tastingNotes: ['chocolate', 'caramel', 'smooth body'],
            summary:
                'Second Sightglass subscription blend kept in regular rotation — approachable medium profile that pulls cleanly in milk drinks and brews well as a V60.',
            url: 'https://sightglasscoffee.com/'
        },
        {
            roaster: 'Big Mug Coffee Roasters',
            coffee: 'The Classic',
            origin: 'Santa Clara, CA',
            process: 'blend',
            status: 'favorite',
            tastingNotes: ['chocolate', 'caramel', 'rich body'],
            summary: 'Local Santa Clara favorite with a medium, chocolatey roast profile that pairs naturally with steamed milk.',
            url: 'https://bigmugsc.com/'
        },
        {
            roaster: 'Alma Coffee',
            coffee: 'San Sebastián',
            origin: 'Lempira, Honduras',
            process: 'washed',
            status: 'favorite',
            tastingNotes: ['chocolate', 'brown sugar', 'clean finish'],
            summary: 'Washed single origin from Lempira, Honduras with sweet chocolate notes and a clean finish across both espresso and pour-over.',
            url: 'https://myalmacoffee.com/'
        }
    ],
    cafes: [
        {
            name: 'Big Mug Coffee Roasters',
            location: 'Santa Clara, CA',
            order: 'Cortado, vanilla latte, or flat white',
            url: 'https://bigmugsc.com/'
        },
        {
            name: 'Voyager Craft Coffee',
            location: 'Santa Clara / San Jose, CA',
            order: 'Cortado, vanilla latte, or flat white',
            url: 'https://www.voyagercraftcoffee.com/'
        },
        {
            name: 'Chromatic Coffee',
            location: 'San Jose, CA',
            order: 'Cortado, vanilla latte, or flat white',
            url: 'https://www.chromaticcoffee.com/'
        },
        {
            name: 'Academic Coffee',
            location: 'San Jose, CA',
            order: 'Cortado, vanilla latte, or flat white',
            url: 'https://www.academiccoffee.com/'
        }
    ]
};
