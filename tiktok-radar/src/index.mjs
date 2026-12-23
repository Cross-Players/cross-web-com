import { handleTikToday } from "./providers/tiktoday.mjs";

// TikTok Shop creator OAuth. No account password, authorization code, or token
// is ever rendered or logged by this Worker.
const ORIGIN = "https://tiktok-radar.crosstechedu.com";
const PREFIX = "/api/auth/tiktok";
const CALLBACK = PREFIX + "/callback";
const STATE_COOKIE = "__Host-radar_oauth";
const STATE_TTL = 600;
const REQUIRED_SCOPE = "creator.affiliate_collaboration.read";
const AUTHORIZE_URL = "https://shop.tiktok.com/alliance/creator/auth";
const TOKEN_URL = "https://auth.tiktok-shops.com/api/v2/token/get";
const enc = new TextEncoder();
const baseHeaders = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "X-Robots-Tag": "noindex, nofollow",
  "Strict-Transport-Security": "max-age=31536000",
};

function reply(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status, headers: { ...baseHeaders, "Content-Type": "application/json; charset=utf-8", ...extra },
  });
}
function redirect(location, cookie) {
  return new Response(null, {
    status: 303, headers: { ...baseHeaders, Location: location, ...(cookie ? { "Set-Cookie": cookie } : {}) },
  });
}
function cookie(value, maxAge = STATE_TTL) {
  return `${STATE_COOKIE}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}
function browserNonce(request) {
  const matches = (request.headers.get("Cookie") || "").split(";").map(x => x.trim())
    .filter(x => x.startsWith(STATE_COOKIE + "="));
  return matches.length === 1 ? matches[0].slice(STATE_COOKIE.length + 1) : "";
}
function b64(bytes) { return btoa(String.fromCharCode(...bytes)); }
function randomNonce() {
  return b64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function digest(text) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(text)));
}
async function hash(text) {
  return [...await digest(text)].map(n => n.toString(16).padStart(2, "0")).join("");
}
async function safeEqual(a, b) {
  const [left, right] = await Promise.all([digest(a), digest(b)]);
  let difference = 0;
  for (let i = 0; i < left.length; i++) difference |= left[i] ^ right[i];
  return difference === 0;
}
function readKey(value) {
  try {
    if (typeof value !== "string") return null;
    const bytes = Uint8Array.from(atob(value), c => c.charCodeAt(0));
    return bytes.length === 32 ? bytes : null;
  } catch { return null; }
}
function configured(env) {
  return Boolean(env.DB && env.TIKTOK_APP_KEY && env.TIKTOK_APP_SECRET &&
    typeof env.RADAR_OPERATOR_TOKEN === "string" && env.RADAR_OPERATOR_TOKEN.length >= 32 &&
    readKey(env.RADAR_TOKEN_KEY_B64));
}
async function operatorAuthorized(request, env) {
  const password = env.RADAR_OPERATOR_TOKEN;
  if (typeof password !== "string" || password.length < 32) return false;
  const header = request.headers.get("Authorization") || "";
  if (!header.startsWith("Basic ") || header.length > 2048) return false;
  try { return await safeEqual(atob(header.slice(6)), "radar:" + password); }
  catch { return false; }
}
function challenge() {
  return reply({ error: "operator_authentication_required" }, 401,
    { "WWW-Authenticate": 'Basic realm="TikTok Radar", charset="UTF-8"' });
}
function validNonce(value) { return typeof value === "string" && /^[A-Za-z0-9_-]{43}$/.test(value); }
function oneParam(url, name) {
  const values = url.searchParams.getAll(name);
  return values.length === 1 && values[0] ? values[0] : null;
}
function callbackError(error, status = 400) {
  return reply({ error, message: "Start a new authorization from the operator endpoint." }, status,
    { "Set-Cookie": cookie("", 0) });
}
async function start(request, env, now) {
  if (!await operatorAuthorized(request, env)) return challenge();
  if (request.headers.get("Sec-Fetch-Site") === "cross-site") return reply({ error: "cross_site_start" }, 403);
  if (!configured(env)) return reply({ error: "oauth_not_configured" }, 503);
  const state = randomNonce(), browser = randomNonce();
  const [stateHash, browserHash] = await Promise.all([hash(state), hash(browser)]);
  await env.DB.prepare("DELETE FROM oauth_states WHERE expires_at <= ?").bind(now).run();
  await env.DB.prepare("INSERT INTO oauth_states (state_hash, browser_hash, expires_at) VALUES (?, ?, ?)")
    .bind(stateHash, browserHash, now + STATE_TTL).run();
  const url = new URL(AUTHORIZE_URL);
  url.searchParams.set("app_key", env.TIKTOK_APP_KEY);
  url.searchParams.set("state", state);
  return redirect(url.toString(), cookie(browser));
}
async function exchange(code, env, fetchImpl) {
  const url = new URL(TOKEN_URL);
  url.search = new URLSearchParams({
    app_key: env.TIKTOK_APP_KEY, app_secret: env.TIKTOK_APP_SECRET,
    auth_code: code, grant_type: "authorized_code",
  }).toString();
  // TikTok Shop's documented GET token endpoint requires credentials in the
  // query. Use manual redirect handling for older Workers compatibility dates;
  // the non-2xx check below rejects redirects without following them. Never
  // log URLs, responses or thrown errors.
  const response = await fetchImpl(url.toString(), {
    method: "GET", redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) return null;
  const body = await response.json();
  return body?.code === 0 && body.data && typeof body.data === "object" ? body.data : null;
}
function validToken(data) {
  return data && data.user_type === 1 && ["access_token", "refresh_token", "open_id"]
    .every(k => typeof data[k] === "string" && data[k].length > 0) &&
    Array.isArray(data.granted_scopes) && data.granted_scopes.every(x => typeof x === "string");
}
async function saveCreator(data, env, now) {
  // Hash the app/creator identifier; encrypt the token, scopes and identity.
  const creatorKey = await hash(JSON.stringify([env.TIKTOK_APP_KEY, data.open_id]));
  const aad = enc.encode("tiktok-radar:creator:v1:" + creatorKey);
  const key = await crypto.subtle.importKey("raw", readKey(env.RADAR_TOKEN_KEY_B64), { name: "AES-GCM" }, false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const payload = {
    access_token: data.access_token, refresh_token: data.refresh_token, open_id: data.open_id,
    user_type: data.user_type, granted_scopes: data.granted_scopes,
    access_token_expire_in: data.access_token_expire_in ?? null,
    refresh_token_expire_in: data.refresh_token_expire_in ?? null,
  };
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: aad }, key, enc.encode(JSON.stringify(payload))));
  await env.DB.prepare(`INSERT INTO creator_connections (creator_key, iv_b64, ciphertext_b64, updated_at)
    VALUES (?, ?, ?, ?) ON CONFLICT(creator_key) DO UPDATE SET
    iv_b64=excluded.iv_b64, ciphertext_b64=excluded.ciphertext_b64, updated_at=excluded.updated_at`)
    .bind(creatorKey, b64(iv), b64(ciphertext), now).run();
}
async function callback(request, url, env, now, fetchImpl) {
  // A bare URL is usable for Partner Center's redirect URL setup before app
  // credentials exist. It does not mean authorization or API access works.
  if (!url.search) return reply({ endpoint: "TikTok Shop creator OAuth callback", status: "ready_for_redirect" });
  if (!configured(env)) return callbackError("oauth_not_configured", 503);
  const state = oneParam(url, "state"), browser = browserNonce(request);
  if (!validNonce(state) || !validNonce(browser)) return callbackError("invalid_or_expired_state");
  const appKeys = url.searchParams.getAll("app_key");
  if (appKeys.length > 1 || (appKeys.length === 1 && appKeys[0] !== env.TIKTOK_APP_KEY))
    return callbackError("invalid_app_key");
  const [stateHash, browserHash] = await Promise.all([hash(state), hash(browser)]);
  // Single atomic delete: two concurrent callbacks cannot use the same state.
  const consumed = await env.DB.prepare(`DELETE FROM oauth_states
    WHERE state_hash = ? AND browser_hash = ? AND expires_at > ? RETURNING state_hash`)
    .bind(stateHash, browserHash, now).first();
  if (!consumed) return callbackError("invalid_or_expired_state");
  if (url.searchParams.has("error") || url.searchParams.has("error_description"))
    return callbackError("authorization_denied");
  const code = oneParam(url, "code");
  if (!code || code.length > 2048) return callbackError("missing_or_invalid_code");
  let data;
  try { data = await exchange(code, env, fetchImpl); }
  catch { return callbackError("token_exchange_failed", 502); }
  if (!data) return callbackError("token_exchange_failed", 502);
  if (!validToken(data)) return callbackError("invalid_creator_token", 502);
  if (!data.granted_scopes.includes(REQUIRED_SCOPE)) return callbackError("required_scope_not_granted", 403);
  await saveCreator(data, env, now);
  // Remove the authorization code from the address bar; status is protected.
  return redirect(PREFIX + "/status", cookie("", 0));
}
async function status(request, env) {
  if (!await operatorAuthorized(request, env)) return challenge();
  if (!configured(env)) return reply({ configured: false }, 503);
  const row = await env.DB.prepare("SELECT COUNT(*) AS count, MAX(updated_at) AS last_connected_at FROM creator_connections").first();
  return reply({ configured: true, connected_creators: row.count, last_connected_at: row.last_connected_at,
    required_scope: REQUIRED_SCOPE, note: "Saved connections; live token validity and API entitlement have not been tested." });
}

// Inject fetch and clock for tests; production uses Worker globals.
export function createWorker({ fetchImpl = (...args) => fetch(...args), clock = () => Date.now() } = {}) {
  return {
    async fetch(request, env) {
      try {
        const url = new URL(request.url);
        if (url.origin !== ORIGIN) return reply({ error: "invalid_origin" }, 404);
        if (url.pathname.startsWith("/api/providers/tiktoday/")) {
          if (!await operatorAuthorized(request, env)) return challenge();
          return await handleTikToday(request, url, env, { fetchImpl, reply, clock });
        }
        if (request.method !== "GET") return reply({ error: "method_not_allowed" }, 405, { Allow: "GET" });
        const now = Math.floor(clock() / 1000);
        if (url.pathname === "/healthz") return reply({ status: "ok" });
        if (url.pathname === PREFIX + "/start") return await start(request, env, now);
        if (url.pathname === CALLBACK) return await callback(request, url, env, now, fetchImpl);
        if (url.pathname === PREFIX + "/status") return await status(request, env);
        return reply({ error: "not_found" }, 404);
      } catch {
        // Never log request URLs, upstream error messages or payloads.
        return reply({ error: "service_unavailable" }, 503);
      }
    },
  };
}
export default createWorker();
