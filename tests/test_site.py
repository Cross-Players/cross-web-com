import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest

from app.seo_audit import audit

BASE = "https://example.test"
PRODUCT_PATH = "/san-pham/tro-ly-bds-43/"
PRUDENTIAL_WEB = "https://prukhachhang.prudential.com.vn/app/onboarding/welcome"
PRIVACY_PATH = "/san-pham/tro-ly-bds-43/privacy-policy/"
GPLX_PATH = "/products/gplx/"
GPLX_POLICY_PATH = "/products/gplx/policy/"
GPLX_SUPPORT_PATH = "/products/gplx/support/"
GPLX_TERMS_PATH = "/products/gplx/terms/"
PROJECTS_PATH = "/products/"
EN_PROJECTS_PATH = "/en/products/"
FAMHUB_POLICY_PATH = "/products/fam-hub/privacy/"
GPLX_STORE = "https://apps.apple.com/vn/app/driver-license-e-learning/id6751185396"
FARM_HUB_STORE = "https://apps.apple.com/vn/app/famhub-safe-zone-alerts/id6828317767"
FAMHUB_PATH = "/products/fam-hub/"
KIGO_PATH = "/products/kigo/"
KIGO_POLICY_PATH = "/products/kigo/privacy/"
KIGO_ENGLISH_PATH = "/products/kigo-english/"
EN_KIGO_ENGLISH_PATH = "/en/products/kigo-english/"
KIGO_ENGLISH_IOS = "https://apps.apple.com/us/app/kigo-english-for-kids/id6839480747"
EVENT_GAMES_PATH = "/products/event-games/"
KIGO_ENGLISH_WEB = "https://kigo.crosstechedu.com/"
KIGO_ENGLISH_PLAY = "https://play.google.com/store/apps/details?id=com.crosstechedu.kigoenglish"
TRONG_CAY_PATH = "/products/plant-trees/"
TRONG_CAY_POLICY_PATH = "/products/plant-trees/privacy/"
TRONG_CAY_SUPPORT_PATH = "/products/plant-trees/support/"
FAST_NOTES_PATH = "/products/fast-notes/"
FAST_NOTES_SUPPORT_PATH = "/products/fast-notes/support/"
FAST_NOTES_PRIVACY_PATH = "/products/fast-notes/privacy/"
FAST_NOTES_PRIVACY_VI_PATH = "/products/fast-notes/chinh-sach-bao-mat/"
FAST_NOTES_TERMS_PATH = "/products/fast-notes/terms/"
FAST_NOTES_TERMS_VI_PATH = "/products/fast-notes/dieu-khoan/"
FAST_NOTES_PATHS = (FAST_NOTES_PATH, FAST_NOTES_SUPPORT_PATH, FAST_NOTES_PRIVACY_PATH, FAST_NOTES_PRIVACY_VI_PATH, FAST_NOTES_TERMS_PATH, FAST_NOTES_TERMS_VI_PATH)

LID_PATH = "/products/lid/"
LID_POLICY_PATH = "/products/lid/privacy/"

VI_TOOLS = "/blog/cong-cu-ai-mien-phi-cho-doanh-nghiep-nho/"
VI_GUIDE = "/blog/huong-dan-dung-chatgpt-cho-chu-doanh-nghiep/"
EN_TOOLS = "/en/blog/free-ai-tools-for-small-business/"
EN_GUIDE = "/en/blog/chatgpt-guide-for-small-business-owners/"


def _article_paths() -> tuple[str, ...]:
    """Every article in content/, so new posts (e.g. from the writing agent)
    automatically go through the SEO, rendering and link checks."""
    content = Path(__file__).resolve().parent.parent / "content"
    paths = []
    for f in sorted(content.glob("*/articles/*.json")):
        locale = f.parent.parent.name
        paths.append(("" if locale == "vi" else f"/{locale}") + f"/blog/{f.stem}/")
    return tuple(paths)


ARTICLE_PATHS = _article_paths()
BLOG_PATHS = ("/blog/", "/en/blog/", *ARTICLE_PATHS)


def _jsonld(html: str) -> dict:
    m = re.search(r'<script type="application/ld\+json">(.*?)</script>', html, re.S)
    assert m, "JSON-LD missing"
    return json.loads(m.group(1))


@pytest.mark.parametrize(
    "path,lang,h1",
    [
        ("/", "vi", "Sản phẩm mobile &amp; web app cho chuyển đổi số."),
        ("/en/", "en", "Your engineering team, based in Vietnam."),
    ],
)
def test_home_pages(client, path, lang, h1):
    r = client.get(path)
    assert r.status_code == 200
    html = r.get_data(as_text=True)
    assert f'<html lang="{lang}">' in html
    assert html.count("<h1") == 1 and h1 in html
    assert f'<link rel="canonical" href="{BASE}{path}">' in html
    assert f'hreflang="vi" href="{BASE}/"' in html
    assert f'hreflang="en" href="{BASE}/en/"' in html
    assert f'hreflang="x-default" href="{BASE}/"' in html
    assert '<meta name="description"' in html
    assert 'property="og:image"' in html
    for section in ("services", "pricing", "work", "process", "contact"):
        assert f'id="{section}"' in html
    # no client-side JS needed at all
    assert "<script src" not in html


