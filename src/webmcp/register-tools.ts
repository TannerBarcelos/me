/// <reference types="webmcp-types" />
/**
 * WebMCP tools for in-browser AI agents (https://webmachinelearning.github.io/webmcp/).
 *
 * Tool names, descriptions, input schemas, and annotations live in `webmcp/schema.json`
 * (the same file the evals run against); this module only attaches the handlers.
 * Data comes from `/webmcp.json`, a build-time snapshot of the content collections.
 *
 * Errors are *resolved* as `{ error, code, retryable, suggestion }` rather than thrown: on
 * `document.modelContext` a rejected `execute()` reaches the agent only as a generic `DOMException: UnknownError`.
 */
import { navigate } from 'astro:transitions/client';
import schema from '../../webmcp/schema.json';
import type { ProjectRecord, ReadRecord, SiteData } from './site-data';

type Args = Record<string, unknown>;
type ToolError = { error: string; code: string; retryable: boolean; suggestion?: string; [k: string]: unknown };
type Handler = (args: Args, signal: AbortSignal) => Promise<unknown>;
type ToolDefinition = { name: string; description: string; inputSchema: object; annotations?: WebMCP.ToolAnnotations };

const DATA_URL = '/webmcp.json';
/** Keep each response under ~1,500 characters so it fits an agent's per-tool budget. */
const SECTION_CHARS = 1000;
const PROJECTS_PAGE_SIZE = 5;
const READS_PAGE_SIZE = 3;
const RANKINGS_PAGE_SIZE = 2;
const EXPERIENCE_PAGE_SIZE = 3;
const LIFE_PAGE_SIZE = 3;
const LIFE_TOPICS = ['now', 'coffee', 'camping', 'health', 'listening'] as const;
type LifeTopic = (typeof LIFE_TOPICS)[number];

// ── helpers ──────────────────────────────────────────────────────────────

const fail = (code: string, error: string, extra: Partial<ToolError> = {}): ToolError => ({
    error,
    code,
    retryable: false,
    ...extra
});

const norm = (s: string) =>
    s
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

// ── word matching ──
// Whole-word, not substring: "go" must not match "mongodb", "ai" must not match "failed".

const STOP_WORDS = new Set([
    'the',
    'a',
    'an',
    'and',
    'or',
    'of',
    'for',
    'with',
    'about',
    'on',
    'in',
    'to',
    'his',
    'that',
    'one',
    'app',
    'apps',
    'project',
    'projects',
    'book',
    'books'
]);
/** Drop a trailing plural "s" so "agents" and "agent" match (both sides are stemmed). */
const stem = (w: string) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
const tokensOf = (s: string) => new Set(norm(s).split(' ').filter(Boolean).map(stem));
const queryWords = (q: string) => [
    ...new Set(
        norm(q)
            .split(' ')
            .filter((w) => w && !STOP_WORDS.has(w))
            .map(stem)
    )
];
/** Exact token, or a prefix for words of 3+ chars ("swift" → "swiftui"). */
const hasWord = (tokens: Set<string>, w: string) => tokens.has(w) || (w.length >= 3 && [...tokens].some((t) => t.startsWith(w)));

/**
 * Keep items containing every query word. If none do, fall back to items containing some of them,
 * best first, and flag `partial` so the agent can tell the user the match was relaxed.
 */
function searchByWords<T>(items: T[], query: string, text: (item: T) => string): { items: T[]; partial: boolean } {
    const words = queryWords(query);
    if (words.length === 0) return { items, partial: false };
    const scored = items.map((item, idx) => {
        const tokens = tokensOf(text(item));
        return { item, idx, score: words.filter((w) => hasWord(tokens, w)).length };
    });
    const full = scored.filter((s) => s.score === words.length);
    if (full.length > 0) return { items: full.map((s) => s.item), partial: false };
    const some = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.idx - b.idx);
    return { items: some.map((s) => s.item), partial: some.length > 0 };
}

/** "Node" ↔ "Node.js", "nextjs" ↔ "Next.js", "React" ↔ "React Native"; never "Go" ↔ "MongoDB". */
function usesTechnology(technologies: string[], wanted: string): boolean {
    const w = norm(wanted);
    return technologies.some((t) => {
        const n = norm(t);
        if (n === w || n.replace(/ /g, '') === w.replace(/ /g, '')) return true;
        const tokens = new Set(n.split(' '));
        return w.split(' ').every((part) => tokens.has(part));
    });
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined);
const int = (v: unknown, min: number) => (typeof v === 'number' && Number.isInteger(v) && v >= min ? v : undefined);

function clip(text: string, max: number): string {
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    return cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 20)).trimEnd() + '…';
}

function paginate<T>(items: T[], page: number, pageSize: number) {
    const total_pages = Math.max(1, Math.ceil(items.length / pageSize));
    return {
        slice: items.slice((page - 1) * pageSize, page * pageSize),
        meta: { page, page_size: pageSize, total_count: items.length, total_pages, has_more: page < total_pages }
    };
}

