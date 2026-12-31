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
                detail: 'TypeScript and JavaScript for web apps and tools. Go and Java for backend services and APIs. Swift for native Apple apps, and SQL for database queries.'
            }
        ]
    },
    {
        id: 'web-ui',
        title: 'Web UI and client tools',
        intro: 'Frameworks and styling for product interfaces and content sites.',
        rows: [
            {
                icon: [siReact, siTanstack, siTailwindcss, siVite, siAstro],
                label: 'React · TanStack Query & Router · Tailwind CSS · Vite · Astro',
                detail: 'React with TanStack Query and Router for fast data caching and navigation. Tailwind CSS for styling, Vite for builds, and Astro for static sites like this one.'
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
                detail: 'Native interfaces in SwiftUI backed by on-device SwiftData storage and private CloudKit sync when iCloud is on.'
            }
        ]
    },
    {
        id: 'backend',
        title: 'Backend, runtimes and APIs',
        intro: 'Servers, edge runtimes, and the interfaces connecting clients to data.',
        rows: [
            {
                icon: [siGo, siNodedotjs, siBun, siCloudflareworkers, siGraphql, siSocketdotio],
                label: 'Go · Java · Node.js · Bun · Cloudflare Workers · GraphQL · REST · WebSockets',
                detail: 'Go and Java for production services, plus Node.js, Bun, and Cloudflare Workers for TypeScript APIs. GraphQL (a structured query layer), REST, and WebSockets (live two-way connections) for client and real-time surfaces.'
            }
        ]
    },
    {
        id: 'ai-tooling',
        title: 'AI tooling and protocols',
        intro: 'Libraries and standards for agent integrations and AI-driven interfaces.',
        rows: [
            {
                icon: [siModelcontextprotocol, siVercel],
                label: 'MCP · CopilotKit · Vercel AI SDK',
                detail: 'MCP (Model Context Protocol, a standard way for AI tools to connect to apps) for agent servers, plus CopilotKit and the Vercel AI SDK for generative UI (interfaces built from AI answers) and tool calling.'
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
                detail: 'Relational databases for structured app data, SQLite for local and on-device storage, and Redis for caching.'
            },
            {
                icon: [siDocker, siGithubactions, siFigma],
                label: 'Docker · GitHub Actions · Figma',
                detail: 'Containers for repeatable builds, GitHub Actions for automated CI (continuous integration) checks and deploys, and Figma for early UI design.'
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
            { label: 'backend', tone: 'sky' },
            { label: 'deep research', tone: 'emerald' },
            { label: 'orchestration', tone: 'violet' },
            { label: 'UI builds', tone: 'neutral' }
        ],
        body: 'My top overall model. I use Opus 5.6 for backend work and my hardest tasks, including deep research, 3D work and workout models for my IronMile app, and orchestrating sub-agents inside Claude Code or T3 Code. It also builds my UI from Astra’s plans, because it writes cleaner UI code and uses far less of my allowance.',
        pros: [
            'Best judgment on complex backend work, deep research, and 3D or domain modeling',
            'Orchestrates sub-agents reliably across Claude Code and T3 Code',
            'Writes clean UI code from Astra’s plans while using far less of my allowance'
        ],
        cons: [
            'Uses quota faster than lighter models during long sessions',
            'Astra still wins when I want the highest visual polish and design taste'
        ]
    },
    {
        rank: '02',
        name: 'GPT-6.3 Astra',
        icon: siOpenAI,
        viewBox: '0 0 16 16',
        tags: [
            { label: 'UI planning', tone: 'violet' },
            { label: 'taste', tone: 'emerald' },
            { label: 'frontend', tone: 'sky' }
        ],
        body: 'My UI planner. Astra has the best visual taste, so it plans the design and direction, then Opus 5.6 builds it. That saves Astra for the part where its taste matters most.',
        pros: [
            'Best model I use for visual taste and frontend design direction',
            'Its plans give Opus 5.6 a clear design to build from'
        ],
        cons: [
            'Expensive and burns through usage limits fast, so I save it for planning',
            'Opus is still my default for hard backend systems and sub-agent orchestration'
        ]
    },
    {
        rank: '03',
        name: 'Gemini 4 Neon',
        icon: siGooglegemini,
        tags: [
            { label: 'frontend', tone: 'violet' },
            { label: 'UI fallback', tone: 'emerald' },
            { label: 'fast', tone: 'sky' }
        ],
        body: 'An excellent UI model that I fall back to when my limits on Astra and Opus run out. It moves quickly across large codebases and handles visual polish well.',
        pros: [
            'Strong frontend and UI quality when Astra and Opus hit limits',
            'Fast with a large context window for repo-wide changes'
        ],
        cons: [
            'Not as strong as Opus on complex backend engineering',
            'Opus clearly outperforms it on hard architecture and systems tasks'
        ]
    },
    {
        rank: '04',
        name: 'GPT-6.2 Sol',
        icon: siOpenAI,
        viewBox: '0 0 16 16',
        tags: [
            { label: 'backend', tone: 'sky' },
            { label: 'scoped tasks', tone: 'emerald' },
            { label: 'fast', tone: 'neutral' }
        ],
        body: 'A solid backend coding model for clear, well-scoped implementation tasks. It is fast and dependable, though less capable than Opus when a problem gets hard.',
        pros: [
            'Reliable and fast for straightforward backend changes and tests',
            'Lighter on usage limits than Astra or Opus'
        ],
        cons: [
            'Less capable than Opus on ambiguous or complex backend work',
            'Not my pick for high-taste UI work'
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
        { label: 'ADE', tone: 'violet' },
        { label: 'orchestration', tone: 'emerald' },
        { label: 'worktrees', tone: 'sky' }
    ],
    body: 'T3 Code is my ADE (Agentic Development Environment, a workspace for coordinating AI coding agents). I do not work directly inside individual harnesses anymore. Every coding thread runs through T3 Code across isolated Git worktrees (separate branch checkouts), and I also trigger runs remotely from Claude Duet or Grok Bot.',
    pros: [
        'One place to orchestrate Claude Code, Codex, and Antigravity side by side',
        'Parallel threads, isolated Git worktrees, and cross-provider delegation keep big tasks clean',
        'Connects with personal agents like Duet and Grok Bot so I can kick off work from anywhere'
    ],
    cons: [
        'Heavier than opening a single CLI when I only want a tiny one-line edit'
    ]
};

export const harnessRankings: RankItem[] = [
    {
        rank: '01',
        name: 'Claude Code',
        icon: siClaude,
        tags: [
            { label: 'Opus 5.6', tone: 'violet' },
            { label: 'backend', tone: 'sky' },
            { label: 'sub-agents', tone: 'emerald' }
        ],
        body: 'My main harness inside T3 Code for Opus 5.6. I route backend engineering, UI builds from Astra’s plans, deep research, and nested sub-agent orchestration here.',
        pros: [
            'Best follow-through on long, multi-step work and sub-agent coordination',
            'Direct runner for Opus 5.6 inside T3 Code threads'
        ],
        cons: [
            'Usage limits tighten quickly when running several heavy threads at once'
        ]
    },
    {
        rank: '02',
        name: 'Codex',
        icon: siOpenAI,
        viewBox: '0 0 16 16',
        tags: [
            { label: 'Astra', tone: 'violet' },
            { label: 'Sol', tone: 'sky' },
            { label: 'UI planning & backend', tone: 'emerald' }
        ],
        body: 'My OpenAI harness inside T3 Code for GPT-6.3 Astra and GPT-6.2 Sol. I use it to plan UI on Astra and to run well-defined backend tasks on Sol.',
        pros: [
            'Runs Astra for UI planning and Sol for fast backend passes',
            'Reliable inside isolated worktrees for autonomous multi-step runs'
        ],
        cons: [
            'Astra quota burns quickly, so I keep its threads to UI planning'
        ]
    },
    {
        rank: '03',
        name: 'Antigravity',
        icon: siGoogle,
        tags: [
            { label: 'Neon', tone: 'violet' },
            { label: 'UI fallback', tone: 'emerald' },
            { label: 'fast', tone: 'sky' }
        ],
        body: 'Google’s harness inside T3 Code for Gemini 4 Neon. I use it for fast frontend work and UI polish when my Astra and Opus limits run out.',
        pros: [
            'Fast runner for Neon on frontend polish and multi-file edits',
            'Extra capacity when Anthropic and OpenAI quotas are tight'
        ],
        cons: [
            'Not as strong as Claude Code with Opus on deep backend work'
        ]
    }
];

export const harnessHonorableMentions: MentionItem[] = [];

export const personalAgentRankings: RankItem[] = [
    {
        rank: '01',
        name: 'Claude Duet',
        icon: siClaude,
        tags: [
            { label: 'workhorse', tone: 'violet' },
            { label: 'T3 orchestration', tone: 'emerald' },
            { label: 'artifacts', tone: 'sky' }
        ],
        body: 'My main personal agent and daily workhorse. Duet integrates tightly with Claude projects and artifacts (reusable plans, docs, and outputs) so finished artifacts feed straight into new chats and work. I use it heavily to kick off threads in T3 Code, react to system events for automated software-factory workflows, and handle occasional personal tasks.',
        pros: [
            'Tight integration with Claude projects and artifacts keeps context reusable across chats',
            'Best driver for kicking off T3 Code runs and reacting to system events',
            'Fits naturally into the rest of the Claude ecosystem I already rely on'
        ],
        cons: [
            'I use it less than Grok Bot for everyday personal errands and social workflows'
        ]
    },
    {
        rank: '02',
        name: 'Grok Bot',
        icon: siGrok,
        viewBox: '0 0 5 7',
        tags: [
            { label: 'X workflows', tone: 'sky' },
            { label: 'personal', tone: 'emerald' },
            { label: 'T3 orchestration', tone: 'neutral' }
        ],
        body: 'My personal agent for X and everyday tasks. Grok Bot handles my X bookmark management, content management, and post notifications, and I also use it to send tasks off to T3 Code.',
        pros: [
            'Handles X bookmarks, content workflows, and post notifications well',
            'More useful than Duet for general personal tasks and quick updates',
            'Can dispatch coding work to T3 Code when needed'
        ],
        cons: [
            'Duet is still my primary driver for T3 Code orchestration and artifact-heavy project work'
        ]
    }
];
