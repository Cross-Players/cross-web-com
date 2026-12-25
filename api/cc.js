// Claude Cert Prep backend (served at /api/cc/?a=...).
// Storage: Upstash Redis REST (env KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN).
// Email codes + marketing list: Brevo (optional; without it sign-in is email-only, no code) (env BREVO_API_KEY, optional BREVO_SENDER_EMAIL, BREVO_SENDER_NAME, BREVO_LIST_ID).
// Google sign-in: env GOOGLE_CLIENT_ID (OAuth web client id, public). When set, sign-in is Google only.
// Admin export of consented emails: env CC_ADMIN_KEY, GET ?a=export with header x-admin-key.
// Every feature turns itself on only when its env vars exist, so the static site keeps working without them.
'use strict';
const crypto = require('crypto');

const R_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const R_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';
const BREVO_KEY = process.env.BREVO_API_KEY || '';
const SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || 'contact@crosstechedu.com';
const SENDER_NAME = process.env.BREVO_SENDER_NAME || 'Cross Tech Edu';
const LIST_ID = parseInt(process.env.BREVO_LIST_ID || '', 10) || null;
const ADMIN_KEY = process.env.CC_ADMIN_KEY || '';
const GOOGLE_ID = (process.env.GOOGLE_CLIENT_ID || '').trim();
const SECRET = process.env.CC_SECRET || R_TOKEN || 'dev';
const P = 'cc:';
const SESSION_DAYS = 180;
const MAX_PROGRESS = 400 * 1024;

const EXAMS = new Set(['associate', 'developer-f', 'ccar-f', 'architect-p']);
// Public name on a review: first name + initial of the last word, e.g. "Hải Vũ" -> "Hải V."; no name -> "Học viên".
function displayName(user) {
  const g = String(user.given || '').trim(), f = String(user.family || '').trim();
  if (g) return g.slice(0, 30) + (f ? ' ' + f.charAt(0).toUpperCase() + '.' : '');
  const w = String(user.name || '').trim().split(/\s+/).filter(Boolean);
  if (!w.length) return 'Học viên';
  if (w.length === 1) return w[0].slice(0, 30);
  return (w[0].slice(0, 30) + ' ' + w[w.length - 1].charAt(0).toUpperCase() + '.');
}
const hasRedis = () => !!(R_URL && R_TOKEN);
const hasAuth = () => hasRedis();
// 'google' when a Google client id is set; else 'code' with Brevo; else 'email' (email-only, no code)
const authMode = () => (GOOGLE_ID ? 'google' : BREVO_KEY ? 'code' : 'email');

