/**
 * Stack page content: languages, platforms, AI models, ADE & harnesses, and personal agents.
 * Shared by `pages/stack.astro` and the WebMCP `get_tech_stack` tool.
 */
import type { SimpleIcon } from 'simple-icons';
import {
    siAnthropic,
    siApple,
    siAstro,
    siBun,
    siClaude,
    siCloudflareworkers,
    siDocker,
    siFigma,
    siGithubactions,
    siGo,
    siGoogle,
    siGooglegemini,
    siGraphql,
    siJavascript,
    siModelcontextprotocol,
    siMysql,
    siNodedotjs,
    siOpenjdk,
    siPostgresql,
    siReact,
    siRedis,
    siSocketdotio,
    siSqlite,
    siSwift,
    siTailwindcss,
    siTanstack,
    siTypescript,
    siVercel,
    siVite
} from 'simple-icons';

// Plain "G" monogram for Grok (no official mark in simple-icons).
const siGrok: SimpleIcon = {
    title: 'Grok',
    slug: 'grok',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 5 7" fill="currentColor"><path d="M1,0h1v1h-1z M2,0h1v1h-1z M3,0h1v1h-1z M0,1h1v1h-1z M4,1h1v1h-1z M0,2h1v1h-1z M0,3h1v1h-1z M3,3h1v1h-1z M4,3h1v1h-1z M0,4h1v1h-1z M4,4h1v1h-1z M0,5h1v1h-1z M4,5h1v1h-1z M1,6h1v1h-1z M2,6h1v1h-1z M3,6h1v1h-1z"/></svg>',
    path: 'M1,0h1v1h-1z M2,0h1v1h-1z M3,0h1v1h-1z M0,1h1v1h-1z M4,1h1v1h-1z M0,2h1v1h-1z M0,3h1v1h-1z M3,3h1v1h-1z M4,3h1v1h-1z M0,4h1v1h-1z M4,4h1v1h-1z M0,5h1v1h-1z M4,5h1v1h-1z M1,6h1v1h-1z M2,6h1v1h-1z M3,6h1v1h-1z',
    source: 'https://x.ai',
    hex: '000000'
};

// Geometric terminal-grid mark for T3 Code (not in simple-icons).
const siT3Code: SimpleIcon = {
    title: 'T3 Code',
    slug: 't3code',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M2 3h20v18H2V3zm2 2v14h16V5H4zm2 2h7v2h-2.5v8h-2V9H6V7zm8 0h4v10h-4v-2h2v-2h-2v-2h2V9h-2V7z"/></svg>',
    path: 'M2 3h20v18H2V3zm2 2v14h16V5H4zm2 2h7v2h-2.5v8h-2V9H6V7zm8 0h4v10h-4v-2h2v-2h-2v-2h2V9h-2V7z',
    source: 'https://t3.codes',
    hex: '000000'
};