/**
 * Resolve a user-phrased name ("RoamReady", "the podcast app", "relay") to one entry.
 * Exact slug/title wins; otherwise a single partial match; otherwise report candidates.
 */
function resolveEntry<T extends { slug: string; title: string }>(
    items: T[],
    input: string,
    /** Extra searchable text per entry (summary, tech, authors) for descriptive references like "the podcast app". */
    describe: (item: T) => string = () => ''
): { entry: T } | { candidates: T[] } {
    const q = norm(input);
    const bare = (t: string) => norm(t.replace(/\(.*?\)/g, ''));
    const exact = items.find((i) => i.slug === input.toLowerCase() || norm(i.slug) === q || norm(i.title) === q || bare(i.title) === q);
    if (exact) return { entry: exact };
    const partial = items.filter((i) => {
        const t = norm(i.title);
        return q.length >= 3 && (t.includes(q) || norm(i.slug).includes(q) || (q.length >= 4 && q.includes(bare(i.title))));
    });
    if (partial.length === 1) return { entry: partial[0] };
    if (partial.length > 1) return { candidates: partial };
    // Descriptive references ("the camping app"): one item holding every word is a confident match.
    const found = searchByWords(items, input, (i) => `${i.title} ${i.slug} ${describe(i)}`);
    if (!found.partial && found.items.length === 1 && found.items.length < items.length) return { entry: found.items[0] };
    return { candidates: found.items.length < items.length ? found.items : [] };
}

function notFound(kind: 'project' | 'read', input: string, candidates: { title: string }[], all: { title: string }[]): ToolError {
    if (candidates.length > 1) {
        return fail('AMBIGUOUS', `"${input}" matches several ${kind}s.`, {
            matches: candidates.map((c) => c.title),
            suggestion: `Ask the user which one they mean, then call again with its exact name.`
        });
    }
    return fail('NOT_FOUND', `No ${kind} named "${input}".`, {
        ...(candidates.length === 1 ? { did_you_mean: candidates[0].title } : {}),
        available: all.map((a) => a.title),
        suggestion:
            kind === 'project'
                ? 'Pick the closest title from available or call list_projects with a keyword. Employer products not listed here (e.g. at Visa) are covered by get_experience.'
                : 'Pick the closest title from available, or call list_reads with a keyword query.'
    });
}

// ── data ─────────────────────────────────────────────────────────────────

let dataPromise: Promise<SiteData> | null = null;

function loadData(signal: AbortSignal): Promise<SiteData> {
    dataPromise ??= fetch(DATA_URL, { headers: { Accept: 'application/json' } })
        .then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json() as Promise<SiteData>;
        })
        .catch((err) => {
            dataPromise = null; // allow a retry on the next call
            throw err;
        });
    // The fetch is shared and cached, so cancellation only detaches this caller.
    return new Promise((resolve, reject) => {
        if (signal.aborted) return reject(signal.reason);
        const onAbort = () => reject(signal.reason);
        signal.addEventListener('abort', onAbort, { once: true });
        dataPromise!.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
    });
}

// ── handlers ─────────────────────────────────────────────────────────────

async function getProfile(_: Args, signal: AbortSignal) {
    const { profile } = await loadData(signal);
    return {
        name: profile.name,
        headline: profile.headline,
        summary: profile.summary.map((p) => clip(p, 260)),
        facts: Object.fromEntries(profile.facts.map((f) => [f.label, f.value])),
        focus_areas: profile.focus.map((f) => ({ title: f.title, related_projects: f.projects })),
        principles: profile.principles.map((p) => p.title),
        contact: Object.fromEntries(profile.links.map((l) => [l.label, l.url]))
    };
}

async function getExperience(args: Args, signal: AbortSignal) {
    const { experience, metrics, education } = await loadData(signal);
    const company = str(args.company);

    if (company) {
        const q = norm(company);
        const job = experience.find((e) => norm(e.company) === q) ?? experience.find((e) => norm(e.company).includes(q) || q.includes(norm(e.company)));
        if (!job) {
            return fail('NOT_FOUND', `Tanner has not listed work at "${company}".`, {
                companies: experience.map((e) => e.company),
                suggestion: 'Tell the user and offer the companies listed, or omit company for the full timeline.'
            });
        }
        const page = int(args.page, 1) ?? 1;
        const { slice, meta } = paginate(job.highlights, page, EXPERIENCE_PAGE_SIZE);
        if (slice.length === 0) {
            return fail('PAGE_OUT_OF_RANGE', `Page ${page} is past the last page (${meta.total_pages}).`, { ...meta });
        }
        return {
            company: job.company,
            role: job.role,
            period: job.period,
            location: job.location,
            highlights: slice,
            ...meta,
            ...(job === experience[0] ? { impact_metrics: metrics.map((m) => `${m.value}: ${m.label}`) } : {}),
            ...(meta.has_more ? { note: `Call again with company and page ${page + 1} for more highlights.` } : {})
        };
    }

    return {
        roles: experience.map((e) => ({
            company: e.company,
            role: e.role,
            period: e.period,
            location: e.location,
            highlights: e.highlights.slice(0, 2).map((h) => clip(h, 190)),
            more_highlights: Math.max(0, e.highlights.length - 2)
        })),
        education,
        note: 'Call again with company for every highlight and impact metrics.'
    };
}

