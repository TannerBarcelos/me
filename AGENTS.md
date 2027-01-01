# AGENTS.md — instructions for coding agents

## Badge and status styling (required)

This site uses a **sharp-corner** design language for small labels—not rounded pill chips.

1. **Do not** use `rounded`, `rounded-sm`, `rounded-md`, or `rounded-full` on:
   - project status tags,
   - read format (book / article / …) tags,
   - Stack tags,
   - format/topic filter controls in the reads browse strip (unless an unrelated control explicitly needs radius).

2. **Do** align with existing chips:
   - Wrapper class: `.badge` (and `.filter` for filter and tab links), in [`src/styles/global.css`](src/styles/global.css)
   - Full border + tinted background + dark-mode pairs, as in [`src/data/project-tags.ts`](src/data/project-tags.ts) and [`src/data/read-kinds.ts`](src/data/read-kinds.ts).

3. **Adding** a new category badge: extend the relevant config object with the same Tailwind structure as an existing entry (e.g. `live` or `book`), including `dark:` rules.

4. **Files to check** when touching reads UI: [`src/components/ReadPreviewRow.astro`](src/components/ReadPreviewRow.astro), [`src/components/ReadsBrowseStrip.astro`](src/components/ReadsBrowseStrip.astro).

5. **Files to check** when touching project UI: [`src/components/ProjectPreview.astro`](src/components/ProjectPreview.astro), [`src/pages/projects/[slug].astro`](src/pages/projects/[slug].astro), [`src/data/project-tags.ts`](src/data/project-tags.ts).

Stack: Astro 5, Tailwind 3, content collections under `src/content/`.

## Fonts and CSS weight

All CSS is inlined into every page, so each rule costs bytes on every page view.

- **Site styles:** `src/styles/global.css` with `tailwind.config.cjs`. **Article styles** (prose, code blocks, screenshots): `src/styles/article.css` with `tailwind.article.cjs`, imported only by pages that render an article body.
- **Every stylesheet with `@tailwind` needs its own `@config` line.** Tailwind otherwise reuses the last one it saw and drops most classes without an error.
- **Fonts:** `src/fonts/*-basic.woff2` hold common characters at weights 400-700. The full fontsource files load only when a page uses another character, such as é. Rebuild with `scripts/subset-fonts.sh`.
- **Budgets:** `integrations/page-weight.test.mjs` checks the built site. Run `npm run build` first.