const siOpenAI: SimpleIcon = {
    title: 'OpenAI',
    slug: 'openai',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-openai" viewBox="0 0 16 16"><path d="M14.949 6.547a3.94 3.94 0 0 0-.348-3.273 4.11 4.11 0 0 0-4.4-1.934A4.1 4.1 0 0 0 8.423.2 4.15 4.15 0 0 0 6.305.086a4.1 4.1 0 0 0-1.891.948 4.04 4.04 0 0 0-1.158 1.753 4.1 4.1 0 0 0-1.563.679A4 4 0 0 0 .554 4.72a3.99 3.99 0 0 0 .502 4.731 3.94 3.94 0 0 0 .346 3.274 4.11 4.11 0 0 0 4.402 1.933c.382.425.852.764 1.377.995.526.231 1.095.35 1.67.346 1.78.002 3.358-1.132 3.901-2.804a4.1 4.1 0 0 0 1.563-.68 4 4 0 0 0 1.14-1.253 3.99 3.99 0 0 0-.506-4.716m-6.097 8.406a3.05 3.05 0 0 1-1.945-.694l.096-.054 3.23-1.838a.53.53 0 0 0 .265-.455v-4.49l1.366.778q.02.011.025.035v3.722c-.003 1.653-1.361 2.992-3.037 2.996m-6.53-2.75a2.95 2.95 0 0 1-.36-2.01l.095.057L5.29 12.09a.53.53 0 0 0 .527 0l3.949-2.246v1.555a.05.05 0 0 1-.022.041L6.473 13.3c-1.454.826-3.311.335-4.15-1.098m-.85-6.94A3.02 3.02 0 0 1 3.07 3.949v3.785a.51.51 0 0 0 .262.451l3.93 2.237-1.366.779a.05.05 0 0 1-.048 0L2.585 9.342a2.98 2.98 0 0 1-1.113-4.094zm11.216 2.571L8.747 5.576l1.362-.776a.05.05 0 0 1 .048 0l3.265 1.86a3 3 0 0 1 1.173 1.207 2.96 2.96 0 0 1-.27 3.2 3.05 3.05 0 0 1-1.36.997V8.279a.52.52 0 0 0-.276-.445m1.36-2.015-.097-.057-3.226-1.855a.53.53 0 0 0-.53 0L6.249 6.153V4.598a.04.04 0 0 1 .019-.04L9.533 2.7a3.07 3.07 0 0 1 3.257.139c.474.325.843.778 1.066 1.303.223.526.289 1.103.191 1.664zM5.503 8.575 4.139 7.8a.05.05 0 0 1-.026-.037V4.049c0-.57.166-1.127.476-1.607s.752-.864 1.275-1.105a3.08 3.08 0 0 1 3.234.41l-.096.054-3.23 1.838a.53.53 0 0 0-.265.455zm.742-1.577 1.758-1 1.762 1v2l-1.755 1-1.762-1z"/></svg>',
    path: 'M14.949 6.547a3.94 3.94 0 0 0-.348-3.273 4.11 4.11 0 0 0-4.4-1.934A4.1 4.1 0 0 0 8.423.2 4.15 4.15 0 0 0 6.305.086a4.1 4.1 0 0 0-1.891.948 4.04 4.04 0 0 0-1.158 1.753 4.1 4.1 0 0 0-1.563.679A4 4 0 0 0 .554 4.72a3.99 3.99 0 0 0 .502 4.731 3.94 3.94 0 0 0 .346 3.274 4.11 4.11 0 0 0 4.402 1.933c.382.425.852.764 1.377.995.526.231 1.095.35 1.67.346 1.78.002 3.358-1.132 3.901-2.804a4.1 4.1 0 0 0 1.563-.68 4 4 0 0 0 1.14-1.253 3.99 3.99 0 0 0-.506-4.716m-6.097 8.406a3.05 3.05 0 0 1-1.945-.694l.096-.054 3.23-1.838a.53.53 0 0 0 .265-.455v-4.49l1.366.778q.02.011.025.035v3.722c-.003 1.653-1.361 2.992-3.037 2.996m-6.53-2.75a2.95 2.95 0 0 1-.36-2.01l.095.057L5.29 12.09a.53.53 0 0 0 .527 0l3.949-2.246v1.555a.05.05 0 0 1-.022.041L6.473 13.3c-1.454.826-3.311.335-4.15-1.098m-.85-6.94A3.02 3.02 0 0 1 3.07 3.949v3.785a.51.51 0 0 0 .262.451l3.93 2.237-1.366.779a.05.05 0 0 1-.048 0L2.585 9.342a2.98 2.98 0 0 1-1.113-4.094zm11.216 2.571L8.747 5.576l1.362-.776a.05.05 0 0 1 .048 0l3.265 1.86a3 3 0 0 1 1.173 1.207 2.96 2.96 0 0 1-.27 3.2 3.05 3.05 0 0 1-1.36.997V8.279a.52.52 0 0 0-.276-.445m1.36-2.015-.097-.057-3.226-1.855a.53.53 0 0 0-.53 0L6.249 6.153V4.598a.04.04 0 0 1 .019-.04L9.533 2.7a3.07 3.07 0 0 1 3.257.139c.474.325.843.778 1.066 1.303.223.526.289 1.103.191 1.664zM5.503 8.575 4.139 7.8a.05.05 0 0 1-.026-.037V4.049c0-.57.166-1.127.476-1.607s.752-.864 1.275-1.105a3.08 3.08 0 0 1 3.234.41l-.096.054-3.23 1.838a.53.53 0 0 0-.265.455zm.742-1.577 1.758-1 1.762 1v2l-1.755 1-1.762-1z',
    source: 'https://openai.com/brand',
    hex: '000000'
};

export type SoftwareRow = { icon: SimpleIcon[]; label: string; detail?: string };

