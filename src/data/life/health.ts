import type { HealthData } from './types';

/**
 * Sustainable training notes, progression history, and weekly rhythm.
 * Edit `facts` and `routine` whenever a training block changes.
 */
export const healthData: HealthData = {
    intro: 'Software work puts me in a chair for most of the day, so training is how I keep my energy, sleep, and mood steady. I stopped chasing short-term peaks years ago — the goal now is a routine I can repeat fifty weeks a year.',
    facts: [
        { label: 'Strength', value: '3 sessions / week' },
        { label: 'Conditioning', value: 'Zone 2 runs & daily walks' },
        { label: 'Sleep target', value: '7.5–8 hours' },
        { label: 'North star', value: 'Consistency over intensity' }
    ],
    journey: [
        {
            phase: 'Repeatable hybrid baseline',
            period: '2025 – Present',
            focus: 'Strength + aerobic base without burnout',
            highlights: [
                'Settled into three focused strength days paired with two easy aerobic runs and daily walks.',
                'Started scaling volume early whenever sleep dips or travel hits instead of grinding through fatigue.',
                'Kept morning walks non-negotiable even during heavy product-shipping weeks.'
            ]
        },
        {
            phase: 'Rebuilding running the slow way',
            period: '2024',
            focus: 'Learning what easy effort actually feels like',
            highlights: [
                'Built running mileage back from scratch by capping heart rate rather than chasing pace splits.',
                'Watched resting heart rate drop and afternoon focus improve once runs stopped feeling like time trials.',
                'Found local Bay Area creek paths and morning loops that made getting out the door automatic.'
            ]
        },
        {
            phase: 'Trading bursts for boring consistency',
            period: '2022 – 2023',
            focus: 'Desk-job reality check',
            highlights: [
                'Realized aggressive six-day gym plans collapsed the very first week a launch got busy.',
                'Trimmed lifting to 45–55 minutes built around compound movements with simple progression.',
                'Started treating sleep timing and daily steps as the foundation instead of an afterthought.'
            ]
        }
    ],
    routine: [
        {
            title: 'Strength · Mon / Wed / Fri',
            body: '45–55 minutes built around squat, hinge, press, pull, and loaded carries. Simple progressive overload tracked in plain notes and zero junk volume.'
        },
        {
            title: 'Easy miles & walks · Tue / Thu / Sat',
            body: 'Conversational-pace Zone 2 runs plus a 30-minute walk most days after lunch or dinner. Keeps recovery moving and clears my head between engineering problems.'
        },
        {
            title: 'Mobility & joint maintenance',
            body: 'Ten quiet minutes of hips, thoracic spine, and shoulders before lifting or after long desk blocks. Small tax that keeps knees and lower back happy.'
        },
        {
            title: 'Sleep & food basics',
            body: 'Caffeine cut off by early afternoon, protein and whole foods anchored at every meal, and a steady lights-out window so early sessions do not depend on willpower.'
        }
    ],
    principles: [
        {
            title: 'Never miss twice',
            body: 'Camping trips, late releases, and sick days happen. One missed workout is normal; showing back up on the very next scheduled day keeps the habit intact.'
        },
        {
            title: 'Leave a rep in the tank',
            body: 'Training at an honest 8 out of 10 lets me come back fresh forty-eight hours later. Hero workouts feel productive on Monday and cost me Wednesday and Friday.'
        },
        {
            title: 'Protect the floor, not the ceiling',
            body: 'A 25-minute maintenance session beats skipping altogether. Keeping the minimum bar realistic makes consistency almost automatic over a full year.'
        },
        {
            title: 'Optimize for the rest of the day',
            body: 'If a workout leaves me wiped out for work and life, the plan is wrong. Good training gives energy back instead of borrowing it from tomorrow.'
        }
    ]
};
