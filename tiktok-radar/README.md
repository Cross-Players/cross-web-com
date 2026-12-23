# Affiliate Radar — TikTok Shop creator OAuth

Isolated Cloudflare Worker for the Cross Tech & Edu TikTok Radar project.
It does **not** change the main Flask/Frozen-Flask website or its Vercel
configuration. It authorizes creators through official TikTok Shop Partner Center APIs and
optionally queries Vietnam product data through the independent TikToday provider.
It does not crawl TikTok, publish a public app listing, or grant scopes on its own.

## Endpoints

Production origin: `https://tiktok-radar.crosstechedu.com`

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/healthz` | Worker liveness |
| GET | `/api/auth/tiktok/callback` | Exact Partner Center redirect URI (no trailing slash) |
| GET | `/api/auth/tiktok/start` | Operator-only creator authorization initiation |
| GET | `/api/auth/tiktok/status` | Operator-only connection count and last successful save; never reveals tokens |
| GET | `/api/providers/tiktoday/health` | Operator-only key/connectivity check, no TikToday quota cost |
| POST | `/api/providers/tiktoday/search` | Internal keyword product discovery |
| POST | `/api/providers/tiktoday/details` | Internal product listing detail |
| POST | `/api/providers/tiktoday/insights` | Internal product estimates and commission |

A bare callback returns `ready_for_redirect` even before app credentials exist;
this allows configuration in Partner Center. It is not evidence that OAuth or
API access is approved. Status requires Basic Authentication (username
`radar`, password stored in the `RADAR_OPERATOR_TOKEN` Worker secret).
Use a long randomly generated password, not a personal password. This is an
operator-only MVP, **not** a multi-tenant/public SaaS login. The creator still
must consent directly on TikTok.

## Local tests

Node.js 22.13+ with built-in SQLite support (tested with Node 24):

```sh
cd tiktok-radar
npm test
```

Tests exercise the real migration SQL via an in-memory SQLite DB, and a
mocked TikTok Shop token endpoint and TikToday responses. No live credentials, network calls, or
Cloudflare resources are needed. They are not a deployed Worker integration test.

## Deploy to the new hostname

Requires access to the Cloudflare account and the `crosstechedu.com` DNS zone.
If the zone is not managed by Cloudflare, use a suitable separate runtime
and DNS arrangement; do not alter existing website routing blindly.
Check that the proposed subdomain is unused before attaching it.

This folder is a separate Worker and must be deployed independently of the
repository's existing Vercel static website. On a trusted terminal:

```sh
cd tiktok-radar
npx wrangler@4 login
npx wrangler@4 d1 create tiktok-radar-oauth
cp wrangler.example.jsonc wrangler.jsonc
# Edit wrangler.jsonc: replace REPLACE_WITH_YOUR_D1_DATABASE_ID with the
# UUID returned by d1 create. Confirm the custom domain is correct.
npx wrangler@4 d1 migrations apply tiktok-radar-oauth --remote
npx wrangler@4 deploy
```

Cloudflare Custom Domains attaches the hostname and manages its TLS.
Only deploy after confirming the target account and binding. The example
configuration disables workers.dev, preview URLs and Worker observability;
ensure Cloudflare trace/log integrations and upstream proxies do not
capture callback query strings or outgoing token URLs. Do not add request
or response payload logging.

Verify the callback is actually served by the Worker (no redirect):

```sh
curl -i https://tiktok-radar.crosstechedu.com/healthz
curl -i https://tiktok-radar.crosstechedu.com/api/auth/tiktok/callback
```

Both should return HTTP 200 with JSON, and the callback response should
include `"status":"ready_for_redirect"`. Only then enter this exact URI in
TikTok Shop Partner Center:

```text
https://tiktok-radar.crosstechedu.com/api/auth/tiktok/callback
```

## Complete TikTok setup, then connect an account

1. Create the ISV/public app for Vietnam in Partner Center, set the redirect
   URI above, enable API access, and request the minimum creator read scope
   `creator.affiliate_collaboration.read` (Read Creator Affiliate
   Collaborations). Confirm the app and scope are actually approved.
2. Keep the App Key, App Secret, random operator password (32+ characters)
   and AES-256 key in a trusted secret manager. Generate the AES key from 32
   cryptographically random bytes, Base64-encoded (e.g. OpenSSL's
   `rand -base64 32`); keep a secure backup for future decryption.
   Enter values interactively into Wrangler, never commit them:

```sh
npx wrangler@4 secret put TIKTOK_APP_KEY
npx wrangler@4 secret put TIKTOK_APP_SECRET
npx wrangler@4 secret put RADAR_OPERATOR_TOKEN
npx wrangler@4 secret put RADAR_TOKEN_KEY_B64
```

3. In a normal browser, open
   https://tiktok-radar.crosstechedu.com/api/auth/tiktok/start
   and authenticate as `radar`. On TikTok, use an eligible creator account
   from the target market and explicitly authorize the requested scopes.
4. The callback validates state against a browser-bound nonce with a 10-minute
   expiry, atomically consumes it, verifies any returned app_key, and
   exchanges the callback `code` as `auth_code` using TikTok's official
   GET token endpoint. Only `user_type=1` with the required granted scope
   is stored. A successful exchange redirects to the protected status URL.
5. Confirm the connection count, then implement/test the creator profile
   and permitted collaboration API calls in a separate change. An accepted
   token is not a guarantee of live API access or market-wide sales data.

## Optional TikToday provider (Vietnam)

TikToday is separate from TikTok Shop OAuth. You can use its product API before
the official TikTok app is approved. After deploying this Worker revision,
set the existing operator token (if not configured already) and the optional
provider secret, using the correct Cloudflare account and Worker configuration:

```sh
cd tiktok-radar
npx wrangler@4 secret put RADAR_OPERATOR_TOKEN
npx wrangler@4 secret put TIKTODAY_API_KEY
```

Enter the secret interactively, not in a command argument, source file, chat,
browser JavaScript or GitHub. Do not overwrite an existing operator password
unless intentionally rotating it. The TikToday provider does not require
the TikTok app credentials or database at runtime. The shared Worker deployment
configuration still includes a D1 binding.

Check connectivity (curl prompts for the operator password; it is not your
TikToday key):

```sh
curl --user radar https://tiktok-radar.crosstechedu.com/api/providers/tiktoday/health
```

Expect HTTP 200, `status: "ok"`, and quota metadata when available.
A missing provider secret returns HTTP 503 without calling TikToday.
The provider health endpoint does not consume TikToday quota. It verifies only
key/connectivity, not entitlement to every paid endpoint.

The following requests each consume quota if accepted by TikToday
(current documented cost for each is one unit). Run manually only after health
succeeds and checking account limits. The examples are internal operator requests,
not a public API or an external redistribution service.

```sh
curl --user radar -H 'Content-Type: application/json' \
  -d '{"query":"flashcard tiếng Anh","limit":5}' \
  https://tiktok-radar.crosstechedu.com/api/providers/tiktoday/search

