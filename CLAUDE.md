# CLAUDE.md — agent notes for this repo

Personal site (Astro): projects, reads, pages.

## UI: sharp badge / status language

Categorical tags (project **status**, read **kind**, Stack tags) use a **sharp-edged** system—not rounded pills.

**Pattern** (match existing implementations before inventing new styles):

- **Structure:** the shared `.badge` class in [`src/styles/global.css`](src/styles/global.css) (mono, `text-xs`, tight padding, **no `rounded` / `rounded-*`**).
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
- **Motion:** feedback only (color, button press, chevrons, arrows). No entrance, scroll or page-change animation.

## Content collections

- Projects: loaded by [`src/loaders/projects.ts`](src/loaders/projects.ts) from Notion when `NOTION_TOKEN` and `NOTION_PROJECTS_DB_ID` are set, otherwise from [`src/content/projects/`](src/content/projects/) (see "Notion CMS" in README.md). Tags in [`src/data/project-tags.ts`](src/data/project-tags.ts). Entries use `entry.id` (the slug) and `render(entry)`. A new field goes in the schema, the markdown fallback and [`src/loaders/notion/properties.ts`](src/loaders/notion/properties.ts).
- Reads: [`src/content/reads/`](src/content/reads/), kinds in [`src/data/read-kinds.ts`](src/data/read-kinds.ts).

## Fonts and CSS weight

All CSS is inlined into every page, so each rule costs bytes on every page view.

- **Site styles:** `src/styles/global.css` with `tailwind.config.cjs`. **Article styles** (prose, code blocks, screenshots): `src/styles/article.css` with `tailwind.article.cjs`, imported only by pages that render an article body.
- **Every stylesheet with `@tailwind` needs its own `@config` line.** Tailwind otherwise reuses the last one it saw and drops most classes without an error.
- **Fonts:** `src/fonts/*-basic.woff2` hold common characters at weights 400-700. The full fontsource files load only when a page uses another character, such as é. Rebuild with `scripts/subset-fonts.sh`.
- **Budgets:** `integrations/page-weight.test.mjs` checks the built site. Run `npm run build` first.

## WebMCP tools (in-browser AI agents)

The site registers [WebMCP](https://webmachinelearning.github.io/webmcp/) tools so browser agents can query it without scraping. It uses `window.toolManager` when the browser has it, otherwise `document.modelContext`, which the spec dropped in December 2026 but Chrome and Edge still ship. Each tool is registered on one of them, never both.

- **Tool contract:** [`webmcp/schema.json`](webmcp/schema.json) — names, descriptions, input schemas, annotations. The client imports this file directly, so edit tool metadata **here only**. Evals live next to it in [`webmcp/evals.json`](webmcp/evals.json) (`npx webmcp-evals local -t webmcp/schema.json -e webmcp/evals.json`).
- **Handlers:** [`src/webmcp/register-tools.ts`](src/webmcp/register-tools.ts), loaded once from `BaseLayout.astro` when either API is available (persists across `ClientRouter` navigations). The loader passes the whole load to `waitForToolsUntil` where the browser has it, before the import finishes, so agents wait instead of finding no tools.
- **The two APIs take different objects:** `schema.json` keeps the `modelContext` shape, and `register-tools.ts` converts it for `toolManager`. There, the description and schemas go inside `naturalLanguageProperties` (a tool without it registers but stays hidden from the browser's agent), `outputSchema` is required, and the boolean hints become `effectHint` and `outputTrustHint`.
- **Types:** `webmcp-types` covers `document.modelContext`; [`src/webmcp/tool-manager.d.ts`](src/webmcp/tool-manager.d.ts) covers `ToolManager`, `ToolSource` and `Tool` until the package does.
- **Data:** [`src/pages/webmcp.json.ts`](src/pages/webmcp.json.ts) emits `/webmcp.json` at build time from the content collections, `about.md`, `site-config.ts`, and [`src/data/stack.ts`](src/data/stack.ts) (Stack page content lives there now, not inline in `stack.astro`).
- **Tests:** `npm test` runs the deterministic tool tests in [`src/webmcp/register-tools.test.ts`](src/webmcp/register-tools.test.ts) (mocks `registerTool` on both APIs, calls each `execute`). Run `npm run build` first to include the output-budget checks against the real `dist/webmcp.json`.
- **Rules:** keep every tool response ≤ 1,500 chars (paginate / clip), resolve errors as `{ error, code, retryable, suggestion }` instead of throwing, only set annotations that are `true`, always return an object and keep `error`, `code`, `retryable` and `suggestion` for failures (the shared output schema says so), and match search words as whole words (never substrings: "go" must not match "mongodb"). Adding a new content field? Expose it in `webmcp.json.ts` + `site-data.ts` if agents should see it.