def test_titles_and_descriptions_are_seo_sized(client):
    for path in ("/", "/en/", PRODUCT_PATH, GPLX_PATH, TRONG_CAY_PATH, PROJECTS_PATH, EN_PROJECTS_PATH, KIGO_ENGLISH_PATH, EN_KIGO_ENGLISH_PATH):
        html = client.get(path).get_data(as_text=True)
        title = re.search(r"<title>(.*?)</title>", html).group(1)
        desc = re.search(r'<meta name="description" content="(.*?)">', html).group(1)
        assert 30 <= len(title) <= 65, title
        assert 70 <= len(desc) <= 160, desc


def test_jsonld(client):
    data = _jsonld(client.get("/").get_data(as_text=True))
    types = {n["@type"] for n in data["@graph"]}
    assert {"ProfessionalService", "WebSite", "WebPage"} <= types
    org = next(n for n in data["@graph"] if n["@type"] == "ProfessionalService")
    assert len(org["hasOfferCatalog"]["itemListElement"]) == 9
    specs = [o["priceSpecification"] for o in org["makesOffer"]]
    assert {"@type": "UnitPriceSpecification", "priceCurrency": "VND", "minPrice": 6000000, "unitText": "developer / month"} in specs
    assert any(s.get("minPrice") == 6000000 for s in specs)


def test_sitemap(client):
    r = client.get("/sitemap.xml")
    assert r.status_code == 200 and r.mimetype == "application/xml"
    root = ET.fromstring(r.data)
    ns = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = [e.text for e in root.findall("s:url/s:loc", ns)]
    assert locs[0] == f"{BASE}/" and f"{BASE}/en/" in locs
    for path in BLOG_PATHS:
        assert BASE + path in locs, path
    assert BASE + PRODUCT_PATH in locs
    assert BASE + PRIVACY_PATH in locs
    assert BASE + GPLX_PATH in locs
    assert BASE + GPLX_POLICY_PATH in locs
    assert BASE + FAMHUB_POLICY_PATH in locs
    assert BASE + KIGO_ENGLISH_PATH in locs
    assert BASE + EN_KIGO_ENGLISH_PATH in locs
    repo = client.application.extensions["content"]
    extra_pages = sum(
        1 for loc in ("vi", "en")
        for p in repo.list_pages(loc)
        if p.slug
    )
    assert len(locs) == 2 + len(BLOG_PATHS) + extra_pages


def test_product_landing_page(client):
    r = client.get(PRODUCT_PATH)
    assert r.status_code == 200
    html = r.get_data(as_text=True)
    assert html.count("<h1") == 1 and "Trợ lý AI bất động sản Đà Nẵng" in html
    web = "https://www.danangluxuryhomes.vn/chatbot/project/camellia"
    fanpage = "https://www.facebook.com/profile.php?id=61594769476959"
    for url in (web, fanpage):
        # hero CTA + channel card, both opening in a new tab
        assert html.count(f'href="{url}" target="_blank" rel="noopener"') == 2, url
    assert f'href="{PRIVACY_PATH}"' in html
    graph = {n["@type"]: n for n in _jsonld(html)["@graph"]}
    # product features are not company services: no OfferCatalog in JSON-LD
    assert "hasOfferCatalog" not in graph["ProfessionalService"]
    app = graph["WebApplication"]
    assert app["url"] == web and app["sameAs"] == [fanpage]
    assert graph["WebPage"]["about"] == {"@id": app["@id"]}
    crumbs = [(i["name"], i["item"]) for i in graph["BreadcrumbList"]["itemListElement"]]
    assert crumbs == [("Cross Tech Edu", f"{BASE}/"), ("Trợ lý AI bất động sản Đà Nẵng", BASE + PRODUCT_PATH)]


def test_product_page_is_linked(client):
    """Not an orphan: the VI footer links to it, and the privacy policy links back."""
    for path in ("/", "/blog/", PRIVACY_PATH):
        assert f'href="{PRODUCT_PATH}"' in client.get(path).get_data(as_text=True), path
    # /san-pham/ has no page, so the privacy breadcrumb skips it
    graph = _jsonld(client.get(PRIVACY_PATH).get_data(as_text=True))["@graph"]
    crumbs = next(n for n in graph if n["@type"] == "BreadcrumbList")["itemListElement"]
    assert [i["item"] for i in crumbs] == [f"{BASE}/", BASE + PRODUCT_PATH, BASE + PRIVACY_PATH]