/** An archived project's last status ("in-progress", say) would mislead, so "archived" stands in for it. */
const projectStatuses = (p: ProjectRecord): string[] => (p.archived ? ['archived'] : p.statuses);
const projectOwnership = (p: ProjectRecord) => (p.isWorkProject ? 'work' : 'personal');
/** Technologies are left out on purpose: "go" or "swift" names a language, not a project. */
const describeProject = (p: ProjectRecord) => p.description;

/** A reference like "go" or "swift" means a technology, so send the agent to the technology filter. */
function technologyReference(projects: ProjectRecord[], input: string): ToolError | undefined {
    const using = projects.filter((p) => usesTechnology(p.technologies, input));
    if (using.length === 0) return undefined;
    return fail('TECHNOLOGY_NOT_PROJECT', `"${input}" is a technology, not a project name.`, {
        projects_using: using.map((p) => p.title),
        suggestion: `Call list_projects with technology "${input}", or ask the user which of projects_using they mean.`
    });
}
const describeRead = (r: ReadRecord) => `${r.authors.join(' ')} ${r.topics.join(' ')} ${r.description}`;

async function listProjects(args: Args, signal: AbortSignal) {
    const { projects } = await loadData(signal);
    const query = str(args.query);
    const technology = str(args.technology);
    const { lane, status, ownership } = args as Record<string, string | undefined>;
    const page = int(args.page, 1) ?? 1;

    const filtered = projects.filter((p) => {
        if (lane && p.lane !== lane) return false;
        if (status && !projectStatuses(p).includes(status)) return false;
        if (ownership && projectOwnership(p) !== ownership) return false;
        if (technology && !usesTechnology(p.technologies, technology)) return false;
        return true;
    });
    const { items: matches, partial } = query
        ? searchByWords(filtered, query, (p) => [p.title, p.description, p.slug, p.lane === 'ai' ? 'AI' : '', ...p.technologies].join(' '))
        : { items: filtered, partial: false };

    if (matches.length === 0) {
        return fail('NO_RESULTS', 'No projects match those filters.', {
            technologies_used: [...new Set(projects.flatMap((p) => p.technologies))].sort(),
            suggestion: 'Drop or relax a filter (query, technology, status), or use a technology from technologies_used.'
        });
    }

    const { slice, meta } = paginate(matches, page, PROJECTS_PAGE_SIZE);
    if (slice.length === 0) {
        return fail('PAGE_OUT_OF_RANGE', `Page ${page} is past the last page (${meta.total_pages}).`, { ...meta });
    }
    return {
        projects: slice.map((p) => ({
            slug: p.slug,
            title: p.title,
            status: projectStatuses(p).join(', '),
            lane: p.lane,
            ownership: projectOwnership(p),
            technologies: p.technologies.slice(0, 5),
            summary: clip(p.description, 110)
        })),
        ...(partial ? { match: 'partial', note: 'No project matched every keyword; these match some of them.' } : {}),
        ...meta
    };
}

async function getProject(args: Args, signal: AbortSignal) {
    const { projects } = await loadData(signal);
    const name = str(args.project);
    if (!name) return fail('MISSING_PROJECT', 'project is required.', { suggestion: 'Ask the user which project, or call list_projects.' });

    const found = resolveEntry(projects, name, describeProject);
    if ('candidates' in found) return technologyReference(projects, name) ?? notFound('project', name, found.candidates, projects);
    const p = found.entry;

    const sectionName = str(args.section);
    const section = sectionName
        ? (p.sections.find((s) => norm(s.heading) === norm(sectionName)) ?? p.sections.find((s) => norm(s.heading).includes(norm(sectionName))))
        : p.sections[0];
    if (!section) {
        return fail('SECTION_NOT_FOUND', `"${p.title}" has no section "${sectionName}".`, {
            sections: p.sections.map((s) => s.heading),
            suggestion: 'Call again with a heading from sections.'
        });
    }

    const offset = int(args.offset, 0) ?? 0;
    let end = Math.min(section.text.length, offset + SECTION_CHARS);
    if (end < section.text.length) {
        // Break on whitespace so continuation never splits a word.
        const ws = section.text.lastIndexOf(' ', end);
        if (ws > offset + SECTION_CHARS / 2) end = ws + 1;
    }
    const text = section.text.slice(offset, end);

    // Project metadata only on the first view; follow-up section reads stay within budget.
    const firstView = !sectionName && offset === 0;
    return {
        title: p.title,
        ...(firstView
            ? {
                  status: projectStatuses(p).join(', '),
                  lane: p.lane,
                  ownership: projectOwnership(p),
                  technologies: p.technologies,
                  page_url: p.url,
                  ...(p.liveUrl ? { live_url: p.liveUrl } : {}),
                  ...(p.github ? { github: p.github } : {})
              }
            : {}),
        section: section.heading,
        text,
        ...(end < section.text.length ? { truncated: true, next_offset: end, section_length: section.text.length } : {}),
        sections: p.sections.map((s) => s.heading)
    };
}