export const software: { id: string; title: string; intro: string; rows: SoftwareRow[] }[] = [
    {
        id: 'languages',
        title: 'Languages',
        intro: 'The programming languages I use across web, backend, and Apple apps.',
        rows: [
            {
                icon: [siTypescript, siJavascript, siGo, siOpenjdk, siSwift],
                label: 'TypeScript · JavaScript · Go · Java · Swift · SQL',
                detail: 'TypeScript and JavaScript for web apps and tools, Go and Java for APIs, Swift for Apple apps and SQL for queries.'
            }
        ]
    },
    {
        id: 'web-ui',
        title: 'Web UI',
        intro: 'I use TanStack Query for caching, TanStack Router for navigation and Astro for static sites like this one.',
        rows: [
            {
                icon: [siReact, siTanstack, siTailwindcss, siVite, siAstro],
                label: 'React · TanStack Query & Router · Tailwind CSS · Vite · Astro',
                detail: 'React with TanStack Query and Router, Tailwind CSS for styling and Vite for builds. I built this site with Astro.'
            }
        ]
    },
    {
        id: 'apple',
        title: 'Native Apple apps',
        intro: 'Tools for offline-first iPhone, iPad, and Mac apps.',
        rows: [
            {
                icon: [siSwift, siApple],
                label: 'SwiftUI · SwiftData · CloudKit',
                detail: 'SwiftUI for offline-first iPhone, iPad and Mac apps. SwiftData stores data locally. CloudKit syncs privately via iCloud.'
            }
        ]
    },
    {
        id: 'backend',
        title: 'Backend and APIs',
        intro: 'Servers, edge runtimes, and the interfaces connecting clients to data.',
        rows: [
            {
                icon: [siGo, siNodedotjs, siBun, siCloudflareworkers, siGraphql, siSocketdotio],
                label: 'Go · Java · Node.js · Bun · Cloudflare Workers · GraphQL · REST · WebSockets',
                detail: 'Go and Java services. TypeScript APIs on Node.js, Bun and Cloudflare Workers. REST, GraphQL and real-time WebSockets.'
            }
        ]
    },
    {
        id: 'ai-tooling',
        title: 'AI tools and protocols',
        intro: 'Libraries and standards for agent integrations and AI-driven interfaces.',
        rows: [
            {
                icon: [siModelcontextprotocol, siVercel],
                label: 'MCP · CopilotKit · Vercel AI SDK',
                detail: 'MCP (Model Context Protocol) for agent servers. CopilotKit and the Vercel AI SDK for AI-generated UI and tool calls.'
            }
        ]
    },
    {
        id: 'platform',
        title: 'Data, delivery and design',
        intro: 'Databases, deployment pipelines, and UI prototyping.',
        rows: [
            {
                icon: [siPostgresql, siMysql, siSqlite, siRedis],
                label: 'PostgreSQL · MySQL · SQLite · Redis',
                detail: 'PostgreSQL and MySQL for app data, SQLite for local storage and Redis for caching.'
            },
            {
                icon: [siDocker, siGithubactions, siFigma],
                label: 'Docker · GitHub Actions · Figma',
                detail: 'Docker for repeatable builds, GitHub Actions for checks and deployments, and Figma for prototypes.'
            }
        ]
    }
];

export type RankItem = {
    rank: string;
    name: string;
    icon: SimpleIcon;
    viewBox?: string;
    tags: { label: string; tone: 'neutral' | 'violet' | 'emerald' | 'sky' }[];
    body: string;
    pros?: string[];
    cons?: string[];
};

export const modelRankings: RankItem[] = [
    {
        rank: '01',
        name: 'Claude Opus 5.6',
        icon: siAnthropic,
        tags: [
            { label: 'backend', tone: 'neutral' },
            { label: 'deep research', tone: 'neutral' }
        ],
        body: 'I use Opus for hard backend problems, deep research, and IronMile’s 3D work and workout models. It also builds interfaces from Astra’s plans.',
        pros: [
            'It coordinates sub-agents reliably in Claude Code and T3 Code.',
            'It writes clean UI code and uses much less of my quota than Astra.'
        ],
        cons: [
            'Long sessions use more quota than lighter models.',
            'I prefer Astra for visual design.'
        ]
    },
    {
        rank: '02',
        name: 'GPT-6.3 Astra',
        icon: siOpenAI,
        viewBox: '0 0 16 16',
        tags: [
            { label: 'UI planning', tone: 'neutral' },
            { label: 'frontend design', tone: 'neutral' }
        ],
        body: 'I plan interfaces with Astra, then hand its designs to Opus to build.',
        pros: [
            'It has the best eye for visual design of any model I use.',
            'Its plans give Opus clear steps to follow.'
        ],
        cons: [
            'It’s expensive and hits usage limits quickly.',
            'I prefer Opus for complex backend work and coordinating agents.'
        ]
    },
    {
        rank: '03',
        name: 'Gemini 4 Neon',
        icon: siGooglegemini,
        tags: [
            { label: 'frontend', tone: 'neutral' },
            { label: 'UI fallback', tone: 'neutral' }
        ],
        body: 'I use Neon for frontend work and UI polish when I hit my Astra and Opus limits.',
        pros: [
            'It produces polished interfaces.',
            'Its large context window helps it work quickly across a codebase.'
        ],
        cons: [
            'Opus is stronger on complex backend systems and architecture.'
        ]
    },
    {
        rank: '04',
        name: 'GPT-6.2 Sol',
        icon: siOpenAI,
        viewBox: '0 0 16 16',
        tags: [
            { label: 'backend', tone: 'neutral' },
            { label: 'testing', tone: 'neutral' }
        ],
        body: 'I use Sol for straightforward backend changes and tests with clear requirements.',
        pros: [
            'It’s fast and reliable on focused tasks.',
            'It uses less of my quota than Astra or Opus.'
        ],
        cons: [
            'Opus handles complex or unclear requirements better.',
            'I prefer Astra for visual design.'
        ]
    }
];

