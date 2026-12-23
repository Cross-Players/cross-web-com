import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createWorker } from "../src/index.mjs";

const origin = "https://tiktok-radar.crosstechedu.com";
const prefix = "/api/auth/tiktok";
const scope = "creator.affiliate_collaboration.read";
const goodToken = {
  code: 0, data: {
    user_type: 1, open_id: "fixture-creator", access_token: "fixture-access",
    refresh_token: "fixture-refresh", granted_scopes: [scope],
    access_token_expire_in: 2000000000, refresh_token_expire_in: 2100000000,
  },
};
function fixture(t, token = goodToken, fetchError = false) {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("../migrations/0001_oauth.sql", import.meta.url), "utf8"));
  t.after(() => sqlite.close());
  const DB = { prepare(sql) {
    const statement = sqlite.prepare(sql);
    const bound = args => ({
      run: async () => statement.run(...args),
      first: async () => statement.get(...args) || null,
    });
    return { bind: (...args) => bound(args), ...bound([]) };
  }};
  const env = {
    DB, TIKTOK_APP_KEY: "fixture-app", TIKTOK_APP_SECRET: "fixture-secret",
    RADAR_OPERATOR_TOKEN: "fixture-operator-password-long-enough",
    RADAR_TOKEN_KEY_B64: Buffer.alloc(32, 7).toString("base64"),
  };
  const auth = "Basic " + btoa("radar:" + env.RADAR_OPERATOR_TOKEN);
  let now = 1780000000000, calls = 0;
  const worker = createWorker({
    clock: () => now,
    fetchImpl: async (input, options) => {
      calls++;
      assert.equal(options.method, "GET");
      assert.equal(options.redirect, "manual");
      const url = new URL(input);
      assert.equal(url.origin + url.pathname, "https://auth.tiktok-shops.com/api/v2/token/get");
      assert.equal(url.searchParams.get("app_key"), env.TIKTOK_APP_KEY);
      assert.equal(url.searchParams.get("app_secret"), env.TIKTOK_APP_SECRET);
      assert.equal(url.searchParams.get("auth_code"), "fixture-code");
      assert.equal(url.searchParams.get("grant_type"), "authorized_code");
      if (fetchError) throw new Error("private upstream error fixture-secret");
      return token instanceof Response ? token : Response.json(token);
    },
  });
  function request(path, headers = {}, method = "GET", runtimeEnv = env) {
    return worker.fetch(new Request(origin + path, { headers, method }), runtimeEnv);
  }
  async function begin() {
    const response = await request(prefix + "/start", { Authorization: auth });
    assert.equal(response.status, 303);
    const url = new URL(response.headers.get("Location"));
    assert.equal(url.origin + url.pathname, "https://shop.tiktok.com/alliance/creator/auth");
    assert.equal(url.searchParams.get("app_key"), env.TIKTOK_APP_KEY);
    const state = url.searchParams.get("state");
    assert.match(state, /^[A-Za-z0-9_-]{43}$/);
    const setCookie = response.headers.get("Set-Cookie");
    assert.match(setCookie, /__Host-radar_oauth=.*; Path=\/; Secure; HttpOnly; SameSite=Lax; Max-Age=600/);
    assert.ok(!setCookie.includes(state), "state and browser nonce must differ");
    const cookie = setCookie.split(";")[0];
    return { state, cookie };
  }
  function complete(session, overrides = {}) {
    const params = new URLSearchParams({ code: "fixture-code", state: session.state, app_key: env.TIKTOK_APP_KEY, ...overrides });
    return request(prefix + "/callback?" + params, { Cookie: session.cookie });
  }
  function count() { return sqlite.prepare("SELECT COUNT(*) AS n FROM creator_connections").get().n; }
  return { env, auth, worker, sqlite, request, begin, complete, count, calls: () => calls, advance: ms => now += ms };
}

test("bare callback works before credentials exist; endpoint cannot accept POST or other host", async t => {
  const f = fixture(t);
  const res = await f.request(prefix + "/callback", {}, "GET", {});
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, "ready_for_redirect");
  assert.equal(res.headers.get("Cache-Control"), "no-store");
  assert.equal(res.headers.get("Referrer-Policy"), "no-referrer");
  assert.equal((await f.request(prefix + "/callback", {}, "POST")).status, 405);
  assert.equal((await f.worker.fetch(new Request("https://example.test" + prefix + "/callback"), f.env)).status, 404);
  assert.equal(f.calls(), 0);
});

test("start and status are operator-only and fail closed without app configuration", async t => {
  const f = fixture(t);
  assert.equal((await f.request(prefix + "/start")).status, 401);
  assert.equal((await f.request(prefix + "/status")).status, 401);
  assert.equal((await f.request(prefix + "/start", { Authorization: f.auth }, "GET", { ...f.env, TIKTOK_APP_SECRET: "" })).status, 503);
  assert.equal((await f.request(prefix + "/start", { Authorization: f.auth, "Sec-Fetch-Site": "cross-site" })).status, 403);
});