async function listReads(args: Args, signal: AbortSignal) {
    const { reads } = await loadData(signal);
    const query = str(args.query);
    const { shelf, kind, progress } = args as Record<string, string | undefined>;
    const page = int(args.page, 1) ?? 1;

    const progressOf = (r: ReadRecord) => (r.readingNow ? 'reading' : r.progress);
    const filtered = reads
        .filter((r) => {
            if (shelf && r.shelf !== shelf) return false;
            if (kind && r.kind !== kind) return false;
            if (progress && progressOf(r) !== progress) return false;
            return true;
        })
        // Currently-reading first (in the site's own order), then most recently added.
        .sort((a, b) => Number(b.readingNow) - Number(a.readingNow) || (a.readingNowOrder ?? 999) - (b.readingNowOrder ?? 999));
    const { items: matches, partial } = query
        ? searchByWords(filtered, query, (r) => [r.title, ...r.authors, ...r.topics, r.description, r.notes, r.source ?? '', r.medium ?? ''].join(' '))
        : { items: filtered, partial: false };

    if (matches.length === 0) {
        return fail('NO_RESULTS', 'No reads match those filters.', {
            topics: [...new Set(reads.flatMap((r) => r.topics))].sort(),
            suggestion: 'Relax a filter or search one of these topics instead.'
        });
    }

    const { slice, meta } = paginate(matches, page, READS_PAGE_SIZE);
    if (slice.length === 0) {
        return fail('PAGE_OUT_OF_RANGE', `Page ${page} is past the last page (${meta.total_pages}).`, { ...meta });
    }
    return {
        reads: slice.map((r) => ({
            slug: r.slug,
            title: r.title,
            authors: r.authors.join(', '),
            kind: r.kind,
            shelf: r.shelf,
            ...(r.medium ? { medium: r.medium } : {}),
            progress: progressOf(r) ?? 'unspecified',
            ...(r.year ? { year: r.year } : {}),
            topics: r.topics.slice(0, 3),
            about: clip(r.description, 120),
            ...(r.notes ? { tanners_note: clip(r.notes, 110) } : {})
        })),
        ...(partial ? { match: 'partial', note: 'Nothing matched every keyword; these match some.' } : {}),
        ...meta
    };
}

async function getTechStack(args: Args, signal: AbortSignal) {
    const { stack } = await loadData(signal);
    const category = str(args.category);
    const page = int(args.page, 1) ?? 1;

    if (!category) {
        return {
            software: stack.software.map((s) => ({ category: s.category, tools: s.items.map((i) => i.tools).join(' · ') })),
            ai_models_ranked: stack.models.map((m) => m.name),
            ...(stack.ade ? { ade: stack.ade.name } : {}),
            coding_harnesses_ranked: stack.harnesses.map((h) => h.name),
            ...(stack.personalAgents?.length ? { personal_agents_ranked: stack.personalAgents.map((a) => a.name) } : {}),
            note: 'Call again with category for details, reasoning, and pros/cons.'
        };
    }

    if (category === 'software') {
        return {
            software: stack.software.map((s) => ({
                category: s.category,
                items: s.items.map((i) => (i.detail ? `${i.tools}: ${clip(i.detail, 120)}` : i.tools))
            }))
        };
    }

    if (category === 'ai_models' || category === 'coding_harnesses' || category === 'personal_agents') {
        const ranked =
            category === 'ai_models'
                ? stack.models
                : category === 'coding_harnesses'
                  ? stack.harnesses
                  : (stack.personalAgents ?? []);
        const mentions =
            category === 'ai_models' ? stack.modelMentions : category === 'coding_harnesses' ? stack.harnessMentions : [];
        const { slice, meta } = paginate(ranked, page, RANKINGS_PAGE_SIZE);
        if (slice.length === 0) {
            return fail('PAGE_OUT_OF_RANGE', `Page ${page} is past the last page (${meta.total_pages}).`, { ...meta });
        }
        return {
            ...(category === 'coding_harnesses' && page === 1 && stack.ade
                ? {
                      ade: {
                          name: stack.ade.name,
                          why: clip(stack.ade.summary, 200),
                          pros: stack.ade.pros.slice(0, 2).map((x) => clip(x, 85))
                      }
                  }
                : {}),
            rankings: slice.map((r) => ({
                rank: Number(r.rank),
                name: r.name,
                good_for: r.tags.join(', '),
                why: clip(r.summary, 240),
                pros: r.pros.slice(0, 2).map((x) => clip(x, 85)),
                cons: r.cons.slice(0, 1).map((x) => clip(x, 85))
            })),
            ...(meta.has_more || !mentions.length
                ? {}
                : { honorable_mentions: mentions.map((m) => `${m.name}: ${clip(m.use, 110)}`) }),
            ...meta,
            disclaimer: 'Personal opinions, not benchmarks.'
        };
    }

    return fail('INVALID_CATEGORY', `Unknown category "${category}".`, {
        suggestion: 'Use software, ai_models, coding_harnesses, or personal_agents, or omit category.'
    });
}

