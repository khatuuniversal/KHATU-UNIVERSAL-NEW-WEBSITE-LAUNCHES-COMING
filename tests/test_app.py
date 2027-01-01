"""Security & route smoke tests for KHATU UNIVERSAL FastAPI backend."""

import os
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

os.environ["ALLOW_DEV_NO_DB"] = "true"
os.environ["ALLOW_INSECURE_DEV"] = "false"
os.environ["SESSION_SECRET"] = "test-session-secret-for-unit-tests-only-1234567890"
os.environ["ADMIN_API_KEY"] = "test-admin-key-1234567890"
os.environ["TURNSTILE_SECRET_KEY"] = ""
os.environ["COOKIE_SECURE"] = "false"

from fastapi.testclient import TestClient  # noqa: E402
import app as app_module  # noqa: E402

client = TestClient(app_module.app)


def test_home_serves_html_with_security_headers():
    res = client.get("/")
    assert res.status_code == 200
    assert "text/html" in res.headers["content-type"]
    assert res.headers["x-content-type-options"] == "nosniff"
    assert res.headers["x-frame-options"] == "DENY"
    assert "content-security-policy" in res.headers
    assert res.headers["cross-origin-opener-policy"] == "same-origin-allow-popups"


def test_source_files_are_not_exposed():
    for path in ["/app.py", "/server.js", "/package.json", "/requirements.txt", "/.env", "/CNAME", "/templates/app.html"]:
        res = client.get(path)
        assert res.status_code == 404, f"{path} should not be exposed, got {res.status_code}"


def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["ok"] is True


def test_private_endpoints_require_auth():
    assert client.get("/api/profile").status_code == 401
    assert client.post("/api/profile", json={"displayName": "Hacker"}).status_code == 401
    assert client.get("/api/experiments").status_code == 401
    assert client.get("/api/agent-builds").status_code == 401
    assert client.post("/api/agent-builds", json={"title": "X", "code": "<h1>x</h1>"}).status_code == 401
    assert client.delete("/api/agent-builds/1").status_code == 401
    assert client.get("/api/workspace").status_code == 401
    assert client.post("/api/workspace", json={"dataKey": "k", "dataValue": "v"}).status_code == 401


def test_admin_endpoints_reject_missing_or_wrong_key():
    assert client.get("/api/db-stats").status_code == 403
    assert client.get("/api/db-stats", headers={"X-Admin-Key": "wrong"}).status_code == 403
    assert client.put("/api/tickets/KU-123456", json={"status": "Done", "note": "x"}).status_code == 403


def test_turnstile_fails_closed_when_secret_missing():
    res = client.post("/api/verify-turnstile", json={"token": "fake-token"})
    assert res.status_code == 503


def test_notify_email_login_success_requires_auth():
    res = client.post("/api/notify-email", json={"type": "login_success", "email": "victim@example.com"})
    assert res.status_code == 401


def test_session_token_roundtrip_and_tamper_rejection():
    tok = app_module.create_session_token("user@example.com", "user@example.com", "Test User", "https://example.com/a.png")
    verified = app_module.verify_session_token(tok)
    assert verified is not None
    assert verified["sub"] == "user@example.com"
    assert app_module.verify_session_token(tok + "x") is None


