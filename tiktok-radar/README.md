# Affiliate Radar — TikTok Shop creator OAuth

Isolated Cloudflare Worker for the Cross Tech & Edu TikTok Radar project.
It does **not** change the main Flask/Frozen-Flask website or its Vercel
configuration. This first version authorizes creators through official TikTok
Shop Partner Center APIs; it does not crawl TikTok, call the market data APIs,
publish a public app listing, or grant scopes on its own.

## Endpoints

Production origin: `https://tiktok-radar.crosstechedu.com`

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/healthz` | Worker liveness |
| GET | `/api/auth/tiktok/callback` | Exact Partner Center redirect URI (no trailing slash) |
| GET | `/api/auth/tiktok/start` | Operator-only creator authorization initiation |
| GET | `/api/auth/tiktok/status` | Operator-only connection count and last successful save; never reveals tokens |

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
mocked TikTok Shop token endpoint. No live credentials, network calls, or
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
