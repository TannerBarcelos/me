import { defineCollection, z } from 'astro:content';
import { projectsLoader } from '../loaders/projects';
import { READ_KINDS } from '../data/read-kinds';
import { READ_PROGRESS_IDS } from '../data/read-progress';
import { READ_SHELVES } from '../data/read-shelves';
import { PROJECT_LANES } from '../data/project-lanes';
import { PROJECT_TAG_IDS } from '../data/project-tags';

const readKindSchema = z.enum(READ_KINDS);
const readShelfSchema = z.enum(READ_SHELVES);
const readProgressSchema = z.enum(READ_PROGRESS_IDS);

const projectLaneSchema = z.enum(PROJECT_LANES);
const projectTagIdSchema = z.enum(PROJECT_TAG_IDS);

const seoSchema = z.object({
    title: z.string().min(5).max(120).optional(),
    description: z.string().min(15).max(160).optional(),
    image: z
        .object({
            src: z.string(),
            alt: z.string().optional()
        })
        .optional(),
    pageType: z.enum(['website', 'article']).default('website')
});

/** Structured profile data for the About page (pages/about.md only). Inline markdown is allowed in text fields. */
const aboutSchema = z.object({
    /** One-sentence headline under the name on the homepage, also sent to WebMCP. */
    headline: z.string(),
    /** Intro paragraphs (markdown). */
    intro: z.array(z.string()).min(1),
    /** Quick facts strip: role, team, location, etc. */
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    /** Headline numbers from work, each with a short context line. */
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    /** Areas of focus, each optionally linking to related project slugs. */
    focus: z
        .array(
            z.object({
                title: z.string(),
                body: z.string(),
                projects: z.array(z.string()).default([])
            })
        )
        .default([]),
    /** Working principles (markdown body). */
    principles: z.array(z.object({ title: z.string(), body: z.string() })).default([]),
    /** Career history, newest first. */
    experience: z
        .array(
            z.object({
                company: z.string(),
                role: z.string(),
                period: z.string(),
                location: z.string().optional(),
                highlights: z.array(z.string()).default([]),
                /** Product or theme blocks under a role, matching the resume. */
                groups: z
                    .array(
                        z.object({
                            title: z.string(),
                            detail: z.string().optional(),
                            highlights: z.array(z.string()).default([])
                        })
                    )
                    .default([])
            })
        )
        .default([]),
    education: z
        .object({
            school: z.string(),
            degree: z.string(),
            year: z.string()
        })
        .optional()
});

const pages = defineCollection({
    schema: z.object({
        title: z.string(),
        seo: seoSchema.optional(),
        about: aboutSchema.optional()
    })
});

const projects = defineCollection({
    loader: projectsLoader(),
    schema: z.object({
        title: z.string(),
        description: z.string().optional(),
        publishDate: z.coerce.date(),
        isFeatured: z.boolean().default(false),
        /** Lower numbers first in the shared featured project list. */
        featuredOrder: z.number().int().positive().optional(),
        /** Employer / client work — hides the GitHub link since the code isn't mine to share. */
        isWorkProject: z.boolean().default(false),
        /** Repo link, shown under the title with a GitHub icon. Omit for work projects or private repos. */
        github: z.string().url().optional(),
        /** Live site link, shown under the title before GitHub. */
        liveUrl: z.string().url().optional(),
        /** Stack chips rendered under the title (e.g. React, Swift, PostgreSQL). */
        technologies: z.array(z.string()).default([]),
        /** Apps vs AI & agents — drives the two lane tabs on the projects page. */
        lane: projectLaneSchema.default('apps'),
        tags: z.array(projectTagIdSchema).min(1).default(['planned']),
        /** Paused or on the back burner: listed only in the Archived section of the projects page, whatever `isFeatured` says. */
        archived: z.boolean().default(false),
        seo: seoSchema.optional()
    })
});

const readMediumSchema = z.enum(['print', 'kindle', 'audiobook']);

const bookCoverSchema = z.object({
    /** Path under public/ (e.g. '/books/lonesome-dove.webp'). */
    src: z.string(),
    /** Width / height aspect ratio of the cover artwork. */
    aspect: z.number().positive().default(0.66),
    /** Spine readability tone for wrapping cover art on the 3D landing page. */
    tone: z.enum(['light', 'dark']).default('dark'),
    /** Base board hex color for paperback edges and back cover. */
    board: z.string().default('#1c1b18'),
    /** Accent hex color for the spine rule and diamond separator. */
    accent: z.string().default('#8e4914'),
    /** Half-thickness in 3D scene units (approx. 0.12 thin paperback to 0.19 doorstopper). */
    thickness: z.number().positive().default(0.135),
    /** One or two short uppercase lines for the publisher colophon on the spine. */
    publisherLines: z.array(z.string()).min(1).max(2).optional()
});

const reads = defineCollection({
    schema: z.object({
        title: z.string(),
        authors: z.array(z.string()).min(1),
        kind: readKindSchema,
        /** Technical (Work bookshelf) vs leisure (Life books). */
        shelf: readShelfSchema.default('technical'),
        /** Reading medium for personal books (optional). */
        medium: readMediumSchema.optional(),
        /** Optional cover art & physical book metadata used by the 3D landing page and personal books. */
        cover: bookCoverSchema.optional(),
        /** Canonical / purchase / original link */
        url: z.string().url().optional(),
        /** Venue or publisher, e.g. O'Reilly, ACM Queue */
        source: z.string().optional(),
        publicationYear: z.number().int().min(1000).max(2100).optional(),
        /** When you added it to this list (used for default sort) */
        addedDate: z.coerce.date(),
        /** Free-form facets for browsing at scale */
        topics: z.array(z.string()).default([]),
        description: z.string().optional(),
        /** Progress shown beside the format on the shelf. Optional: `readingNow` already shows “Reading”. */
        readProgress: readProgressSchema.optional(),
        /** Show on homepage under “what I’m reading”. */
        readingNow: z.boolean().default(false),
        /** Lower numbers first; ties fall back to added date (newer first). */
        readingNowOrder: z.number().int().optional(),
        seo: seoSchema.optional()
    })
});

export const collections = { pages, projects, reads };
