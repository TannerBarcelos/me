# Workout Webhook Receiver

Lightweight Cloudflare Worker relay that receives **Strava** and **Hevy** workout webhooks (including Strava's `GET` hub challenge handshake) and triggers a debounced rebuild of `tannerbarcelos.com` so `/life/health/` updates right after a workout finishes.

Supports two rebuild targets:
- **GitHub Actions (`repository_dispatch`)** → runs `.github/workflows/workout-rebuild.yaml` (`check`, `build` with fresh Hevy/Strava/Notion data, `test`, and `wrangler pages deploy`).
- **Cloudflare Pages Deploy Hook** → triggers Cloudflare Pages' built-in `npm run build` directly with fewer moving parts.

## Setup Checklist

### Option A: Rebuild via GitHub Actions (`.github/workflows/workout-rebuild.yaml`)
1. **GitHub repo secrets** (*Settings → Secrets and variables → Actions*):
   - `HEVY_API_KEY`
   - `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN` *(optional until Strava is connected)*
   - `NOTION_TOKEN`, `NOTION_PROJECTS_DB_ID` *(same values as Cloudflare Pages so Notion projects stay live)*
   - `CLOUDFLARE_API_TOKEN` *(Pages: Edit)* and `CLOUDFLARE_ACCOUNT_ID`
2. **Deploy Worker** from `workers/workout-webhook/`:
   - Uncomment `GITHUB_REPO = "TannerBarcelos/me"` in `wrangler.toml`, run `npx wrangler deploy`.
   - Set Worker secrets:
     - `npx wrangler secret put GITHUB_TOKEN` *(fine-grained PAT with `Contents: Read & Write` on `TannerBarcelos/me`)*
     - `npx wrangler secret put STRAVA_VERIFY_TOKEN`
     - `npx wrangler secret put HEVY_WEBHOOK_SECRET`

### Option B: Rebuild via Cloudflare Pages Deploy Hook (simplest)
1. **Cloudflare Pages env vars** (*Settings → Variables and Secrets*, Production & Preview): add `HEVY_API_KEY` (and `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`), then create a **Deploy Hook** for `main`.
2. **Deploy Worker** from `workers/workout-webhook/`: `npx wrangler deploy`, then set:
   - `npx wrangler secret put CLOUDFLARE_PAGES_DEPLOY_HOOK`
   - `npx wrangler secret put STRAVA_VERIFY_TOKEN`
   - `npx wrangler secret put HEVY_WEBHOOK_SECRET`

### Register Webhooks (both options)
- **Hevy Pro:** In Hevy Pro API settings, point webhook POSTs to `https://<worker-url>/hevy` with header `Authorization: Bearer <HEVY_WEBHOOK_SECRET>`.
- **Strava v3:**
  ```bash
  curl -X POST https://www.strava.com/api/v3/push_subscriptions \
    -F client_id="$STRAVA_CLIENT_ID" -F client_secret="$STRAVA_CLIENT_SECRET" \
    -F callback_url="https://<worker-url>/strava" -F verify_token="$STRAVA_VERIFY_TOKEN"
  ```
  Optionally lock incoming events to the returned subscription ID: `npx wrangler secret put STRAVA_SUBSCRIPTION_ID`.
