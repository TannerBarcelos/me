/**
 * Deterministic WebMCP tool tests: mock `registerTool` on `window.toolManager` and
 * `document.modelContext`, capture each tool, and call its `execute` directly. No browser or model involved.
 */
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { navigate } from 'astro:transitions/client';
import schema from '../../webmcp/schema.json';
import type { SiteData } from './site-data';

vi.mock('astro:transitions/client', () => ({
    navigate: vi.fn(async (url: string) => {
        (globalThis as unknown as { location: { pathname: string } }).location.pathname = url;
    })
}));

type Api = 'toolManager' | 'modelContext';
type Result = Record<string, any>;

const project = (p: Partial<SiteData['projects'][number]> & { slug: string; title: string }): SiteData['projects'][number] => ({
    description: '',
    url: `/projects/${p.slug}/`,
    lane: 'apps',
    statuses: ['live'],
    technologies: [],
    isWorkProject: false,
    isFeatured: false,
    featuredOrder: null,
    archived: false,
    github: null,
    liveUrl: null,
    published: '2026-01-01',
    sections: [{ heading: 'Overview', text: `${p.title} overview.` }],
    ...p
});

const LONG_SECTION = Array.from({ length: 300 }, (_, i) => `word${i}`).join(' ');

const fixture: SiteData = {
    profile: {
        name: 'Tanner Barcelos',
        headline: 'I build AI-powered products.',
        summary: ['Senior engineer.'],
        facts: [{ label: 'Role', value: 'Senior Full Stack Engineer' }],
        focus: [{ title: 'AI products', body: '…', projects: ['aios-console'] }],
        principles: [{ title: 'Own the whole stack', body: '…' }],
        links: [{ label: 'Email', url: 'mailto:test@example.com' }]
    },
    experience: [
        { company: 'Visa', role: 'Senior Full Stack Engineer', period: '2022 – Present', location: null, highlights: ['a', 'b', 'c'] },
        { company: 'Scalable Commerce', role: 'Frontend Engineer', period: '2021 – 2022', location: null, highlights: ['d'] }
    ],
    metrics: [{ value: '10M+', label: 'daily transactions' }],
    education: null,
    projects: [
        project({
            slug: 'aios-console',
            title: 'AIOS Console',
            lane: 'ai',
            isWorkProject: true,
            technologies: ['React', 'TypeScript', 'Go'],
            description: 'Runs an ML platform for fraud models.'
        }),
        project({
            slug: 'coffee-connection',
            title: 'Coffee Connection',
            liveUrl: 'https://coffee-connection.example',
            github: 'https://github.com/tannerbarcelos/coffee-connection',
            technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
            description: 'Connects coffee fans with local shops.'
        }),
        project({
            slug: 'relay',
            title: 'Relay',
            statuses: ['in-progress'],
            technologies: ['Swift', 'SwiftUI'],
            description: 'An inbox for coding agents: what finished, what failed, what is blocked.',
            sections: [
                { heading: 'Overview', text: 'Relay overview.' },
                { heading: 'Roadmap', text: LONG_SECTION }
            ]
        }),
        project({
            slug: 'seeker',
            title: 'Seeker',
            statuses: ['in-progress'],
            technologies: ['Swift', 'SwiftData'],
            description: 'A native iOS podcast player with semantic search and a listening inbox.'
        }),
        project({ slug: 'spendaro', title: 'Spendaro', technologies: ['Next.js', 'React Native'], description: 'Budgeting with email receipts.' })
    ],
    reads: [
        {
            slug: 'ddia',
            title: 'Designing Data-Intensive Applications',
            authors: ['Martin Kleppmann'],
            kind: 'book',
            shelf: 'technical',
            medium: null,
            progress: null,
            readingNow: true,
            readingNowOrder: 1,
            year: 2026,
            source: null,
            topics: ['Distributed systems'],
            description: 'Storage, replication, and streams.',
            notes: '',
            url: '/reads/shelf/technical/',
            externalUrl: 'https://example.com/ddia',
            added: '2026-01-01'
        },
        {
            slug: 'nuclear-war',
            title: 'Nuclear War: A Scenario',
            authors: ['Annie Jacobsen'],
            kind: 'book',
            shelf: 'leisure',
            medium: 'audiobook',
            progress: 'finished',
            readingNow: false,
            readingNowOrder: null,
            year: 2024,
            source: null,
            topics: ['History'],
            description: 'Detailed, plain, and sourced like a briefing.',
            notes: '',
            url: '/life/books/',
            externalUrl: null,
            added: '2026-01-01'
        },
        {
            slug: 'lonesome-dove',
            title: 'Lonesome Dove',
            authors: ['Larry McMurtry'],
            kind: 'book',
            shelf: 'leisure',
            medium: 'print',
            progress: 'finished',
            readingNow: false,
            readingNowOrder: null,
            year: 1985,
            source: null,
            topics: ['Fiction'],
            description: 'Western epic about Gus and Call driving cattle north.',
            notes: '',
            url: '/life/books/',
            externalUrl: null,
            added: '2025-12-01'
        }
    ],
    stack: {
        software: [{ category: 'Languages', summary: '…', items: [{ tools: 'TypeScript · Go', detail: 'App code and services.' }] }],
        models: [{ rank: '01', name: 'Model A', tags: ['coding'], summary: 'Default.', pros: ['p'], cons: ['c'] }],
        modelMentions: [],
        harnesses: [{ rank: '01', name: 'Harness A', tags: ['cli'], summary: 'Default.', pros: ['p'], cons: ['c'] }],
        harnessMentions: []
    },
    life: {
        now: {
            updated: 'April 2026',
            headline: 'Dialing in washed Ethiopians, prepping spring camp loops, and training steadily.',
            intro: 'The personal half of the site: what I brew, where I camp, how I train, and what is in my ears.',
            snapshot: [
                { label: 'In the hopper', value: 'Washed Ethiopia Guji from Sey' },
                { label: 'Training', value: 'Four strength sessions plus zone-2 incline walks' },
                { label: 'Next camp', value: 'Big Sur coastal loop in May' },
                { label: 'Reading', value: 'Lonesome Dove in print' }
            ]
        },
        coffee: {
            intro: 'Home espresso bar and morning filter rituals.',
            facts: [
                { label: 'Daily driver', value: '18g in / 38g out flat white' },
                { label: 'Water', value: 'Third Wave Water light roast profile' }
            ],
            gear: [
                {
                    name: 'La Marzocco Linea Micra',
                    category: 'espresso',
                    role: 'Home espresso machine',
                    summary: 'Fast heat-up and rock-solid thermal stability for morning milk drinks.'
                },
                {
                    name: 'Niche Zero',
                    category: 'grinder',
                    role: 'Single-dose conical grinder',
                    summary: 'Low retention and repeatable dial-in across medium and light roasts.'
                }
            ],
            recipes: [
                {
                    name: 'Daily Espresso',
                    method: 'espresso',
                    specs: '18g in · 38g out · 29s · 93°C',
                    summary: 'Sweet syrupy baseline shot that cuts cleanly through steamed oat or whole milk.'
                }
            ],
            beans: [
                {
                    roaster: 'Sey Coffee',
                    coffee: 'Guji Uraga',
                    origin: 'Ethiopia',
                    process: 'washed',
                    status: 'in-rotation',
                    tastingNotes: ['bergamot', 'mango', 'white peach'],
                    summary: 'Crisp floral filter coffee with bright stone-fruit sweetness.'
                }
            ],
            cafes: [
                {
                    name: 'Sightglass Coffee',
                    location: 'San Francisco, CA',
                    order: 'Cortado and a bag of washed single-origin'
                }
            ]
        },
        camping: {
            intro: 'Slow weekends under redwoods, coastal bluffs, and Sierra granite.',
            facts: [
                { label: 'Style', value: 'Car camping with a tight modular bin kit' },
                { label: 'Home range', value: 'Northern California coast and Sierra' }
            ],
            trips: [
                {
                    campground: 'Kirk Creek Campground',
                    region: 'Big Sur, CA',
                    dates: 'May 2025',
                    status: 'favorite',
                    site: 'Site 09',
                    summary: 'Ocean bluff overlook with unobstructed sunset views and trail access.'
                },
                {
                    campground: 'Upper Pines',
                    region: 'Yosemite Valley, CA',
                    dates: 'Oct 2025',
                    status: 'would-go-back',
                    site: null,
                    summary: 'Crisp autumn mornings under Half Dome with quiet valley trails.'
                }
            ],
            rituals: [{ title: 'Camp AeroPress', body: 'Hand-ground washed coffee before anyone else in the loop wakes up.' }],
            kit: [{ title: 'Kitchen bin', body: 'Two-burner stove, cast-iron skillet, and dedicated pour-over kettle.' }]
        },
        health: {
            intro: 'Long-term strength, sustainable cardio, and consistent sleep.',
            facts: [
                { label: 'Cadence', value: '4 lifts + daily steps' },
                { label: 'Focus', value: 'Consistency over hero workouts' }
            ],
            stats: {
                source: 'live',
                updatedAt: '2026-04-17',
                weeklyVolumeLbs: 42800,
                weeklySets: 58,
                weeklySessions: 5,
                milesThisYear: 164.5,
                workoutStreakDays: 12,
                workoutStreakWeeks: 9
            },
            gym: [
                {
                    name: 'REP PR-4000 Power Rack',
                    category: 'strength',
                    role: 'Home gym centerpiece',
                    summary: 'Compact four-post rack that anchors squat, bench, and pull-up sessions.'
                },
                {
                    name: 'Concept2 RowErg',
                    category: 'cardio',
                    role: 'Indoor conditioning',
                    summary: 'Low-impact Zone 2 intervals when weather or schedule keeps runs indoors.'
                }
            ],
            journey: [
                {
                    phase: 'Base Rebuild',
                    period: '2024 – Present',
                    focus: 'Compound strength and aerobic base without burnout.',
                    highlights: ['Locked in 4x/week upper-lower split', 'Consistent 10k daily steps']
                }
            ],
            routine: [{ title: 'Upper / Lower Split', body: 'Four 50-minute strength sessions a week built around big compounds.' }],
            principles: [{ title: 'Show up on low-energy days', body: 'A 30-minute floor beats skipping the week.' }]
        },
        listening: {
            intro: 'Podcasts for commutes, YouTube deep dives, audiobooks for drives, and work podcasts.',
            podcasts: [
                {
                    title: 'Hardcore History',
                    host: 'Dan Carlin',
                    queue: 'history',
                    cadence: 'Long-form series',
                    summary: 'Deep historical narratives built for road trips to the trailhead.'
                }
            ],
            youtube: [
                {
                    title: 'James Hoffmann',
                    topic: 'coffee',
                    summary: 'Espresso experiments, grinder reviews, and thoughtful tasting breakdowns.'
                }
            ],
            workPodcasts: [
                {
                    title: 'Latent Space',
                    host: 'swyx & Alessio',
                    queue: 'tech',
                    cadence: 'Weekly',
                    summary: 'Practical engineering conversations on models, evaluations, and agent loops.'
                }
            ]
        }
    }
};

