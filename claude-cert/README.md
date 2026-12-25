# Claude Cert Prep (`/claude-cert/`)

Unofficial bilingual (VI/EN) study site for Anthropic's Claude certifications, served at
https://www.crosstechedu.com/claude-cert/. Plain static files (no build step): `vercel.json`
copies this folder into `build/claude-cert` after `freeze.py` runs.

- `index.html`, `assets/app.js`, `assets/app.css` — single-page app (hash routes), progress in localStorage.
- `data/exams.json` — exam list and metadata.
- `data/ccar-f.json` — Architect – Foundations: notes for all 30 task statements, 6 scenarios,
  flashcards, glossary and the question bank (in depth).
- `data/associate.json`, `data/developer-f.json`, `data/architect-p.json` — essentials: domain summaries and 20 questions each.

Questions are original, written from public Anthropic docs and the published exam guides.
They are not real exam questions, and the site is not affiliated with Anthropic.
Bump the `?v=` query on the CSS/JS links in `index.html` when those files change.

## Backend: visits, email sign-in, progress sync (`api/cc.js`)

One Vercel Node function at `/api/cc/?a=...`. Each feature switches on by itself when its
environment variables exist; without them the site works as before (no gate, no counter).

| Feature | Needs |
|---|---|
| Visit counter (footer) | Upstash Redis: `KV_REST_API_URL` + `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`) |
| Email sign-in gate + progress sync | Redis above. Without Brevo it is email-only (no code). Add `BREVO_API_KEY` (sender `BREVO_SENDER_EMAIL`, default contact@crosstechedu.com, verified in Brevo) to switch to 6-digit email codes |
| Marketing list | optional `BREVO_LIST_ID`: users who tick the consent box are added to that Brevo list |
| Email export | `CC_ADMIN_KEY`; `curl -H "x-admin-key: …" "https://www.crosstechedu.com/api/cc/?a=export"` (consented emails; `&list=all` for every sign-in) |

Sign-in is a 6-digit code sent by email (10 minutes, 5 tries, rate-limited). Sessions last 180 days.
Redeploy after adding environment variables.

### Google sign-in
Set `GOOGLE_CLIENT_ID` (an OAuth 2.0 *Web application* client id from Google Cloud, with `https://www.crosstechedu.com` and `https://crosstechedu.com` as Authorized JavaScript origins; no client secret needed) and redeploy. Sign-in then becomes Google only: the server checks each Google ID token with Google's tokeninfo endpoint (issuer, audience = this client id, verified email, expiry), and email-only login is refused.

### Reviews and feedback
Course reviews: `GET ?a=reviews&exam=<slug>` (public, newest first), `GET ?a=ratings` (average and count per exam), `POST ?a=review` (signed in; one review per learner per exam, editable). Lesson feedback: `POST ?a=feedback` (signed in; one public entry per learner per lesson, latest wins) and `GET ?a=lesson_feedback&exam=<slug>` (public counts and notes with short names). Admin, with header `x-admin-key: $CC_ADMIN_KEY`: `GET ?a=feedback_export` (JSON) and `POST ?a=review_delete` with `{exam, email}`. The site asks for a review after a finished mock exam, or after a practice session once 30+ questions of that exam are answered; 'Later' snoozes 7 days, at most 3 asks.
