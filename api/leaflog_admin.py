"""GET /products/leaflog/admin/: password-protected list of Leaflog testers.

Rewritten from /products/leaflog/admin/ in vercel.json. Credentials come from
the LEAFLOG_ADMIN_USER / LEAFLOG_ADMIN_PASS environment variables (never in git).
Add ?format=csv for a CSV download.
"""

from __future__ import annotations

import base64
import csv
import hmac
import html
import io
import json
import os
import urllib.request
from collections import Counter
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlsplit

KEY = "leaflog:testers"


def redis(*command):
    req = urllib.request.Request(
        os.environ["KV_REST_API_URL"],
        data=json.dumps(list(command)).encode(),
        headers={"Authorization": "Bearer " + os.environ["KV_REST_API_TOKEN"], "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        return json.load(resp).get("result")


def authorized(header: str) -> bool:
    user, password = os.environ.get("LEAFLOG_ADMIN_USER"), os.environ.get("LEAFLOG_ADMIN_PASS")
    if not user or not password or not header.startswith("Basic "):
        return False
    try:
        given = base64.b64decode(header[6:]).decode("utf-8")
    except Exception:
        return False
    return hmac.compare_digest(given.encode(), f"{user}:{password}".encode())


def load() -> list[dict]:
    flat = redis("HGETALL", KEY) or []
    rows = []
    for email, raw in zip(flat[::2], flat[1::2]):
        try:
            data = json.loads(raw)
        except ValueError:
            data = {}
        rows.append({"email": email, "t": data.get("t", ""), "lang": data.get("lang", ""), "device": data.get("device", "")})
    return sorted(rows, key=lambda r: r["t"], reverse=True)


def safe_cell(value: str) -> str:
    """Stop spreadsheet formula injection when the CSV is opened in Excel/Sheets."""
    return "'" + value if value[:1] in ("=", "+", "-", "@", "\t", "\r") else value


def render_csv(rows: list[dict]) -> str:
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(["email", "signed_up_utc", "language", "device"])
    for r in rows:
        writer.writerow([safe_cell(r["email"]), r["t"], r["lang"], r["device"]])
    return out.getvalue()


def render_html(rows: list[dict]) -> str:
    esc = html.escape
    by_lang = ", ".join(f"{esc(k or '?')}: {n}" for k, n in Counter(r["lang"] for r in rows).most_common())
    by_dev = ", ".join(f"{esc(k or '?')}: {n}" for k, n in Counter(r["device"] for r in rows).most_common())
    body = "".join(
        f"<tr><td>{i}</td><td>{esc(r['email'])}</td><td>{esc(r['t'].replace('T', ' '))}</td><td>{esc(r['lang'])}</td><td>{esc(r['device'])}</td></tr>"
        for i, r in enumerate(rows, 1)
    )
    return (
        '<!doctype html><html lang="en"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">'
        "<title>Leaflog testers</title>"
        "<style>body{font:15px/1.5 system-ui,sans-serif;margin:2rem auto;max-width:60rem;padding:0 1rem;color:#18181b}"
        "table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:.4rem .6rem;border-bottom:1px solid #e4e4e7}"
        "th{background:#f4f4f5}a{color:#cf2d1b}p{color:#52525b}"
        "@media(prefers-color-scheme:dark){body{background:#09090b;color:#f4f4f5}th{background:#27272a}td,th{border-color:#3f3f46}p{color:#a1a1aa}}</style></head><body>"
        f"<h1>Leaflog testers ({len(rows)})</h1><p>Languages: {by_lang or '-'}<br>Devices: {by_dev or '-'}</p>"
        '<p><a href="?format=csv">Download CSV</a></p>'
        f"<table><thead><tr><th>#</th><th>Email</th><th>Signed up (UTC)</th><th>Lang</th><th>Device</th></tr></thead><tbody>{body}</tbody></table>"
        "</body></html>"
    )


class handler(BaseHTTPRequestHandler):
    def _send(self, status: int, body: str, ctype: str = "text/html; charset=utf-8", extra: dict | None = None):
        data = body.encode()
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if not (os.environ.get("LEAFLOG_ADMIN_USER") and os.environ.get("LEAFLOG_ADMIN_PASS")):
            return self._send(503, "Admin is not configured.", "text/plain; charset=utf-8")
        if not authorized(self.headers.get("Authorization", "")):
            return self._send(401, "Authentication required.", "text/plain; charset=utf-8",
                              {"WWW-Authenticate": 'Basic realm="Leaflog admin", charset="UTF-8"'})
        try:
            rows = load()
        except Exception:
            return self._send(502, "Could not read the tester list.", "text/plain; charset=utf-8")
        if parse_qs(urlsplit(self.path).query).get("format") == ["csv"]:
            return self._send(200, render_csv(rows), "text/csv; charset=utf-8",
                              {"Content-Disposition": 'attachment; filename="leaflog-testers.csv"'})
        self._send(200, render_html(rows))