const jsonResponse = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Fresh module per test so the cached site data and registration start clean. `apis` lists what the browser supports. */
async function setup(fetchImpl: () => Promise<Response> = async () => jsonResponse(fixture), apis: Api[] = ['modelContext']) {
    const executes = new Map<string, WebMCP.ToolExecuteCallback>();
    const toolManager = {
        registerTool: vi.fn(async (tool: ToolManagerTool) => {
            executes.set(tool.name, tool.execute);
        })
    };
    const modelContext = {
        registerTool: vi.fn(async (tool: WebMCP.ModelContextTool, _options?: WebMCP.ModelContextRegisterToolOptions) => {
            executes.set(tool.name, tool.execute);
        })
    };
    const fetchMock = vi.fn(fetchImpl);
    vi.stubGlobal('window', apis.includes('toolManager') ? { toolManager } : {});
    vi.stubGlobal('document', { ...(apis.includes('modelContext') ? { modelContext } : {}), title: 'Page' });
    vi.stubGlobal('location', { pathname: '/' });
    vi.stubGlobal('fetch', fetchMock);

    vi.resetModules();
    const { registerSiteTools } = await import('./register-tools');
    const { signal } = new AbortController();
    const register = () => registerSiteTools(signal);

    const call = async (name: string, args: Record<string, unknown> = {}, callSignal = new AbortController().signal) => {
        if (executes.size === 0) await register();
        const execute = executes.get(name);
        if (!execute) throw new Error(`tool ${name} was not registered`);
        return (await execute(args, { signal: callSignal })) as Result;
    };
    return { toolManager, modelContext, signal, register, call, fetchMock };
}