def test_gplx_policy_page(client):
    """The App Store listing of Driver License E-learning links to this URL."""
    html = client.get(GPLX_POLICY_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1
    # Vietnamese first, then the English version marked as such
    assert "không thu thập dữ liệu cá nhân" in html
    assert '<div lang="en">' in html and "does not collect your personal data" in html
    # The app shows AdMob ads, so the policy must say so in both languages
    assert "Google AdMob" in html and "không hiển thị quảng cáo" not in html
    assert "shows no ad" not in html
    assert "support@crosstechedu.com" in html



def test_gplx_terms_page(client):
    html = client.get(GPLX_TERMS_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1
    assert "không bảo đảm" in html and "Standard EULA" in html
    assert '<div lang="en">' in html and "Terms of Service (English)" in html
    assert f'href="{GPLX_POLICY_PATH}"' in html
    policy = client.get(GPLX_POLICY_PATH).get_data(as_text=True)
    assert f'href="{GPLX_TERMS_PATH}"' in policy

def test_famhub_policy_page(client):
    """The App Store listing and the app's Settings screen link to this URL."""
    html = client.get(FAMHUB_POLICY_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1
    assert '<div lang="en">' in html and "<table>" in html
    assert "FamHub Privacy Policy" in html and "Kids Care" not in html
    assert "Cross Tech &amp; Edu" in html
    assert 'href="mailto:support@crosstechedu.com"' in html
    assert "not end-to-end encrypted" in html


def test_lid_policy_page(client):
    """App Store Connect and Google Play link to this URL, also as /lid/privacy/."""
    html = client.get(LID_POLICY_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1
    assert '<div lang="de">' in html and 'id="english"' in html
    # Same labels as the app's Settings screen
    assert "Datenschutz &amp; Werbe-Einwilligung" in html and "Privacy &amp; ads consent" in html
    assert "Google AdMob" in html and "App Tracking Transparency" in html
    # No ads in the current release (App Privacy: Data Not Collected)
    assert "Die aktuelle Version zeigt keine Werbung" in html and "The current version shows no ads" in html
    assert 'href="mailto:support@crosstechedu.com"' in html
    # No placeholders left over from the draft
    assert not re.search(r"\[[^\]\n]*\]", re.search(r'<div class="prose">.*?</section>', html, re.S).group(0))
    assert audit(html, BASE + LID_POLICY_PATH, "en") == []
    for page in (LID_PATH, "/en" + LID_PATH):
        product = client.get(page).get_data(as_text=True)
        assert f'href="{LID_POLICY_PATH}"' in product and "297" in product, page
    redirects = json.loads((Path(__file__).resolve().parent.parent / "vercel.json").read_text())["redirects"]
    assert {"source": "/lid/privacy/", "destination": LID_POLICY_PATH, "permanent": True} in redirects
    assert {"source": "/lid/", "destination": LID_PATH, "permanent": True} in redirects


def test_trong_cay_store_pages(client):
    """App Store Connect and Google Play link to these URLs."""
    policy = client.get(TRONG_CAY_POLICY_PATH).get_data(as_text=True)
    assert policy.count("<h1") == 1 and '<html lang="vi">' in policy
    assert "Google AdMob" in policy and "IDFA chỉ được dùng khi bạn cho phép theo dõi" in policy and "OpenTopoMap" not in policy
    assert 'href="mailto:support@crosstechedu.com"' in policy
    support = client.get(TRONG_CAY_SUPPORT_PATH).get_data(as_text=True)
    assert support.count("<h1") == 1
    assert 'href="mailto:support@crosstechedu.com"' in support
    assert f'href="{TRONG_CAY_POLICY_PATH}"' in support


def test_fast_notes_store_pages(client):
    """App Store Connect and Google Play link to these URLs."""
    for path in FAST_NOTES_PATHS:
        html = client.get(path).get_data(as_text=True)
        assert html.count("<h1") == 1, path
        assert 'href="mailto:support@crosstechedu.com"' in html, path
    en = client.get(FAST_NOTES_PRIVACY_PATH).get_data(as_text=True)
    assert "Apple Intelligence" in en and "Gemini Nano" in en and "<table>" in en
    assert f'href="{FAST_NOTES_PRIVACY_VI_PATH}"' in en
    vi = client.get(FAST_NOTES_PRIVACY_VI_PATH).get_data(as_text=True)
    assert '<html lang="vi">' in vi and f'href="{FAST_NOTES_PRIVACY_PATH}"' in vi
    terms = client.get(FAST_NOTES_TERMS_PATH).get_data(as_text=True)
    assert "stdeula" in terms and "30 days" in terms
    assert f'href="{FAST_NOTES_PRIVACY_VI_PATH}"' in client.get(FAST_NOTES_PATH).get_data(as_text=True)
    assert f'href="{FAST_NOTES_PRIVACY_PATH}"' in client.get(FAST_NOTES_SUPPORT_PATH).get_data(as_text=True)


def test_trong_cay_landing_page(client):
    html = client.get(TRONG_CAY_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1 and '<html lang="vi">' in html
    assert html.count('class="shot"') == 5
    assert f'href="{TRONG_CAY_POLICY_PATH}"' in html and f'href="{TRONG_CAY_SUPPORT_PATH}"' in html
    # no real trees yet, and not on the stores yet
    assert "chưa có cây thật nào được trồng" in html
    assert "apps.apple.com" not in html and "play.google.com" not in html
    graph = {n["@type"]: n for n in _jsonld(html)["@graph"]}
    assert graph["MobileApplication"]["alternateName"] == "Plant Trees"
    assert "offers" not in graph["MobileApplication"]
    crumbs = [i["item"] for i in graph["BreadcrumbList"]["itemListElement"]]
    assert crumbs == [f"{BASE}/", BASE + PROJECTS_PATH, BASE + TRONG_CAY_PATH]


def test_kigo_policy_page(client):
    """Vietnamese version of the FamHub policy, under the app's Vietnamese name."""
    html = client.get(KIGO_POLICY_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1
    assert '<html lang="vi">' in html and '<div lang="en">' not in html
    assert "Chính sách quyền riêng tư ứng dụng Kigo" in html and "Kids Care" not in html
    assert "<table>" in html and "Vị trí chính xác của trẻ" in html
    assert "không được mã hoá đầu cuối" in html
    assert "Singapore (asia-southeast1)" in html and "60 phút" in html
    assert f'href="{FAMHUB_POLICY_PATH}"' in html
    assert 'href="mailto:support@crosstechedu.com"' in html
    assert client.get("/farm-hub/").status_code == 404
    assert client.get("/fam-hub/").status_code == 404
    assert client.get("/farm-hub/privacy/vi/").status_code == 404


@pytest.mark.parametrize(
    "path,lang,other,name,other_name,policy",
    [
        (FAMHUB_PATH, "en", KIGO_PATH, "FamHub", "Kigo", FAMHUB_POLICY_PATH),
        (KIGO_PATH, "vi", FAMHUB_PATH, "Kigo", "FamHub", KIGO_POLICY_PATH),
    ],
)
def test_app_marketing_pages(client, path, lang, other, name, other_name, policy):
    """One app, two market names: each page is the other's language version."""
    html = client.get(path).get_data(as_text=True)
    assert f'<html lang="{lang}">' in html
    assert html.count("<h1") == 1 and name in html
    assert html.count('class="shot"') == 6
    assert "img/products/famhub/01_parent-home.webp" in html
    assert f'href="{policy}"' in html
    assert f'hreflang="{"vi" if lang == "en" else "en"}" href="{BASE}{other}"' in html
    # Live on both stores: one App Store and one Google Play download link
    assert html.count(f'href="{FARM_HUB_STORE}"') == 1
    assert html.count('href="https://play.google.com/store/apps/details?id=com.crosstechedu.kidscare"') == 1
    assert "Kids Care" not in html
    graph = {n["@type"]: n for n in _jsonld(html)["@graph"]}
    assert graph["MobileApplication"]["name"] == name
    assert graph["MobileApplication"]["alternateName"] == other_name
    assert graph["MobileApplication"]["downloadUrl"] == FARM_HUB_STORE
    assert "offers" not in graph["MobileApplication"]


def test_famhub_pages_use_english_chrome(client):
    """They live at root URLs but must not show the Vietnamese menu and footer."""
    for path in (FAMHUB_PATH, FAMHUB_POLICY_PATH):
        html = client.get(path).get_data(as_text=True)
        assert '<html lang="en">' in html and 'property="og:locale" content="en_US"' in html
        assert "Bảo lưu mọi quyền" not in html
        assert 'href="/en/#contact"' in html
    assert f'href="{KIGO_POLICY_PATH}"' in client.get(FAMHUB_POLICY_PATH).get_data(as_text=True)


def test_old_kids_care_pages_are_gone(client):
    for path in ("/kids-care/", "/kids-care/policy/"):
        assert client.get(path).status_code == 404
    redirects = json.loads((Path(__file__).resolve().parent.parent / "vercel.json").read_text())["redirects"]
    assert {"source": "/kids-care/", "destination": KIGO_PATH, "permanent": True} in redirects


@pytest.mark.parametrize(
    "old,new",
    [
        ("/gplx/", GPLX_PATH),
        ("/gplx/policy/", GPLX_POLICY_PATH),
        ("/gplx/support/", GPLX_SUPPORT_PATH),
        ("/gplx/apps/gplx/", GPLX_PATH),
    ],
)
def test_old_gplx_urls_redirect(client, old, new):
    """The App Store listing still points at the old policy and support URLs."""
    assert client.get(old).status_code == 404
    assert client.get(new).status_code == 200
    redirects = json.loads((Path(__file__).resolve().parent.parent / "vercel.json").read_text())["redirects"]
    assert {"source": old, "destination": new, "permanent": True} in redirects


def test_old_projects_urls_redirect_to_products(client):
    """Product pages moved from /projects/ to /products/; old links keep working."""
    assert client.get("/projects/").status_code == 404
    assert client.get("/products/").status_code == 200
    redirects = json.loads((Path(__file__).resolve().parent.parent / "vercel.json").read_text())["redirects"]
    sources = [r["source"] for r in redirects]
    for old, new in (
        ("/projects/", "/products/"),
        ("/projects/(.*)", "/products/$1"),
        ("/en/projects/", "/en/products/"),
        ("/en/projects/(.*)", "/en/products/$1"),
    ):
        assert {"source": old, "destination": new, "permanent": True} in redirects
    # Vercel applies the first match: specific legacy rules must precede the catch-all.
    assert sources.index("/projects/farm-hub/privacy/") < sources.index("/projects/(.*)")
    assert all("/projects/" not in r["destination"] for r in redirects)


@pytest.mark.parametrize(
    "path,lang,other,app_path,app_name,hidden_name,hidden_path",
    [
        (PROJECTS_PATH, "vi", EN_PROJECTS_PATH, KIGO_PATH, "Kigo", "FamHub", FAMHUB_PATH),
        (EN_PROJECTS_PATH, "en", PROJECTS_PATH, FAMHUB_PATH, "FamHub", "Kigo", KIGO_PATH),
    ],
)
def test_projects_hub(client, path, lang, other, app_path, app_name, hidden_name, hidden_path):
    """One hub per language: the family app appears under that market's name."""
    html = client.get(path).get_data(as_text=True)
    assert f'<html lang="{lang}">' in html and html.count("<h1") == 1
    assert f'hreflang="{"en" if lang == "vi" else "vi"}" href="{BASE}{other}"' in html
    for product in (
        KIGO_ENGLISH_PATH if lang == "vi" else EN_KIGO_ENGLISH_PATH,
        GPLX_PATH,
        app_path,
        "/products/face-find/",
        EVENT_GAMES_PATH,
        TRONG_CAY_PATH,
    ):
        assert f'<a class="product__link" href="{product}">' in html, product
    for web_app in (
        "https://giaphaviet.crosstechedu.com/",
        "https://jobs-analysis.crosstechedu.com/overview",
        "https://random-an.crosstechedu.com/",
        "https://punch-calm.crosstechedu.com/",
    ):
        assert f'<a class="product__link" href="{web_app}" target="_blank" rel="noopener">' in html, web_app
    assert html.count('<li class="product') == 17
    bandberserk_path = ('/en' if lang == 'en' else '') + '/products/bandberserk/'
    assert f'href="{bandberserk_path}"' in html
    detail = client.get(bandberserk_path)
    assert detail.status_code == 200
    radar_path = ('/en' if lang == 'en' else '') + '/products/tiktok-radar/'
    assert f'<a class="product__link" href="{radar_path}">' in html
    assert 'TikTok Radar' in html
    assert 'https://bandberserk.crosstechedu.com/' in detail.get_data(as_text=True)
    assert f'class="product__title">{app_name}</h4>' in html
    # Grouped by type, store apps first with Kigo English on top, coming soon last
    assert html.count('class="product-group__title"') == 4
    assert html.index("Kigo English") < html.index('href="/products/gplx/"') < html.index('href="/products/face-find/"') < html.index(f'href="{TRONG_CAY_PATH}"')
    assert f'class="product__title">{hidden_name}<' not in html and f'class="product__link" href="{hidden_path}"' not in html


def test_event_games_page(client):
    html = client.get(EVENT_GAMES_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1 and "Event Games" in html
    for site in ("https://games.udika.com.vn/", "https://trangnguyen.udika.com.vn/", "https://studio.udika.com.vn/"):
        assert f'href="{site}" target="_blank" rel="noopener"' in html, site
    assert html.count('class="shot"') == 3
    graph = {n["@type"]: n for n in _jsonld(html)["@graph"]}
    assert graph["WebApplication"]["name"] == "Event Games"


@pytest.mark.parametrize(
    "path,lang,other,hub_path,currency",
    [
        (KIGO_ENGLISH_PATH, "vi", EN_KIGO_ENGLISH_PATH, PROJECTS_PATH, "VND"),
        (EN_KIGO_ENGLISH_PATH, "en", KIGO_ENGLISH_PATH, EN_PROJECTS_PATH, "USD"),
    ],
)
def test_kigo_english_landing_page(client, path, lang, other, hub_path, currency):
    html = client.get(path).get_data(as_text=True)
    assert f'<html lang="{lang}">' in html
    assert html.count("<h1") == 1 and "Kigo English" in html
    assert html.count(f'href="{KIGO_ENGLISH_WEB}" target="_blank" rel="noopener"') == 2
    assert html.count(f'href="{KIGO_ENGLISH_PLAY}" target="_blank" rel="noopener"') == 2
    assert html.count(f'href="{KIGO_ENGLISH_IOS}" target="_blank" rel="noopener"') == 2
    assert html.count('class="shot"') == 12  # 6 iPhone screens + 6 lesson topics
    assert html.count('class="faq__item"') == 6
    assert f'hreflang="{"en" if lang == "vi" else "vi"}" href="{BASE}{other}"' in html
    graph = {n["@type"]: n for n in _jsonld(html)["@graph"]}
    app = graph["MobileApplication"]
    assert app["name"] == "Kigo English"
    assert app["url"] == KIGO_ENGLISH_WEB
    assert app["downloadUrl"] == KIGO_ENGLISH_PLAY
    assert app["applicationCategory"] == "EducationalApplication"
    assert app["audience"] == {"@type": "PeopleAudience", "suggestedMinAge": 3, "suggestedMaxAge": 10}
    assert KIGO_ENGLISH_IOS in app["sameAs"] and len(app["screenshot"]) == 6
    assert len(graph["FAQPage"]["mainEntity"]) == 6
    assert app["offers"] == {"@type": "Offer", "price": 0, "priceCurrency": currency}
    crumbs = [i["item"] for i in graph["BreadcrumbList"]["itemListElement"]]
    assert crumbs == [f"{BASE}{'/' if lang == 'vi' else '/en/'}", BASE + hub_path, BASE + path]
    # Linked from home & projects hub
    home = "/" if lang == "vi" else "/en/"
    assert f'href="{path}"' in client.get(home).get_data(as_text=True)


def test_projects_hub_is_linked_from_the_footer(client):
    assert f'href="{PROJECTS_PATH}"' in client.get("/").get_data(as_text=True)
    assert f'href="{EN_PROJECTS_PATH}"' in client.get("/en/").get_data(as_text=True)


@pytest.mark.parametrize(
    "path,hub_name,hub_path",
    [
        (FAMHUB_PATH, "Products", EN_PROJECTS_PATH),
        (KIGO_PATH, "Sản phẩm", PROJECTS_PATH),
    ],
)
def test_app_breadcrumb_uses_the_hub_in_its_language(client, path, hub_name, hub_path):
    graph = _jsonld(client.get(path).get_data(as_text=True))["@graph"]
    crumbs = next(n for n in graph if n["@type"] == "BreadcrumbList")["itemListElement"]
    assert (crumbs[1]["name"], crumbs[1]["item"]) == (hub_name, BASE + hub_path)


def test_kigo_is_linked_from_the_vi_home_page(client):
    html = client.get("/").get_data(as_text=True)
    assert "Kids Care" not in html
    assert html.count(f'href="{KIGO_PATH}"') == 1  # footer (the two-app showcase was removed)
    assert f'href="{FAMHUB_PATH}"' in client.get("/en/").get_data(as_text=True)


def test_gplx_landing_page(client):
    html = client.get(GPLX_PATH).get_data(as_text=True)
    assert html.count("<h1") == 1 and "Ôn thi GPLX" in html
    # hero CTA + download card, both opening in a new tab
    assert html.count(f'href="{GPLX_STORE}" target="_blank" rel="noopener"') == 2
    assert f'href="{GPLX_POLICY_PATH}"' in html
    assert html.count('class="shot"') == 6
    assert "img/products/gplx/og.jpg" in html
    graph = {n["@type"]: n for n in _jsonld(html)["@graph"]}
    app = graph["MobileApplication"]
    assert app["operatingSystem"] == "iOS, Android" and app["downloadUrl"] == GPLX_STORE
    assert html.count('href="https://play.google.com/store/apps/details?id=com.crosstechedu.gplx" target="_blank" rel="noopener"') == 2
    assert app["offers"] == {"@type": "Offer", "price": 0, "priceCurrency": "VND"}
    assert graph["WebPage"]["about"] == {"@id": app["@id"]}
    # the policy page now sits under the landing page
    policy = _jsonld(client.get(GPLX_POLICY_PATH).get_data(as_text=True))["@graph"]
    crumbs = next(n for n in policy if n["@type"] == "BreadcrumbList")["itemListElement"]
    assert [i["item"] for i in crumbs] == [f"{BASE}/", BASE + PROJECTS_PATH, BASE + GPLX_PATH, BASE + GPLX_POLICY_PATH]
    for path in ("/", "/blog/", GPLX_POLICY_PATH):
        assert f'href="{GPLX_PATH}"' in client.get(path).get_data(as_text=True), path


@pytest.mark.parametrize("path", ["/", "/en/", "/blog/", PRODUCT_PATH, GPLX_PATH])
def test_links_to_company_site(client, path):
    """Backlink to the sister site www.crosstechedu.site (it links back to the blog)."""
    html = client.get(path).get_data(as_text=True)
    assert html.count('href="https://www.crosstechedu.site/about"') == 1
    org = next(n for n in _jsonld(html)["@graph"] if n["@type"] in ("ProfessionalService",))
    assert "https://www.crosstechedu.site/" in org["sameAs"]


def test_robots(client):
    body = client.get("/robots.txt").get_data(as_text=True)
    assert f"Sitemap: {BASE}/sitemap.xml" in body


def test_app_ads_txt(client):
    r = client.get("/app-ads.txt")
    assert r.status_code == 200
    assert r.mimetype == "text/plain"
    assert "google.com, pub-5980752937442315, DIRECT, f08c47fec0942fa0" in r.get_data(as_text=True)


def test_404(client):
    r = client.get("/khong-ton-tai/")
    assert r.status_code == 404
    assert 'name="robots" content="noindex"' in r.get_data(as_text=True)
    assert client.get("/en/nope/").status_code == 404


def test_static_assets_exist(client):
    html = client.get("/").get_data(as_text=True)
    urls = set(re.findall(r'(?:src|href)="(/static/[^"?]+)', html))
    urls |= set(re.findall(r"url\('(/static/[^']+)'\)", html))
    assert urls, "no static assets referenced"
    for url in urls:
        assert client.get(url).status_code == 200, url


def test_language_switch_links(client):
    vi = client.get("/").get_data(as_text=True)
    en = client.get("/en/").get_data(as_text=True)
    assert 'href="/en/" hreflang="en"' in vi
    assert 'href="/" hreflang="vi"' in en


def test_css_minifier_keeps_descendant_pseudo_classes(client):
    html = client.get("/").get_data(as_text=True)
    assert ".contact :focus-visible" in html


@pytest.mark.parametrize("path", ["/", "/en/"])
def test_client_logos_link_out(client, path):
    html = client.get(path).get_data(as_text=True)
    section = html[html.index('id="clients"'):]
    section = section[: section.index("</section>")]
    # section sits right after case studies
    assert html.index('id="work"') < html.index('id="clients"') < html.index('id="process"')
    urls = ("https://twendeesoft.com/", "https://jvb-corp.com/vi/", "https://ited.edu.vn/",
            "https://vfastsoft.com/", "https://itviec.com/companies/bfast-system")
    for url in urls:
        # exactly one real link per client; the carousel copies are not links
        assert section.count(f'<a class="logo-card') >= 1
        assert section.count(f'href="{url}" target="_blank" rel="noopener"') == 1
        assert section.count(f'data-href="{url}"') >= 1
    assert section.count('class="marquee__track" aria-hidden="true"') == 1


@pytest.mark.parametrize(
    "path,title,more",
    [("/", "Sản phẩm chúng tôi đã tham gia phát triển", "/products/"), ("/en/", "Products we helped build", "/en/products/")],
)
def test_product_flip_cards(client, path, title, more):
    html = client.get(path).get_data(as_text=True)
    section = html[html.index('id="work"'):]
    section = section[: section.index("</section>")]
    assert title in section
    assert ("Kigo" if path == "/" else "FamHub") in section
    # data-driven: fronts = one per card; backs = toggles = one per multi-store card
    fronts = re.findall(r'product__face--front">\s*<a class="product__link" href="([^"]+)"', section)
    backs = re.findall(r'product__face--back">\s*<a class="product__link" href="([^"]+)"', section)
    assert section.count('class="product__toggle" type="checkbox"') == len(backs)
    assert len(backs) == 4  # items with 2 stores
    internal_front_pages = {KIGO_ENGLISH_PATH, EN_KIGO_ENGLISH_PATH, "/products/face-find/", FAST_NOTES_PATH}
    assert all(u.startswith("https://apps.apple.com/") for u in fronts if u not in internal_front_pages and u != PRUDENTIAL_WEB)
    # the Prudential web app has one face, opening the site in a new tab
    assert fronts.count(PRUDENTIAL_WEB) == 1
    assert f'href="{PRUDENTIAL_WEB}" target="_blank" rel="noopener"' in section
    assert f'class="btn btn-secondary" href="{more}"' in section
    assert all(u.startswith("https://play.google.com/store/apps/details?id=") for u in backs)
    # Kigo English featured #1, followed by Kigo/FamHub, FaceFind, Fast Notes, then VinWonders
    assert fronts[0] == (KIGO_ENGLISH_PATH if path == "/" else EN_KIGO_ENGLISH_PATH)
    assert fronts[1] == FARM_HUB_STORE
    assert "com.vinwonders.app" in backs[0] and "id1590471592" in fronts[4]
    # case studies sit right under the hero; the old two-app showcase is gone
    assert html.index('id="work"') < html.index('id="services"')
    assert 'id="san-pham"' not in html and 'id="products"' not in html


@pytest.mark.parametrize("path", ["/", "/en/"])
def test_contact_details(client, path):
    html = client.get(path).get_data(as_text=True)
    contact = html[html.index('id="contact"'):]
    contact = contact[: contact.index("</section>")]
    assert 'href="mailto:support@crosstechedu.com"' in contact
    assert 'href="tel:+84338305895"' in contact
    assert contact.count('href="https://zalo.me/3402955950888745400" target="_blank" rel="noopener"') == 1
    assert "zalo-qr.png" in contact


def test_prices_are_localized(client):
    """vi: every price in đ (rate 26,000 đ/USD). en: every price in USD."""
    vi = client.get("/").get_data(as_text=True)
    en = client.get("/en/").get_data(as_text=True)
    plus = '<sup class="tier__plus">+</sup>'
    assert f'<span class="tier__amount">999.000</span><span class="tier__currency">đ</span>' in vi
    for n in ("6", "16", "36", "30"):  # dev tiers + web/mobile packages: "6⁺ triệu đ"
        assert f'<span class="tier__amount">{n}{plus} triệu</span><span class="tier__currency">đ</span>' in vi
    assert f'<span class="tier__amount">39</span><span class="tier__currency">USD</span>' in en
    for n in ("300", "600", "1200", "230", "1,150"):
        assert f'<span class="tier__amount">{n}{plus}</span><span class="tier__currency">USD</span>' in en
    visible_vi = vi.split("</script>", 1)[1]
    visible_en = en.split("</script>", 1)[1]
    assert "USD" not in visible_vi
    assert "₫" not in visible_en and "VND" not in visible_en and "triệu" not in visible_en

    def specs(html):
        org = next(n for n in _jsonld(html)["@graph"] if n["@type"] == "ProfessionalService")
        return [o["priceSpecification"] for o in org["makesOffer"]]

    assert all(s["priceCurrency"] == "VND" for s in specs(vi))
    assert all(s["priceCurrency"] == "USD" for s in specs(en))
    assert {"@type": "UnitPriceSpecification", "priceCurrency": "VND", "price": 999000} in specs(vi)


@pytest.mark.parametrize("path", ["/", "/en/", PRODUCT_PATH, PRIVACY_PATH, PROJECTS_PATH, EN_PROJECTS_PATH, KIGO_ENGLISH_PATH, EN_KIGO_ENGLISH_PATH, GPLX_PATH, GPLX_POLICY_PATH, GPLX_SUPPORT_PATH, FAMHUB_PATH, FAMHUB_POLICY_PATH, KIGO_PATH, KIGO_POLICY_PATH, TRONG_CAY_PATH, TRONG_CAY_POLICY_PATH, TRONG_CAY_SUPPORT_PATH, *FAST_NOTES_PATHS, *BLOG_PATHS])
def test_on_page_seo_audit(client, path):
    """Mirrors the checks of the external SEO audit (rules live in app/seo_audit.py)."""
    page = client.get(path).get_data(as_text=True)
    lang = re.search(r'<html lang="(\w+)"', page).group(1)
    assert audit(page, BASE + path, lang) == []

    # social profiles + share buttons
    for url in ("facebook.com/profile.php?id=61578180279419", "x.com/CrossTechEdu", "linkedin.com/company/cross-tech-edu"):
        assert url in page
    assert page.count('class="share-btn"') == (0 if path in ("/", "/en/") else 3)


def test_tools_cards_are_whole_card_links(client):
    """Tools page: no 'Mở ...' buttons, each card's title link covers the card."""
    html = client.get("/tools/").get_data(as_text=True)
    assert html.count('class="channel channel--link"') == 3
    section = html.split('id="cong-cu"')[1].split("</section>")[0]
    assert "Mở One Post" not in html and "btn" not in section
    for url in ("https://onepost.crosstechedu.com/auth", "https://face-find.crosstechedu.com/",
                "https://lingo-sings.crosstechedu.com"):
        assert f'class="channel__link" href="{url}" target="_blank" rel="noopener"' in html


@pytest.mark.parametrize(
    "prefix,lang,other,article",
    [
        ("", "vi", "/en", "/blog/cach-tim-san-pham-affiliate-tiktok-shop/"),
        ("/en", "en", "", "/en/blog/how-to-find-tiktok-shop-affiliate-products/"),
    ],
)
def test_tiktok_radar_marketing(client, prefix, lang, other, article):
    path = prefix + "/products/tiktok-radar/"
    r = client.get(path)
    assert r.status_code == 200
    html = r.get_data(as_text=True)
    assert f'<link rel="canonical" href="{BASE}{path}">' in html
    assert f'hreflang="{"en" if lang == "vi" else "vi"}" href="{BASE}{other}/products/tiktok-radar/"' in html
    assert 'https://tiktok-radar.crosstechedu.com/copilot' in html
    tool_root = "https://tiktok-radar.crosstechedu.com" + prefix + "/tools/"
    assert f'href="{tool_root}"' in html
    assert f'href="{article}"' in html
    assert audit(html, BASE + path, lang) == []
    graph = {node["@type"]: node for node in _jsonld(html)["@graph"]}
    assert graph["WebApplication"]["name"] == "TikTok Radar"
    assert "offers" not in graph["WebApplication"]
    assert len(graph["FAQPage"]["mainEntity"]) == 6
    title = re.search(r"<title>(.*?)</title>", html).group(1)
    desc = re.search(r'<meta name="description" content="(.*?)">', html).group(1)
    assert 30 <= len(title) <= 65 and 70 <= len(desc) <= 160
    post = client.get(article)
    assert post.status_code == 200
    post_html = post.get_data(as_text=True)
    assert f'href="{path}"' in post_html
    assert audit(post_html, BASE + article, lang) == []
    assert "BlogPosting" in {n["@type"] for n in _jsonld(post_html)["@graph"]}
    sitemap = client.get("/sitemap.xml").get_data(as_text=True)
    assert BASE + path in sitemap and BASE + article in sitemap


@pytest.mark.parametrize(
    "prefix,locale,pillar,slugs",
    [
        ("", "vi", "cach-tim-san-pham-affiliate-tiktok-shop", [
            "tiktok-radar-vs-kalodata-vs-fastmoss",
            "cong-cu-phan-tich-tiktok-shop-viet-nam",
            "cach-tim-ngach-affiliate-tiktok-it-canh-tranh",
            "case-study-kigo-english-affiliate-tiktok-shop",
            "cach-tinh-hoa-hong-tiktok-affiliate",
        ]),
        ("/en", "en", "how-to-find-tiktok-shop-affiliate-products", [
            "tiktok-radar-vs-kalodata-vs-fastmoss",
            "tiktok-shop-analytics-tools-vietnam",
            "how-to-find-low-competition-tiktok-affiliate-niches",
            "kigo-english-tiktok-shop-affiliate-case-study",
            "how-to-calculate-tiktok-affiliate-commission",
        ]),
    ],
)
def test_tiktok_radar_topic_cluster(client, prefix, locale, pillar, slugs):
    radar = prefix + "/products/tiktok-radar/"
    pillar_path = prefix + "/blog/" + pillar + "/"
    radar_html = client.get(radar).get_data(as_text=True)
    pillar_html = client.get(pillar_path).get_data(as_text=True)
    sitemap = client.get("/sitemap.xml").get_data(as_text=True)
    tool_root = "https://tiktok-radar.crosstechedu.com" + prefix + "/tools/"
    assert f'href="{tool_root}product-score/"' in pillar_html
    assert f'href="{tool_root}video-kpi/"' in pillar_html
    tool_targets = ("", "", "trend-calculator/", "video-kpi/", "commission-calculator/")
    for slug, target in zip(slugs, tool_targets, strict=True):
        path = prefix + "/blog/" + slug + "/"
        assert f'href="{path}"' in radar_html
        assert f'href="{path}"' in pillar_html
        resp = client.get(path)
        assert resp.status_code == 200
        html = resp.get_data(as_text=True)
        assert f'href="{radar}"' in html
        assert f'href="{tool_root}{target}"' in html
        assert BASE + path in sitemap
        assert audit(html, BASE + path, locale) == []
        graph = {node["@type"]: node for node in _jsonld(html)["@graph"]}
        assert "BlogPosting" in graph
        assert f'hreflang="{"en" if locale == "vi" else "vi"}"' in html


def test_lid_german_landing_page(client):
    """German landing page for the LiD app: served in German, linked by hreflang."""
    r = client.get("/einbuergerungstest/")
    assert r.status_code == 200
    html = r.get_data(as_text=True)
    assert '<html lang="de">' in html
    assert 'hreflang="de"' in html and '/einbuergerungstest/"' in html
    assert "Einbürgerungstest" in html
    en = client.get("/en/products/lid/").get_data(as_text=True)
    assert 'hreflang="de"' in en
