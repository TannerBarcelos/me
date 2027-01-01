# AGENTS.md — instructions for coding agents

## Badge and status styling (required)

This site uses a **sharp-corner** design language for small labels—not rounded pill chips.

1. **Do not** use `rounded`, `rounded-sm`, `rounded-md`, or `rounded-full` on:
   - project status tags,
   - read format (book / article / …) tags,
   - Stack tags,
   - format/topic filter controls in the reads browse strip (unless an unrelated control explicitly needs radius).

2. **Do** align with existing chips:
   - Component: [`src/components/Badge.astro`](src/components/Badge.astro), which renders `.badge`. Filter and tab links use `.filter`. Both classes are in [`src/styles/global.css`](src/styles/global.css)
   - Full border + tinted background + dark-mode pairs, as in [`src/data/project-tags.ts`](src/data/project-tags.ts) and [`src/data/read-kinds.ts`](src/data/read-kinds.ts).

3. **Adding** a new category badge: extend the relevant config object with the same Tailwind structure as an existing entry (e.g. `live` or `book`), including `dark:` rules.

4. **Files to check** when touching reads UI: [`src/components/ReadPreviewRow.astro`](src/components/ReadPreviewRow.astro), [`src/components/ReadsBrowseStrip.astro`](src/components/ReadsBrowseStrip.astro).

5. **Files to check** when touching project UI: [`src/components/ProjectPreview.astro`](src/components/ProjectPreview.astro), [`src/pages/projects/[slug].astro`](src/pages/projects/[slug].astro), [`src/data/project-tags.ts`](src/data/project-tags.ts).

## Styles, fonts and images (required)

[`CLAUDE.md`](CLAUDE.md) has the details under "UI: shared page styles". The parts that are easy to break:

1. **Two stylesheets:** article-only rules go in [`src/styles/prose.css`](src/styles/prose.css), everything else in [`src/styles/global.css`](src/styles/global.css). Keep the `@config` line in both, or Tailwind builds one with the other's config.
2. **Fonts:** the files in [`src/fonts/`](src/fonts/) hold only the characters the site uses. Rebuild them with [`src/fonts/subset.py`](src/fonts/subset.py) and copy the ranges it prints to `global.css`.
3. **Images:** the build wraps local images in `<picture>`, `astro dev` does not. CSS has to work for both.
4. **Before pushing:** `npm run check`, `npm run build`, then `npm test`. The tests check page weight and links on the built site.

Stack: Astro 5, Tailwind 3, content collections under `src/content/`.