beforeEach(() => {
    vi.mocked(navigate).mockClear();
});
afterEach(() => vi.unstubAllGlobals());

describe('registration contract', () => {
    const toolNames = schema.tools.map((t) => t.name);

    it('registers every schema tool on window.toolManager, described so the browser agent can see it', async () => {
        const { toolManager, signal, register } = await setup(undefined, ['toolManager']);
        await register();
        const tools = toolManager.registerTool.mock.calls.map(([tool]) => tool);
        expect(tools.map((t) => t.name)).toEqual(toolNames);
        for (const [i, def] of schema.tools.entries()) {
            // The whole object: a description outside naturalLanguageProperties registers a tool agents never see.
            expect(tools[i]).toEqual({
                name: def.name,
                naturalLanguageProperties: {
                    description: def.description,
                    inputSchema: def.inputSchema,
                    outputSchema: expect.objectContaining({ type: 'object' }),
                    annotations: { effectHint: def.name === 'open_page' ? 'modifies' : 'none' }
                },
                execute: expect.any(Function),
                signal: expect.any(AbortSignal)
            });
            expect(tools[i].signal).toBe(signal);
        }
    });

    it('registers every schema tool on document.modelContext with its exact metadata and an unregister signal', async () => {
        const { modelContext, signal, register } = await setup(undefined, ['modelContext']);
        await register();
        const calls = modelContext.registerTool.mock.calls;
        expect(calls.map(([tool]) => tool.name)).toEqual(toolNames);
        for (const [i, def] of schema.tools.entries()) {
            const [tool, options] = calls[i];
            expect(tool).toEqual({ ...def, execute: expect.any(Function) });
            expect(options!.signal).toBe(signal);
        }
    });

    it('registers once, on window.toolManager, when the browser has both APIs', async () => {
        const { toolManager, modelContext, register } = await setup(undefined, ['toolManager', 'modelContext']);
        await register();
        expect(toolManager.registerTool.mock.calls.map(([tool]) => tool.name)).toEqual(toolNames);
        expect(modelContext.registerTool).not.toHaveBeenCalled();
    });

    it('does nothing when the browser has neither API', async () => {
        const { toolManager, modelContext, register } = await setup(undefined, []);
        await expect(register()).resolves.toBeUndefined();
        expect(toolManager.registerTool).not.toHaveBeenCalled();
        expect(modelContext.registerTool).not.toHaveBeenCalled();
    });

    it('returns the same output through either API', async () => {
        const viaToolManager = await setup(undefined, ['toolManager']);
        const fromToolManager = await viaToolManager.call('list_projects', { technology: 'swift' });
        const viaModelContext = await setup(undefined, ['modelContext']);
        expect(await viaModelContext.call('list_projects', { technology: 'swift' })).toEqual(fromToolManager);
    });

    it.each<Api>(['toolManager', 'modelContext'])('on %s, settles only once every tool has registered, and survives one failing', async (api) => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const { [api]: target, register } = await setup(undefined, [api]);
        let finishLast!: () => void;
        target.registerTool.mockRejectedValueOnce(new Error('duplicate name'));
        target.registerTool.mockImplementation((tool) =>
            tool.name === 'open_page' ? new Promise<void>((resolve) => (finishLast = resolve)) : Promise.resolve()
        );

        const settled = vi.fn();
        const registered = register().then(settled);
        await new Promise((resolve) => setTimeout(resolve));
        expect(target.registerTool).toHaveBeenCalledTimes(toolNames.length);
        expect(settled).not.toHaveBeenCalled();
        finishLast();
        await registered;
        expect(settled).toHaveBeenCalledOnce();
        expect(warn).toHaveBeenCalledOnce();
        warn.mockRestore();
    });

    it('carries safety hints over to window.toolManager', async () => {
        const risky = { ...schema.tools[0], annotations: { consequentialHint: true, untrustedContentHint: true } };
        vi.doMock('../../webmcp/schema.json', () => ({ default: { tools: [risky] } }));
        try {
            const { toolManager, register } = await setup(undefined, ['toolManager']);
            await register();
            expect(toolManager.registerTool.mock.calls[0][0].naturalLanguageProperties!.annotations).toEqual({
                effectHint: 'consequential',
                outputTrustHint: 'untrusted'
            });
        } finally {
            vi.doUnmock('../../webmcp/schema.json');
        }
    });

    it('keeps names and descriptions within budget, with opt-in annotations only', () => {
        for (const def of schema.tools) {
            expect(def.name.length).toBeLessThanOrEqual(30);
            expect(def.description.length).toBeLessThanOrEqual(500);
            for (const [param, spec] of Object.entries(def.inputSchema.properties as Record<string, { description: string }>)) {
                expect(param.length).toBeLessThanOrEqual(30);
                expect(spec.description.length).toBeLessThanOrEqual(150);
            }
            const annotations = ('annotations' in def ? def.annotations : {}) as Record<string, boolean>;
            expect(Object.values(annotations).every((v) => v === true)).toBe(true);
        }
        // Navigation changes what the user sees, so it must not claim to be read-only.
        const openPage = schema.tools.find((t) => t.name === 'open_page')!;
        expect('annotations' in openPage).toBe(false);
    });
});

