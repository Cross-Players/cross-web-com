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