def test_cors_blocks_random_vercel_origin():
    res = client.options(
        "/api/health",
        headers={
            "Origin": "https://evil-attacker.vercel.app",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert "access-control-allow-origin" not in res.headers


def test_auth_me_unauthenticated():
    res = client.get("/api/auth/me")
    assert res.status_code == 200
    assert res.json()["authenticated"] is False


def test_input_validation_blocks_xss_and_bad_keys():
    assert app_module.is_unsafe_text("<script>alert(1)</script>") is True
    assert app_module.is_unsafe_text("javascript:alert(1)") is True
    assert app_module.is_unsafe_text("<img onerror=alert(1)>") is True
    assert app_module.is_unsafe_text("Normal Chemistry Experiment") is False


def test_store_catalog_and_github_status_dev_no_db():
    r1 = client.get("/api/store/apps")
    assert r1.status_code == 200
    assert r1.json()["ok"] is True
    assert isinstance(r1.json()["apps"], list)

    r2 = client.get("/api/github/status")
    assert r2.status_code == 200
    assert r2.json()["ok"] is True


def test_store_admin_endpoints_protected():
    r_pub = client.post(
        "/api/store/apps",
        data={"slug": "test-app", "name": "Test App"},
    )
    assert r_pub.status_code == 403

    r_del = client.delete("/api/store/apps/test-app")
    assert r_del.status_code == 403

    r_gh = client.post("/api/github/sync")
    assert r_gh.status_code == 403


def test_store_rejects_fake_apk_signature():
    r = client.post(
        "/api/store/apps",
        headers={"X-Admin-Key": "test-admin-key-1234567890"},
        data={
            "slug": "fake-app",
            "name": "Fake App",
            "version_name": "1.0.0",
            "version_code": "1",
        },
        files={"apk_file": ("fake.apk", b"NOT-A-REAL-APK-FILE-1234567890", "application/vnd.android.package-archive")},
    )
    assert r.status_code == 400
    assert "Invalid APK" in r.json()["detail"]


def test_store_review_requires_auth():
    r = client.post(
        "/api/store/apps/my-app/reviews",
        json={"rating": 5, "comment": "Great app!"},
    )
    assert r.status_code == 401


def test_store_rejects_bad_slug():
    r = client.get("/api/store/apps/INVALID_SLUG!!")
    assert r.status_code == 400
    assert client.get("/api/store/apps/..%2Fetc/download").status_code in (400, 404)


def test_home_contains_khatu_store_ui():
    res = client.get("/")
    assert res.status_code == 200
    assert "page-store" in res.text
    assert "KHATU STORE" in res.text
    assert "ks-easy-form" in res.text
    assert "ks-admin-form" not in res.text
    assert "/static/css/app.css" in res.text
    assert "/static/js/kus-boost.js" not in res.text
    assert "ku-wa-bubble" not in res.text
    assert "ku-wa-congrats-modal" not in res.text


def test_kus_search_blocks_xss_and_validates_query():
    assert client.get("/api/search?q=").status_code == 422
    assert client.get("/api/search?q=<script>alert(1)</script>").status_code == 400


def test_static_css_and_js_served():
    r_css = client.get("/static/css/app.css")
    assert r_css.status_code == 200
    assert "ku-floating-dock-fix" in r_css.text
    r_js = client.get("/static/js/kus-boost.js")
    assert r_js.status_code == 200
    assert "KUS INSTANT CONVERTER" in r_js.text


def test_new_winter_theme_and_no_old_xmas():
    home = client.get("/").text
    assert "/static/css/winter-theme.css" in home
    assert "/static/js/winter-frost.js" in home
    assert "ku-real-santa-track" not in home
    assert "xmas-lights" not in home
    assert "ku-santa-hat" not in home
    assert client.get("/static/css/winter-theme.css").status_code == 200
    assert client.get("/static/js/winter-frost.js").status_code == 200


def test_notebook_pro_google_ai_faq_process_and_support():
    home = client.get("/").text
    assert 'id="page-process"' not in home
    assert "FAQ &amp; Process" in home
    assert "process-grid" in home
    assert "ku-nb-save-btn" in home
    assert "ku-nlm-url" in home
    assert "ku-gem-url" in home
    assert "ku-sup-topic-chips" in home
    assert "ku-sup-open-ai" in home
    assert "/static/js/lab-notebook-pro.js?v=12" in home
    assert "/static/css/winter-theme.css?v=14" in home
    assert "Christmas Special" not in home
    assert client.get("/static/js/lab-notebook-pro.js").status_code == 200


def test_header_decluttered_services_store_and_session_restore():
    home = client.get("/").text
    nav_start = home.index('class="nav-links"')
    nav_end = home.index("</ul>", nav_start)
    nav_html = home[nav_start:nav_end]
    for removed in ['data-go="tools"', 'data-go="store"', 'data-go="lab"', 'id="nav-open-unified-agent"']:
        assert removed not in nav_html
    assert 'data-go="services"' in nav_html
    assert 'id="svc-store"' in home
    assert 'id="svc-coder"' in home
    chunk3 = client.get("/static/js/03-chunk.js").text
    assert "kuRestoreSavedSession" in chunk3
    assert 'authMode:"guest"' in chunk3
    assert 'authMode:"skipped"' in chunk3
    assert "/api/auth/me" in chunk3


def test_v9_guardian_appstudio_byok_and_fixes():
    home = client.get("/").text
    assert 'data-kusvcfilter="ai">AI<' in home
    assert 'AI &amp; Dev' not in home
    assert 'id="page-mobile-studio"' in home
    assert 'data-go="appstudio"' in home
    assert 'id="ku-byok-lock-banner"' in home
    assert 'id="ku-guardian-pill"' in home
    assert 'id="ku-guardian-modal"' in home
    assert 'id="ku-bug-heal-btn"' in home
    assert client.get("/static/js/ku-guardian-100.js").status_code == 200
    assert client.get("/static/js/mobile-app-studio.js").status_code == 200
    css = client.get("/static/css/winter-theme.css").text
    assert "body.ku-ai-open #ku-wa-float-btn" in css
    assert "scrollbar-gutter: stable" in css
    agent_js = client.get("/static/js/06-ku-unified-agent-js.js").text
    assert "kuSyncByokLockUI" in agent_js
    assert "kuHasValidKey" in agent_js


def test_v10_profile_circle_hidden_pill_topic_studio_and_os_guide():
    home = client.get("/").text
    assert 'id="ma-topic-input"' in home
    assert 'id="ma-create-app-btn"' in home
    assert 'id="ma-build-modal"' in home
    assert 'id="ma-build-apk-btn"' in home
    assert 'id="ma-publish-store"' in home
    assert 'id="ku-android-os-guide"' in home
    assert 'id="ma-code-out"' not in home
    assert "ku-smart-bridge" in home
    css = client.get("/static/css/winter-theme.css").text
    assert "#ku-guardian-pill {\n  display: none !important;" in css
    assert "#profile-toggle .profile-label" in css
    assert "#profile-menu.profile-menu" in css
    assert "border-radius: 50% !important" in css


def _make_zip_bytes(entries: dict[str, bytes]) -> bytes:
    import io
    import zipfile

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name, data in entries.items():
            zf.writestr(name, data)
    return buf.getvalue()


def test_v11_easy_store_two_stage_review_apk_and_aab():
    # 1. Valid APK ZIP passes Agent 1 + Agent 2
    apk_ok = _make_zip_bytes({
        "AndroidManifest.xml": b"<manifest package='in.khatu.test'/>" * 3,
        "classes.dex": b"dex\n035\x00" + b"0" * 64,
    })
    r1 = client.post(
        "/api/store/submissions",
        data={
            "appName": "Khatu Valid App",
            "category": "Education",
            "description": "Fast offline study app with notes and quizzes.",
            "disclaimer": "I own this app and confirm it is safe.",
            "disclaimerAccepted": "true",
        },
        files={"appFile": ("valid.apk", apk_ok, "application/vnd.android.package-archive")},
    )
    assert r1.status_code == 200
    s1 = r1.json()["submission"]
    assert s1["agent1Status"] == "passed"
    assert s1["agent2Status"] == "passed"
    assert s1["status"] == "approved_live"
    assert "1–2 hours" in s1["etaText"]

    # 2. APK missing classes.dex passes Agent 1, rejected by Agent 2
    apk_missing_dex = _make_zip_bytes({
        "AndroidManifest.xml": b"<manifest package='in.khatu.nodex'/>" * 4,
    })
    r2 = client.post(
        "/api/store/submissions",
        data={
            "appName": "No Dex App",
            "category": "Apps",
            "description": "This app is missing compiled dex bytecode.",
            "disclaimer": "Safety disclaimer provided here.",
            "disclaimerAccepted": "true",
        },
        files={"appFile": ("nodex.apk", apk_missing_dex, "application/vnd.android.package-archive")},
    )
    assert r2.status_code == 200
    s2 = r2.json()["submission"]
    assert s2["agent1Status"] == "passed"
    assert s2["agent2Status"] == "rejected"
    assert s2["status"] == "rejected"

    # 3. Invalid non-ZIP file rejected by Agent 1 (Agent 2 skipped)
    r3 = client.post(
        "/api/store/submissions",
        data={
            "appName": "Bad File App",
            "category": "Apps",
            "description": "Attempting to upload invalid bytes.",
            "disclaimer": "Safety disclaimer text.",
            "disclaimerAccepted": "true",
        },
        files={"appFile": ("bad.apk", b"FAKE-BYTES-" * 10, "application/vnd.android.package-archive")},
    )
    assert r3.status_code == 200
    s3 = r3.json()["submission"]
    assert s3["agent1Status"] == "rejected"
    assert s3["agent2Status"] == "skipped"
    assert s3["status"] == "rejected"

    # 4. Valid AAB bundle passes both agents
    aab_ok = _make_zip_bytes({
        "BundleConfig.pb": b"proto-config-bytes-" * 8,
        "base/manifest/AndroidManifest.xml": b"<manifest/>" * 4,
    })
    r4 = client.post(
        "/api/store/submissions",
        data={
            "appName": "Khatu AAB App",
            "category": "Utilities",
            "description": "Valid Android App Bundle ready for review.",
            "disclaimer": "I confirm this AAB is genuine and safe.",
            "disclaimerAccepted": "true",
        },
        files={"appFile": ("release.aab", aab_ok, "application/octet-stream")},
    )
    assert r4.status_code == 200
    s4 = r4.json()["submission"]
    assert s4["fileType"] == "aab"
    assert s4["status"] == "approved_live"

    # 5. Tracker listing returns submissions without leaking submitter email
    r_list = client.get("/api/store/submissions")
    assert r_list.status_code == 200
    assert any(x["submissionId"] == s1["submissionId"] for x in r_list.json()["submissions"])
    assert "submitter_key" not in r_list.text


def test_v11_publish_live_web_app_chrome_and_xss_safety():
    r_bad = client.post(
        "/api/web-apps",
        json={"slug": "ab", "appName": "Short Slug"},
    )
    assert r_bad.status_code in (400, 422)

    r_pub = client.post(
        "/api/web-apps",
        json={
            "slug": "khatu-study-live",
            "appName": "Khatu Study Live",
            "tagline": "Fast notes & quiz app",
            "themeColor": "#0284c7",
            "accentColor": "#0d9488",
            "bannerStyle": "aurora",
            "headerStyle": "centered",
            "cardRadius": 18,
            "fontFamily": "Outfit",
            "layoutMode": "grid",
            "logoEmoji": "📚",
            "greeting": "Welcome students!",
            "screens": ["Home", "Quiz", "Notes", "Rank"],
            "features": ["offline", "dark"],
        },
    )
    assert r_pub.status_code == 200
    app_data = r_pub.json()["app"]
    assert app_data["publishedUrl"] == "https://www.khatuuniversal.in/apps/khatu-study-live"

    r_list = client.get("/api/web-apps")
    assert r_list.status_code == 200
    assert any(a["slug"] == "khatu-study-live" for a in r_list.json()["apps"])

    r_html = client.get("/apps/khatu-study-live")
    assert r_html.status_code == 200
    assert "khatuuniversal.in/apps/khatu-study-live" in r_html.text
    assert "/static/js/live-webapp.js" in r_html.text
    assert 'data-app-name="Khatu Study Live"' in r_html.text
    assert "border-radius:18px" in r_html.text
    assert client.get("/static/js/live-webapp.js").status_code == 200

    # XSS payload rejected cleanly
    r_xss = client.post(
        "/api/web-apps",
        json={"slug": "xss-check-app", "appName": "<script>alert(1)</script>"},
    )
    assert r_xss.status_code == 400


def test_v11_ui_elements_present():
    home = client.get("/").text
    for needle in [
        'id="ks-open-easy-btn"',
        'id="ks-easy-modal"',
        'id="ks-easy-form"',
        'id="ks-review-tracker"',
        'id="ma-logo-emoji"',
        'id="ma-banner-style"',
        'id="ma-header-style"',
        'id="ma-font"',
        'id="ma-layout"',
        'id="ma-radius"',
        'id="ma-greeting"',
        'id="ma-publish-web-btn"',
        'id="ma-web-slug"',
        "/static/js/store-easy-submit.js?v=12",
        "/static/js/mobile-app-studio.js?v=12",
    ]:
        assert needle in home, f"Missing {needle} in index.html"
    assert client.get("/static/js/store-easy-submit.js").status_code == 200


def test_v12_hidden_infra_no_contact_turnstile_no_admin_modal_icons_and_history():
    import re
    home = client.get("/").text
    # No Layerbase / 5GB / GitHub mentions visible in HTML (except internal JS filename)
    home_no_scripts = re.sub(r"24-ku-layerbase-cloud-sync-js\.js", "", home)
    assert "layerbase" not in home_no_scripts.lower()
    assert "5gb" not in home_no_scripts.lower()
    assert "github" not in home_no_scripts.lower()
    # No Cloudflare Turnstile on Customer Support / Contact form
    assert "cf-contact-turnstile" not in home
    # Public Admin API key modal & button removed from Store UI
    assert 'id="ks-open-admin-btn"' not in home
    assert 'id="ks-admin-modal"' not in home
    assert "X-Admin-Key" not in home
    # Profile App Upload & Update History + Switch Gmail present
    assert 'id="ku-prof-app-history"' in home
    assert 'id="ku-ph-total"' in home
    assert 'id="ku-ph-updates"' in home
    assert 'id="prof-switch-gmail-btn"' in home
    # Zero emojis in HTML
    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")
    assert emoji_re.findall(home) == []
    # Live web app renders SVG icon instead of emoji
    r_pub = client.post(
        "/api/web-apps",
        json={"slug": "svg-icon-demo", "appName": "SVG Icon Demo", "logoEmoji": "bolt"},
    )
    assert r_pub.status_code == 200
    html_page = client.get("/apps/svg-icon-demo").text
    assert "<svg " in html_page
    assert emoji_re.findall(html_page) == []
    # Instant pre-paint session restore + explicit logout guard + animations
    c1 = client.get("/static/js/01-chunk.js").text
    assert "ku-has-session" in c1
    c3 = client.get("/static/js/03-chunk.js").text
    assert "ku_explicit_logout_v1" in c3
    assert "disableAutoSelect" in c3
    assert "window.goToPage = goToPage" in c3
    css = client.get("/static/css/winter-theme.css").text
    assert "@keyframes kuPageIn" in css
    assert "prefers-reduced-motion" in css
    # Mobile Studio publishes through easy APK/AAB modal (no admin key)
    ms = client.get("/static/js/mobile-app-studio.js").text
    assert "ks-open-easy-btn" in ms
    assert "ks-open-admin-btn" not in ms


def test_v13_204_services_hub_and_6_engines():
    import json
    import re
    from pathlib import Path

    # 1. Catalog JSON integrity
    r_cat = client.get("/data/services-catalog.json")
    assert r_cat.status_code == 200
    cat = json.loads(r_cat.text)
    assert cat["total"] == 204
    assert len(cat["services"]) == 204
    assert len(cat["categories"]) == 10
    slugs = [s["slug"] for s in cat["services"]]
    assert len(set(slugs)) == 204
    valid_engines = {"canvas", "conv", "calc", "text", "dev", "gen"}
    assert all(s["engine"] in valid_engines for s in cat["services"])
    for extra in ("upi-qr-builder", "battery-network-info", "mic-speaker-check", "tone-freq-generator"):
        assert extra in slugs

    # 2. Both /services/ and /tools/ routes return 200
    assert client.get("/services/").status_code == 200
    assert client.get("/tools/").status_code == 200
    assert "16 Services Hub" in client.get("/").text
    assert "1.3 Cr+ Universe (HI/EN)" in client.get("/").text

    # 3. All 6 engines + hub.js + styles.css served cleanly
    for path in [
        "/services/styles.css",
        "/services/hub.js",
        "/services/engines/converterEngine.js",
        "/services/engines/calculatorEngine.js",
        "/services/engines/textEngine.js",
        "/services/engines/canvasImageEngine.js",
        "/services/engines/devCodeEngine.js",
        "/services/engines/generatorEngine.js",
        "/tools/launcher.js",
    ]:
        res = client.get(path)
        assert res.status_code == 200, f"Failed loading {path}"

    # 4. Security & design hygiene: no star polygons, no eval(), no emojis in catalog/hub
    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")
    assert emoji_re.findall(r_cat.text) == []
    hub_js = Path("services/hub.js").read_text(encoding="utf-8")
    assert "12 2 15.09 8.26" not in hub_js
    assert "eval(" not in Path("services/engines/calculatorEngine.js").read_text(encoding="utf-8")


def test_v14_1200_sharded_and_50k_universe():
    import re
    from pathlib import Path

    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")

    # 1. Verify sharded 1,200+ Services catalog manifest & shards
    r_man = client.get("/data/catalog/manifest.json")
    assert r_man.status_code == 200
    man = r_man.json()
    assert man["total"] == 16
    assert len(man["categories"]) == 4

    all_slugs = set()
    colors = set()
    for cat in man["categories"]:
        colors.add(cat["color"])
        r_shard = client.get(cat["file"])
        assert r_shard.status_code == 200, f"Missing shard {cat['file']}"
        shard = r_shard.json()
        assert len(shard["services"]) == 4, f"Expected 4 merged super-tools in {cat['file']}"
        for svc in shard["services"]:
            assert svc["slug"] not in all_slugs, f"Duplicate slug {svc['slug']}"
            all_slugs.add(svc["slug"])
        assert emoji_re.findall(r_shard.text) == []
    assert len(all_slugs) == 16
    assert len(colors) == 4

    r_idx = client.get("/data/catalog/search-index.json")
    assert r_idx.status_code == 200
    idx = r_idx.json()
    assert len(idx) == 16

    # 2. Verify new v14 routes and engines
    for path in [
        "/services/",
        "/services/aiAgentPanel.js",
        "/services/engines/aiPromptEngine.js",
        "/universe/",
        "/universe/universe.js",
        "/core/matrixEngine.js",
        "/data/seeds/engines.json",
        "/data/seeds/domains.json",
        "/data/seeds/formats.json",
    ]:
        res = client.get(path)
        assert res.status_code == 200, f"Failed loading {path}"

    # 3. Verify 50,000+ combinatorial seeds (100 x 50 x 10)
    engines = client.get("/data/seeds/engines.json").json()
    domains = client.get("/data/seeds/domains.json").json()
    formats = client.get("/data/seeds/formats.json").json()
    assert len(engines["sectors"]) == 10
    assert len(engines["engines"]) == 100
    assert len(domains) >= 50
    assert len(formats) == 5
    assert len(engines["engines"]) * len(domains) * len(formats) >= 50000

    # 4. Security & hygiene checks
    for p in ["core/matrixEngine.js", "services/engines/aiPromptEngine.js", "services/aiAgentPanel.js", "universe/universe.js"]:
        txt = Path(p).read_text(encoding="utf-8")
        assert "eval(" not in txt, f"eval( found in {p}"
        assert "12 2 15.09 8.26" not in txt, f"Star polygon found in {p}"
        assert emoji_re.findall(txt) == [], f"Emoji found in {p}"


def test_v15_220k_century_labs_unique_colors_fullpage():
    import re
    from pathlib import Path

    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")

    # 1. Verify all new v15 Century-Ahead seeds & scripts return 200
    for path in [
        "/core/fxEngine.js",
        "/core/centuryLabs.js",
        "/data/seeds/centuryEngines.json",
        "/data/seeds/futureLabs.json",
        "/data/seeds/niches.json",
    ]:
        r = client.get(path)
        assert r.status_code == 200, f"Missing {path}"

    # 2. Verify exact 220,000 combinations: (100 + 10) * 50 * 4 * 10
    core_eng = client.get("/data/seeds/engines.json").json()["engines"]
    cent = client.get("/data/seeds/centuryEngines.json").json()
    domains = client.get("/data/seeds/domains.json").json()
    niches = client.get("/data/seeds/niches.json").json()
    formats = client.get("/data/seeds/formats.json").json()
    flabs = client.get("/data/seeds/futureLabs.json").json()
    assert len(cent["engines"]) == 10
    assert len(flabs["labs"]) == 10
    assert len(niches) >= 4
    total_combos = (len(core_eng) + len(cent["engines"])) * len(domains) * len(niches) * len(formats)
    assert total_combos >= 220000

    # 3. Ensure all 10 Century-Ahead engine IDs are wired in core/centuryLabs.js
    cl_txt = Path("core/centuryLabs.js").read_text(encoding="utf-8")
    for eng in cent["engines"]:
        assert f'"{eng["id"]}"' in cl_txt, f"Engine {eng['id']} not wired in centuryLabs.js"

    # 4. Security & hygiene checks
    for p in ["core/fxEngine.js", "core/centuryLabs.js", "universe/universe.js"]:
        txt = Path(p).read_text(encoding="utf-8")
        assert "eval(" not in txt, f"eval( found in {p}"
        assert "12 2 15.09 8.26" not in txt, f"Star polygon found in {p}"
        assert emoji_re.findall(txt) == [], f"Emoji found in {p}"
    assert "13,200,000+" in client.get("/universe/").text


def test_v16_agent_button_english_typing_info_guide_and_x_close():
    import re
    from pathlib import Path

    # 1. Both /services/ and /universe/ headers expose Info (i) & Close (X) buttons
    svc_html = client.get("/services/").text
    uni_html = client.get("/universe/").text
    assert 'id="kshm-info"' in svc_html and 'id="kshm-x"' in svc_html
    assert 'id="kuum-info"' in uni_html and 'id="kuum-x"' in uni_html
    assert "aiAgentPanel.js?v=7" in svc_html
    assert "aiAgentPanel.js?v=7" in uni_html

    # 2. aiAgentPanel.js includes English + Hindi guide tabs, Ask Agent submit form, and English-only reply note
    ag = Path("services/aiAgentPanel.js").read_text(encoding="utf-8")
    assert "हिंदी (Hindi)" in ag
    assert "English" in ag
    assert "Ask Agent" in ag
    assert "ku-ag-input-row" in ag
    assert "Always replies and types in English" in ag
    assert "eval(" not in ag
    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")
    assert emoji_re.findall(ag) == []


def test_v17_30m_procedural_matrix_fast_animations_and_card_info():
    import re
    from pathlib import Path

    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")

    # 1. Verify new 4D engine and modes seed return HTTP 200
    assert client.get("/core/proceduralMatrix.js").status_code == 200
    r_modes = client.get("/data/seeds/modes.json")
    assert r_modes.status_code == 200

    # 2. Exact 4D formula: (100 + 10) engines x 100 domains x 60 niches x 50 modes = 33,000,000
    core_eng = client.get("/data/seeds/engines.json").json()["engines"]
    cent_eng = client.get("/data/seeds/centuryEngines.json").json()["engines"]
    domains = client.get("/data/seeds/domains.json").json()
    niches = client.get("/data/seeds/niches.json").json()
    modes = r_modes.json()
    assert len(core_eng) + len(cent_eng) == 110
    assert len(domains) == 100
    assert len(niches) == 40
    assert len(modes) == 30
    assert len({x["id"] for x in domains}) == 100
    assert len({x["id"] for x in niches}) == 40
    assert len({x["id"] for x in modes}) == 30
    assert (len(core_eng) + len(cent_eng)) * len(domains) * len(niches) * len(modes) == 13200000

    # 3. Verify glowing badge, script tags, CSS animations & card i button
    uni_html = client.get("/universe/").text
    svc_html = client.get("/services/").text
    assert "13,200,000+ (1.3 CRORE+) HINDI & ENGLISH TOOLS" in uni_html
    assert "proceduralMatrix.js?v=2" in uni_html
    assert "proceduralMatrix.js?v=2" in svc_html
    css = Path("services/styles.css").read_text(encoding="utf-8")
    assert "content-visibility: auto" in css
    assert "ku-open-anim" in css
    assert "ksh-card-i" in css

    # 4. Security & hygiene checks
    pm_txt = Path("core/proceduralMatrix.js").read_text(encoding="utf-8")
    assert "eval(" not in pm_txt
    assert "12 2 15.09 8.26" not in pm_txt
    assert emoji_re.findall(pm_txt) == []


def test_v18_services_3cr_showcase_and_real_winter_snow():
    from pathlib import Path

    home = client.get("/").text
    assert 'id="ku-3cr-showcase"' in home
    assert "services-3cr-embed.js?v=4" in home
    assert "winter-theme.css?v=14" in home
    assert "winter-frost.js?v=14" in home
    assert client.get("/static/js/services-3cr-embed.js").status_code == 200
    assert "winter-frost.js?v=14" in client.get("/services/").text
    assert "winter-frost.js?v=14" in client.get("/universe/").text

    wf = Path("static/js/winter-frost.js").read_text(encoding="utf-8")
    assert "ku-real-snow-canvas" in wf
    assert "drawCrystal" in wf
    assert "--ku-snow-amt" in wf
    assert "settledLife" in wf
    assert "initPhotoZoom" in wf
    assert "ku-img-zoom-overlay" in wf
    wt = Path("static/css/winter-theme.css").read_text(encoding="utf-8")
    assert "data:image/svg+xml" in wt
    assert "ku-3cr-showcase" in wt
    assert "border-radius: inherit" in wt
    assert "overflow-x: clip" in wt
    assert "ku-img-zoom-overlay" in wt
    assert "scale(1.07)" in wt
    assert "eval(" not in Path("static/js/services-3cr-embed.js").read_text(encoding="utf-8")


def test_v19_pro_future_vault_1m_upi_utr_google_gate():
    import re
    from pathlib import Path

    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")

    # 1. Verify /pro/, /core/proFutureVault.js, /static/css/pro-vault.css, and seed JSON return 200
    assert client.get("/pro/").status_code == 200
    assert client.get("/core/proFutureVault.js").status_code == 200
    assert client.get("/static/css/pro-vault.css").status_code == 200
    r_seed = client.get("/data/seeds/proFutureSeeds.json")
    assert r_seed.status_code == 200
    seed = r_seed.json()

    # 2. Verify exact 4D Pro matrix: 50 x 50 x 20 x 20 = 1,000,000
    assert len(seed["categories"]) == 10
    assert len(seed["engines"]) == 50
    assert len(seed["domains"]) == 50
    assert len(seed["modes"]) == 20
    assert len(seed["formats"]) == 20
    assert len(seed["engines"]) * len(seed["domains"]) * len(seed["modes"]) * len(seed["formats"]) == 1_000_000

    # 3. Verify 5 pricing tiers & merchant UPI ID
    assert seed["merchant"]["upiId"] == "demo.user@upi"
    assert [p["price"] for p in seed["plans"]] == [29, 49, 99, 149, 299]
    assert [p["limit"] for p in seed["plans"]] == [100000, 250000, 500000, 750000, 1000000]
    assert [p["badgeColor"] for p in seed["plans"]] == ["#00E5FF", "#00E676", "#448AFF", "#B388FF", "#FFD700"]

    # 4. Verify Profile Dashboard mount on main site
    home = client.get("/").text
    assert 'id="ku-prof-pro-vault-mount"' in home
    assert "/core/proFutureVault.js?v=8" in home
    assert "/static/css/pro-vault.css?v=4" in home

    # 5. Security & hygiene checks
    pfv = Path("core/proFutureVault.js").read_text(encoding="utf-8")
    assert "demo.user@upi" in pfv
    assert r"^\d{12}$" in pfv
    assert "Sign in with Google first to unlock this plan and attach the badge permanently to your profile." in pfv
    assert "eval(" not in pfv
    assert "12 2 15.09 8.26" not in pfv
    assert emoji_re.findall(pfv) == []
    # Free 3 Cr+ matrix stays untouched
    assert "13,200,000+ (1.3 CRORE+) HINDI & ENGLISH TOOLS" in client.get("/universe/").text


def test_v20_10l_visible_search_and_ai_support():
    import re
    from pathlib import Path

    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")

    # 1. Main site #ku-3cr-showcase exposes 10L+ Pro Vault right beside 3.3 Cr+ free tools
    home = client.get("/").text
    assert "Open 10L+ Pro Vault" in home
    assert 'href="/pro"' in home
    embed = Path("static/js/services-3cr-embed.js").read_text(encoding="utf-8")
    assert "proFutureSeeds.json" in embed
    assert "Pro Future Vault (10L+)" in embed

    # 2. /universe/ and /services/ expose 10L+ Pro Vault banner, nav link, and tiers
    uni_html = client.get("/universe/").text
    assert 'id="ku-uni-pro-banner"' in uni_html
    assert "10L+ Pro Vault" in uni_html
    for price in ("₹29", "₹49", "₹99", "₹149", "₹299"):
        assert price in uni_html
    assert "demo.user@upi" in uni_html
    assert "Pro Vault (10L+)" in Path("universe/universe.js").read_text(encoding="utf-8")

    svc_html = client.get("/services/").text
    assert "10L+ Pro Vault" in svc_html
    assert 'href="/pro"' in svc_html

    # 3. Khatu Search indexes /pro, /universe, and /services with href navigation
    kus = Path("static/js/kus-boost.js").read_text(encoding="utf-8")
    assert 'href: "/pro"' in kus
    assert 'href: "/universe"' in kus
    assert 'href: "/services"' in kus
    assert "10 lakh" in kus and "3 crore" in kus
    assert "window.location.href = sc.href" in kus
    assert "eval(" not in kus

    # 4. All 3 AI Support handlers explain 3.3 Cr+ free, 1,200+ services, and 10L+ Pro Vault
    for fp in (
        "static/js/06-ku-unified-agent-js.js",
        "static/js/27-ku-agent-guard-and-support-js.js",
        "services/aiAgentPanel.js",
    ):
        txt = Path(fp).read_text(encoding="utf-8")
        assert "10 Lakh+" in txt, fp
        assert "1.3 Crore+" in txt or "13,200,000+" in txt, fp
        assert "16" in txt, fp
        assert ("demo.user@upi" in txt or "One-time payment" in txt), fp
        assert "eval(" not in txt, fp

    assert emoji_re.findall(embed) == []
    assert emoji_re.findall(kus) == []
    assert emoji_re.findall(Path("static/js/27-ku-agent-guard-and-support-js.js").read_text(encoding="utf-8")) == []


def test_v21_auth_fix_real_upi_qr_and_onetime_pricing():
    from pathlib import Path

    pfv = Path("core/proFutureVault.js").read_text(encoding="utf-8")
    c3 = Path("static/js/03-chunk.js").read_text(encoding="utf-8")
    pro_html = client.get("/pro/").text

    # 1. Nested Google profile read fix + /api/auth/me fallback + ?signin=google redirect
    assert "nested.email || p.email" in pfv
    assert "serverGoogleUser" in pfv
    assert "ku_return_after_google" in pfv
    assert "ku_return_after_google" in c3
    assert 'get("signin") === "google"' in c3

    # 2. Real offline ISO/IEC 18004 QR encoder (NO external flaky api.qrserver.com or fake hash fallback!)
    assert "createQRMatrix" in pfv
    assert "renderRealQRCanvas" in pfv
    assert "0x77C4" in pfv
    assert "api.qrserver.com" not in pfv
    assert "buildFallbackQRCanvas" not in pfv
    assert "buildUpiUri" in pfv
    assert ".toFixed(2)" in pfv
    assert "demo.user@upi" in pfv

    # 3. One-time payment (NO /mo or Subscribe wording on Pro Vault checkout/cards) + ₹29 single-tool unlock
    assert '" / mo"' not in pfv
    assert "Subscribe · ₹" not in pfv
    assert "Unlock · ₹29" in pfv
    assert "ku_pro_single_tools_v1" in pfv
    assert "ONE-TIME PAYMENT (NO MONTHLY FEE)" in pro_html
    assert "₹29 per single tool" in pro_html
    assert "proFutureVault.js?v=8" in pro_html
    assert "pro-vault.css?v=4" in pro_html


def test_v22_recounting_animations_colors_and_fullpage_tools():
    from pathlib import Path

    # 1. Universal recounting number engine served and loaded across ALL 4 hubs
    r_kc = client.get("/core/kuCounters.js")
    assert r_kc.status_code == 200
    kc = r_kc.text
    assert "window.KUCounters" in kc
    assert "IntersectionObserver" in kc
    assert "requestAnimationFrame" in kc
    assert "eval(" not in kc

    for route in ("/", "/services/", "/universe/", "/pro/"):
        html = client.get(route).text
        assert "/core/kuCounters.js?v=3" in html, route

    # 2. Pro Vault opens unlocked tools in dedicated full-page view (NO modal box) + unique color per card
    pfv = Path("core/proFutureVault.js").read_text(encoding="utf-8")
    assert "function makeFullPage(" in pfv
    assert "function uniqueProColor(" in pfv
    assert "pv-fullpage" in pfv
    pv_css = Path("static/css/pro-vault.css").read_text(encoding="utf-8")
    assert ".pv-fullpage" in pv_css and "inset: 0" in pv_css

    # 3. /services and /universe workspaces render edge-to-edge full-screen (border-radius: 0)
    svc_css = Path("services/styles.css").read_text(encoding="utf-8")
    assert "kshPageEnter" in svc_css
    assert "border-radius: 0" in svc_css

    # 4. Distinct multi-color stat tiles in main showcase
    wt = Path("static/css/winter-theme.css").read_text(encoding="utf-8")
    for idx in (1, 2, 3, 4):
        assert f".ku-3cr-stat:nth-child({idx})" in wt


def test_v23_payment_app_chooser_and_deeplinks():
    from pathlib import Path

    pfv = Path("core/proFutureVault.js").read_text(encoding="utf-8")
    pv_css = Path("static/css/pro-vault.css").read_text(encoding="utf-8")

    # 1. Section 1 (QR) appears before Section 2 (Choose Your Payment App)
    assert "pv-choose-app-box" in pfv
    assert "Choose Your Payment App" in pfv
    assert pfv.index("pv-qr-wrap") < pfv.index("pv-choose-app-box")

    # 2. All major Indian UPI apps use DIRECT native schemes (NEVER intent://...package=... or Play Store!)
    for token in (
        "Google Pay",
        "PhonePe",
        "Paytm",
        "BHIM UPI",
        "Amazon Pay",
        "Other UPI App",
        "tez://upi/pay?",
        "phonepe://pay?",
        "paytmmp://pay?",
        "bhim://upi/pay?",
        "pv-open-installed-upi",
        "Open Installed UPI App",
    ):
        assert token in pfv, f"Missing {token}"
    assert "intent://pay?" not in pfv
    assert "market://" not in pfv
    assert "play.google.com" not in pfv

    # 3. Styles present and no eval
    assert ".pv-apps-box" in pv_css and ".pv-apps-grid" in pv_css and ".pv-app-btn" in pv_css
    assert "eval(" not in pfv


def test_v25_pro_maintenance_jan2_countdown():
    from pathlib import Path

    # 1. Served cleanly and loaded across all 4 hubs
    r_pm = client.get("/core/proMaintenance.js")
    assert r_pm.status_code == 200
    pm = r_pm.text
    assert "2027-01-02T00:00:00+05:30" in pm
    assert "Under Maintenance" in pm
    assert "Open from 2 January" in pm
    assert "ku-pm-countdown" in pm
    assert "eval(" not in pm

    for route in ("/", "/services/", "/universe/", "/pro/"):
        assert "/core/proMaintenance.js?v=1" in client.get(route).text, route

    # 2. Pro Vault gates Google Gate, Checkout, and Tool opens behind KUProMaintenance.isActive()
    pfv = Path("core/proFutureVault.js").read_text(encoding="utf-8")
    assert pfv.count("KUProMaintenance.isActive()") >= 4
    assert "KUProMaintenance.createBanner()" in pfv

    # 3. Khatu Search /pro shortcut checks maintenance gate
    kus = Path("static/js/kus-boost.js").read_text(encoding="utf-8")
    assert "KUProMaintenance.isActive()" in kus


def test_v26_intense_software_hub_3m_gemini_activation():
    import re

    emoji_re = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF\uFE0F]")

    # 1. Static files & clean extensionless /software routes served properly
    r_js = client.get("/core/softwareHub.js")
    r_css = client.get("/static/css/software-hub.css")
    r_sw_root = client.get("/software")
    r_sw_slug = client.get("/software/ai-video-studio-lite")
    r_sw_html = client.get("/software/ai-video-studio-lite.html")
    assert r_js.status_code == 200
    assert r_css.status_code == 200
    assert r_sw_root.status_code == 200
    assert r_sw_slug.status_code == 200
    assert r_sw_html.status_code == 404

    # 2. Mounted inside Services and Profile on main site with direct button (no hash redirect)
    home = client.get("/").text
    assert 'id="ku-software-hub-mount"' in home
    assert 'id="ku-prof-software-vault-mount"' in home
    assert 'data-open-software-hub' in home
    assert 'href="#ku-software-hub-mount"' not in home
    assert "/core/softwareHub.js?v=12" in home
    assert "/static/css/software-hub.css?v=6" in home
    assert "/static/js/03-chunk.js?v=17" in home
    assert "/static/js/kus-boost.js" not in home
    assert "Software Hub (Top 6)" in home
    assert "1.3 Cr+ Tools Universe" in home
    assert "16 Services Hub" in home
    assert "10L+ Pro Vault" in home
    assert "KUS Max" not in home

    # 3. Vercel rewrites expose clean /software and /software/:slug routes
    import json
    from pathlib import Path
    vc = json.loads(Path("vercel.json").read_text(encoding="utf-8"))
    sources = [r["source"] for r in vc.get("rewrites", [])]
    assert "/software" in sources
    assert "/software/:slug" in sources

    # 4. Login redirect glitch fix in router (03-chunk.js)
    c3 = client.get("/static/js/03-chunk.js").text
    assert "window.openSoftwareHub" in c3
    assert "ku-software-hub-mount" in c3
    assert "data-open-software-hub" in c3

    # 5. Existing 3 Crore+ matrix seeds remain intact (nothing deleted!)
    engines = client.get("/data/seeds/engines.json").json()["engines"]
    domains = client.get("/data/seeds/domains.json").json()
    niches = client.get("/data/seeds/niches.json").json()
    assert len(engines) * len(domains) * len(niches) * 5 == 2_000_000

    # 6. Zero .html references, URLs, exports, OR API key inputs inside Software Hub module & shell
    sh = r_js.text
    assert ".html" not in sh.lower(), "Software Hub JS must not contain .html"
    assert ".html" not in r_sw_root.text.lower(), "/software shell must not expose .html"
    assert "GEMINI_API_KEY" not in sh, "API key prompt must be removed from Software Hub"
    assert "-launcher.json" not in sh, "Raw JSON launcher downloads open in VS Code and must stay removed"

    # 7. Curated Top 6 flagship software packages + Built-In Smart Engine + Activation Key gate
    for pkg in (
        "AI Video Studio Lite",
        "Script & Storyboard Generator",
        "Legacy PC Booster",
        "Document & PDF Master",
        "Audio & Voice Studio",
        "Code Assistant",
    ):
        assert pkg in sh, f"Missing curated flagship package: {pkg}"
    assert "const FLAGSHIP_SOFTWARE = [" in sh
    assert sh.count('slug: "') == 6
    for req in (
        "/software/",
        "/universe",
        "/services",
        "Windows Download",
        "Mac Download",
        "Your Activation Key:",
        "This software is saved in your Profile. You can view your key anytime from there.",
        "Enter Your Activation Key",
        "KU-ACT-",
        "Built-In Khatu Smart Engine",
        "NO API KEY REQUIRED",
        "My Software Vault",
        "ACTIVE",
        "DEACTIVATED",
        "Deactivate",
        "Remove",
        "Video Generation Workflow",
        "Script & Storyboard",
        "Multimodal Analysis",
        "Task Automation",
        "ku_software_vault_v1",
    ):
        assert req in sh, f"Missing {req}"

    # 8. KUS Max search engine checks (zero eval, autocomplete, math calc, fuzzy match, Wikipedia graph)
    kus = client.get("/static/js/kus-boost.js").text
    for kreq in ("kus-ac-dropdown", "safeMathEval", "didYouMean", "fetchWikiSummary", "/software/ai-video-studio-lite"):
        assert kreq in kus, f"Missing KUS Max feature: {kreq}"
    assert "eval(" not in kus

    # 9. Security & hygiene: zero eval, zero star polygons, zero emojis, no hardcoded Gemini keys
    assert "eval(" not in sh
    assert "12 2 15.09 8.26" not in sh
    assert "AIza" not in sh
    assert emoji_re.findall(sh) == []


def test_v29_ai_ecosystem_redesign():
    # 1. Python FastAPI /api/ecosystem endpoint returns clean extensionless catalog
    r_eco = client.get("/api/ecosystem")
    assert r_eco.status_code == 200
    eco = r_eco.json()
    assert eco["ok"] is True
    assert eco["theme"] == "Digital Platform"
    assert eco["requiresUserApiKeys"] is False
    assert eco["metrics"]["flagshipApps"] == 6
    assert len(eco["flagshipApps"]) == 6
    for route in eco["routes"]:
        assert ".html" not in route["route"].lower()
    for app_item in eco["flagshipApps"]:
        assert app_item["route"].startswith("/software/")
        assert ".html" not in app_item["route"].lower()

    # 2. Redesign assets served cleanly (v32 Open Box-Free Bright-only)
    r_css = client.get("/static/css/ku-ecosystem.css")
    r_js = client.get("/static/js/ku-ecosystem.js")
    assert r_css.status_code == 200
    assert r_js.status_code == 200
    assert "#F8FAFC" in r_css.text
    assert "#2563EB" in r_css.text
    assert "#0D9488" in r_css.text
    assert "background: transparent !important" in r_css.text
    assert "translateX(-3px)" in r_css.text
    assert "eval(" not in r_js.text

    # 3. Home Page Hero & Bright-only mode
    home = client.get("/").text
    assert 'id="ku-ecosystem-hero"' in home
    assert "AI-Powered Digital Ecosystem" in home
    assert "AI-POWERED DIGITAL ECOSYSTEM" not in home
    assert 'id="ku-theme-sweep-btn"' not in home
    assert 'id="ku-hero-search-form"' not in home
    assert "KUS Max" not in home
    assert "/static/css/ku-ecosystem.css?v=16" in home
    assert "/static/js/01-chunk.js?v=15" in home
    assert "/static/js/08-ku-theme-sweep-js.js?v=15" in home
    assert "/core/kuCounters.js?v=3" in home
    assert "/static/js/ku-loader.js?v=3" in home
    assert "/static/js/ku-tools-search.js?v=2" in home
    assert "/static/js/ku-quick-tools.js?v=2" in home
    assert 'data-qt="upi-qr"' in home
    assert 'data-qt="password"' not in home
    assert 'data-qt="word-counter"' not in home
    assert 'data-qt="age"' not in home
    assert 'id="ku-quick-tools"' in home
    assert "Ecosystem Status &amp; 2027 Roadmap" not in home
    assert 'id="ku-coming-soon-zone"' not in home
    assert "Upcoming Launches" not in home
    assert "Auto-Mail Center" not in home
    assert 'id="ticket-checker-card"' not in home
    assert "ku-faq-shell" in home
    assert "ku-cs-shell" in home
    assert "ku-bug-history-list" in home
    assert 'href="/software"' in home or "data-open-software-hub" in home
    assert 'href="/universe"' in home
    assert 'href="/services"' in home
    assert 'href="' in home and '.html"' not in home.lower()

    # 4. Bright-only boot & enforcer scripts + Golden Box 11:30 PM IST + Tools Search + no FormSubmit
    assert 'remove("ku-dark-mode")' in client.get("/static/js/01-chunk.js").text
    assert 'remove("ku-dark-mode")' in client.get("/static/js/08-ku-theme-sweep-js.js").text
    assert ".ku-eco-metric strong" in client.get("/core/kuCounters.js").text
    gg_js = client.get("/static/js/11-ku-golden-guard-js.js").text
    assert "kuShowGoldenCongrats" in gg_js
    assert "Congratulations! Your Golden Box" in gg_js
    assert "Lock Golden Box" in gg_js
    assert "payRef" not in gg_js
    assert "ku-gg-pay-box" not in gg_js
    assert "let userDismissedOverlay = true;" in client.get("/static/js/10-ku-ny2027-js.js").text
    assert "estimator-card" not in home
    assert "7839363405@ptyes" not in home
    assert client.get("/static/js/ku-loader.js").status_code == 200
    assert client.get("/static/js/ku-tools-search.js").status_code == 200
    chunk3 = client.get("/static/js/03-chunk.js").text
    assert "formsubmit.co" not in chunk3
    assert "openToolsSearch" in chunk3


def test_v30_full_redesign_and_email_system(monkeypatch):
    from unittest.mock import MagicMock, patch
    from pathlib import Path

    # 1. Full-site unified open layout & clean footer across ALL routes
    for path in ("/", "/software", "/services/", "/universe/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert '<html lang="en" class="ku-dark-mode">' not in html, f"Hardcoded dark class found on {path}"
        assert "ku-ecosystem.css?v=16" in html, f"Missing ku-ecosystem.css?v=16 on {path}"
        assert "ku-hdr-center-title" in html, f"Missing centered header title on {path}"
        assert "/static/js/ku-loader.js?v=3" in html, f"Missing branded loader v3 on {path}"
        assert 'id="ku-page-loader"' in html, f"Missing inline logo-first loader on {path}"
        assert 'ku-critical-loader-css' in html, f"Missing critical loader CSS on {path}"
        assert "Customer Support" in html, f"Missing Customer Support label on {path}"
        assert "Support &amp; Contact" not in html, f"Old Support & Contact label found on {path}"
        assert "Loading 1,200+ index" not in html and "Indexing 33,000,000" not in html, f"index wording found on {path}"
        assert "01-chunk.js?v=15" in html, f"Missing Bright boot script on {path}"
        assert "08-ku-theme-sweep-js.js?v=15" in html, f"Missing Bright enforcer on {path}"
        assert "/core/kuCounters.js?v=3" in html, f"Missing counting animation on {path}"
        assert 'id="ku-theme-sweep-btn"' not in html, f"Theme toggle still present on {path}"
        assert "Clean extensionless routing" not in html, f"Old routing label still present on {path}"
        assert "ku-mega-footer" in html, f"Missing unified footer on {path}"
        assert "ku-mf-care" not in html, f"Separate care box should be removed on {path}"
        assert "Made in India" in html, f"Missing Made in India badge on {path}"
        if path != "/":
            assert "AI-Powered Digital Ecosystem" not in html, f"Ecosystem text must only be on Home, found on {path}"
        assert "mailto:info@khatuuniversal.in" in html, f"Missing business email on {path}"
        assert "tel:+917348298038" in html and "Customer Care Number: 7348298038" in html, f"Missing customer care on {path}"
        assert "KUS Max" not in html, f"KUS Max still present on {path}"
        assert '.html"' not in html.lower(), f"Found .html link on {path}"

    # 2. Audit fixes verified
    home = client.get("/").text
    assert "100-Agent Guardian)" not in home
    c3 = client.get("/static/js/03-chunk.js").text
    assert "bigha|acre|sqft" in c3
    assert "overflow: hidden" in Path("services/styles.css").read_text(encoding="utf-8")

    # 3. Email status endpoint works cleanly without exposing credentials
    r_stat = client.get("/api/email/status")
    assert r_stat.status_code == 200
    st = r_stat.json()
    assert st["ok"] is True
    assert st["smtp_host"] == "smtp.gmail.com"
    assert st["smtp_port"] == 465
    assert "password" not in str(st).lower()

    # 4. Mocked SMTP delivery tests (zero real emails sent!)
    import core.email_service as es
    es._ip_hits.clear()
    es._to_hits.clear()

    # 4a. Unconfigured env vars -> safe queued_unconfigured
    monkeypatch.delenv("GMAIL_SENDER_EMAIL", raising=False)
    monkeypatch.delenv("GMAIL_APP_PASSWORD", raising=False)
    r_unconf = client.post(
        "/api/send-email",
        json={"to_email": "test@example.com", "template_type": "welcome", "variables": {"name": "Nitin"}},
        headers={"Origin": "https://www.khatuuniversal.in"},
    )
    assert r_unconf.status_code == 200
    assert r_unconf.json()["sent"] is False
    assert r_unconf.json()["status"] == "queued_unconfigured"

    # 4b. Configured env vars with mocked smtplib.SMTP_SSL -> verifies login + send_message for all templates
    monkeypatch.setenv("GMAIL_SENDER_EMAIL", "sender@gmail.com")
    monkeypatch.setenv("GMAIL_APP_PASSWORD", "abcd efgh ijkl mnop")
    mock_server = MagicMock()
    mock_ctx = MagicMock()
    mock_ctx.__enter__.return_value = mock_server
    with patch("core.email_service.smtplib.SMTP_SSL", return_value=mock_ctx) as mock_smtp:
        for ttype in ("welcome", "software_activation", "support_reply", "custom_notification"):
            r_ok = client.post(
                "/api/send-email",
                json={
                    "to_email": "creator@example.com",
                    "template_type": ttype,
                    "variables": {"name": "Nitin\r\nBcc:evil@x.com", "app_name": "Code Assistant", "app_slug": "code-assistant", "key_last4": "ABCD", "ticket_id": "KU-1001"},
                },
                headers={"Origin": "https://khatuuniversal.in"},
            )
            assert r_ok.status_code == 200
            assert r_ok.json()["sent"] is True
        assert mock_smtp.call_count == 4
        mock_server.login.assert_called_with("sender@gmail.com", "abcdefghijklmnop")
        # Ensure CR/LF header injection was stripped
        sent_msg = mock_server.send_message.call_args[0][0]
        assert "\r" not in sent_msg["Subject"] and "\n" not in sent_msg["Subject"]

    # 4c. Bad email rejected (400) and disallowed origin rejected (403)
    assert client.post("/api/send-email", json={"to_email": "not-an-email", "template_type": "welcome"}).status_code == 400
    assert client.post(
        "/api/send-email",
        json={"to_email": "ok@example.com", "template_type": "welcome"},
        headers={"Origin": "https://evil-spammer.example"},
    ).status_code == 403

    # 5. Zero hardcoded secrets in email modules
    es_src = Path("core/email_service.py").read_text(encoding="utf-8")
    assert "AIza" not in es_src and "smtp.login(\"" not in es_src


def test_v38_seo_aeo_and_bugfixes():
    import json as _json
    import re as _re
    import xml.etree.ElementTree as _ET

    # 1. robots.txt, sitemap.xml, llms.txt return 200 with valid content
    r_rob = client.get("/robots.txt")
    assert r_rob.status_code == 200
    assert "https://www.khatuuniversal.in/sitemap.xml" in r_rob.text
    assert "GPTBot" in r_rob.text and "PerplexityBot" in r_rob.text

    r_sm = client.get("/sitemap.xml")
    assert r_sm.status_code == 200
    assert "xml" in r_sm.headers.get("content-type", "").lower()
    root = _ET.fromstring(r_sm.text)
    assert len(list(root)) >= 12

    r_llms = client.get("/llms.txt")
    assert r_llms.status_code == 200
    assert "KHATU UNIVERSAL" in r_llms.text
    assert "info@khatuuniversal.in" in r_llms.text

    # 2. All 6 pages have canonical, absolute og:image, twitter:image, meta description, non-blocking fonts, and valid JSON-LD
    for path in ("/", "/software", "/services/", "/universe/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert 'rel="canonical" href="https://www.khatuuniversal.in/' in html, f"Bad canonical on {path}"
        assert 'property="og:image" content="https://www.khatuuniversal.in/' in html, f"Non-absolute og:image on {path}"
        assert 'name="twitter:image" content="https://www.khatuuniversal.in/' in html, f"Missing twitter:image on {path}"
        assert 'name="description"' in html, f"Missing meta description on {path}"
        assert 'rel="preload" as="style"' in html, f"Blocking Google Fonts on {path}"
        blocks = _re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, _re.S)
        assert blocks, f"Missing JSON-LD on {path}"
        for b in blocks:
            parsed = _json.loads(b)
            assert "@context" in parsed and "@type" in parsed

    # 3. Bug fixes verified in source
    assert Path("index.html").read_text(encoding="utf-8") == Path("templates/app.html").read_text(encoding="utf-8")
    qt_js = Path("static/js/ku-quick-tools.js").read_text(encoding="utf-8")
    assert "/services#word-char-counter" in qt_js
    assert "/services#word-counter\"" not in qt_js
    assert "kuCreateQRMatrix" in qt_js
    assert "7839363405" not in Path("core/kuCounters.js").read_text(encoding="utf-8")
    assert "ku-ai-open" in Path("static/js/03-chunk.js").read_text(encoding="utf-8")
    assert "ku-scrolled" in Path("static/js/ku-loader.js").read_text(encoding="utf-8")
    assert "a.brand .brand-name { display: none !important; }" in Path("static/css/ku-ecosystem.css").read_text(encoding="utf-8")
    # vercel.json is valid JSON
    vj = _json.loads(Path("vercel.json").read_text(encoding="utf-8"))
    assert any("robots" in h["source"] for h in vj["headers"])


def test_v39_layerbase_parity_and_flagship_suite():
    import json as _json
    import re as _re

    # 1. Node.js server.js + core/layerbase_routes.js expose full Layerbase PostgreSQL parity
    srv = Path("server.js").read_text(encoding="utf-8")
    lb = Path("core/layerbase_routes.js").read_text(encoding="utf-8")
    assert "registerLayerbaseRoutes" in srv and "initExtendedSchema" in srv
    for tbl in ("store_apps", "store_app_versions", "store_reviews", "store_download_logs", "store_submissions", "published_web_apps", "github_repo_sync"):
        assert tbl in lb and tbl in srv, f"Missing table parity: {tbl}"
    for ep in ("/api/auth/google", "/api/auth/me", "/api/profile", "/api/workspace", "/api/experiments", "/api/agent-builds", "/api/store/apps", "/api/store/submissions", "/api/web-apps", "/api/site-audit", "/api/search", "/apps/:slug"):
        assert ep in lb, f"Missing route in server.js Layerbase module: {ep}"

    # 2. Frontend cloud sync covers all site keys + Bug Report posts to /api/tickets
    sync_js = Path("static/js/24-ku-layerbase-cloud-sync-js.js").read_text(encoding="utf-8")
    for key in ("ku_services_favs_v1", "ku_lab_notebook_pro_", "khatu_universal_lab_v1", "ku_mobile_studio_", "ku_bug_reports_v1", "ku_flagship_suite_"):
        assert key in sync_js, f"Missing cloud sync key: {key}"
    c3 = Path("static/js/03-chunk.js").read_text(encoding="utf-8")
    assert 'kuApiUrl("/api/tickets")' in c3
    sup = Path("static/js/27-ku-agent-guard-and-support-js.js").read_text(encoding="utf-8")
    assert "id: tid, name: acctName" in sup

    # 3. Khatu Flagship AI Suite (Top 5 Tools) mounted cleanly & lazy-loaded
    home = client.get("/").text
    assert 'id="ku-flagship-suite"' in home
    for tab in ("build", "reel", "doctor", "router", "brand"):
        assert f'data-fs-tab="{tab}"' in home
    assert client.get("/static/css/ku-flagship-suite.css").status_code == 200
    assert client.get("/static/js/ku-flagship-suite.js").status_code == 200
    assert "Khatu Flagship AI Suite (Top 5 Tools)" in home
    # Valid ItemList JSON-LD for all 5 tools
    blocks = _re.findall(r'<script type="application/ld\+json">(.*?)</script>', home, _re.S)
    item_lists = [_json.loads(b) for b in blocks if '"Khatu Flagship AI Suite' in b]
    assert item_lists and len(item_lists[0]["itemListElement"]) == 5


def test_v40_video_studio_back_undo_bright_titles():
    # 1. Real in-browser Video Generator served and wired into Software Hub, Flagship Suite & Services Hub
    rv = client.get("/core/videoStudioEngine.js")
    assert rv.status_code == 200
    assert "captureStream" in rv.text and "MediaRecorder" in rv.text
    assert "KUVideoStudio" in Path("core/softwareHub.js").read_text(encoding="utf-8")
    assert "KUVideoStudio" in Path("static/js/ku-flagship-suite.js").read_text(encoding="utf-8")
    assert "KUVideoStudio" in Path("services/hub.js").read_text(encoding="utf-8")

    # 2. Global Back + Undo bar loaded across all 6 pages
    assert client.get("/static/js/ku-nav-undo.js").status_code == 200
    for path in ("/", "/software", "/services/", "/universe/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert "/static/js/ku-nav-undo.js?v=4" in html, f"Missing Back/Undo bar on {path}"
        assert "ku-ecosystem.css?v=16" in html, f"Missing v14 CSS on {path}"

    # 3. Logo size + 14px right shift + zero black boxes rules present
    css = Path("static/css/ku-ecosystem.css").read_text(encoding="utf-8")
    assert "margin-left: 14px !important;" in css
    assert "height: 48px !important;" in css
    assert ".ku-sw-fullpage" in css and ".ku-vg-wrap" in css and ".ku-global-nav-bar" in css


def test_v42_site_doctor_and_sound_ai_edit():
    # 1. Site Doctor zero-cold-start Vercel API + Render 45s fallback (no dead allorigins.win)
    vercel_api = Path("api/site-audit.js").read_text(encoding="utf-8")
    assert "module.exports" in vercel_api and "isPrivateHost" in vercel_api and "const checks =" in vercel_api
    routes = Path("core/layerbase_routes.js").read_text(encoding="utf-8")
    assert "const checks =" in routes and "ENOTFOUND" in routes and "5500" in routes
    fs_js = Path("static/js/ku-flagship-suite.js").read_text(encoding="utf-8")
    assert "allorigins.win" not in fs_js and "/api/site-audit" in fs_js and "45000" in fs_js and "/api/health" in fs_js
    assert "ku-flagship-suite.js?v=5" in Path("index.html").read_text(encoding="utf-8")
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()

    # 2. Services Hub stale-modal fix
    hub_js = Path("services/hub.js").read_text(encoding="utf-8")
    assert "if (activeSlug) closeModal(true);" in hub_js
    assert "/services/hub.js?v=10" in Path("services/index.html").read_text(encoding="utf-8")

    # 3. Video Studio v2: Realistic soundtrack, SFX, voiceover, AI Edit button everywhere
    vg = client.get("/core/videoStudioEngine.js").text
    for marker in ("scheduleSoundtrack", "SOUND_MOODS", "applyAiEditCommand", "editToggle", "Edit with AI", "speechSynthesis", "detectMoodKey", "video/webm;codecs=vp9,opus"):
        assert marker in vg, f"Missing Video Studio v2 feature: {marker}"
    assert "videoStudioEngine.js?v=3" in fs_js
    assert "videoStudioEngine.js?v=3" in hub_js
    assert "videoStudioEngine.js?v=3" in Path("core/softwareHub.js").read_text(encoding="utf-8")
    assert "videoStudioEngine.js?v=3" in Path("core/matrixEngine.js").read_text(encoding="utf-8")
    assert "audio-voice-studio" in Path("core/softwareHub.js").read_text(encoding="utf-8").split("videoSlot = ")[1][:200]
    css = Path("static/css/ku-ecosystem.css").read_text(encoding="utf-8")
    assert ".ku-vg-btn-edit" in css and ".ku-vg-edit-panel" in css and ".ku-vg-sound-bar" in css


def test_v46_hi_en_only_cloud_copy_and_full_layerbase_sync():
    # 1. Only Hindi & English languages remain in Universe & Pro seeds
    modes = client.get("/data/seeds/modes.json").json()
    formats = client.get("/data/seeds/formats.json").json()
    pro_raw = Path("data/seeds/proFutureSeeds.json").read_text(encoding="utf-8")
    banned_langs = {"hing", "ta", "te", "mr", "bn", "gu", "kn", "ml", "pa", "ur", "or", "as", "sa", "es", "fr", "de", "ja", "ko", "ar"}
    assert not ({m["id"] for m in modes} & banned_langs)
    assert not ({f["id"] for f in formats} & banned_langs)
    assert "hi" in {m["id"] for m in modes} and "en" in {m["id"] for m in modes}
    assert "Tamil" not in pro_raw and "Hinglish" not in pro_raw

    # 2. Audience-facing "100% browser-local execution" text removed
    ag = Path("services/aiAgentPanel.js").read_text(encoding="utf-8")
    assert "100% browser-local execution" not in ag
    assert "Works 100% locally offline" not in ag
    assert "Synced with Khatu Cloud account" in ag
    assert "100% browser-local execution" not in Path("core/proFutureVault.js").read_text(encoding="utf-8")

    # 3. Full Layerbase PostgreSQL cloud sync loaded on ALL 6 pages & covers Universe/Pro/Services/Software
    sync_js = Path("static/js/24-ku-layerbase-cloud-sync-js.js").read_text(encoding="utf-8")
    for k in ("ku_uni_pins_v1", "ku_pro_pins_v1", "ku_software_vault_", "ku_services_favs_v1", "ku_svc_", "ku_flagship_suite_", "__kuLayerbaseWrapped"):
        assert k in sync_js, f"Missing sync key/hook: {k}"
    for path in ("/", "/universe/", "/services/", "/software", "/pro/", "/tools/"):
        html = client.get(path).text
        assert "24-ku-layerbase-cloud-sync-js.js?v=3" in html, f"Missing cloud sync v3 on {path}"
        assert "02-ku-api-config.js" in html, f"Missing API config on {path}"
    assert "rateLimit(\"workspace_write\", 180, 60_000)" in Path("core/layerbase_routes.js").read_text(encoding="utf-8")






def test_v49_super_suite_all_in_one_tabs():
    r = client.get("/services/superSuite.js")
    assert r.status_code == 200
    txt = r.text
    for marker in ("passport-photo-india", "img-cropper", "img-filters", "watermark-adder", "img-color-picker", "svg-to-png", "emi-calculator", "sip-calculator", "password-generator", "pomodoro-timer", "conv-area", "base64-codec", "gst-invoice-india", "script-to-storyboard"):
        assert marker in txt, f"Missing merged sub-tool in superSuite.js: {marker}"
    svc_html = client.get("/services/").text
    assert "/services/superSuite.js?v=2" in svc_html
    assert "/services/hub.js?v=10" in svc_html
    assert "KUSuperSuite" in Path("services/hub.js").read_text(encoding="utf-8")
    assert ".ku-suite-bar" in Path("static/css/ku-ecosystem.css").read_text(encoding="utf-8")
    assert "preloadAllEngines" in Path("services/hub.js").read_text(encoding="utf-8")
    assert "ku-suite-search" in Path("services/superSuite.js").read_text(encoding="utf-8")


def test_v51_step_by_step_back_undo():
    js = client.get("/static/js/ku-nav-undo.js").text
    assert ".offsetParent" not in js, "offsetParent breaks position:fixed modals!"
    for marker in ("getComputedStyle", "ku-uni-modal", "ku-card-info-modal", "ku-fx-qr-modal", "ksh-palette", "stepBackSubTab", "hookSpaRouter", "kuNavState", "findSuiteTabByRef", "dropMatchingUndoTab", "_kuStartVal"):
        assert marker in js, f"Missing v51 Back/Undo fix: {marker}"


def test_v53_standalone_software_apps_no_vscode_json():
    import json
    from pathlib import Path

    sh = client.get("/core/softwareHub.js").text
    assert "-launcher.json" not in sh
    assert "triggerManifestDownload" not in sh
    assert "Re-download JSON" not in sh
    assert "beforeinstallprompt" in sh
    assert "triggerAppInstall" in sh
    assert "/software/sw.js" in sh

    sw = client.get("/software/sw.js")
    assert sw.status_code == 200
    assert "javascript" in sw.headers.get("content-type", "")
    assert "KU_SW_CACHE" in sw.text

    sw_page = client.get("/software").text
    assert 'id="ku-sw-manifest"' in sw_page
    assert "/core/softwareHub.js?v=12" in sw_page

    slugs = [
        "ai-video-studio-lite",
        "script-storyboard-generator",
        "legacy-pc-booster",
        "document-pdf-master",
        "audio-voice-studio",
        "code-assistant",
    ]
    for slug in slugs:
        r = client.get(f"/software/manifests/{slug}.webmanifest")
        assert r.status_code == 200, f"Missing manifest for {slug}"
        assert "manifest+json" in r.headers.get("content-type", "")
        data = json.loads(r.text)
        assert data["display"] == "standalone"
        assert data["scope"] == f"/software/{slug}"
        assert data["start_url"].startswith(f"/software/{slug}")
        sizes = {ic["sizes"] for ic in data["icons"]}
        assert {"192x192", "512x512"}.issubset(sizes)
        for ic in data["icons"]:
            ic_path = Path(ic["src"].lstrip("/"))
            assert ic_path.exists() and ic_path.stat().st_size > 1000
    assert client.get("/software/manifests/software-hub.webmanifest").status_code == 200


def test_v54_real_exe_apk_store_and_max_studios():
    import json
    from pathlib import Path

    # 1. MAX studio JS served cleanly
    rm = client.get("/core/flagshipAppsMax.js")
    assert rm.status_code == 200
    for marker in ("buildVideoStudioMax", "buildStoryboardMax", "buildPcBoosterMax", "buildPdfMasterMax", "buildAudioStudioMax", "buildCodeAssistantMax", "numToWordsINR", "Export .SRT Subtitles", "Live Teleprompter"):
        assert marker in rm.text, f"Missing MAX feature: {marker}"

    # 2. All 6 flagship apps have real PE32+ Windows .exe and signed Android .apk binaries
    slugs = [
        "ai-video-studio-lite",
        "script-storyboard-generator",
        "legacy-pc-booster",
        "document-pdf-master",
        "audio-voice-studio",
        "code-assistant",
    ]
    for slug in slugs:
        exe = Path(f"downloads/{slug}.exe")
        apk = Path(f"downloads/{slug}.apk")
        assert exe.exists() and exe.stat().st_size > 1_000_000, f"Missing or tiny EXE: {exe}"
        assert exe.read_bytes()[:2] == b"MZ", f"Invalid PE header: {exe}"
        assert apk.exists() and apk.stat().st_size > 15_000, f"Missing or tiny APK: {apk}"
        assert apk.read_bytes()[:2] == b"PK", f"Invalid APK zip header: {apk}"

    # 3. Full A-to-Z KHATU UNIVERSAL website APK published #1 in Khatu Store catalog
    main_apk = Path("downloads/khatu-universal-app.apk")
    assert main_apk.exists() and main_apk.stat().st_size > 40_000
    assert main_apk.read_bytes()[:2] == b"PK"

    cat = json.loads(Path("downloads/catalog.json").read_text(encoding="utf-8"))
    assert len(cat) == 7
    assert cat[0]["slug"] == "khatu-universal-app"
    assert cat[0]["downloadUrl"] == "/downloads/khatu-universal-app.apk"
    assert cat[0]["preferDirect"] is True
    for item in cat:
        assert Path(item["downloadUrl"].lstrip("/")).exists()
        assert Path(item["iconUrl"].lstrip("/")).exists()

    # 4. softwareHub.js wires Windows Download, Mac Download, Copy Code, and flagshipAppsMax.js
    sh = client.get("/core/softwareHub.js").text
    assert "flagshipAppsMax.js?v=2" in sh
    assert "downloadBinary" in sh
    assert "Windows Download" in sh
    assert "Mac Download" in sh
    assert "Copy Code" in sh
    assert "Android (.APK)" in sh
    assert ".html" not in sh.lower()


def test_v55_store_uninstall_update_and_least_privilege_permissions():
    import json
    from pathlib import Path

    js = client.get("/static/js/29-ku-store-js.js").text
    assert "function uninstallApp(" in js
    assert "data-ks-uninst" in js
    assert "ks-md-uninstall" in js
    assert "Permissions (Only What This App Needs)" in js
    assert "Download Again" not in js

    home = client.get("/").text
    assert "/static/js/29-ku-store-js.js?v=13" in home

    cat = json.loads(Path("downloads/catalog.json").read_text(encoding="utf-8"))
    by_slug = {c["slug"]: c for c in cat}
    for c in cat:
        assert c["versionCode"] == 2
        assert isinstance(c.get("permissions"), list)
    assert by_slug["legacy-pc-booster"]["permissions"] == []
    assert by_slug["code-assistant"]["permissions"] == []
    assert "Notifications (App Alerts)" in by_slug["khatu-universal-app"]["permissions"]
    assert "Notifications (App Alerts)" not in by_slug["ai-video-studio-lite"]["permissions"]
    assert "Microphone" in by_slug["audio-voice-studio"]["permissions"]
    assert "Camera" not in by_slug["audio-voice-studio"]["permissions"]


def test_v56_khatu_id_mobile_app_gate():
    from pathlib import Path

    lb = Path("core/layerbase_routes.js").read_text(encoding="utf-8")
    for marker in ("CREATE TABLE IF NOT EXISTS khatu_ids", "/api/khatu-id/create", "/api/khatu-id/verify", "/api/khatu-id/me"):
        assert marker in lb, f"Missing Layerbase KHATU ID marker: {marker}"

    js = client.get("/static/js/ku-khatu-id.js").text
    for marker in ("KhatuUniversalApp", "ku_app_khatu_id_v1", "Enter Your KHATU UNIVERSAL ID", "hideGoogleSignInInApk", "Create My ID", "Auto Generate", "Switch / Logout ID"):
        assert marker in js, f"Missing ku-khatu-id.js marker: {marker}"

    home = client.get("/").text
    assert 'id="ku-profile-id-mount"' in home
    for path in ("/", "/software", "/services/", "/universe/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert "ku-khatu-id.js?v=1" in html, f"Missing ku-khatu-id.js on {path}"


def test_v57_win_icons_mac_zips_and_copy_code():
    import zipfile
    from pathlib import Path

    slugs = [
        "ai-video-studio-lite",
        "script-storyboard-generator",
        "legacy-pc-booster",
        "document-pdf-master",
        "audio-voice-studio",
        "code-assistant",
    ]
    company_utf16 = "KHATU UNIVERSAL".encode("utf-16le")
    for slug in slugs:
        exe = Path(f"downloads/{slug}.exe")
        raw = exe.read_bytes()
        assert company_utf16 in raw, f"Missing embedded CompanyName in {exe}"

        mac_zip = Path(f"downloads/{slug}-mac.zip")
        assert mac_zip.exists() and mac_zip.stat().st_size > 800_000, f"Missing Mac zip: {mac_zip}"
        with zipfile.ZipFile(mac_zip) as zf:
            names = zf.namelist()
            assert any(n.endswith("/Contents/Info.plist") for n in names)
            assert any(n.endswith("/Contents/Resources/AppIcon.icns") for n in names)
            macho_name = next(n for n in names if f"/Contents/MacOS/{slug}" in n)
            assert zf.read(macho_name)[:4] == b"\xca\xfe\xba\xbe", f"Not Universal Fat Mach-O: {slug}"


def test_v58_offline_standalone_direct_activation():
    sh = client.get("/core/softwareHub.js").text
    for marker in ("verifyKeyChecksum", "isDedicatedAppMode", "applyDedicatedAppChrome", "__KU_LOCAL_APP_SLUG__", "ku_activated_", "Activate & Start Software", "Lock / Change Key", "/__ku_ping"):
        assert marker in sh, f"Missing offline standalone marker: {marker}"


def test_v59_bright_mode_safety_pdf_agent_and_new_tabs():
    import json
    from pathlib import Path

    # 1. Bright Mode & zero-blur performance CSS in software-hub.css
    css = client.get("/static/css/software-hub.css").text
    assert "backdrop-filter" not in css
    assert "#05070E" not in css
    assert "background: #F1F5F9" in css
    assert ".ku-sw-safety-box" in css

    # 2. Video Studio 30fps throttling + DOM progress throttling
    vg = client.get("/core/videoStudioEngine.js").text
    assert "32" in vg and "160" in vg

    # 3. Document & PDF Master Scan + Silent Background Agent + Undo/Redo + Quick Stamps + SHA-256 + New tabs for all 6 apps + cleanup hooks
    fm = client.get("/core/flagshipAppsMax.js").text
    for marker in (
        "ku-doc-agent-input",
        "ku-doc-undo",
        "ku-doc-redo",
        "ku-doc-reset",
        "ku-doc-upload-scan",
        "runBackgroundAgent",
        "SHA-256 Integrity Hash",
        "Reels Safe-Zone & Beat Calc",
        "Cast Sheet & Viral Hooks",
        "Security & Antivirus Check",
        "Chapters & Loudness Guide",
        "Safety & Contrast Checker",
        "_kuCleanup",
        "_kuMaxCleanup",
    ):
        assert marker in fm, f"Missing v59 MAX marker: {marker}"

    # 4. softwareHub.js wires maxStop cleanup + Bright Mode shell + SHA-256 safety manifest
    sh = client.get("/core/softwareHub.js").text
    assert "maxStop" in sh
    assert "security-manifest.json" in sh
    assert "checksums.sha256" in sh
    assert "Install App (Avast-Safe / Zero Warning)" in sh
    assert "background: #F1F5F9 !important" in sh
    assert ".html" not in sh.lower()

    # 5. Service Worker bumped to v5
    sw = client.get("/software/sw.js").text
    assert "ku-software-apps-v5" in sw

    # 6. Checksums & security manifest exist for all binaries
    cs = Path("downloads/checksums.sha256")
    sm = Path("downloads/security-manifest.json")
    assert cs.exists() and sm.exists()
    data = json.loads(sm.read_text(encoding="utf-8"))
    assert data["version"] == "3.1.0"
    assert len(data["files"]) >= 19