describe('list_projects', () => {
    it('matches technologies as whole words ("Go" is not "MongoDB")', async () => {
        const { call } = await setup();
        const res = await call('list_projects', { technology: 'Go' });
        expect(res.projects.map((p: Result) => p.title)).toEqual(['AIOS Console']);
    });

    it('accepts the user phrasing of technology names', async () => {
        const { call } = await setup();
        expect((await call('list_projects', { technology: 'node' })).projects.map((p: Result) => p.title)).toEqual(['Coffee Connection']);
        expect((await call('list_projects', { technology: 'nextjs' })).projects.map((p: Result) => p.title)).toEqual(['Spendaro']);
    });

    it('matches query words as words ("ai" is not "failed" or "email"), counting the AI lane', async () => {
        // Only AIOS Console qualifies, through its AI lane; its summary never says "AI".
        const { call } = await setup();
        const res = await call('list_projects', { query: 'ai' });
        expect(res.projects.map((p: Result) => p.title)).toEqual(['AIOS Console']);
        expect(res.match).toBeUndefined();
    });

    it('relaxes an over-constrained query to partial matches and says so', async () => {
        const { call } = await setup();
        const res = await call('list_projects', { query: 'agent observability tools' });
        expect(res.projects.map((p: Result) => p.title)).toEqual(['Relay']);
        expect(res.match).toBe('partial');
    });

    it('combines structured filters and reports pagination fields', async () => {
        const { call } = await setup();
        const res = await call('list_projects', { status: 'in-progress', technology: 'swift' });
        expect(res.projects.map((p: Result) => p.title)).toEqual(['Relay', 'Seeker']);
        expect(res).toMatchObject({ page: 1, page_size: 5, total_count: 2, total_pages: 1, has_more: false });
    });

    it('reports an archived project as archived instead of its last status', async () => {
        const { call } = await setup();
        const relay = fixture.projects.find((p) => p.slug === 'relay')!;
        relay.archived = true;
        try {
            const archived = await call('list_projects', { status: 'archived' });
            expect(archived.projects.map((p: Result) => [p.title, p.status])).toEqual([['Relay', 'archived']]);
            const inProgress = await call('list_projects', { status: 'in-progress' });
            expect(inProgress.projects.map((p: Result) => p.title)).toEqual(['Seeker']);
            expect(await call('get_project', { project: 'relay' })).toMatchObject({ title: 'Relay', status: 'archived' });
        } finally {
            relay.archived = false;
        }
    });

    it('returns actionable guidance instead of an empty list', async () => {
        const { call } = await setup();
        const res = await call('list_projects', { technology: 'Rust' });
        expect(res).toMatchObject({ code: 'NO_RESULTS', retryable: false });
        expect(res.technologies_used).toContain('Go');
        expect(await call('list_projects', { page: 9 })).toMatchObject({ code: 'PAGE_OUT_OF_RANGE', total_pages: 1 });
    });
});

describe('get_project', () => {
    it('resolves descriptive references to a single project', async () => {
        const { call } = await setup();
        expect((await call('get_project', { project: 'the podcast app' })).title).toBe('Seeker');
        expect((await call('get_project', { project: 'RELAY' })).title).toBe('Relay');
    });

    it('includes live_url and github on the first view when set, and omits them when null', async () => {
        const { call } = await setup();
        expect(await call('get_project', { project: 'coffee-connection' })).toMatchObject({
            live_url: 'https://coffee-connection.example',
            github: 'https://github.com/tannerbarcelos/coffee-connection'
        });
        const relay = await call('get_project', { project: 'relay' });
        expect(relay.live_url).toBeUndefined();
        expect(relay.github).toBeUndefined();
    });

    it('treats a technology name as a technology, never guessing a project', async () => {
        const { call } = await setup();
        // "go" fits exactly one project, but the user almost certainly means the language.
        expect(await call('get_project', { project: 'go' })).toMatchObject({ code: 'TECHNOLOGY_NOT_PROJECT', projects_using: ['AIOS Console'] });
        expect(await call('get_project', { project: 'swift' })).toMatchObject({ code: 'TECHNOLOGY_NOT_PROJECT', projects_using: ['Relay', 'Seeker'] });
        expect(await call('open_page', { page: 'project', item: 'go' })).toMatchObject({ code: 'TECHNOLOGY_NOT_PROJECT' });
        expect(navigate).not.toHaveBeenCalled();
    });

    it('asks for clarification when a description fits several projects', async () => {
        const { call } = await setup();
        expect(await call('get_project', { project: 'inbox' })).toMatchObject({ code: 'AMBIGUOUS', matches: ['Relay', 'Seeker'] });
    });

    it('points unknown employer products to get_experience', async () => {
        const { call } = await setup();
        const res = await call('get_project', { project: 'Nexus' });
        expect(res.code).toBe('NOT_FOUND');
        expect(res.suggestion).toContain('get_experience');
    });

    it('pages long sections on word boundaries until the whole text is read', async () => {
        const { call } = await setup();
        let offset = 0;
        let text = '';
        for (let i = 0; i < 10; i++) {
            const res = await call('get_project', { project: 'relay', section: 'roadmap', offset });
            expect(JSON.stringify(res).length).toBeLessThanOrEqual(1500);
            text += res.text;
            if (!res.truncated) break;
            expect(res.text.endsWith(' ')).toBe(true);
            offset = res.next_offset;
        }
        expect(text).toBe(LONG_SECTION);
    });

    it('lists real section headings when the section is unknown', async () => {
        const { call } = await setup();
        expect(await call('get_project', { project: 'relay', section: 'pricing' })).toMatchObject({
            code: 'SECTION_NOT_FOUND',
            sections: ['Overview', 'Roadmap']
        });
    });
});