export type MentionItem = {
    name: string;
    use: string;
    tags: { label: string; tone: 'neutral' | 'violet' | 'emerald' | 'sky' }[];
};

export const modelHonorableMentions: MentionItem[] = [];

export const adeTool: RankItem = {
    rank: 'ADE',
    name: 'T3 Code',
    icon: siT3Code,
    tags: [
        { label: 'agent coordination', tone: 'neutral' },
        { label: 'worktrees', tone: 'neutral' }
    ],
    body: 'T3 Code is my agentic development environment. I run every coding thread here, with Claude Code, Codex and Antigravity in one workspace.',
    pros: [
        'I can run tasks in separate Git worktrees and delegate across providers.',
        'I can start coding tasks remotely through Grok Bot.'
    ],
    cons: [
        'Opening a terminal is quicker for a one-line edit.'
    ]
};

export const harnessRankings: RankItem[] = [
    {
        rank: '01',
        name: 'Claude Code',
        icon: siClaude,
        tags: [
            { label: 'Opus 5.6', tone: 'neutral' },
            { label: 'sub-agents', tone: 'neutral' }
        ],
        body: 'I use Claude Code with Opus 5.6 for backend work, deep research and building interfaces from Astra’s plans.',
        pros: [
            'It follows through on long, multi-step tasks.',
            'It coordinates nested sub-agents reliably.'
        ],
        cons: [
            'Several heavy threads can use up my quota quickly.'
        ]
    },
    {
        rank: '02',
        name: 'Codex',
        icon: siOpenAI,
        viewBox: '0 0 16 16',
        tags: [
            { label: 'Astra', tone: 'neutral' },
            { label: 'Sol', tone: 'neutral' }
        ],
        body: 'I use Codex to plan interfaces with GPT-6.3 Astra and make focused backend changes with GPT-6.2 Sol.',
        pros: [
            'It runs multi-step tasks independently in isolated worktrees.',
            'I can switch models to suit the task.'
        ],
        cons: [
            'Astra uses up my quota quickly, so I save it for UI planning.'
        ]
    },
    {
        rank: '03',
        name: 'Antigravity',
        icon: siGoogle,
        tags: [
            { label: 'Neon', tone: 'neutral' },
            { label: 'UI fallback', tone: 'neutral' }
        ],
        body: 'I use Google’s Antigravity to run Gemini 4 Neon when I reach my Astra and Opus limits.',
        pros: [
            'It handles UI polish and multi-file edits quickly.',
            'It gives me extra capacity when my other providers hit their limits.'
        ],
        cons: [
            'Claude Code with Opus is stronger on complex backend work.'
        ]
    }
];

export const harnessHonorableMentions: MentionItem[] = [];

export const personalAgentRankings: RankItem[] = [
    {
        rank: '01',
        name: 'Grok Bot',
        icon: siGrok,
        viewBox: '0 0 5 7',
        tags: [
            { label: 'project management', tone: 'neutral' },
            { label: 'personal automation', tone: 'neutral' }
        ],
        body: 'Grok Bot is my front door for work. My chief-of-staff bot takes requests, tracks my projects and assigns coding tasks to project bots, one per app. They run those tasks in T3 Code. Other bots handle my personal tasks.',
        pros: [
            'I can start work on any app from one place.',
            'My personal bots manage X bookmarks, content and new post alerts.'
        ]
    }
];