type LifeEntry = {
    topic: LifeTopic;
    item: Record<string, unknown>;
    searchText: string;
};

function buildLifeEntries(data: SiteData): LifeEntry[] {
    const { life, reads } = data;
    const audiobooks = reads.filter((r) => r.shelf === 'leisure' && r.medium === 'audiobook');
    return [
        ...life.now.snapshot.map((s) => ({
            topic: 'now' as const,
            item: { type: 'snapshot', label: clip(s.label, 35), value: clip(s.value, 140) },
            searchText: `now current ${s.label} ${s.value}`
        })),
        ...life.coffee.gear.map((g) => ({
            topic: 'coffee' as const,
            item: {
                type: 'gear',
                name: clip(g.name, 45),
                category: g.category,
                role: clip(g.role, 35),
                summary: clip(g.summary, 100)
            },
            searchText: `coffee gear ${g.name} ${g.category} ${g.role} ${g.summary}`
        })),
        ...life.coffee.recipes.map((r) => ({
            topic: 'coffee' as const,
            item: {
                type: 'recipe',
                name: clip(r.name, 45),
                method: r.method,
                specs: clip(r.specs, 45),
                summary: clip(r.summary, 95)
            },
            searchText: `coffee recipe ${r.name} ${r.method} ${r.specs} ${r.summary}`
        })),
        ...life.coffee.beans.map((b) => ({
            topic: 'coffee' as const,
            item: {
                type: 'bean',
                roaster: clip(b.roaster, 28),
                coffee: clip(b.coffee, 32),
                origin: clip(b.origin, 24),
                process: b.process,
                status: b.status,
                notes: clip(b.tastingNotes.slice(0, 3).join(', '), 36),
                summary: clip(b.summary, 48)
            },
            searchText: `coffee bean roaster ${b.roaster} ${b.coffee} ${b.origin} ${b.process} ${b.status} ${b.tastingNotes.join(' ')} ${b.summary}`
        })),
        ...life.coffee.cafes.map((c) => ({
            topic: 'coffee' as const,
            item: {
                type: 'cafe',
                name: clip(c.name, 45),
                location: clip(c.location, 35),
                order: clip(c.order, 90)
            },
            searchText: `coffee cafe shop ${c.name} ${c.location} ${c.order}`
        })),
        ...life.camping.trips.map((t) => ({
            topic: 'camping' as const,
            item: {
                type: 'trip',
                campground: clip(t.campground, 40),
                region: clip(t.region, 30),
                dates: clip(t.dates, 22),
                status: t.status,
                ...(t.site ? { site: clip(t.site, 20) } : {}),
                summary: clip(t.summary, 72)
            },
            searchText: `camping trip ${t.campground} ${t.region} ${t.dates} ${t.status} ${t.site ?? ''} ${t.summary}`
        })),
        ...life.camping.rituals.map((r) => ({
            topic: 'camping' as const,
            item: { type: 'ritual', title: clip(r.title, 45), body: clip(r.body, 145) },
            searchText: `camping ritual ${r.title} ${r.body}`
        })),
        ...life.camping.kit.map((k) => ({
            topic: 'camping' as const,
            item: { type: 'kit', title: clip(k.title, 45), body: clip(k.body, 145) },
            searchText: `camping kit gear ${k.title} ${k.body}`
        })),
        ...(life.health.gym ?? []).map((g) => ({
            topic: 'health' as const,
            item: {
                type: 'gym',
                name: clip(g.name, 42),
                category: g.category,
                role: clip(g.role, 32),
                summary: clip(g.summary, 90)
            },
            searchText: `health fitness workout home gym gear ${g.name} ${g.category} ${g.role} ${g.summary}`
        })),
        ...life.health.journey.map((j) => ({
            topic: 'health' as const,
            item: {
                type: 'journey',
                phase: clip(j.phase, 34),
                period: clip(j.period, 18),
                focus: clip(j.focus, 50),
                highlights: j.highlights.slice(0, 2).map((h) => clip(h, 36))
            },
            searchText: `health fitness workout journey ${j.phase} ${j.period} ${j.focus} ${j.highlights.join(' ')}`
        })),
        ...life.health.routine.map((r) => ({
            topic: 'health' as const,
            item: { type: 'routine', title: clip(r.title, 42), body: clip(r.body, 130) },
            searchText: `health fitness workout routine ${r.title} ${r.body}`
        })),
        ...life.health.principles.map((p) => ({
            topic: 'health' as const,
            item: { type: 'principle', title: clip(p.title, 42), body: clip(p.body, 130) },
            searchText: `health fitness principle ${p.title} ${p.body}`
        })),
        ...life.listening.podcasts.map((p) => ({
            topic: 'listening' as const,
            item: {
                type: 'podcast',
                title: clip(p.title, 45),
                host: clip(p.host, 30),
                queue: p.queue,
                cadence: clip(p.cadence, 24),
                summary: clip(p.summary, 90)
            },
            searchText: `listening podcast ${p.title} ${p.host} ${p.queue} ${p.cadence} ${p.summary}`
        })),
        ...(life.listening.youtube ?? []).map((y) => ({
            topic: 'listening' as const,
            item: {
                type: 'youtube',
                title: clip(y.title, 45),
                category: y.topic,
                summary: clip(y.summary, 110)
            },
            searchText: `listening youtube channel ${y.title} ${y.topic} ${y.summary}`
        })),
        ...audiobooks.map((r) => ({
            topic: 'listening' as const,
            item: {
                type: 'audiobook',
                title: clip(r.title, 45),
                authors: clip(r.authors.join(', '), 35),
                progress: (r.readingNow ? 'reading' : r.progress) ?? 'unspecified',
                summary: clip(r.description || r.notes, 90)
            },
            searchText: `listening audiobook ${r.title} ${r.authors.join(' ')} ${r.topics.join(' ')} ${r.description} ${r.notes}`
        })),
        ...(life.listening.workPodcasts ?? []).map((p) => ({
            topic: 'listening' as const,
            item: {
                type: 'work_podcast',
                title: clip(p.title, 45),
                host: clip(p.host, 30),
                queue: p.queue,
                cadence: clip(p.cadence, 24),
                summary: clip(p.summary, 90)
            },
            searchText: `listening work podcast ${p.title} ${p.host} ${p.queue} ${p.cadence} ${p.summary}`
        }))
    ];
}