describe('get_experience and list_reads', () => {
    it('returns the full record for a named employer and lists real companies otherwise', async () => {
        const { call } = await setup();
        expect(await call('get_experience', { company: 'visa' })).toMatchObject({ company: 'Visa', highlights: ['a', 'b', 'c'] });
        expect(await call('get_experience', { company: 'Google' })).toMatchObject({ code: 'NOT_FOUND', companies: ['Visa', 'Scalable Commerce'] });
        expect(await call('get_experience', { company: 'visa', page: 2 })).toMatchObject({ code: 'PAGE_OUT_OF_RANGE' });
    });

    it('treats "reading now" as reading, includes medium when set, and does not substring-match short words', async () => {
        const { call } = await setup();
        const reading = await call('list_reads', { progress: 'reading' });
        expect(reading.reads.map((r: Result) => r.title)).toEqual(['Designing Data-Intensive Applications']);
        expect(reading.reads[0].medium).toBeUndefined();
        const leisure = await call('list_reads', { shelf: 'leisure' });
        expect(leisure.reads.map((r: Result) => [r.title, r.medium])).toEqual([
            ['Nuclear War: A Scenario', 'audiobook'],
            ['Lonesome Dove', 'print']
        ]);
        // "ai" only appears inside words ("detailed", "plain"); there is no AI read in the fixture.
        expect((await call('list_reads', { query: 'ai' })).code).toBe('NO_RESULTS');
    });
});

