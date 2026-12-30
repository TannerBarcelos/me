# Tanner Barcelos

## Description

This is my complete online presence. It includes an about me, my portfolio, my blog and my resume.

## Notion CMS (projects)

Project write-ups come from the **Site Projects** Notion database at build time ([`src/loaders/`](src/loaders/)). Only rows with Status `Published` are included.

Without credentials the build loads [`src/content/projects/*.md`](src/content/projects/) instead, so CI, forks and local work need no secrets. With credentials, a Notion error fails the build rather than quietly shipping the old markdown. Setting only one of the two variables also fails the build.

### Environment variables

| Variable                | Value                                                                    |
| ----------------------- | ------------------------------------------------------------------------ |
| `NOTION_TOKEN`          | Token of a Notion integration that can read the database (a secret)      |
| `NOTION_PROJECTS_DB_ID` | `42d3ed5e-ba71-81ed-b658-dc7628fa9de2` (the database, not a data source) |

- **Notion:** the integration only needs to read content. Add it to the Site Projects database under the database's connections.
- **Cloudflare Pages:** add both under _Settings → Variables and Secrets_, with the token encrypted. Set them for Preview too if preview deploys should read Notion.
- **Netlify** (while it still serves the live site): set the same two variables there, or it keeps building from markdown.
- **Local:** export them in your shell. The loader does not read `.env` files.

Editing Notion does not deploy anything by itself. Trigger a new build (for example with a deploy hook) to publish changes.

### Writing in Notion

- `Slug` is the URL (`/projects/<slug>/`). [`about.md`](src/content/pages/about.md) links to projects by slug, and About omits links to missing or unpublished projects.
- `Archived` is an optional checkbox. An archived project moves to the Archived section of `/projects/` and keeps its URL. In the markdown files it is `archived: true`.
- Use Heading 2 and Heading 3 for sections. Heading 1 is treated as Heading 2.
- An image caption becomes its alt text and is not shown. Tall screenshots are capped at 300px wide.
- Shift+Enter is a line break, and lists are always compact.
- Images and uploaded files are downloaded into `public/cms/projects/` (generated, gitignored), because Notion's file URLs expire.
- Unsupported blocks (sub-pages, inline databases and so on) are skipped with a build warning.

The markdown files are the fallback only. They do not sync from Notion, so they drift as you edit there.

## Cloudflare Pages

> **The live site is still served by Netlify** and stays there until DNS is cut over. The config in this repo does not create a Cloudflare Pages project or change DNS.

### Build settings

| Setting          | Value                              |
| ---------------- | ---------------------------------- |
| Framework        | Astro (static site)                |
| Build command    | `npm run build`                    |
| Output directory | `dist`                             |
| Node version     | `26`, read from [`.nvmrc`](.nvmrc) |

Cloudflare Pages also honors a `NODE_VERSION` environment variable. If you set one, keep it in step with `.nvmrc`.

### Project name

[`wrangler.toml`](wrangler.toml) sets `name = "tannerbarcelos"`. Name the Pages project `tannerbarcelos` when you create it, or update `name` to match the project. Once Pages reads this file, it is the source of truth for the settings it defines, and those can no longer be edited in the dashboard.

### Redirects

[`public/_redirects`](public/_redirects) holds the 301s. Cloudflare Pages applies them even where a page exists at the same path. Netlify serves the existing page instead, so the in-page meta-refresh redirects stay while the site is on Netlify. If you add a read format or change the default shelf, update the `/reads/kind/` rules too.

### Manual deploy (optional)

Once the Pages project exists, you can also deploy from your machine:

```sh
npm run build
npx wrangler pages deploy
```
