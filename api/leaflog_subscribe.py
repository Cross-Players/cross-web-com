"""POST /api/leaflog-subscribe/: Leaflog tester sign-up (email only, no JS).

Stores one hash field per email in Redis (Vercel KV / Upstash REST):
    leaflog:testers  { email -> {"t": iso time, "lang": "fr", "device": "ios"} }
The list is shown on /products/leaflog/admin/ (api/leaflog_admin.py).

vercel.json rewrites /api/leaflog-subscribe/ to this file: the site uses
trailingSlash, which would otherwise 308-redirect a POST to a 404.
"""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import urllib.request
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs

KEY = "leaflog:testers"
LANGS = {"vi", "en", "fr", "it", "hi"}
DEVICES = {"ios", "android"}
MAX_BODY = 4096
MAX_TESTERS = 20000
RATE_LIMIT = 10  # sign-ups per IP per hour
EMAIL_RE = re.compile(r"^[^@\s<>\"',;]{1,64}@[^@\s<>\"',;]{1,190}\.[^@\s<>\"',;]{2,24}$")

TEXT = {
    "en": ("Thank you!", "You are on the Leaflog tester list. We will email you an invitation, and a lifetime Pro promo code when Pro launches.", "Back to Leaflog", "Something went wrong", "Please check your email address and tick the consent box, then try again."),
    "vi": ("Cảm ơn bạn!", "Bạn đã có tên trong danh sách tester Leaflog. Chúng tôi sẽ gửi lời mời qua email, và mã khuyến mãi Pro trọn đời khi gói Pro ra mắt.", "Quay lại Leaflog", "Có lỗi xảy ra", "Hãy kiểm tra địa chỉ email và tích vào ô đồng ý, rồi thử lại."),
    "fr": ("Merci !", "Vous êtes sur la liste des testeurs de Leaflog. Nous vous enverrons une invitation par e-mail, ainsi qu'un code promo Pro à vie lors du lancement de Pro.", "Retour à Leaflog", "Une erreur est survenue", "Vérifiez votre adresse e-mail et cochez la case de consentement, puis réessayez."),
    "it": ("Grazie!", "Sei nella lista dei tester di Leaflog. Ti invieremo un invito via e-mail e un codice promo Pro a vita al lancio di Pro.", "Torna a Leaflog", "Qualcosa è andato storto", "Controlla l'indirizzo e-mail e spunta la casella del consenso, poi riprova."),
    "hi": ("धन्यवाद!", "आप Leaflog टेस्टर सूची में हैं। हम आपको ईमेल से आमंत्रण भेजेंगे, और Pro लॉन्च होने पर लाइफटाइम Pro प्रोमो कोड भी।", "Leaflog पर वापस जाएँ", "कुछ गलत हो गया", "कृपया अपना ईमेल पता जाँचें और सहमति बॉक्स चुनें, फिर दोबारा कोशिश करें।"),
}
BACK = {"en": "/en/products/leaflog/", "vi": "/products/leaflog/", "fr": "/fr/products/leaflog/", "it": "/it/products/leaflog/", "hi": "/hi/products/leaflog/"}


def redis(*command):
    """One Redis command over the Upstash REST API."""
    req = urllib.request.Request(
        os.environ["KV_REST_API_URL"],
        data=json.dumps(list(command)).encode(),
        headers={"Authorization": "Bearer " + os.environ["KV_REST_API_TOKEN"], "Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=8) as resp:
        return json.load(resp).get("result")


def page(lang: str, ok: bool) -> str:
    thanks, body, back, err_title, err_body = TEXT[lang]
    title, text = (thanks, body) if ok else (err_title, err_body)
    return (
        f'<!doctype html><html lang="{lang}"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="robots" content="noindex">'
        f"<title>{html.escape(title)}</title>"
        "<style>body{font:17px/1.6 system-ui,sans-serif;max-width:34rem;margin:15vh auto;padding:0 1.25rem;color:#18181b}"
        "a{color:#cf2d1b;font-weight:600}@media(prefers-color-scheme:dark){body{background:#09090b;color:#f4f4f5}}</style></head><body>"
        f"<h1>{html.escape(title)}</h1><p>{html.escape(text)}</p>"
        f'<p><a href="{BACK[lang]}">{html.escape(back)}</a></p></body></html>'
    )


class handler(BaseHTTPRequestHandler):
    def _send(self, status: int, body: str):
        data = body.encode()
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Robots-Tag", "noindex")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            size = 0
        form = parse_qs(self.rfile.read(min(size, MAX_BODY)).decode("utf-8", "replace"))
        get = lambda k: (form.get(k) or [""])[0].strip()
        lang = get("lang") if get("lang") in LANGS else "en"
        email = get("email").lower()
        device = get("device") if get("device") in DEVICES else ""

        if get("website"):  # honeypot: real visitors never see this field
            return self._send(200, page(lang, True))
        if len(email) > 254 or not EMAIL_RE.match(email) or get("consent") != "1":
            return self._send(400, page(lang, False))
        try:
            ip = (self.headers.get("x-forwarded-for") or "").split(",")[0].strip()
            bucket = "leaflog:rl:" + hashlib.sha256(ip.encode()).hexdigest()[:20]
            hits = redis("INCR", bucket)
            if hits == 1:
                redis("EXPIRE", bucket, 3600)
            if hits > RATE_LIMIT or (redis("HLEN", KEY) or 0) >= MAX_TESTERS:
                return self._send(429, page(lang, False))
            value = json.dumps({"t": datetime.now(timezone.utc).isoformat(timespec="seconds"), "lang": lang, "device": device})
            redis("HSETNX", KEY, email, value)  # a repeat sign-up keeps the first record
        except Exception:
            return self._send(500, page(lang, False))
        self._send(200, page(lang, True))