function compactFacts(facts: { label: string; value: string }[], tight = false) {
    const picked = facts.slice(0, 5);
    const maxLabel = tight ? 16 : 18;
    const maxVal = tight
        ? picked.length <= 3
            ? 40
            : picked.length === 4
              ? 32
              : 24
        : picked.length <= 3
          ? 55
          : picked.length === 4
            ? 44
            : 34;
    return Object.fromEntries(picked.map((f) => [clip(f.label, maxLabel), clip(f.value, maxVal)]));
}

function compactTrainingStats(s: SiteData['life']['health']['stats']) {
    return {
        source: s.source,
        updated_at: clip(s.updatedAt, 24),
        weekly_volume_lbs: s.weeklyVolumeLbs,
        weekly_sets: s.weeklySets,
        weekly_sessions: s.weeklySessions,
        workout_streak_days: s.workoutStreakDays,
        workout_streak_weeks: s.workoutStreakWeeks
    };
}

async function getLife(args: Args, signal: AbortSignal) {
    const rawTopic = str(args.topic);
    const topic = rawTopic?.toLowerCase() as LifeTopic | undefined;
    if (topic && !(LIFE_TOPICS as readonly string[]).includes(topic)) {
        return fail('INVALID_TOPIC', `Unknown life topic "${rawTopic}".`, {
            topics: [...LIFE_TOPICS],
            suggestion: 'Use one of: now, coffee, camping, health, listening, or omit topic for an overview.'
        });
    }

    const data = await loadData(signal);
    const { life, reads } = data;
    const query = str(args.query);
    const page = int(args.page, 1) ?? 1;

    if (query) {
        const allEntries = buildLifeEntries(data);
        const pool = topic ? allEntries.filter((e) => e.topic === topic) : allEntries;
        const { items: matches, partial } = searchByWords(pool, query, (e) => e.searchText);
        if (matches.length === 0) {
            return fail('NO_RESULTS', `No life entries match "${query}".`, {
                topics: [...LIFE_TOPICS],
                suggestion: 'Try a different keyword or call get_life with one of the listed topics. Personal books are also in list_reads with shelf "leisure".'
            });
        }
        const { slice, meta } = paginate(matches, page, LIFE_PAGE_SIZE);
        if (slice.length === 0) {
            return fail('PAGE_OUT_OF_RANGE', `Page ${page} is past the last page (${meta.total_pages}).`, { ...meta });
        }
        return {
            query,
            ...(topic ? { topic } : {}),
            matches: slice.map((e) => ({ topic: e.topic, ...e.item })),
            ...(partial ? { match: 'partial', note: 'Nothing matched every keyword; these match some.' } : {}),
            ...meta
        };
    }

    if (!topic) {
        const audiobooks = reads.filter((r) => r.shelf === 'leisure' && r.medium === 'audiobook').length;
        const personalBooks = reads.filter((r) => r.shelf === 'leisure').length;
        const gymCount = (life.health.gym ?? []).length;
        const youtubeCount = (life.listening.youtube ?? []).length;
        const workPodcastCount = (life.listening.workPodcasts ?? []).length;
        const snap = life.now.snapshot.slice(0, 6);
        const snapValMax = snap.length <= 4 ? 95 : snap.length === 5 ? 76 : 62;
        return {
            url: '/life/',
            updated: life.now.updated,
            headline: clip(life.now.headline, 140),
            intro: clip(life.now.intro, 180),
            snapshot: Object.fromEntries(snap.map((s) => [clip(s.label, 24), clip(s.value, snapValMax)])),
            sections: {
                coffee: `${life.coffee.gear.length} gear, ${life.coffee.recipes.length} recipes, ${life.coffee.beans.length} beans, ${life.coffee.cafes.length} cafes`,
                camping: `${life.camping.trips.length} trips, ${life.camping.rituals.length} rituals, ${life.camping.kit.length} kit`,
                health: `${gymCount} gym, ${life.health.journey.length} journey phases, ${life.health.routine.length} routine, ${life.health.principles.length} principles, training stats`,
                listening: `${life.listening.podcasts.length} podcasts, ${youtubeCount} youtube, ${audiobooks} audiobooks, ${workPodcastCount} work podcasts`,
                books: `${personalBooks} personal books (use list_reads with shelf "leisure")`
            },
            note: 'Call get_life with topic (now, coffee, camping, health, listening) or query.'
        };
    }

    if (topic === 'now') {
        const { slice, meta } = paginate(life.now.snapshot, page, 6);
        if (page > meta.total_pages) {
            return fail('PAGE_OUT_OF_RANGE', `Page ${page} is past the last page (${meta.total_pages}).`, { ...meta });
        }
        return {
            topic: 'now',
            url: '/life/',
            updated: life.now.updated,
            headline: clip(life.now.headline, 160),
            intro: clip(life.now.intro, 260),
            snapshot: Object.fromEntries(slice.map((s) => [clip(s.label, 28), clip(s.value, 110)])),
            ...(meta.total_pages > 1 ? meta : {})
        };
    }

    const sectionMeta: Record<Exclude<LifeTopic, 'now'>, { url: string; intro: string; facts?: { label: string; value: string }[] }> = {
        coffee: { url: '/life/coffee/', intro: life.coffee.intro, facts: life.coffee.facts },
        camping: { url: '/life/camping/', intro: life.camping.intro, facts: life.camping.facts },
        health: { url: '/life/health/', intro: life.health.intro, facts: life.health.facts },
        listening: { url: '/life/listening/', intro: life.listening.intro }
    };
    const entries = buildLifeEntries(data).filter((e) => e.topic === topic);
    const { slice, meta } = paginate(entries, page, LIFE_PAGE_SIZE);
    if (page > meta.total_pages) {
        return fail('PAGE_OUT_OF_RANGE', `Page ${page} is past the last page (${meta.total_pages}).`, { ...meta });
    }
    const info = sectionMeta[topic];
    const hasStats = topic === 'health' && Boolean(life.health.stats);
    return {
        topic,
        url: info.url,
        ...(page === 1
            ? {
                  intro: clip(info.intro, hasStats ? 95 : 120),
                  ...(info.facts?.length ? { facts: compactFacts(info.facts, hasStats) } : {}),
                  ...(topic === 'health' && life.health.stravaUrl ? { strava_url: life.health.stravaUrl } : {}),
                  ...(hasStats ? { stats: compactTrainingStats(life.health.stats) } : {})
              }
            : {}),
        items: slice.map((e) => e.item),
        ...meta,
        ...(meta.has_more ? { note: `Call again with page ${page + 1} for more.` } : {})
    };
}

