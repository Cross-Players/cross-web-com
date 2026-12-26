"""Leaflog tester sign-up (api/leaflog_subscribe.py) and admin list (api/leaflog_admin.py)."""

import base64
import importlib.util
import io
import json
from pathlib import Path
from urllib.parse import urlencode

import pytest

API = Path(__file__).resolve().parent.parent / "api"


def _load(name):
    spec = importlib.util.spec_from_file_location(name, API / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class FakeRedis:
    def __init__(self):
        self.hash, self.counters = {}, {}

    def __call__(self, *cmd):
        op, *a = cmd
        if op == "INCR":
            self.counters[a[0]] = self.counters.get(a[0], 0) + 1
            return self.counters[a[0]]
        if op == "EXPIRE":
            return 1
        if op == "HLEN":
            return len(self.hash)
        if op == "HSETNX":
            if a[1] in self.hash:
                return 0
            self.hash[a[1]] = a[2]
            return 1
        if op == "HGETALL":
            return [x for kv in self.hash.items() for x in kv]
        raise AssertionError(op)


class Resp:
    def __init__(self):
        self.status, self.headers, self.body = None, {}, io.BytesIO()


def _call(handler_cls, method, path="/", body=b"", headers=None):
    """Drive a BaseHTTPRequestHandler without a socket."""
    h = handler_cls.__new__(handler_cls)
    resp = Resp()
    h.path, h.headers, h.rfile, h.wfile = path, {"Content-Length": str(len(body)), **(headers or {})}, io.BytesIO(body), resp.body
    h.send_response = lambda code, *a: setattr(resp, "status", code)
    h.send_header = lambda k, v: resp.headers.__setitem__(k, v)
    h.end_headers = lambda: None
    getattr(h, "do_" + method)()
    return resp, resp.body.getvalue().decode()


@pytest.fixture
def sub(monkeypatch):
    mod = _load("leaflog_subscribe")
    fake = FakeRedis()
    monkeypatch.setattr(mod, "redis", fake)
    return mod, fake


def _post(mod, data, ip="1.2.3.4"):
    return _call(mod.handler, "POST", body=urlencode(data).encode(), headers={"x-forwarded-for": ip})


GOOD = {"email": "Reader@Example.com", "lang": "fr", "device": "ios", "consent": "1"}


def test_signup_stores_lowercased_email_with_language_and_device(sub):
    mod, fake = sub
    resp, body = _post(mod, GOOD)
    assert resp.status == 200 and "Merci" in body
    rec = json.loads(fake.hash["reader@example.com"])
    assert rec["lang"] == "fr" and rec["device"] == "ios" and rec["t"]


def test_signup_rejects_bad_email_or_missing_consent(sub):
    mod, fake = sub
    assert _post(mod, {**GOOD, "email": "not-an-email"})[0].status == 400
    assert _post(mod, {**GOOD, "consent": ""})[0].status == 400
    assert not fake.hash


def test_honeypot_looks_successful_but_stores_nothing(sub):
    mod, fake = sub
    resp, _ = _post(mod, {**GOOD, "website": "http://spam"})
    assert resp.status == 200 and not fake.hash


def test_repeat_signup_keeps_first_record_and_rate_limit(sub):
    mod, fake = sub
    _post(mod, GOOD)
    first = fake.hash["reader@example.com"]
    _post(mod, {**GOOD, "lang": "it"})
    assert fake.hash["reader@example.com"] == first
    for i in range(mod.RATE_LIMIT):
        last = _post(mod, {**GOOD, "email": f"u{i}@example.com"})[0]
    assert last.status == 429


def test_unknown_language_falls_back_to_english(sub):
    mod, _ = sub
    resp, body = _post(mod, {**GOOD, "lang": "xx"})
    assert resp.status == 200 and "Thank you" in body


@pytest.fixture
def admin(monkeypatch):
    mod = _load("leaflog_admin")
    fake = FakeRedis()
    fake.hash = {
        "a@example.com": json.dumps({"t": "2026-12-27T01:00:00+00:00", "lang": "vi", "device": "android"}),
        "=cmd@example.com": json.dumps({"t": "2026-12-28T01:00:00+00:00", "lang": "en", "device": "ios"}),
        "<b>x</b>@example.com": json.dumps({"t": "2026-12-26T01:00:00+00:00", "lang": "hi", "device": "ios"}),
    }
    monkeypatch.setattr(mod, "redis", fake)
    monkeypatch.setenv("LEAFLOG_ADMIN_USER", "admin")
    monkeypatch.setenv("LEAFLOG_ADMIN_PASS", "s3cret!")
    return mod


def _auth(user, pw):
    return {"Authorization": "Basic " + base64.b64encode(f"{user}:{pw}".encode()).decode()}


def test_admin_requires_credentials(admin):
    resp, _ = _call(admin.handler, "GET")
    assert resp.status == 401 and "Basic" in resp.headers["WWW-Authenticate"]
    assert _call(admin.handler, "GET", headers=_auth("admin", "wrong"))[0].status == 401
    assert _call(admin.handler, "GET", headers=_auth("root", "s3cret!"))[0].status == 401


def test_admin_unconfigured_is_closed(admin, monkeypatch):
    monkeypatch.delenv("LEAFLOG_ADMIN_PASS")
    assert _call(admin.handler, "GET", headers=_auth("admin", ""))[0].status == 503


def test_admin_lists_newest_first_and_escapes_html(admin):
    resp, body = _call(admin.handler, "GET", headers=_auth("admin", "s3cret!"))
    assert resp.status == 200 and "noindex" in resp.headers["X-Robots-Tag"] and resp.headers["Cache-Control"] == "no-store"
    assert "<b>x</b>" not in body and "&lt;b&gt;x&lt;/b&gt;@example.com" in body
    assert body.index("=cmd@example.com") < body.index("a@example.com")
    assert "Leaflog testers (3)" in body


def test_admin_csv_blocks_formula_injection(admin):
    resp, body = _call(admin.handler, "GET", path="/api/leaflog_admin?format=csv", headers=_auth("admin", "s3cret!"))
    assert resp.status == 200 and resp.headers["Content-Type"].startswith("text/csv")
    assert "'=cmd@example.com" in body and "\n=cmd" not in body


def test_pages_have_form_in_every_language_and_vercel_rewrites(client):
    for path in ("/products/leaflog/", "/en/products/leaflog/", "/fr/products/leaflog/", "/it/products/leaflog/", "/hi/products/leaflog/"):
        html = client.get(path).get_data(as_text=True)
        assert 'method="post" action="/api/leaflog-subscribe/"' in html and 'name="consent"' in html, path
        assert "iPhone / iPad" in html, path  # device labels are rendered
    cfg = json.loads((API.parent / "vercel.json").read_text())
    rewrites = {r["source"]: r["destination"] for r in cfg["rewrites"]}
    assert rewrites["/products/leaflog/admin/"] == "/api/leaflog_admin"
    assert rewrites["/api/leaflog-subscribe/"] == "/api/leaflog_subscribe"
