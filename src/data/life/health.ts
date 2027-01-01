import type { HealthData } from './types';

/**
 * Home garage gym gear, progression timeline, weekly training rhythm, and principles.
 * Privacy rule: never include personal records, exercise lift weights, or private workout names.
 */
export const healthData: HealthData = {
    intro: 'Software work puts me in a chair most of the day, so training is how I keep my energy, sleep, and head steady. Building out a garage gym removed the commute friction, and the 2027 reset is built around simple daily habits: waking up at 5:30 AM, lifting four days a week, getting daily walks and conditioning in, and cooking at home every day.',
    // Set your public Strava profile URL here to display an outbound link in the Training log section:
    // stravaUrl: 'https://www.strava.com/athletes/...',
    facts: [
        { label: 'Split', value: 'Push / Pull / Legs · 4x/week' },
        { label: 'Cardio', value: 'Daily walks, runs, Echo Bike & treadmill' },
        { label: 'Home gym', value: 'Garage setup · RitFit M1 PRO + Echo Bike' },
        { label: 'Rhythm', value: '5:30 AM wake · cook daily' }
    ],
    gym: [
        {
            name: 'RitFit M1 PRO Smith Machine Package',
            category: 'strength',
            role: 'Core rack, cables & bench',
            summary:
                'Centerpiece of the garage gym — a smith machine and cable system with 260 lb of weight plates and the BWB01 bench, rounded out with cable attachments for full push/pull/legs sessions.',
            notes: [
                'Core package includes the RitFit M1 PRO frame, 260 lb plate set, and BWB01 adjustable bench.',
                'Upgraded in Dec 2026 with a preacher curl pad, multi-grip lat bar, and LPM1 lat pulldown / leg holder.',
                'Covers compound strength work and cable accessories without leaving the garage.'
            ]
        },
        {
            name: 'Rogue Echo Bike v3.0',
            category: 'cardio',
            role: 'Intervals & conditioning',
            summary:
                'Belt-driven air bike added in Dec 2026 for hard conditioning intervals and quick finishers when a full outdoor run does not fit the schedule.',
            notes: [
                'Zero setup time — easy to jump on right after lifting or for dedicated interval blocks.',
                'Low joint impact keeps conditioning repeatable week after week.'
            ]
        },
        {
            name: 'WELLFIT TM007 Folding Incline Treadmill',
            category: 'cardio',
            role: 'Incline walks & indoor miles',
            summary: 'Folding incline treadmill that keeps daily walks and indoor miles moving regardless of weather or early 5:30 AM starts.',
            notes: [
                'Folds neatly out of the way when the garage floor is needed for lifting.',
                'Used regularly for incline walks and steady indoor runs alongside outdoor miles.'
            ]
        },
        {
            name: 'ETHOS 50 lb Selectable Dumbbells',
            category: 'strength',
            role: 'Adjustable dumbbells for unilateral & accessory work',
            summary: 'Compact adjustable dumbbells added in Feb 2026 to cover unilateral pressing, rowing, and leg accessories without giving up garage space.',
            notes: ['Quick weight changes keep supersets and accessory blocks moving.', 'Pairs with the BWB01 bench to round out push, pull, and leg days.']
        },
        {
            name: 'Conditioning accessories & garage floor',
            category: 'accessories',
            role: 'Finishing kit',
            summary:
                'The small everyday pieces that tie the garage together: interlocking gym mats, a weighted jump rope, and resistance bands for warm-ups and mobility.',
            notes: [
                'Interlocking garage mats protect the concrete and define a clean training floor.',
                'Resistance bands handle warm-ups, shoulder prep, and mobility work before lifting.',
                'Weighted jump rope gives a fast warm-up and conditioning option.'
            ]
        }
    ],
    journey: [
        {
            phase: '2027 reset',
            period: '2027 – Present',
            focus: 'Daily habits & structure',
            highlights: [
                'Committed to cooking daily, lifting 4x/week on a push/pull/legs split, getting a daily walk in, and waking up at 5:30 AM.',
                'Training early gets sessions finished before the engineering workday ramps up.',
                'Keeping meals simple and cooked at home makes recovery and nutrition straightforward.'
            ]
        },
        {
            phase: 'Conditioning & attachments',
            period: 'Dec 2026',
            focus: 'Rogue Echo Bike & cable upgrades',
            highlights: [
                'Added the Rogue Echo Bike v3.0 for intervals and hard conditioning in the garage.',
                'Upgraded the RitFit M1 PRO with a preacher curl pad, multi-grip lat bar, and LPM1 lat pulldown / leg holder.'
            ]
        },
        {
            phase: 'Dumbbells',
            period: 'Feb 2026',
            focus: 'Accessory & unilateral work',
            highlights: [
                'Added ETHOS 50 lb selectable dumbbells to round out push/pull/legs programming.',
                'Filled the gap for unilateral pressing, rows, and accessory movements without needing a full dumbbell rack.'
            ]
        },
        {
            phase: 'Garage gym build',
            period: 'Aug 2025',
            focus: 'Training at home',
            highlights: [
                'Built out the garage gym with interlocking mats, the RitFit M1 PRO smith machine package with 260 lb plates and BWB01 bench, and the WELLFIT TM007 folding incline treadmill.',
                'Removing the drive to a commercial gym turned training into a low-friction daily habit.'
            ]
        }
    ],
    routine: [
        {
            title: 'Push / Pull / Legs · 4x/week',
            body: 'Four lifting sessions each week in the garage rotating through push, pull, and legs on the RitFit M1 PRO and ETHOS selectable dumbbells.'
        },
        {
            title: 'Daily walks & conditioning',
            body: 'A walk every day — outside or on the WELLFIT incline treadmill — paired with outdoor runs and Rogue Echo Bike intervals.'
        },
        {
            title: '5:30 AM wake-up',
            body: 'Starting the day at 5:30 AM protects quiet time for training and coffee before meetings or product work begin.'
        },
        {
            title: 'Cooking daily',
            body: 'Part of the 2027 reset: cooking at home every day around simple, high-protein meals and weekend BBQ so food stays consistent.'
        }
    ],
    principles: [
        {
            title: 'Remove the friction',
            body: 'Having the rack, Echo Bike, dumbbells, and treadmill in the garage matters more than any clever program. When setup takes thirty seconds, showing up becomes automatic.'
        },
        {
            title: 'Repeatability over hero days',
            body: 'Four steady lifting sessions and daily walks beat an all-out week followed by burnout. Good training leaves enough in the tank to come back tomorrow.'
        },
        {
            title: 'Win the early morning',
            body: 'Getting up at 5:30 AM means training happens before deadlines, errands, or late afternoons can push it off the calendar.'
        },
        {
            title: 'Keep nutrition boring and home-cooked',
            body: 'Cooking daily works because meals stay simple and repeatable — whole ingredients during the week and the smoker or grill on weekends.'
        }
    ]
};
