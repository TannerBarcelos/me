# Tanner Barcelos

## Description

This is my complete online presence. It includes an about me, my portfolio, my blog and my resume.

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
