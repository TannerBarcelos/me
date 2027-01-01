# Workout Webhook Receiver

Triggers a debounced Cloudflare Pages rebuild whenever Strava or Hevy logs a new workout.

## Setup Checklist

1. **Cloudflare Pages env vars** (Production & Preview): set `HEVY_API_KEY`, `STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, and `STRAVA_REFRESH_TOKEN`, then create a Deploy Hook (`main`).
2. **Deploy this Worker** from `workers/workout-webhook/`: `npx wrangler deploy`.
3. **Set Worker secrets**:
   - `npx wrangler secret put CLOUDFLARE_PAGES_DEPLOY_HOOK`
   - `npx wrangler secret put STRAVA_VERIFY_TOKEN`
   - `npx wrangler secret put HEVY_WEBHOOK_SECRET`
4. **Register Strava webhook**:
   ```bash
   curl -X POST https://www.strava.com/api/v3/push_subscriptions \
     -F client_id="$STRAVA_CLIENT_ID" -F client_secret="$STRAVA_CLIENT_SECRET" \
     -F callback_url="https://<worker-url>/strava" -F verify_token="$STRAVA_VERIFY_TOKEN"
   ```
   Optionally lock events to the returned ID with `npx wrangler secret put STRAVA_SUBSCRIPTION_ID`.
5. **Register Hevy webhook**: in Hevy Pro API settings, point webhook POSTs to `https://<worker-url>/hevy` with header `Authorization: Bearer <HEVY_WEBHOOK_SECRET>`.