async function redis(cmd) {
  const r = await fetch(R_URL, { method: 'POST', headers: { Authorization: 'Bearer ' + R_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error('redis: ' + j.error);
  return j.result;
}
async function pipeline(cmds) {
  const r = await fetch(R_URL.replace(/\/$/, '') + '/pipeline', { method: 'POST', headers: { Authorization: 'Bearer ' + R_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
  const j = await r.json();
  return j.map(x => { if (x.error) throw new Error('redis: ' + x.error); return x.result; });
}
const h = s => crypto.createHmac('sha256', SECRET).update(String(s)).digest('hex');
const normEmail = e => String(e || '').trim().toLowerCase();
const validEmail = e => e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
function ip(req) { return String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim(); }
function send(res, code, obj) { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)); }
async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return await new Promise(resolve => { let d = ''; req.on('data', c => { d += c; if (d.length > MAX_PROGRESS + 4096) req.destroy(); }); req.on('end', () => { try { resolve(JSON.parse(d || '{}')); } catch (e) { resolve({}); } }); req.on('error', () => resolve({})); });
}
// fixed-window rate limit; returns true if allowed
async function limit(key, max, seconds) {
  const [n] = await pipeline([['INCR', P + 'rl:' + key], ['EXPIRE', P + 'rl:' + key, String(seconds), 'NX']]);
  return n <= max;
}
async function sessionEmail(req) {
  const m = String(req.headers.authorization || '').match(/^Bearer\s+([A-Za-z0-9_-]{20,})$/);
  if (!m) return null;
  const v = await redis(['GET', P + 'sess:' + h(m[1])]);
  if (!v) return null;
  // Google sessions are stored as 'g|email'. Once Google sign-in is on, older email-only sessions stop working.
  if (v.startsWith('g|')) return v.slice(2);
  return authMode() === 'google' ? null : v;
}

function mailHtml(code, lang) {
  const vi = lang !== 'en';
  const t = vi ? { h: 'Mã đăng nhập của bạn', p: 'Nhập mã này trên trang Ôn thi chứng chỉ Claude để đăng nhập. Mã có hiệu lực trong 10 phút.', n: 'Nếu bạn không yêu cầu mã này, hãy bỏ qua email.' }
    : { h: 'Your sign-in code', p: 'Enter this code on the Claude Cert Prep site to sign in. It expires in 10 minutes.', n: "If you didn't request this code, you can ignore this email." };
  return '<div style="font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#1d1c1a">'
    + '<p style="font-size:15px;margin:0 0 8px">' + t.h + '</p>'
    + '<p style="font-size:34px;font-weight:800;letter-spacing:6px;margin:8px 0 16px">' + code + '</p>'
    + '<p style="font-size:14px;color:#55524b;margin:0 0 8px">' + t.p + '</p>'
    + '<p style="font-size:12px;color:#8a867c;margin:16px 0 0">' + t.n + '<br>Cross Tech Edu · crosstechedu.com</p></div>';
}
async function brevo(path, payload) {
  const r = await fetch('https://api.brevo.com/v3' + path, { method: 'POST', headers: { 'api-key': BREVO_KEY, 'Content-Type': 'application/json', accept: 'application/json' }, body: JSON.stringify(payload) });
  if (!r.ok && r.status !== 204) { const t = await r.text(); throw new Error('brevo ' + r.status + ': ' + t.slice(0, 200)); }
  return r.status === 204 ? {} : r.json().catch(() => ({}));
}

async function createSession(email, consent, lang, extra) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = new Date().toISOString();
  const ukey = P + 'user:' + email;
  const prev = JSON.parse((await redis(['GET', ukey])) || 'null');
  const user = Object.assign({ email, createdAt: now }, prev || {}, { lastLogin: now, lang }, extra && extra.name ? { name: String(extra.name).slice(0, 120), given: String(extra.given || '').slice(0, 60), family: String(extra.family || '').slice(0, 60) } : {}, extra && extra.via ? { via: extra.via } : {});
  if (consent) { user.marketing = true; user.consentAt = now; }
  await pipeline([
    ['SET', P + 'sess:' + h(token), (extra && extra.via === 'google' ? 'g|' : '') + email, 'EX', String(SESSION_DAYS * 86400)],
    ['SET', ukey, JSON.stringify(user)],
    ['SADD', P + 'emails', email],
    ...(user.marketing ? [['SADD', P + 'marketing', email]] : [])
  ]);
  if (consent && LIST_ID && BREVO_KEY) {
    try { await brevo('/contacts', { email, listIds: [LIST_ID], updateEnabled: true, attributes: { SOURCE: 'claude-cert-prep' } }); } catch (e) { console.error(e.message); }
  }
  return { token, email, marketing: !!user.marketing };
}

// Verify a Google ID token with Google's tokeninfo endpoint (checks signature and expiry),
// then check it was issued for this site and the email is verified.
async function verifyGoogle(cred) {
  const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
  if (!r.ok) return null;
  const t = await r.json();
  const iss = t.iss === 'accounts.google.com' || t.iss === 'https://accounts.google.com';
  const verified = t.email_verified === true || t.email_verified === 'true';
  const fresh = Number(t.exp) * 1000 > Date.now();
  if (!iss || t.aud !== GOOGLE_ID || !verified || !fresh) return null;
  const email = normEmail(t.email);
  if (!validEmail(email)) return null;
  return { email, name: t.name || '', given: t.given_name || '', family: t.family_name || '' };
}

module.exports = async function handler(req, res) {
  const a = String((req.query && req.query.a) || new URL(req.url, 'http://x').searchParams.get('a') || '');
  try {
    if (a === 'config') return send(res, 200, { counter: hasRedis(), auth: hasAuth(), mode: authMode(), googleClientId: GOOGLE_ID || null });

    if (!hasRedis()) return send(res, 503, { error: 'not_configured' });

    if (a === 'visit' && req.method === 'POST') {
      const b = await body(req);
      const sid = String(b.sid || '').slice(0, 64);
      let visits;
      if (sid && /^[A-Za-z0-9_-]{8,64}$/.test(sid)) {
        // one visit per browser per day
        const day = new Date().toISOString().slice(0, 10);
        const fresh = await redis(['SET', P + 'v:' + day + ':' + h(sid).slice(0, 24), '1', 'EX', '90000', 'NX']);
        visits = fresh ? await redis(['INCR', P + 'visits']) : parseInt(await redis(['GET', P + 'visits']) || '0', 10);
        if (fresh) await redis(['INCR', P + 'visits:' + day]);
      } else visits = parseInt(await redis(['GET', P + 'visits']) || '0', 10);
      return send(res, 200, { visits });
    }
    if (a === 'visits') return send(res, 200, { visits: parseInt(await redis(['GET', P + 'visits']) || '0', 10) });

    if (a === 'start' && req.method === 'POST') {
      if (authMode() !== 'code') return send(res, 400, { error: 'email_mode' });
      const b = await body(req);
      const email = normEmail(b.email);
      if (!validEmail(email)) return send(res, 400, { error: 'bad_email' });
      if (!(await limit('ip:' + h(ip(req)).slice(0, 20), 20, 3600))) return send(res, 429, { error: 'too_many' });
      if (!(await limit('em1:' + h(email).slice(0, 20), 1, 55))) return send(res, 429, { error: 'wait' });
      if (!(await limit('emh:' + h(email).slice(0, 20), 6, 3600))) return send(res, 429, { error: 'too_many' });
      const code = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
      await redis(['SET', P + 'otp:' + h(email), JSON.stringify({ c: h(email + ':' + code), n: 0, consent: !!b.consent, lang: b.lang === 'en' ? 'en' : 'vi' }), 'EX', '600']);
      const vi = b.lang !== 'en';
      await brevo('/smtp/email', {
        sender: { email: SENDER_EMAIL, name: SENDER_NAME }, to: [{ email }],
        subject: (vi ? 'Mã đăng nhập: ' : 'Sign-in code: ') + code + ' · Claude Cert Prep',
        htmlContent: mailHtml(code, b.lang), textContent: (vi ? 'Mã đăng nhập của bạn: ' : 'Your sign-in code: ') + code
      });
      return send(res, 200, { ok: true });
    }

    if (a === 'google' && req.method === 'POST') {
      if (authMode() !== 'google') return send(res, 400, { error: 'google_off' });
      const b = await body(req);
      const cred = String(b.credential || '');
      if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(cred) || cred.length > 4096) return send(res, 400, { error: 'bad_token' });
      if (!(await limit('ipg:' + h(ip(req)).slice(0, 20), 60, 3600))) return send(res, 429, { error: 'too_many' });
      const g = await verifyGoogle(cred);
      if (!g) return send(res, 401, { error: 'bad_token' });
      return send(res, 200, await createSession(g.email, !!b.consent, b.lang === 'en' ? 'en' : 'vi', { name: g.name, given: g.given, family: g.family, via: 'google' }));
    }

    if (a === 'login' && req.method === 'POST') {
      // email-only sign-in, allowed only while no email provider is configured
      if (authMode() !== 'email') return send(res, 400, { error: authMode() === 'google' ? 'google_required' : 'code_required' });
      const b = await body(req);
      const email = normEmail(b.email);
      if (!validEmail(email)) return send(res, 400, { error: 'bad_email' });
      if (!(await limit('ipl:' + h(ip(req)).slice(0, 20), 30, 3600))) return send(res, 429, { error: 'too_many' });
      return send(res, 200, await createSession(email, !!b.consent, b.lang === 'en' ? 'en' : 'vi'));
    }

    if (a === 'verify' && req.method === 'POST') {
      if (authMode() !== 'code') return send(res, 400, { error: 'email_mode' });
      const b = await body(req);
      const email = normEmail(b.email), code = String(b.code || '').replace(/\D/g, '');
      const key = P + 'otp:' + h(email);
      const raw = await redis(['GET', key]);
      if (!raw) return send(res, 400, { error: 'expired' });
      const o = JSON.parse(raw);
      if (o.n >= 5) { await redis(['DEL', key]); return send(res, 400, { error: 'expired' }); }
      const ok = crypto.timingSafeEqual(Buffer.from(o.c), Buffer.from(h(email + ':' + code)));
      if (!ok) { o.n++; await redis(['SET', key, JSON.stringify(o), 'KEEPTTL']); return send(res, 400, { error: 'wrong_code', left: 5 - o.n }); }
      await redis(['DEL', key]);
      return send(res, 200, await createSession(email, o.consent, o.lang));
    }

    if (a === 'progress') {
      const email = await sessionEmail(req);
      if (!email) return send(res, 401, { error: 'unauthorized' });
      if (req.method === 'GET') {
        const raw = await redis(['GET', P + 'prog:' + email]);
        return send(res, 200, { email, progress: raw ? JSON.parse(raw) : null });
      }
      if (req.method === 'PUT' || req.method === 'POST') {
        const b = await body(req);
        const s = JSON.stringify(b.progress || null);
        if (s.length > MAX_PROGRESS) return send(res, 413, { error: 'too_large' });
        await redis(['SET', P + 'prog:' + email, s]);
        return send(res, 200, { ok: true, savedAt: Date.now() });
      }
    }
    if (a === 'logout' && req.method === 'POST') {
      const m = String(req.headers.authorization || '').match(/^Bearer\s+(\S+)$/);
      if (m) await redis(['DEL', P + 'sess:' + h(m[1])]);
      return send(res, 200, { ok: true });
    }
    // ---- course reviews (public read, one per signed-in learner per exam) ----
    if (a === 'ratings') {
      const slugs = [...EXAMS];
      const vals = await pipeline(slugs.map(x => ['HVALS', P + 'rev:' + x]));
      const out = {};
      slugs.forEach((x, i) => {
        const rs = (vals[i] || []).map(v => { try { return JSON.parse(v).rating; } catch (e) { return 0; } }).filter(r => r >= 1 && r <= 5);
        out[x] = { count: rs.length, avg: rs.length ? Math.round(rs.reduce((t, r) => t + r, 0) / rs.length * 10) / 10 : 0 };
      });
      return send(res, 200, { ratings: out });
    }
    if (a === 'reviews') {
      const exam = String((req.query && req.query.exam) || '');
      if (!EXAMS.has(exam)) return send(res, 400, { error: 'bad_exam' });
      const raw = (await redis(['HGETALL', P + 'rev:' + exam])) || [];
      const me = await sessionEmail(req);
      const items = []; let mine = null; const dist = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      for (let i = 0; i < raw.length; i += 2) {
        let r; try { r = JSON.parse(raw[i + 1]); } catch (e) { continue; }
        if (!r || !(r.rating >= 1 && r.rating <= 5)) continue;
        dist[r.rating]++;
        const item = { name: r.name || '', rating: r.rating, text: r.text || '', at: r.at };
        if (me && raw[i] === me) { mine = item; item.mine = true; }
        items.push(item);
      }
      items.sort((x, y) => (y.at || '').localeCompare(x.at || ''));
      const count = items.length, avg = count ? Math.round(items.reduce((t, x) => t + x.rating, 0) / count * 10) / 10 : 0;
      return send(res, 200, { summary: { avg, count, dist }, items: items.slice(0, 100), mine });
    }
    if (a === 'review' && req.method === 'POST') {
      const email = await sessionEmail(req);
      if (!email) return send(res, 401, { error: 'unauthorized' });
      const b = await body(req);
      const exam = String(b.exam || ''), rating = parseInt(b.rating, 10);
      const text = String(b.text || '').replace(/\s+\n/g, '\n').trim().slice(0, 1000);
      if (!EXAMS.has(exam) || !(rating >= 1 && rating <= 5)) return send(res, 400, { error: 'bad_input' });
      if (!(await limit('rv:' + h(email).slice(0, 20), 10, 3600))) return send(res, 429, { error: 'too_many' });
      const user = JSON.parse((await redis(['GET', P + 'user:' + email])) || 'null') || {};
      const name = displayName(user, email);
      const prev = JSON.parse((await redis(['HGET', P + 'rev:' + exam, email])) || 'null');
      const rec = { rating, text, name, at: new Date().toISOString(), first: (prev && prev.first) || new Date().toISOString() };
      await redis(['HSET', P + 'rev:' + exam, email, JSON.stringify(rec)]);
      return send(res, 200, { ok: true, review: { name, rating, text, at: rec.at, mine: true } });
    }
    // ---- private lesson feedback (only the site owner reads it) ----
    if (a === 'feedback' && req.method === 'POST') {
      const email = await sessionEmail(req);
      if (!email) return send(res, 401, { error: 'unauthorized' });
      const b = await body(req);
      const exam = String(b.exam || ''), lesson = String(b.lesson || '').slice(0, 20);
      if (!EXAMS.has(exam) || !/^[\w.:-]{1,20}$/.test(lesson)) return send(res, 400, { error: 'bad_input' });
      if (!(await limit('fb:' + h(email).slice(0, 20), 40, 3600))) return send(res, 429, { error: 'too_many' });
      const rec = { exam, lesson, helpful: b.helpful === true ? 1 : b.helpful === false ? 0 : null, text: String(b.text || '').trim().slice(0, 1000), email, at: new Date().toISOString() };
      const user = JSON.parse((await redis(['GET', P + 'user:' + email])) || 'null') || {};
      // Public copy: one entry per learner per lesson (latest wins), shown under the lesson with a short name; email never leaves the server.
      const pub = { lesson, helpful: rec.helpful, text: rec.text, name: displayName(user, email), at: rec.at, who: h('fbp:' + email).slice(0, 16) };
      await pipeline([['LPUSH', P + 'fb', JSON.stringify(rec)], ['LTRIM', P + 'fb', '0', '4999'], ['HINCRBY', P + 'fbc:' + exam + ':' + lesson, rec.helpful === 1 ? 'up' : rec.helpful === 0 ? 'down' : 'note', '1'], ['HSET', P + 'fbp:' + exam, lesson + '|' + pub.who, JSON.stringify(pub)]]);
      return send(res, 200, { ok: true, item: { name: pub.name, helpful: pub.helpful, text: pub.text, at: pub.at, mine: true } });
    }
    if (a === 'lesson_feedback') {
      const exam = String((req.query && req.query.exam) || '');
      if (!EXAMS.has(exam)) return send(res, 400, { error: 'bad_input' });
      const email = await sessionEmail(req).catch(() => null);
      const me = email ? h('fbp:' + email).slice(0, 16) : '';
      const raw = (await redis(['HGETALL', P + 'fbp:' + exam])) || [];
      const lessons = {};
      for (let i = 0; i + 1 < raw.length; i += 2) {
        let r; try { r = JSON.parse(raw[i + 1]); } catch (e) { continue; }
        const L = lessons[r.lesson] || (lessons[r.lesson] = { up: 0, down: 0, notes: [], mine: null });
        if (r.helpful === 1) L.up++; else if (r.helpful === 0) L.down++;
        const item = { name: r.name, helpful: r.helpful, text: r.text, at: r.at };
        if (r.who === me) { item.mine = true; L.mine = item; }
        if (r.text) L.notes.push(item);
      }
      Object.values(lessons).forEach(L => { L.notes.sort((x, y) => (y.at > x.at ? 1 : -1)); L.notes = L.notes.slice(0, 50); });
      return send(res, 200, { lessons });
    }
    if (a === 'feedback_export' || a === 'review_delete') {
      if (!ADMIN_KEY || req.headers['x-admin-key'] !== ADMIN_KEY) return send(res, 403, { error: 'forbidden' });
      if (a === 'review_delete') {
        const b = await body(req); const exam = String(b.exam || '');
        if (!EXAMS.has(exam) || !b.email) return send(res, 400, { error: 'bad_input' });
        return send(res, 200, { deleted: await redis(['HDEL', P + 'rev:' + exam, normEmail(b.email)]) });
      }
      const list = ((await redis(['LRANGE', P + 'fb', '0', '4999'])) || []).map(x => { try { return JSON.parse(x); } catch (e) { return null; } }).filter(Boolean);
      return send(res, 200, { feedback: list });
    }

    if (a === 'export') {
      if (!ADMIN_KEY || req.headers['x-admin-key'] !== ADMIN_KEY) return send(res, 403, { error: 'forbidden' });
      const which = (req.query && req.query.list) === 'all' ? 'emails' : 'marketing';
      const emails = (await redis(['SMEMBERS', P + which])) || [];
      res.statusCode = 200; res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Cache-Control', 'no-store');
      return res.end('email\n' + emails.sort().join('\n') + '\n');
    }
    return send(res, 404, { error: 'unknown_action' });
  } catch (e) {
    console.error(e);
    return send(res, 500, { error: 'server_error' });
  }
};