const STATIC_PAGES: Record<string, string> = {
    home: '/',
    work: '/work/',
    life: '/life/',
    projects: '/projects/',
    books: '/life/books/',
    coffee: '/life/coffee/',
    camping: '/life/camping/',
    health: '/life/health/',
    listening: '/life/listening/',
    about: '/about/',
    stack: '/stack/',
    contact: '/contact/'
};

async function openPage(args: Args, signal: AbortSignal) {
    const page = str(args.page);
    const item = str(args.item);
    let url: string | undefined = page ? STATIC_PAGES[page] : undefined;
    let externalUrl: string | undefined;

    if (page === 'bookshelf') {
        const q = item ? norm(item) : '';
        const isLeisure = q.startsWith('leis') || q.startsWith('pers') || q === 'life' || q.startsWith('life ') || q.startsWith('book');
        url = isLeisure ? '/life/books/' : '/reads/shelf/technical/';
    } else if (page === 'project' || page === 'read') {
        // A read opens the bookshelf it sits on; its own URL is an external link the agent can share.
        if (!item) {
            return fail('MISSING_ITEM', `Opening a ${page} needs item.`, {
                suggestion: `Ask the user which ${page === 'project' ? 'project' : 'book or article'} to open.`
            });
        }
        const data = await loadData(signal);
        const items: { title: string }[] = page === 'project' ? data.projects : data.reads;
        const found = page === 'project' ? resolveEntry(data.projects, item, describeProject) : resolveEntry(data.reads, item, describeRead);
        if ('candidates' in found) {
            return (page === 'project' && technologyReference(data.projects, item)) || notFound(page, item, found.candidates, items);
        }
        url = found.entry.url;
        if ('externalUrl' in found.entry && found.entry.externalUrl) externalUrl = found.entry.externalUrl;
    }

    if (!url) {
        return fail('INVALID_PAGE', `Unknown page "${page ?? ''}".`, {
            suggestion:
                'Use one of: home, work, life, projects, project, bookshelf, books, read, coffee, camping, health, listening, about, stack, contact.'
        });
    }

    if (signal.aborted) return fail('CANCELLED', 'Navigation was cancelled.');
    // Resolves once the view transition has swapped in the new page.
    await navigate(url);
    const landed = location.pathname.replace(/\/?$/, '/') === url.replace(/\/?$/, '/');
    if (!landed) {
        return fail('NAVIGATION_FAILED', `Could not open ${url}; the browser is still on ${location.pathname}.`, {
            retryable: true,
            suggestion: 'Retry once, or give the user the link to open themselves.'
        });
    }
    return {
        status: 'navigated',
        url: location.pathname,
        page_title: document.title,
        ...(externalUrl ? { external_link: externalUrl } : {})
    };
}

