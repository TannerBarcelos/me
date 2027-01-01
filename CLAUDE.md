# CLAUDE.md — agent notes for this repo

Personal site (Astro): projects, reads, pages.

## UI: sharp badge / status language

Categorical tags (project **status**, read **kind**, Stack tags) use a **sharp-edged** system—not rounded pills.

**Pattern** (match existing implementations before inventing new styles):

- **Structure:** [`src/components/Badge.astro`](src/components/Badge.astro), which renders the shared `.badge` class in [`src/styles/global.css`](src/styles/global.css) (mono, `text-xs`, tight padding, **no `rounded` / `rounded-*`**).
- **Look:** `border` + low-opacity background + semantic `text-*` / `border-*`, with **dark:** variants mirroring project tags (see [`src/data/project-tags.ts`](src/data/project-tags.ts)).
- **Read formats** (book, article, …): use [`src/data/read-kinds.ts`](src/data/read-kinds.ts), one hue per kind.
- **Filter and tab links** ([`src/components/ReadsBrowseStrip.astro`](src/components/ReadsBrowseStrip.astro), shelf and project lane tabs): the shared `.filter` class, same sharp treatment with a 44px target.

When adding a new badge type, **copy the colors from `projectTagConfig` or `kindBadgeConfig`** (border width/fractions, bg opacity, dark mode) instead of introducing `rounded`, soft fills, or ad-hoc Tailwind.

## UI: shared page styles

Spacing, type and motion live in [`src/styles/global.css`](src/styles/global.css). Reuse these before adding utilities to a page:

- **Tokens:** `--space-section`, `--space-row`, `--space-row-spacious`, `--motion-color`, `--motion-transform`, `--press-scale`.
- **Page:** `.page`, `.page-section`, `.page-title`, `.page-intro`, `.section-title`, `.columns`. Inner pages start with [`src/components/Header.astro`](src/components/Header.astro).
- **Entries:** `.entry`, `.entry-title`, `.entry-description`, `.entry-meta`, `.project-row`, `.reading-row`, `.link-row`.
- **Links and controls:** `.text-link`, `.button` (through `Button.astro`), `.filter`, `.disclosure`. Links that open a new tab use `newTab` on `NavLink` or `Button`.
- **Article text:** [`src/components/Prose.astro`](src/components/Prose.astro) wraps rendered markdown and loads [`src/styles/prose.css`](src/styles/prose.css) (typography plugin, code blocks, galleries). All CSS is inlined in each page, so keep article-only rules there and out of `global.css`.
- **Images:** the build ([`integrations/images.mjs`](integrations/images.mjs)) wraps local images in `<picture>` with an AVIF source and keeps the original as the fallback. `astro dev` does not, so CSS has to work for an `img` with and without it.
- **Fonts:** Headings and `.entry-title` use Newsreader 500 (`font-serif`), body text uses Karla 400–600 (`font-sans`), and code and labels use IBM Plex Mono 400 (`font-mono`). Keep the base heading rule and the prose typography config in sync. Pages preload the subsets in [`src/fonts/`](src/fonts/). Browsers fetch the full Latin file only for additional characters it supports. To add a frequent character, edit `CORE` in [`src/fonts/subset.py`](src/fonts/subset.py), run it, and copy the printed ranges to `global.css`. Remeasure the fallback rules there when a font or weight changes.
- **Tailwind config:** each stylesheet names its own (`@config`). `tailwind.config.cjs` scans only files that hold class names. Add a file to `content` there if you put class names anywhere else.
- **Size budget:** [`integrations/page-weight.test.mjs`](integrations/page-weight.test.mjs) checks the built site: inline CSS, fonts, scripts, and links that redirect or go nowhere. Run `npm run build` before `npm test`.
- **Motion:** feedback only (color, button press, chevrons, arrows). No entrance, scroll or page-change animation.

## Content collections

- Projects: loaded by [`src/loaders/projects.ts`](src/loaders/projects.ts) from Notion when `NOTION_TOKEN` and `NOTION_PROJECTS_DB_ID` are set, otherwise from [`src/content/projects/`](src/content/projects/) (see "Notion CMS" in README.md). Tags in [`src/data/project-tags.ts`](src/data/project-tags.ts). Entries use `entry.id` (the slug) and `render(entry)`. A new field goes in the schema, the markdown fallback and [`src/loaders/notion/properties.ts`](src/loaders/notion/properties.ts).
- Reads: [`src/content/reads/`](src/content/reads/), kinds in [`src/data/read-kinds.ts`](src/data/read-kinds.ts).

## WebMCP tools (in-browser AI agents)

The site registers [WebMCP](https://webmachinelearning.github.io/webmcp/) tools so browser agents can query it without scraping. It uses `window.toolManager` when the browser has it, otherwise `document.modelContext`, which the spec dropped in December 2026 but Chrome and Edge still ship. Each tool is registered on one of them, never both.

- **Tool contract:** [`webmcp/schema.json`](webmcp/schema.json) — names, descriptions, input schemas, annotations. The client imports this file directly, so edit tool metadata **here only**. Evals live next to it in [`webmcp/evals.json`](webmcp/evals.json) (`npx webmcp-evals local -t webmcp/schema.json -e webmcp/evals.json`).
- **Handlers:** [`src/webmcp/register-tools.ts`](src/webmcp/register-tools.ts), loaded once by [`src/webmcp/WebMcp.astro`](src/webmcp/WebMcp.astro) when either API is available (persists across `ClientRouter` navigations). Other browsers never request the module. The loader passes the whole load to `waitForToolsUntil` where the browser has it, before the import finishes, so agents wait instead of finding no tools.
- **The two APIs take different objects:** `schema.json` keeps the `modelContext` shape, and `register-tools.ts` converts it for `toolManager`. There, the description and schemas go inside `naturalLanguageProperties` (a tool without it registers but stays hidden from the browser's agent), `outputSchema` is required, and the boolean hints become `effectHint` and `outputTrustHint`.
- **Types:** `webmcp-types` covers `document.modelContext`; [`src/webmcp/tool-manager.d.ts`](src/webmcp/tool-manager.d.ts) covers `ToolManager`, `ToolSource` and `Tool` until the package does.
- **Data:** [`src/pages/webmcp.json.ts`](src/pages/webmcp.json.ts) emits `/webmcp.json` at build time from the content collections, `about.md`, `site-config.ts`, and [`src/data/stack.ts`](src/data/stack.ts) (Stack page content lives there now, not inline in `stack.astro`).
- **Tests:** `npm test` runs the deterministic tool tests in [`src/webmcp/register-tools.test.ts`](src/webmcp/register-tools.test.ts) (mocks `registerTool` on both APIs, calls each `execute`). Run `npm run build` first to include the output-budget checks against the real `dist/webmcp.json`.
- **Rules:** keep every tool response ≤ 1,500 chars (paginate / clip), resolve errors as `{ error, code, retryable, suggestion }` instead of throwing, only set annotations that are `true`, always return an object and keep `error`, `code`, `retryable` and `suggestion` for failures (the shared output schema says so), and match search words as whole words (never substrings: "go" must not match "mongodb"). Adding a new content field? Expose it in `webmcp.json.ts` + `site-data.ts` if agents should see it.