test("successful creator authorization exchanges once, stores only encrypted data and redirects", async t => {
  const f = fixture(t), session = await f.begin();
  const res = await f.complete(session);
  assert.equal(res.status, 303);
  assert.equal(res.headers.get("Location"), prefix + "/status");
  assert.match(res.headers.get("Set-Cookie"), /Max-Age=0/);
  assert.equal(f.calls(), 1);
  assert.equal(f.count(), 1);
  const row = f.sqlite.prepare("SELECT * FROM creator_connections").get();
  assert.match(row.creator_key, /^[0-9a-f]{64}$/);
  assert.doesNotMatch(JSON.stringify(row), /fixture-access|fixture-refresh|fixture-creator/);
  const key = await crypto.subtle.importKey("raw", Buffer.from(f.env.RADAR_TOKEN_KEY_B64, "base64"), "AES-GCM", false, ["decrypt"]);
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: Buffer.from(row.iv_b64, "base64"),
    additionalData: new TextEncoder().encode("tiktok-radar:creator:v1:" + row.creator_key) },
    key, Buffer.from(row.ciphertext_b64, "base64"));
  assert.deepEqual(JSON.parse(new TextDecoder().decode(plaintext)), goodToken.data);
  const status = await f.request(prefix + "/status", { Authorization: f.auth });
  const text = await status.text();
  assert.equal(JSON.parse(text).connected_creators, 1);
  assert.doesNotMatch(text, /fixture-access|fixture-refresh|fixture-creator/);
  assert.equal((await f.complete(session)).status, 400);
  assert.equal(f.calls(), 1);
});

test("concurrent replay exchanges one code only", async t => {
  const f = fixture(t), session = await f.begin();
  const rs = await Promise.all([f.complete(session), f.complete(session)]);
  assert.deepEqual(rs.map(x => x.status).sort(), [303, 400]);
  assert.equal(f.calls(), 1);
});

test("missing, incorrect, expired, duplicate state and mismatched browser are rejected", async t => {
  const f = fixture(t), session = await f.begin();
  assert.equal((await f.complete(session, { state: "" })).status, 400);
  assert.equal((await f.complete(session, { state: "x".repeat(43) })).status, 400);
  assert.equal((await f.complete({ ...session, cookie: "" })).status, 400);
  assert.equal((await f.complete({ ...session, cookie: "__Host-radar_oauth=" + "x".repeat(43) })).status, 400);
  assert.equal((await f.request(prefix + "/callback?code=fixture-code&state=" + session.state + "&state=" + session.state,
    { Cookie: session.cookie })).status, 400);
  f.advance(601000);
  assert.equal((await f.complete(session)).status, 400);
  assert.equal(f.calls(), 0);
  assert.equal(f.count(), 0);
});

test("wrong app key cannot exchange token", async t => {
  const f = fixture(t), session = await f.begin();
  assert.equal((await f.complete(session, { app_key: "wrong-app" })).status, 400);
  assert.equal(f.calls(), 0);
});

test("denial consumes state without exchange", async t => {
  const f = fixture(t), session = await f.begin();
  const res = await f.complete(session, { error: "access_denied" });
  assert.equal((await res.json()).error, "authorization_denied");
  assert.equal((await f.complete(session)).status, 400);
  assert.equal(f.calls(), 0);
});

test("missing code consumes state without exchange", async t => {
  const f = fixture(t), session = await f.begin();
  assert.equal((await f.complete(session, { code: "" })).status, 400);
  assert.equal((await f.complete(session)).status, 400);
  assert.equal(f.calls(), 0);
});

test("seller token is rejected", async t => {
  const f = fixture(t, { ...goodToken, data: { ...goodToken.data, user_type: 0 } });
  const res = await f.complete(await f.begin());
  assert.equal(res.status, 502);
  assert.equal(f.count(), 0);
});

test("partial creator scope is not saved", async t => {
  const f = fixture(t, { ...goodToken, data: { ...goodToken.data, granted_scopes: [] } });
  const res = await f.complete(await f.begin());
  assert.equal(res.status, 403);
  assert.equal((await res.json()).error, "required_scope_not_granted");
  assert.equal(f.count(), 0);
});

test("TikTok application error and network errors never leak sensitive upstream details", async t => {
  const f = fixture(t, { code: 123, message: "fixture-secret" });
  const response = await f.complete(await f.begin());
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /fixture-secret|fixture-code/);
  assert.equal(f.count(), 0);
  const g = fixture(t, goodToken, true);
  const network = await g.complete(await g.begin());
  assert.equal(network.status, 502);
  assert.doesNotMatch(await network.text(), /fixture-secret|fixture-code/);
  assert.equal(g.count(), 0);
});

test("reauthorizing the same creator updates, rather than duplicates, the encrypted connection", async t => {
  const f = fixture(t);
  assert.equal((await f.complete(await f.begin())).status, 303);
  const first = f.sqlite.prepare("SELECT * FROM creator_connections").get();
  f.advance(1000);
  assert.equal((await f.complete(await f.begin())).status, 303);
  const second = f.sqlite.prepare("SELECT * FROM creator_connections").get();
  assert.equal(f.count(), 1);
  assert.equal(first.creator_key, second.creator_key);
  assert.notEqual(first.iv_b64, second.iv_b64);
  assert.notEqual(first.ciphertext_b64, second.ciphertext_b64);
});

test("OAuth upstream redirects are not followed or exposed and no token is stored", async t => {
  const f = fixture(t, new Response(null, {
    status: 302, headers: { Location: "https://other.example/?secret=fixture-secret" },
  }));
  const response = await f.complete(await f.begin());
  assert.equal(response.status, 502);
  assert.equal(response.headers.get("Location"), null);
  const text = await response.text();
  assert.match(text, /token_exchange_failed/);
  assert.doesNotMatch(text, /other\.example|fixture-secret|fixture-code/);
  assert.equal(f.calls(), 1);
  assert.equal(f.count(), 0);
});