const handlers: Record<string, Handler> = {
    get_profile: getProfile,
    get_experience: getExperience,
    list_projects: listProjects,
    get_project: getProject,
    list_reads: listReads,
    get_tech_stack: getTechStack,
    get_life: getLife,
    open_page: openPage
};

// ── registration ─────────────────────────────────────────────────────────

/** Wraps a handler so data-load failures and bugs come back as actionable payloads, not UnknownError. */
function safe(name: string, handler: Handler): ToolExecuteCallback {
    return async (args, { signal }) => {
        try {
            return await handler(args ?? {}, signal);
        } catch (err) {
            if (signal.aborted) return fail('CANCELLED', `${name} was cancelled.`);
            const message = err instanceof Error ? err.message : String(err);
            return fail('UNAVAILABLE', `Site data could not be loaded (${message}).`, {
                retryable: true,
                suggestion: 'Retry once; if it fails again, tell the user the site data is temporarily unavailable.'
            });
        }
    };
}

/** `window.toolManager` requires an output schema. Every tool returns an object, and failures share the `ToolError` fields. */
const OUTPUT_SCHEMA = {
    type: 'object',
    properties: {
        error: { type: 'string', description: 'What went wrong. Present only when the call failed.' },
        code: { type: 'string', description: 'Machine-readable reason for the failure.' },
        retryable: { type: 'boolean', description: 'Whether the same call may work if repeated.' },
        suggestion: { type: 'string', description: 'What to do next after a failure.' }
    }
};

/** `schema.json` sets a hint only when it is true. Here an unset hint would read as "unknown", so the effect is always stated. */
function toolManagerAnnotations(hints: WebMCP.ToolAnnotations = {}): ToolAnnotations {
    return {
        effectHint: hints.consequentialHint ? 'consequential' : hints.readOnlyHint ? 'none' : 'modifies',
        ...(hints.untrustedContentHint ? { outputTrustHint: 'untrusted' } : {})
    };
}

/**
 * Registers every tool once, on `window.toolManager` or, in browsers that predate it, `document.modelContext`.
 * Resolves when all registrations have settled. Aborting `signal` unregisters the tools.
 */
export async function registerSiteTools(signal: AbortSignal): Promise<void> {
    const { toolManager } = window;
    const { modelContext } = document;

    const register = async ({ name, description, inputSchema, annotations }: ToolDefinition, execute: ToolExecuteCallback) => {
        if (toolManager) {
            // Outside naturalLanguageProperties these would be ignored, and the browser's agent would never see the tool.
            const naturalLanguageProperties = { description, inputSchema, outputSchema: OUTPUT_SCHEMA, annotations: toolManagerAnnotations(annotations) };
            await toolManager.registerTool({ name, naturalLanguageProperties, execute, signal });
        } else {
            await modelContext?.registerTool({ name, description, inputSchema, ...(annotations ? { annotations } : {}), execute }, { signal });
        }
    };

    await Promise.all(
        schema.tools.map(async (def) => {
            const handler = handlers[def.name];
            if (!handler) return console.warn(`[webmcp] no handler for tool "${def.name}"`);
            try {
                await register(def, safe(def.name, handler));
            } catch (err) {
                console.warn(`[webmcp] failed to register "${def.name}"`, err);
            }
        })
    );
}
