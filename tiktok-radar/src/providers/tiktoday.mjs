// Server-side, read-only TikToday provider for our own Radar operator.
// This is not a generic upstream proxy. Never expose raw payloads or secrets.
const HOST = "https://openapi.tiktoday.vn";
const DOC = "https://developers.tiktoday.vn/apis/product/v1/";
const ROUTES = "/api/providers/tiktoday/";
const ATTRIBUTION = "Dữ liệu: TikToday";
const KNOWN_ERRORS = new Set([
  "INVALID_ARGUMENT", "UNAUTHENTICATED", "PERMISSION_DENIED", "SUBJECT_SUSPENDED",
  "NOT_FOUND", "PAYLOAD_TOO_LARGE", "QUERY_BLOCKED", "RATE_LIMITED",
  "QUOTA_EXCEEDED", "INTERNAL", "UNAVAILABLE", "UPSTREAM_ERROR", "DEADLINE_EXCEEDED",
]);
const object = v => v !== null && typeof v === "object" && !Array.isArray(v);
const str = v => typeof v === "string" && v.trim() && v.length <= 1000 ? v : null;
const id = v => typeof v === "string" && /^\d{1,30}$/.test(v) ? v : null;
const integer = v => Number.isSafeInteger(v) && v >= 0 ? v : null;
const number = v => typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : null;
const percent = v => number(v) !== null && v <= 100 ? v : null;
function headerInteger(headers, name) {
  const v = headers.get(name);
  return v && /^\d{1,16}$/.test(v) ? integer(Number(v)) : null;
}
function quota(headers) {
  return {
    remaining: headerInteger(headers, "X-Quota-Remaining"),
    reset_in_seconds: headerInteger(headers, "X-Quota-Reset"),
    rate_limit_remaining: headerInteger(headers, "X-RateLimit-Remaining"),
    retry_after_seconds: headerInteger(headers, "Retry-After"),
  };
}
function priceVnd(price) {
  // The documented details example uses currency=VND and sale_price_text.
  // Do not interpret a range, a missing currency or an unknown schema.
  if (!object(price) || price.currency !== "VND" || typeof price.sale_price_text !== "string") return null;
  const value = price.sale_price_text.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)\s*₫?$/.test(value)) return null;
  return integer(Number(value.replace(/[.\s₫]/g, "")));
}
function product(row, kind) {
  if (!object(row) || !id(row.product_id) || !str(row.title)) return null;
  const insight = kind === "insights";
  const shop = object(row.shop) ? row.shop : object(row.seller) ? row.seller : {};
  return {
    provider: "tiktoday",
    product_id: row.product_id,
    title: row.title,
    shop_id: id(shop.seller_id),
    shop_name: str(shop.name),
    price_vnd: insight ? number(row.price) : priceVnd(row.price),
    price_min_vnd: insight ? number(row.min_price) : null,
    price_max_vnd: insight ? number(row.max_price) : null,
    price_display: !insight && object(row.price) && row.price.currency === "VND"
      ? str(row.price.sale_price_text) : null,
    // Sold counts are NOT 7-day units. Revenue from insights is estimated.
    sold_count_reported: integer(row.sold_count),
    sales_period: null,
    sales_7d: null,
    previous_7d: null,
    estimated_revenue_vnd: insight ? number(row.revenue) : null,
    affiliate_sold_count_reported: insight ? integer(row.affiliate_sold_count) : null,
    estimated_affiliate_revenue_vnd: insight ? number(row.affiliate_revenue) : null,
    commission_rate_percent: insight ? percent(row.commission_rate) : null,
    rating: number(row.rating) !== null && row.rating <= 5 ? row.rating : null,
    review_count: integer(row.review_count),
  };
}
function configured(env) {
  const key = env.TIKTODAY_API_KEY;
  return typeof key === "string" && key.length > 0 && key.length <= 512 && !/\s/.test(key);
}
async function requestProvider(env, fetchImpl, path, body) {
  try {
    const response = await fetchImpl(HOST + path, {
      method: body === undefined ? "GET" : "POST",
      headers: { Authorization: "Bearer " + env.TIKTODAY_API_KEY, Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      // Workers compatibility dates before 2026-12-22 do not enable
      // redirect: "error" by default. Manual never follows the Location.
      redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(12000),
    });
    const limits = quota(response.headers);
    // Refuse every 3xx response; never read or forward Location or credentials.
    if (response.status >= 300 && response.status < 400) {
      return { error: "UPSTREAM_REDIRECT_BLOCKED", status: 502, quota: limits };
    }
    let result;
    try { result = await response.json(); } catch { result = null; }
    if (!response.ok || !object(result) || result.code !== "OK") {
      const code = KNOWN_ERRORS.has(result?.code) ? result.code : "UPSTREAM_ERROR";
      // Do not echo message, request_id, raw body or secrets. No retries.
      const status = [400, 401, 403, 404, 413, 422, 429].includes(response.status) ? response.status : 502;
      return { error: code, status, quota: limits };
    }
    return { data: result.data, quota: limits };
  } catch {
    return { error: "UPSTREAM_UNAVAILABLE", status: 502, quota: null };
  }
}
async function smallJson(request) {
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json"
      || !request.body) return null;
  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0, body = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 4096) { await reader.cancel(); return null; }
      body += decoder.decode(value, { stream: true });
    }
    const parsed = JSON.parse(body + decoder.decode());
    return object(parsed) ? parsed : null;
  } catch { return null; }
  finally { reader.releaseLock(); }
}
export async function handleTikToday(request, url, env, { fetchImpl, reply, clock }) {
  const kind = url.pathname.slice(ROUTES.length);
  if (!["health", "search", "details", "insights"].includes(kind)) return reply({ error: "not_found" }, 404);
  const method = kind === "health" ? "GET" : "POST";
  if (request.method !== method) return reply({ error: "method_not_allowed" }, 405, { Allow: method });
  if (url.search) return reply({ error: "unexpected_query_parameters" }, 400);
  // Prevent other origins from initiating quota-consuming reads with cached Basic auth.
  const site = request.headers.get("Sec-Fetch-Site");
  const origin = request.headers.get("Origin");
  if ((site && !["same-origin", "none"].includes(site)) || (origin && origin !== url.origin))
    return reply({ error: "cross_origin_request" }, 403);
  if (!configured(env)) return reply({ provider: "tiktoday", configured: false, error: "provider_not_configured" }, 503);

  let path, body, productId;
  if (kind === "health") path = "/health/v1/check";
  else {
    const input = await smallJson(request);
    if (!input) return reply({ error: "invalid_json" }, 400);
    if (kind === "search") {
      const query = typeof input.query === "string" ? input.query.trim() : "";
      const limit = input.limit === undefined ? 10 : input.limit;
      if (Object.keys(input).some(k => !["query", "limit"].includes(k)) ||
          !query || query.length > 200 || !Number.isInteger(limit) || limit < 1 || limit > 30)
        return reply({ error: "invalid_search" }, 400);
      path = "/product/v1/products/search";
      body = { query, limit };
    } else {
      productId = id(input.product_id);
      if (!productId || Object.keys(input).some(k => k !== "product_id"))
        return reply({ error: "invalid_product_id" }, 400);
      path = "/product/v1/products/" + productId + "/" + kind;
    }
  }
  const result = await requestProvider(env, fetchImpl, path, body);
  const meta = { provider: "tiktoday", attribution: ATTRIBUTION,
    configured: true, quota: result.quota };
  if (result.error) return reply({ ...meta, error: result.error }, result.status);
  const retrievedAt = new Date(clock()).toISOString();
  if (kind === "health") {
    if (result.data?.status !== "ok") return reply({ ...meta, error: "unexpected_response" }, 502);
    return reply({ ...meta, status: "ok", checked_at: retrievedAt });
  }
  const source = {
    ...meta,
    source_name: kind === "insights" ? "TikToday (processed estimates)" : "TikTok via TikToday",
    source_url: DOC + (kind === "insights" ? "insights-detail/" : kind + "/"),
    market: "VN", retrieved_at: retrievedAt,
    source_updated_at: null,
    // Retrieval time is not evidence that upstream numbers have been refreshed.
    data_freshness: kind === "insights" ? "not_realtime" : "unknown",
  };
  const rows = kind === "search" ? result.data : [result.data];
  if (!Array.isArray(rows) || (kind === "search" && rows.length > body.limit) ||
      (kind !== "search" && result.data?.product_id !== productId)) {
    return reply({ ...meta, error: "unexpected_response" }, 502);
  }
  const products = rows.map(row => product(row, kind));
  if (products.some(row => row === null)) return reply({ ...meta, error: "unexpected_response" }, 502);
  return reply({ ...source, products });
}