# Replace PRODUCT_ID with the exact string from search results (never a JS number).
curl --user radar -H 'Content-Type: application/json' \
  -d '{"product_id":"PRODUCT_ID"}' \
  https://tiktok-radar.crosstechedu.com/api/providers/tiktoday/details

curl --user radar -H 'Content-Type: application/json' \
  -d '{"product_id":"PRODUCT_ID"}' \
  https://tiktok-radar.crosstechedu.com/api/providers/tiktoday/insights
```

Search works with any supported keyword, not only Kigo's education niche
(default 10, maximum 30 results). Details and insights use exact product IDs.
All require the existing Basic operator authentication. Quota-consuming calls
use POST JSON, reject cross-origin requests, and never automatically retry.
The provider uses a fixed HTTPS host, Bearer key, timeout and no redirects.
Both provider and OAuth use manual redirect mode and reject non-success responses;
this preserves credential isolation on older Worker compatibility dates without
requiring the newer `fetch_redirect_error` flag. A provider 3xx returns
`UPSTREAM_REDIRECT_BLOCKED` rather than following an upstream Location.
It distinguishes `RATE_LIMITED` from `QUOTA_EXCEEDED` and returns available
quota/rate-limit headers as numbers.

Only selected normalized product fields are returned. Missing values stay null;
unknown price schemas/ranges are not converted to a single price. TikToday
processed insights are not realtime: revenue values are labeled estimates,
commission is expressed in percentage points (10 = 10%), and a retrieval
timestamp is not an upstream data update. Sold counts cannot be interpreted
as sales in a seven-day period; those fields stay null. Do not merge different
listings by title. Do not infer a trend from a single cumulative count.
The response includes the attribution **Dữ liệu: TikToday**; retain it when
displaying data, reports, or AI analysis. TikToday permits using data in your
own commercial product subject to its policy; do not resell raw data, offer a
third-party data proxy, or provide bulk raw exports.

There is no scheduled collection, database snapshot storage, inventory change,
or synchronization to the existing Kigo Radar Site or v4.1 dashboard in this
change. The calls are opt-in and the fixtures do not consume live quota.
Before a broader rollout, add authenticated user/tenant controls, per-user
and account budget/rate limiting, caching, history with source timestamps, and
compliant dashboard integration. Verify the real endpoint response with your
plan before building more mappings.

Official TikToday references:
- https://developers.tiktoday.vn/guides/quickstart/
- https://developers.tiktoday.vn/apis/product/v1/search/
- https://developers.tiktoday.vn/apis/product/v1/details/
- https://developers.tiktoday.vn/apis/product/v1/insights-detail/
- https://developers.tiktoday.vn/guides/data-usage/

## Security and next steps

- Server-side D1 stores SHA-256 hashes of the one-time state and browser nonce.
  The browser cookie is host-only, Secure, HttpOnly, SameSite=Lax.
- Access/refresh tokens, creator identity, scopes and expiry fields are
  AES-GCM encrypted using a separate 256-bit key and a random IV. The hashed
  creator key is unique per app/creator. Token records are never returned via
  HTTP. A repeat authorization updates the same connection.
- No-store/no-referrer responses, strict HTTPS origin checks, no request
  logging, no HTTP redirects to caller-controlled URLs. TikTok requires secret
  parameters in its HTTPS token GET request; the Worker never logs that URL
  or follows redirects. The app secret and encryption key stay in Worker secrets.
- Token refresh, revocation/deletion UI, API signing, creator profile checks,
  SaaS user identity/tenancy, data synchronization and integration into Kigo
  Radar are **not** implemented. Before public onboarding, implement
  appropriate account/session access control, refresh and deletion workflows,
  rate limiting/monitoring without recording credentials, and privacy notices.
  If revoking a pilot connection, revoke the app's access in TikTok first and
  have a DB administrator securely delete the corresponding encrypted record.
  Avoid rotating the encryption key without planned re-encryption.
- Do not place credentials in query parameters to the operator routes, the
  repo, static frontend, CI logs, browser console, or documentation.
  `wrangler.jsonc` and local secret files are ignored.

References:
- [TikTok Shop Creator authorization guide](https://partner.tiktokshop.com/docv2/page/678e3a362dccb8030ea6f98c)
- [Affiliate integration and scopes](https://partner.tiktokshop.com/docv2/page/affiliate-integration)
- [Cloudflare Workers Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [Cloudflare D1 migrations](https://developers.cloudflare.com/d1/reference/migrations/)
