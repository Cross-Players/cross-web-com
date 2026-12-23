import test from "node:test";
import assert from "node:assert/strict";
import { createWorker } from "../src/index.mjs";

const origin = "https://tiktok-radar.crosstechedu.com";
const prefix = "/api/providers/tiktoday/";
const env = {
  RADAR_OPERATOR_TOKEN: "fixture-operator-password-long-enough",
  TIKTODAY_API_KEY: "fixture-provider-key",
};
const auth = "Basic " + btoa("radar:" + env.RADAR_OPERATOR_TOKEN);
const productId = "1729385000000000001";
const example = {
  product_id: productId, title: "Fixture product", sold_count: 5012, rating: 4.8,
  review_count: 100, price: { currency: "VND", sale_price_text: "14.799₫" },
  shop: { seller_id: "7494000000000000001", name: "Fixture shop" },
};
function fixture(upstream = () => Response.json({ code: "OK", data: { status: "ok" } })) {
  const calls = [];
  const worker = createWorker({ clock: () => Date.parse("2026-12-23T00:00:00Z"),
    fetchImpl: async (url, options) => {
      calls.push({ url, options });
      assert.equal(new URL(url).origin, "https://openapi.tiktoday.vn");
      assert.equal(options.headers.Authorization, "Bearer " + env.TIKTODAY_API_KEY);
      assert.equal(options.redirect, "manual");
      assert.equal(options.cache, "no-store");
      assert.ok(!url.includes(env.TIKTODAY_API_KEY));
      return upstream(url, options);
    },
  });
  const request = (path, { method = "GET", body, headers = {}, runtimeEnv = env } = {}) =>
    worker.fetch(new Request(origin + prefix + path, { method,
      headers: { Authorization: auth, ...body !== undefined ? { "Content-Type": "application/json" } : {}, ...headers },
      ...(body !== undefined ? { body: typeof body === "string" ? body : JSON.stringify(body) } : {}),
    }), runtimeEnv);
  return { request, calls };
}
test("operator auth and optional provider secret are required without OAuth or D1", async () => {
  const f = fixture();
  assert.equal((await f.request("health", { headers: { Authorization: "" } })).status, 401);
  const missing = await f.request("health", { runtimeEnv: { RADAR_OPERATOR_TOKEN: env.RADAR_OPERATOR_TOKEN } });
  assert.equal(missing.status, 503);
  assert.equal((await missing.json()).configured, false);
  assert.equal(f.calls.length, 0);
});
test("health uses the free documented endpoint, reports quota, and does not expose secrets", async () => {
  const f = fixture(() => Response.json({ code: "OK", data: { status: "ok", secret: env.TIKTODAY_API_KEY } },
    { headers: { "X-Quota-Remaining": "23", "X-Quota-Reset": "60", "X-RateLimit-Remaining": "9" } }));
  const response = await f.request("health");
  assert.equal(response.status, 200);
  const text = await response.text(), data = JSON.parse(text);
  assert.equal(data.status, "ok");
  assert.equal(data.quota.remaining, 23);
  assert.equal(data.quota.reset_in_seconds, 60);
  assert.equal(data.quota.rate_limit_remaining, 9);
  assert.equal(data.checked_at, "2026-12-23T00:00:00.000Z");
  assert.ok(!text.includes(env.TIKTODAY_API_KEY));
  assert.equal(f.calls[0].url, "https://openapi.tiktoday.vn/health/v1/check");
  assert.equal(f.calls[0].options.method, "GET");
  assert.equal(response.headers.get("Cache-Control"), "no-store");
});
test("paid reads require POST JSON and reject cross-origin, arbitrary inputs, oversized and invalid requests", async () => {
  const f = fixture();
  assert.equal((await f.request("search")).status, 405);
  assert.equal((await f.request("health?key=x")).status, 400);
  assert.equal((await f.request("search", { method: "POST", body: { query: "books" },
    headers: { Origin: "https://evil.example" } })).status, 403);
  assert.equal((await f.request("search", { method: "POST", body: { query: "books" },
    headers: { "Sec-Fetch-Site": "same-site" } })).status, 403);
  for (const body of [{ query: " " }, { query: "books", limit: 31 }, { query: "books", url: "https://evil.test" },
    { query: "a".repeat(4096) }, "{", { query: "books", limit: "5" }]) {
    assert.equal((await f.request("search", { method: "POST", body })).status, 400);
  }
  assert.equal((await f.request("search", { method: "POST", body: { query: "books" },
    headers: { "Content-Type": "text/plain" } })).status, 400);
  assert.equal((await f.request("details", { method: "POST", body: { product_id: Number(productId) } })).status, 400);
  assert.equal((await f.request("details", { method: "POST", body: { product_id: "../../evil" } })).status, 400);
  assert.equal((await f.request("unknown")).status, 404);
  assert.equal(f.calls.length, 0);
});
test("search is keyword-based across categories; normalizes documented fields and leaves missing periods null", async () => {
  const f = fixture(() => Response.json({ code: "OK", data: [
    { ...example, extra: env.TIKTODAY_API_KEY },
    { ...example, product_id: "2", price: { sale_price_text: "33.000₫" }, sold_count: "1000" },
  ] }));
  const res = await f.request("search", { method: "POST", body: { query: " flashcard tiếng Anh ", limit: 5 } });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.deepEqual(JSON.parse(f.calls[0].options.body), { query: "flashcard tiếng Anh", limit: 5 });
  assert.equal(f.calls[0].url, "https://openapi.tiktoday.vn/product/v1/products/search");
  assert.equal(data.attribution, "Dữ liệu: TikToday");
  assert.equal(data.source_name, "TikTok via TikToday");
  assert.equal(data.products[0].product_id, productId);
  assert.equal(data.products[0].price_vnd, 14799);
  assert.equal(data.products[0].sold_count_reported, 5012);
  assert.equal(data.products[0].sales_7d, null);
  assert.equal(data.products[0].commission_rate_percent, null);
  assert.equal(data.products[1].price_vnd, null);
  assert.equal(data.products[1].sold_count_reported, null);
  assert.ok(!JSON.stringify(data).includes(env.TIKTODAY_API_KEY));
});
test("details rejects a mismatching listing and never interprets price ranges", async () => {
  const f = fixture(() => Response.json({ code: "OK", data: { ...example,
    price: { currency: "VND", sale_price_text: "10.000₫ - 25.000₫" } } }));
  const response = await f.request("details", { method: "POST", body: { product_id: productId } });
  assert.equal(response.status, 200);
  assert.equal((await response.json()).products[0].price_vnd, null);
  assert.equal(f.calls[0].options.method, "GET");
  assert.equal(f.calls[0].url, "https://openapi.tiktoday.vn/product/v1/products/" + productId + "/details");
  assert.equal((await f.request("details", { method: "POST", body: { product_id: "2" } })).status, 502);
});
test("insights preserves estimate labels, percentage units, range and missing source freshness", async () => {
  const f = fixture(() => Response.json({ code: "OK", data: { ...example, price: 26520,
    min_price: 24750, max_price: 69000, revenue: 132761685240, affiliate_revenue: 88591466903,
    affiliate_sold_count: 3602917, commission_rate: 10 } }));
  const response = await f.request("insights", { method: "POST", body: { product_id: productId } });
  assert.equal(response.status, 200);
  const data = await response.json(), p = data.products[0];
  assert.equal(data.data_freshness, "not_realtime");
  assert.equal(data.source_updated_at, null);
  assert.equal(data.source_name, "TikToday (processed estimates)");
  assert.equal(p.commission_rate_percent, 10);
  assert.equal(p.price_min_vnd, 24750);
  assert.equal(p.estimated_revenue_vnd, 132761685240);
  assert.equal(p.sales_period, null);
  assert.equal(p.sales_7d, null);
  assert.equal(p.previous_7d, null);
});
test("quota and rate limits are distinct, sanitized, and not retried", async () => {
  for (const code of ["RATE_LIMITED", "QUOTA_EXCEEDED"]) {
    const f = fixture(() => Response.json({ code, message: env.TIKTODAY_API_KEY }, 
      { status: 429, headers: { "Retry-After": "30", "X-Quota-Remaining": "0" } }));
    const response = await f.request("search", { method: "POST", body: { query: "toy" } });
    assert.equal(response.status, 429);
    const data = await response.json();
    assert.equal(data.error, code);
    assert.equal(data.quota.retry_after_seconds, 30);
    assert.equal(data.quota.remaining, 0);
    assert.ok(!JSON.stringify(data).includes(env.TIKTODAY_API_KEY));
    assert.equal(f.calls.length, 1);
  }
});
test("malformed upstream responses and failed connections do not leak payloads or retry", async () => {
  for (const upstream of [
    () => { throw new Error(env.TIKTODAY_API_KEY); },
    () => Response.json({ code: "OK", data: [{ title: "missing id" }] }),
    () => Response.json({ code: "OK", data: {} }),
    () => new Response(env.TIKTODAY_API_KEY, { status: 502 }),
  ]) {
    const f = fixture(upstream);
    const response = await f.request("search", { method: "POST", body: { query: "toy" } });
    assert.equal(response.status, 502);
    assert.ok(!(await response.text()).includes(env.TIKTODAY_API_KEY));
    assert.equal(f.calls.length, 1);
  }
});

test("provider blocks redirects on legacy Worker compatibility dates without forwarding secrets", async () => {
  for (const status of [301, 302, 303, 307, 308]) {
    const f = fixture(() => new Response(null, {
      status, headers: { Location: "https://other.example/?key=" + env.TIKTODAY_API_KEY },
    }));
    const response = await f.request("health");
    assert.equal(response.status, 502);
    assert.equal(response.headers.get("Location"), null);
    const text = await response.text();
    assert.equal(JSON.parse(text).error, "UPSTREAM_REDIRECT_BLOCKED");
    assert.doesNotMatch(text, /other\.example/);
    assert.ok(!text.includes(env.TIKTODAY_API_KEY));
    assert.equal(f.calls.length, 1);
  }
});