describe('get_life', () => {
    it('returns an overview with the right-now snapshot and section counts when called with no args', async () => {
        const { call } = await setup();
        const res = await call('get_life');
        expect(res).toMatchObject({
            url: '/life/',
            updated: 'April 2026',
            headline: fixture.life.now.headline,
            snapshot: expect.objectContaining({ 'In the hopper': 'Washed Ethiopia Guji from Sey' }),
            sections: {
                coffee: expect.stringContaining('2 gear'),
                camping: expect.stringContaining('2 trips'),
                health: expect.stringMatching(/2 gym.*1 journey phases.*training stats/),
                listening: expect.stringMatching(/1 podcasts.*1 youtube.*1 audiobooks.*1 work podcasts/),
                books: expect.stringContaining('2 personal books')
            }
        });
        expect(JSON.stringify(res).length).toBeLessThanOrEqual(1500);
    });

    it('returns the right-now snapshot for topic "now"', async () => {
        const { call } = await setup();
        const res = await call('get_life', { topic: 'now' });
        expect(res).toMatchObject({
            topic: 'now',
            url: '/life/',
            updated: 'April 2026',
            headline: fixture.life.now.headline,
            intro: fixture.life.now.intro,
            snapshot: expect.objectContaining({ 'Next camp': 'Big Sur coastal loop in May' })
        });
        expect(JSON.stringify(res).length).toBeLessThanOrEqual(1500);
    });

    it('paginates coffee gear, recipes, beans, and cafes while keeping facts on page 1 only', async () => {
        const { call } = await setup();
        const p1 = await call('get_life', { topic: 'coffee' });
        expect(p1).toMatchObject({
            topic: 'coffee',
            url: '/life/coffee/',
            facts: { 'Daily driver': '18g in / 38g out flat white', Water: 'Third Wave Water light roast profile' },
            page: 1,
            page_size: 3,
            total_count: 5,
            total_pages: 2,
            has_more: true
        });
        expect(p1.items.map((i: Result) => i.type)).toEqual(['gear', 'gear', 'recipe']);
        expect(JSON.stringify(p1).length).toBeLessThanOrEqual(1500);

        const p2 = await call('get_life', { topic: 'coffee', page: 2 });
        expect(p2.facts).toBeUndefined();
        expect(p2.intro).toBeUndefined();
        expect(p2.items.map((i: Result) => i.type)).toEqual(['bean', 'cafe']);
        expect(p2).toMatchObject({ page: 2, total_pages: 2, has_more: false });
        expect(JSON.stringify(p2).length).toBeLessThanOrEqual(1500);

        expect(await call('get_life', { topic: 'coffee', page: 3 })).toMatchObject({ code: 'PAGE_OUT_OF_RANGE', total_pages: 2 });
    });

    it('returns camping facts, trips (with optional site), rituals, and kit across pages', async () => {
        const { call } = await setup();
        const p1 = await call('get_life', { topic: 'camping' });
        expect(p1).toMatchObject({ topic: 'camping', url: '/life/camping/', total_count: 4, total_pages: 2, has_more: true });
        expect(p1.facts).toHaveProperty('Style');
        expect(p1.items[0]).toMatchObject({ type: 'trip', campground: 'Kirk Creek Campground', site: 'Site 09' });
        expect(p1.items[1]).toMatchObject({ type: 'trip', campground: 'Upper Pines' });
        expect(p1.items[1].site).toBeUndefined();

        const p2 = await call('get_life', { topic: 'camping', page: 2 });
        expect(p2.items.map((i: Result) => i.type)).toEqual(['kit']);
    });

    it('returns sanitized training stats on page 1 alongside gym, journey, routine, and principles for topic "health"', async () => {
        const { call } = await setup();
        const p1 = await call('get_life', { topic: 'health' });
        expect(p1).toMatchObject({
            topic: 'health',
            url: '/life/health/',
            stats: {
                source: 'live',
                updated_at: '2026-04-17',
                weekly_volume_lbs: 42800,
                weekly_sets: 58,
                weekly_sessions: 5,
                miles_this_year: 164.5,
                workout_streak_days: 12,
                workout_streak_weeks: 9
            },
            page: 1,
            page_size: 3,
            total_count: 5,
            total_pages: 2,
            has_more: true
        });
        expect(Object.keys(p1.stats).sort()).toEqual([
            'miles_this_year',
            'source',
            'updated_at',
            'weekly_sessions',
            'weekly_sets',
            'weekly_volume_lbs',
            'workout_streak_days',
            'workout_streak_weeks'
        ]);
        expect(p1.facts).toHaveProperty('Cadence');
        expect(p1.items.map((i: Result) => [i.type, i.name ?? i.phase])).toEqual([
            ['gym', 'REP PR-4000 Power Rack'],
            ['gym', 'Concept2 RowErg'],
            ['journey', 'Base Rebuild']
        ]);
        expect(JSON.stringify(p1).length).toBeLessThanOrEqual(1500);

        const p2 = await call('get_life', { topic: 'health', page: 2 });
        expect(p2.stats).toBeUndefined();
        expect(p2.facts).toBeUndefined();
        expect(p2.intro).toBeUndefined();
        expect(p2.items.map((i: Result) => i.type)).toEqual(['routine', 'principle']);
        expect(p2).toMatchObject({ page: 2, total_pages: 2, has_more: false });
        expect(JSON.stringify(p2).length).toBeLessThanOrEqual(1500);
    });

    it('combines podcasts, youtube, leisure audiobooks only, and work podcasts (at the end) for topic "listening"', async () => {
        const { call } = await setup();
        const p1 = await call('get_life', { topic: 'listening' });
        const p2 = await call('get_life', { topic: 'listening', page: 2 });
        const all = [...p1.items, ...p2.items];
        expect(all.map((i: Result) => [i.type, i.title])).toEqual([
            ['podcast', 'Hardcore History'],
            ['youtube', 'James Hoffmann'],
            ['audiobook', 'Nuclear War: A Scenario'],
            ['work_podcast', 'Latent Space']
        ]);
        expect(p1.items[1]).toMatchObject({ type: 'youtube', title: 'James Hoffmann', category: 'coffee' });
        expect(JSON.stringify(p1).length).toBeLessThanOrEqual(1500);
        expect(JSON.stringify(p2).length).toBeLessThanOrEqual(1500);
    });

    it('supports whole-word query search across Life including gym, youtube, and work podcasts without substring false positives', async () => {
        const { call } = await setup();
        const espresso = await call('get_life', { query: 'espresso' });
        expect(espresso.matches.map((m: Result) => m.name ?? m.title)).toEqual([
            'La Marzocco Linea Micra',
            'Daily Espresso',
            'James Hoffmann'
        ]);
        expect(espresso.match).toBeUndefined();

        const gymMatch = await call('get_life', { query: 'rowerg' });
        expect(gymMatch.matches).toEqual([expect.objectContaining({ topic: 'health', type: 'gym', name: 'Concept2 RowErg' })]);

        const youtubeMatch = await call('get_life', { query: 'hoffmann' });
        expect(youtubeMatch.matches).toEqual([
            expect.objectContaining({ topic: 'listening', type: 'youtube', title: 'James Hoffmann', category: 'coffee' })
        ]);

        const workPodcastMatch = await call('get_life', { query: 'latent' });
        expect(workPodcastMatch.matches).toEqual([
            expect.objectContaining({ topic: 'listening', type: 'work_podcast', title: 'Latent Space' })
        ]);

        const scoped = await call('get_life', { topic: 'camping', query: 'yosemite' });
        expect(scoped.matches.map((m: Result) => m.campground)).toEqual(['Upper Pines']);

        // Whole-word guard: "go" must not match "mango" in coffee tasting notes; "ai" must not match "trail" or "daily".
        expect(await call('get_life', { topic: 'coffee', query: 'go' })).toMatchObject({
            code: 'NO_RESULTS',
            retryable: false,
            topics: ['now', 'coffee', 'camping', 'health', 'listening']
        });
        expect(await call('get_life', { query: 'ai' })).toMatchObject({
            code: 'NO_RESULTS',
            retryable: false,
            topics: ['now', 'coffee', 'camping', 'health', 'listening']
        });
    });

    it('keeps every topic and overview within 1,500 characters even with long prose', async () => {
        const longText = 'Lorem ipsum dolor sit amet '.repeat(20);
        const bloated: SiteData = {
            ...fixture,
            life: {
                now: {
                    updated: 'April 2026',
                    headline: longText,
                    intro: longText,
                    snapshot: Array.from({ length: 8 }, (_, i) => ({ label: `Snapshot label ${i} extra`, value: longText }))
                },
                coffee: {
                    intro: longText,
                    facts: Array.from({ length: 6 }, (_, i) => ({ label: `Coffee fact ${i} extra`, value: longText })),
                    gear: Array.from({ length: 4 }, (_, i) => ({ name: `Gear ${i} ${longText}`, category: 'daily-driver', role: longText, summary: longText })),
                    recipes: Array.from({ length: 3 }, (_, i) => ({ name: `Recipe ${i} ${longText}`, method: 'pour-over', specs: longText, summary: longText })),
                    beans: Array.from({ length: 4 }, (_, i) => ({
                        roaster: `Roaster ${i} ${longText}`,
                        coffee: `Coffee ${i} ${longText}`,
                        origin: `Origin ${i} ${longText}`,
                        process: 'anaerobic',
                        status: 'in-rotation',
                        tastingNotes: ['bergamot blossom', 'candied tangerine', 'wild honey', 'jasmine'],
                        summary: longText
                    })),
                    cafes: Array.from({ length: 3 }, (_, i) => ({ name: `Cafe ${i} ${longText}`, location: longText, order: longText }))
                },
                camping: {
                    intro: longText,
                    facts: Array.from({ length: 6 }, (_, i) => ({ label: `Camp fact ${i} extra`, value: longText })),
                    trips: Array.from({ length: 4 }, (_, i) => ({
                        campground: `Campground ${i} ${longText}`,
                        region: longText,
                        dates: longText,
                        status: 'would-go-back',
                        site: `Site ${i} ${longText}`,
                        summary: longText
                    })),
                    rituals: [{ title: longText, body: longText }],
                    kit: [{ title: longText, body: longText }]
                },
                health: {
                    intro: longText,
                    facts: Array.from({ length: 6 }, (_, i) => ({ label: `Health fact ${i} extra`, value: longText })),
                    stats: {
                        source: 'fallback',
                        updatedAt: '2026-04-17T22:33:56.123Z',
                        weeklyVolumeLbs: 123456,
                        weeklySets: 100,
                        weeklySessions: 10,
                        milesThisYear: 1234.5,
                        workoutStreakDays: 365,
                        workoutStreakWeeks: 52
                    },
                    gym: Array.from({ length: 4 }, (_, i) => ({
                        name: `Gym ${i} ${longText}`,
                        category: 'accessories',
                        role: longText,
                        summary: longText
                    })),
                    journey: Array.from({ length: 4 }, (_, i) => ({
                        phase: `Phase ${i} ${longText}`,
                        period: longText,
                        focus: longText,
                        highlights: [longText, longText, longText]
                    })),
                    routine: [{ title: longText, body: longText }],
                    principles: [{ title: longText, body: longText }]
                },
                listening: {
                    intro: longText,
                    podcasts: Array.from({ length: 4 }, (_, i) => ({
                        title: `Podcast ${i} ${longText}`,
                        host: longText,
                        queue: 'storytelling',
                        cadence: longText,
                        summary: longText
                    })),
                    youtube: Array.from({ length: 4 }, (_, i) => ({
                        title: `Channel ${i} ${longText}`,
                        topic: 'storytelling',
                        summary: longText
                    })),
                    workPodcasts: Array.from({ length: 4 }, (_, i) => ({
                        title: `Work Podcast ${i} ${longText}`,
                        host: longText,
                        queue: 'storytelling',
                        cadence: longText,
                        summary: longText
                    }))
                }
            }
        };
        const { call } = await setup(async () => jsonResponse(bloated));
        expect(JSON.stringify(await call('get_life')).length).toBeLessThanOrEqual(1500);
        for (const topic of ['now', 'coffee', 'camping', 'health', 'listening']) {
            for (let page = 1; page <= 10; page++) {
                const res = await call('get_life', { topic, page });
                expect(res.error, `${topic} p${page}`).toBeUndefined();
                expect(JSON.stringify(res).length, `${topic} p${page}`).toBeLessThanOrEqual(1500);
                if (!res.has_more) break;
            }
        }
        expect(JSON.stringify(await call('get_life', { query: 'lorem' })).length).toBeLessThanOrEqual(1500);

        // Even when gym is empty and 3 bloated journey items land on health page 1 alongside stats + facts, stay <= 1,500 chars.
        const noGymHealth: SiteData = {
            ...bloated,
            life: { ...bloated.life, health: { ...bloated.life.health, gym: [] } }
        };
        const { call: callNoGym } = await setup(async () => jsonResponse(noGymHealth));
        expect(JSON.stringify(await callNoGym('get_life', { topic: 'health', page: 1 })).length).toBeLessThanOrEqual(1500);
    });

    it('rejects unknown topics with valid topic options', async () => {
        const { call } = await setup();
        expect(await call('get_life', { topic: 'travel' })).toMatchObject({
            code: 'INVALID_TOPIC',
            retryable: false,
            topics: ['now', 'coffee', 'camping', 'health', 'listening']
        });
    });
});

