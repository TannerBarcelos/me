/**
 * Build-time JSON snapshot consumed by the in-browser WebMCP tools (`src/webmcp/register-tools.ts`).
 * Static output: regenerated on every build, so tools always reflect the published content.
 */
import type { APIRoute } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import siteConfig from '../data/site-config';
import {
    software,
    modelRankings,
    modelHonorableMentions,
    adeTool,
    harnessRankings,
    harnessHonorableMentions,
    personalAgentRankings
} from '../data/stack';
import { lifeNow } from '../data/life/now';
import { coffeeData } from '../data/life/coffee';
import { campingData } from '../data/life/camping';
import { healthData } from '../data/life/health';
import { listeningData } from '../data/life/listening';
import { loadPublicTrainingStats } from '../loaders/workouts';
import type { ContentSection, ProjectRecord, ReadRecord, SiteData } from '../webmcp/site-data';
import { activeProjects, archivedProjects, sortFeaturedProjects, sortReadsByAddedDesc } from '../utils/data-utils';
import { readsShelfPath } from '../utils/reads-links';

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/** Drop images and collapse whitespace; markdown links/emphasis are kept since agents read them fine. */
function cleanMarkdown(src: string): string {
    return src
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/<[^>]+>/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

/** Split a markdown body on `##`/`###` headings so tools can return one section at a time. */
function toSections(body: string): ContentSection[] {
    const sections: ContentSection[] = [];
    let heading = 'Overview';
    let buf: string[] = [];
    const flush = () => {
        const text = cleanMarkdown(buf.join('\n'));
        if (text) sections.push({ heading, text });
    };
    for (const line of body.split('\n')) {
        const m = /^#{2,3}\s+(.+?)\s*#*$/.exec(line);
        if (m) {
            flush();
            heading = m[1].trim();
            buf = [];
        } else {
            buf.push(line);
        }
    }
    flush();
    return sections;
}

export const GET: APIRoute = async () => {
    const about = (await getEntry('pages', 'about'))?.data.about;
    if (!about) throw new Error('pages/about.md must define an `about` block');

    const trainingStats = await loadPublicTrainingStats();

    const contact = await getEntry('pages', 'contact');
    const email = contact?.body.match(/mailto:([^)\s]+)/)?.[1];

    const links: SiteData['profile']['links'] = [
        ...(email ? [{ label: 'Email', url: `mailto:${email}` }] : []),
        ...siteConfig.socialLinks.map((l) => ({ label: l.text, url: l.href })),
        ...siteConfig.footerNavLinks
            .filter((l) => l.text === 'Resume')
            .map((l) => ({ label: l.text, url: new URL(l.href, 'https://tannerbarcelos.com').href })),
        ...siteConfig.headerNavLinks.filter((l) => l.text === 'Blog').map((l) => ({ label: l.text, url: l.href }))
    ];

    const collection = await getCollection('projects');
    const allProjects = [...activeProjects(collection).sort(sortFeaturedProjects), ...archivedProjects(collection)];
    const projects: ProjectRecord[] = allProjects.map((p) => ({
        slug: p.id,
        title: p.data.title,
        description: p.data.description ?? '',
        url: `/projects/${p.id}/`,
        lane: p.data.lane,
        statuses: p.data.tags,
        technologies: p.data.technologies,
        isWorkProject: p.data.isWorkProject,
        isFeatured: p.data.isFeatured && !p.data.archived,
        featuredOrder: p.data.featuredOrder ?? null,
        archived: p.data.archived,
        github: p.data.isWorkProject ? null : (p.data.github ?? null),
        liveUrl: p.data.liveUrl ?? null,
        published: isoDate(p.data.publishDate),
        sections: toSections(p.body ?? '')
    }));

    const reads: ReadRecord[] = (await getCollection('reads')).sort(sortReadsByAddedDesc).map((r) => ({
        slug: r.slug,
        title: r.data.title,
        authors: r.data.authors,
        kind: r.data.kind,
        shelf: r.data.shelf,
        medium: r.data.medium ?? null,
        progress: r.data.readProgress ?? null,
        readingNow: r.data.readingNow,
        readingNowOrder: r.data.readingNowOrder ?? null,
        year: r.data.publicationYear ?? null,
        source: r.data.source ?? null,
        topics: r.data.topics,
        description: (r.data.description ?? '').trim(),
        notes: cleanMarkdown(r.body),
        // Per-read pages are redirects to the external source; the shelf is the on-site home for a read.
        url: readsShelfPath(r.data.shelf),
        externalUrl: r.data.url ?? null,
        added: isoDate(r.data.addedDate)
    }));

    const ranking = (items: typeof modelRankings) =>
        items.map((i) => ({
            rank: i.rank,
            name: i.name,
            tags: i.tags.map((t) => t.label),
            summary: i.body,
            pros: i.pros ?? [],
            cons: i.cons ?? []
        }));

    const data: SiteData = {
        profile: {
            name: siteConfig.title,
            headline: about.headline,
            summary: about.intro.map(cleanMarkdown),
            facts: about.facts,
            focus: about.focus,
            principles: about.principles,
            links
        },
        experience: about.experience.map((e) => ({
            company: e.company,
            role: e.role,
            period: e.period,
            location: e.location ?? null,
            highlights: e.groups.length > 0 ? e.groups.flatMap((g) => g.highlights) : e.highlights
        })),
        metrics: about.metrics,
        education: about.education ?? null,
        projects,
        reads,
        stack: {
            software: software.map((s) => ({
                category: s.title,
                summary: s.intro,
                items: s.rows.map((r) => ({ tools: r.label, detail: r.detail ?? '' }))
            })),
            models: ranking(modelRankings),
            modelMentions: modelHonorableMentions.map((m) => ({ name: m.name, use: m.use })),
            ade: ranking([adeTool])[0],
            harnesses: ranking(harnessRankings),
            harnessMentions: harnessHonorableMentions.map((m) => ({ name: m.name, use: m.use })),
            personalAgents: ranking(personalAgentRankings)
        },
        life: {
            now: {
                updated: lifeNow.updated,
                headline: lifeNow.headline,
                intro: cleanMarkdown(lifeNow.intro),
                snapshot: lifeNow.snapshot.map((s) => ({ label: s.label, value: s.value }))
            },
            coffee: {
                intro: cleanMarkdown(coffeeData.intro),
                facts: coffeeData.facts.map((f) => ({ label: f.label, value: f.value })),
                gear: coffeeData.gear.map((g) => ({
                    name: g.name,
                    category: g.category,
                    role: g.role,
                    summary: cleanMarkdown(g.summary)
                })),
                recipes: coffeeData.recipes.map((r) => ({
                    name: r.name,
                    method: r.method,
                    specs: r.specs,
                    summary: cleanMarkdown(r.summary)
                })),
                beans: coffeeData.beans.map((b) => ({
                    roaster: b.roaster,
                    coffee: b.coffee,
                    origin: b.origin,
                    process: b.process,
                    status: b.status,
                    tastingNotes: b.tastingNotes,
                    summary: cleanMarkdown(b.summary)
                })),
                cafes: coffeeData.cafes.map((c) => ({
                    name: c.name,
                    location: c.location,
                    order: c.order
                }))
            },
            camping: {
                intro: cleanMarkdown(campingData.intro),
                facts: campingData.facts.map((f) => ({ label: f.label, value: f.value })),
                trips: campingData.trips.map((t) => ({
                    campground: t.campground,
                    region: t.region,
                    dates: t.dates,
                    status: t.status,
                    site: t.site ?? null,
                    summary: cleanMarkdown(t.summary)
                })),
                rituals: campingData.rituals.map((r) => ({ title: r.title, body: cleanMarkdown(r.body) })),
                kit: campingData.kit.map((k) => ({ title: k.title, body: cleanMarkdown(k.body) }))
            },
            health: {
                intro: cleanMarkdown(healthData.intro),
                facts: healthData.facts.map((f) => ({ label: f.label, value: f.value })),
                // Strictly sanitized aggregate stats only (omit raw 84-day grid and never expose PRs/exercises/routes).
                stats: {
                    source: trainingStats.source,
                    updatedAt: trainingStats.updatedAt,
                    weeklyVolumeLbs: trainingStats.weeklyVolumeLbs,
                    weeklySets: trainingStats.weeklySets,
                    weeklySessions: trainingStats.weeklySessions,
                    milesThisYear: trainingStats.milesThisYear,
                    workoutStreakDays: trainingStats.workoutStreakDays,
                    workoutStreakWeeks: trainingStats.workoutStreakWeeks
                },
                gym: healthData.gym.map((g) => ({
                    name: g.name,
                    category: g.category,
                    role: g.role,
                    summary: cleanMarkdown(g.summary)
                })),
                journey: healthData.journey.map((j) => ({
                    phase: j.phase,
                    period: j.period,
                    focus: cleanMarkdown(j.focus),
                    highlights: j.highlights.map(cleanMarkdown)
                })),
                routine: healthData.routine.map((r) => ({ title: r.title, body: cleanMarkdown(r.body) })),
                principles: healthData.principles.map((p) => ({ title: p.title, body: cleanMarkdown(p.body) }))
            },
            listening: {
                intro: cleanMarkdown(listeningData.intro),
                podcasts: listeningData.podcasts.map((p) => ({
                    title: p.title,
                    host: p.host,
                    queue: p.queue,
                    cadence: p.cadence,
                    summary: cleanMarkdown(p.summary)
                })),
                youtube: listeningData.youtube.map((y) => ({
                    title: y.title,
                    topic: y.topic,
                    summary: cleanMarkdown(y.summary)
                })),
                workPodcasts: listeningData.workPodcasts.map((p) => ({
                    title: p.title,
                    host: p.host,
                    queue: p.queue,
                    cadence: p.cadence,
                    summary: cleanMarkdown(p.summary)
                }))
            }
        }
    };

    return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
};