describe('open_page', () => {
    it('awaits navigation and reports where the browser landed', async () => {
        const { call } = await setup();
        expect(await call('open_page', { page: 'project', item: 'the relay app' })).toMatchObject({ status: 'navigated', url: '/projects/relay/' });
        expect(navigate).toHaveBeenCalledWith('/projects/relay/');
    });

    it('navigates to Work and Life static routes', async () => {
        const { call } = await setup();
        const routes: [string, string][] = [
            ['work', '/work/'],
            ['life', '/life/'],
            ['coffee', '/life/coffee/'],
            ['camping', '/life/camping/'],
            ['health', '/life/health/'],
            ['books', '/life/books/'],
            ['listening', '/life/listening/']
        ];
        for (const [page, expectedUrl] of routes) {
            expect(await call('open_page', { page })).toMatchObject({ status: 'navigated', url: expectedUrl });
            expect(navigate).toHaveBeenLastCalledWith(expectedUrl);
        }
    });

    it('routes bookshelf leisure/personal/life/books queries to /life/books/ and technical otherwise', async () => {
        const { call } = await setup();
        for (const item of ['leisure', 'personal', 'life', 'books']) {
            expect(await call('open_page', { page: 'bookshelf', item })).toMatchObject({ status: 'navigated', url: '/life/books/' });
        }
        expect(await call('open_page', { page: 'bookshelf', item: 'technical' })).toMatchObject({
            status: 'navigated',
            url: '/reads/shelf/technical/'
        });
        expect(await call('open_page', { page: 'bookshelf' })).toMatchObject({
            status: 'navigated',
            url: '/reads/shelf/technical/'
        });
    });

    it('opens the shelf for a read and hands back the external link instead of leaving the site', async () => {
        const { call } = await setup();
        expect(await call('open_page', { page: 'read', item: 'kleppmann' })).toMatchObject({
            url: '/reads/shelf/technical/',
            external_link: 'https://example.com/ddia'
        });
        expect(await call('open_page', { page: 'read', item: 'nuclear war' })).toMatchObject({
            url: '/life/books/'
        });
    });

    it('never reports success when navigation did not land', async () => {
        const { call } = await setup();
        vi.mocked(navigate).mockImplementationOnce(async () => {});
        expect(await call('open_page', { page: 'stack' })).toMatchObject({ code: 'NAVIGATION_FAILED', retryable: true });
    });

    it('asks for the missing item rather than guessing', async () => {
        const { call } = await setup();
        expect(await call('open_page', { page: 'project' })).toMatchObject({ code: 'MISSING_ITEM' });
        expect(navigate).not.toHaveBeenCalled();
    });
});

describe('failures resolve with guidance instead of rejecting', () => {
    it('reports a retryable error when site data fails to load, then recovers on retry', async () => {
        let attempt = 0;
        const { call, fetchMock } = await setup(async () => (++attempt === 1 ? jsonResponse({}, 503) : jsonResponse(fixture)));
        expect(await call('get_profile')).toMatchObject({ code: 'UNAVAILABLE', retryable: true });
        expect((await call('get_profile')).name).toBe('Tanner Barcelos');
        expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('reports cancellation when the agent aborts the call', async () => {
        const { call } = await setup();
        const controller = new AbortController();
        controller.abort();
        expect(await call('list_projects', {}, controller.signal)).toMatchObject({ code: 'CANCELLED' });
    });
});

const BUILT_DATA = new URL('../../dist/webmcp.json', import.meta.url);

describe.skipIf(!existsSync(BUILT_DATA))('output budget on the real built site data (run `npm run build` first)', () => {
    const cases: [string, Record<string, unknown>][] = [
        ['get_profile', {}],
        ['get_experience', {}],
        ['get_experience', { company: 'Visa' }],
        ['get_experience', { company: 'Visa', page: 2 }],
        ['get_experience', { company: 'Visa', page: 3 }],
        ['get_experience', { company: 'Scalable Commerce' }],
        ['list_projects', {}],
        ['list_projects', { page: 2 }],
        ['list_projects', { page: 3 }],
        ['list_projects', { technology: 'Rust' }],
        ['list_projects', { query: 'agent observability tools' }],
        ['list_reads', {}],
        ['list_reads', { page: 2 }],
        ['list_reads', { page: 3 }],
        ['list_reads', { query: 'zzz' }],
        ['get_tech_stack', {}],
        ['get_tech_stack', { category: 'software' }],
        ['get_tech_stack', { category: 'ai_models' }],
        ['get_tech_stack', { category: 'ai_models', page: 2 }],
        ['get_tech_stack', { category: 'coding_harnesses' }],
        ['get_tech_stack', { category: 'coding_harnesses', page: 2 }],
        ['get_tech_stack', { category: 'personal_agents' }],
        ['get_life', {}],
        ['get_life', { topic: 'now' }],
        ['get_life', { topic: 'coffee' }],
        ['get_life', { topic: 'coffee', page: 2 }],
        ['get_life', { topic: 'camping' }],
        ['get_life', { topic: 'health' }],
        ['get_life', { topic: 'listening' }],
        ['get_life', { query: 'espresso' }]
    ];

    it.each(cases)('%s %j stays within 1,500 characters', async (name, args) => {
        const data = JSON.parse(readFileSync(BUILT_DATA, 'utf8')) as SiteData;
        const { call } = await setup(async () => jsonResponse(data));
        const res = await call(name, args);
        expect(JSON.stringify(res).length).toBeLessThanOrEqual(1500);
    });

    it('every page of every real life topic stays within budget and exposes only sanitized training stats', async () => {
        const data = JSON.parse(readFileSync(BUILT_DATA, 'utf8')) as SiteData;
        const { call } = await setup(async () => jsonResponse(data));
        if (data.life.health.stats) {
            expect(Object.keys(data.life.health.stats).sort()).toEqual([
                'milesThisYear',
                'source',
                'updatedAt',
                'weeklySessions',
                'weeklySets',
                'weeklyVolumeLbs',
                'workoutStreakDays',
                'workoutStreakWeeks'
            ]);
        }
        for (const topic of ['now', 'coffee', 'camping', 'health', 'listening']) {
            for (let page = 1; page <= 20; page++) {
                const res = await call('get_life', { topic, page });
                expect(res.error, `life ${topic} page ${page}`).toBeUndefined();
                expect(JSON.stringify(res).length, `life ${topic} page ${page}`).toBeLessThanOrEqual(1500);
                if (!res.has_more) break;
            }
        }
    });

    it('every section of every real project stays within budget when paged', async () => {
        const data = JSON.parse(readFileSync(BUILT_DATA, 'utf8')) as SiteData;
        const { call } = await setup(async () => jsonResponse(data));
        for (const p of data.projects) {
            for (const s of p.sections) {
                let offset = 0;
                for (let i = 0; i < 20; i++) {
                    const res = await call('get_project', { project: p.slug, section: s.heading, offset });
                    expect(res.error, `${p.slug} / ${s.heading}`).toBeUndefined();
                    expect(JSON.stringify(res).length, `${p.slug} / ${s.heading} @${offset}`).toBeLessThanOrEqual(1500);
                    if (!res.truncated) break;
                    offset = res.next_offset;
                }
            }
            const overview = await call('get_project', { project: p.slug });
            expect(JSON.stringify(overview).length, `${p.slug} overview`).toBeLessThanOrEqual(1500);
        }
    });
});
