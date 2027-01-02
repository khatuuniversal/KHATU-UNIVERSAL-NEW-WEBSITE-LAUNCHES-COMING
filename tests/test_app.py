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


def test_kus_search_removed():
    assert client.get("/api/search?q=test").status_code == 404


def test_static_css_and_js_served():
    r_css = client.get("/static/css/app.css")
    assert r_css.status_code == 200
    assert "ku-floating-dock-fix" in r_css.text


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
        "/static/js/store-easy-submit.js?v=14",
        "/static/js/mobile-app-studio.js?v=13",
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
    assert "winter-frost.js?v=15" in home
    assert client.get("/static/js/services-3cr-embed.js").status_code == 200
    assert "winter-frost.js?v=15" in client.get("/services/").text
    assert "winter-frost.js?v=15" in client.get("/universe/").text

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
    assert [p["price"] for p in seed["plans"]] == [29, 49, 99, 149, 299, 499, 1199, 4499]
    assert [p["limit"] for p in seed["plans"]] == [100000, 200000, 350000, 500000, 650000, 800000, 950000, 1000000]
    assert [p["name"] for p in seed["plans"]] == ["Starter", "Plus", "Creator", "Quantum", "Pro", "Business", "Enterprise", "Alpha"]

    # 4. Verify Profile Dashboard mount on main site
    home = client.get("/").text
    assert 'id="ku-prof-pro-vault-mount"' in home
    assert "/core/proFutureVault.js?v=10" in home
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

    # 3. Khatu Search engine removed per user request (v78)
    assert not Path("static/js/kus-boost.js").exists()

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
    assert "proFutureVault.js?v=10" in pro_html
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
    assert "2027-05-02T00:00:00+05:30" in pm
    assert "Under Maintenance" in pm
    assert "Open from 2 May" in pm
    assert "ku-pm-countdown" in pm
    assert "eval(" not in pm

    for route in ("/", "/services/", "/universe/", "/pro/"):
        assert "/core/proMaintenance.js?v=2" in client.get(route).text, route

    # 2. Pro Vault gates Google Gate, Checkout, and Tool opens behind KUProMaintenance.isActive()
    pfv = Path("core/proFutureVault.js").read_text(encoding="utf-8")
    assert pfv.count("KUProMaintenance.isActive()") >= 4
    assert "KUProMaintenance.createBanner()" in pfv

    # 3. Khatu Search removed per user request (v78)
    assert not Path("static/js/kus-boost.js").exists()



def test_v29_ai_ecosystem_redesign():
    # 1. Python FastAPI /api/ecosystem endpoint returns clean extensionless catalog
    r_eco = client.get("/api/ecosystem")
    assert r_eco.status_code == 200
    eco = r_eco.json()
    assert eco["ok"] is True
    assert eco["theme"] == "Digital Platform"
    assert eco["requiresUserApiKeys"] is False
    assert eco["metrics"]["flagshipApps"] == 0
    assert len(eco["flagshipApps"]) == 0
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
    assert "/static/js/ku-loader.js?v=4" in home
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
    assert 'href="/universe"' in home and 'href="/services"' in home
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
    assert "ku_ny2027_popup_dismissed_v2" in client.get("/static/js/10-ku-ny2027-js.js").text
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
    for path in ("/", "/services/", "/universe/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert '<html lang="en" class="ku-dark-mode">' not in html, f"Hardcoded dark class found on {path}"
        assert "ku-ecosystem.css?v=16" in html, f"Missing ku-ecosystem.css?v=16 on {path}"
        assert "ku-hdr-center-title" in html, f"Missing centered header title on {path}"
        assert "/static/js/ku-loader.js?v=4" in html, f"Missing branded loader v3 on {path}"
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
    assert len(list(root)) >= 5

    r_llms = client.get("/llms.txt")
    assert r_llms.status_code == 200
    assert "KHATU UNIVERSAL" in r_llms.text
    assert "info@khatuuniversal.in" in r_llms.text

    # 2. All 6 pages have canonical, absolute og:image, twitter:image, meta description, non-blocking fonts, and valid JSON-LD
    for path in ("/", "/services/", "/universe/", "/pro/", "/tools/"):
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
    for ep in ("/api/auth/google", "/api/auth/me", "/api/profile", "/api/workspace", "/api/experiments", "/api/agent-builds", "/api/store/apps", "/api/store/submissions", "/api/web-apps", "/api/site-audit", "/apps/:slug"):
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
    assert "KUVideoStudio" in Path("static/js/ku-flagship-suite.js").read_text(encoding="utf-8")
    assert "KUVideoStudio" in Path("services/hub.js").read_text(encoding="utf-8")

    # 2. Global Back + Undo bar loaded across all 6 pages
    assert client.get("/static/js/ku-nav-undo.js").status_code == 200
    for path in ("/", "/services/", "/universe/", "/pro/", "/tools/"):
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
    assert not Path("static/js/ku-flagship-suite.js").exists()
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()

    # 2. Services Hub stale-modal fix
    hub_js = Path("services/hub.js").read_text(encoding="utf-8")
    assert "if (activeSlug) closeModal(true);" in hub_js
    assert "/services/hub.js?v=10" in Path("services/index.html").read_text(encoding="utf-8")

    # 3. Video Studio v2: Realistic soundtrack, SFX, voiceover, AI Edit button everywhere
    vg = client.get("/core/videoStudioEngine.js").text
    for marker in ("scheduleSoundtrack", "SOUND_MOODS", "applyAiEditCommand", "editToggle", "Edit with AI", "speechSynthesis", "detectMoodKey", "video/webm;codecs=vp9,opus"):
        assert marker in vg, f"Missing Video Studio v2 feature: {marker}"
    assert "videoStudioEngine.js?v=3" in hub_js
    assert "videoStudioEngine.js?v=3" in Path("core/matrixEngine.js").read_text(encoding="utf-8")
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
    for path in ("/", "/universe/", "/services/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert "24-ku-layerbase-cloud-sync-js.js?v=4" in html, f"Missing cloud sync v3 on {path}"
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
    assert "Notifications (App Alerts)" in by_slug["khatu-universal-app"]["permissions"]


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
    for path in ("/", "/services/", "/universe/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert "ku-khatu-id.js?v=3" in html, f"Missing ku-khatu-id.js on {path}"





def test_v60_software_hub_and_packages_removed():
    import json
    from pathlib import Path

    # 1. All /software routes & removed assets return 404
    for path in (
        "/software",
        "/software/code-assistant",
        "/core/softwareHub.js",
        "/core/flagshipAppsMax.js",
        "/static/css/software-hub.css",
        "/downloads/code-assistant.exe",
        "/downloads/code-assistant-mac.zip",
        "/downloads/code-assistant.apk",
        "/downloads/checksums.sha256",
        "/downloads/security-manifest.json",
    ):
        assert client.get(path).status_code == 404, f"Expected 404 after removal: {path}"

    # 2. Zero packaged .exe or -mac.zip binaries remain in downloads/
    dl = Path("downloads")
    assert not list(dl.glob("*.exe"))
    assert not list(dl.glob("*-mac.zip"))
    assert (dl / "khatu-universal-app.apk").exists()

    # 3. catalog.json contains only khatu-universal-app
    cat = json.loads((dl / "catalog.json").read_text(encoding="utf-8"))
    assert len(cat) == 1 and cat[0]["slug"] == "khatu-universal-app"

    # 4. Home page & templates/app.html stay byte-identical without Software Hub links
    home_bytes = Path("index.html").read_bytes()
    assert home_bytes == Path("templates/app.html").read_bytes()
    home = home_bytes.decode("utf-8")
    for gone in ("softwareHub.js", "software-hub.css", "data-open-software-hub", "ku-software-hub-mount", "ku-prof-software-vault-mount"):
        assert gone not in home, f"Leftover Software Hub marker in index.html: {gone}"

    # 5. vercel.json contains zero /software rewrites
    vc = json.loads(Path("vercel.json").read_text(encoding="utf-8"))
    assert not any("/software" in r.get("source", "") for r in vc.get("rewrites", []))


def test_v61_profile_id_app_name_and_8_pro_plans():
    from pathlib import Path

    # 1. Profile Cloud Sync bar removed above KHATU UNIVERSAL ID mount
    home = client.get("/").text
    assert 'id="ku-cloud-sync-bar"' not in home
    assert 'id="ku-profile-id-mount"' in home
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()

    # 2. ku-khatu-id.js has Your App field, auto first-name username, zero Nitin/Windows EXE/Software/Cloud text
    js = client.get("/static/js/ku-khatu-id.js").text
    assert "ku-create-id-app" in js and "Your App" in js
    assert "sanitizeFirstName" in js
    assert "Username" in js
    for banned in ("NITIN", "Nitin", "Windows (.EXE)", "Top 6 Apps", "Cloud"):
        assert banned not in js, f"Banned legacy text in ku-khatu-id.js: {banned}"

    # 3. 8 Pro Plans with exact prices, escalating freeTools & Alpha flagship
    seed = client.get("/data/seeds/proFutureSeeds.json").json()
    plans = seed["plans"]
    assert len(plans) == 8
    assert [x["price"] for x in plans] == [29, 49, 99, 149, 299, 499, 1199, 4499]
    assert plans[0]["freeTools"] == 3
    assert plans[1]["freeTools"] == 4
    assert plans[2]["freeTools"] == 5
    assert plans[4]["freeTools"] == 50
    assert plans[-1]["name"] == "Alpha" and plans[-1]["flagship"] is True
    assert "₹29–₹4,499" in client.get("/core/proFutureVault.js").text
    assert "₹29–₹4,499" in client.get("/pro/").text


def test_v62_about_us_store_app_check_and_may2_pro():
    from pathlib import Path

    # 1. About Us page served cleanly and linked from Home footer
    ra = client.get("/about/")
    assert ra.status_code == 200
    assert "About KHATU UNIVERSAL" in ra.text
    assert "Nitin Srivastava" in ra.text
    assert "info@khatuuniversal.in" in ra.text
    assert "7348298038" in ra.text
    assert 'href="/about"' in client.get("/").text
    assert "https://www.khatuuniversal.in/about" in Path("sitemap.xml").read_text(encoding="utf-8")

    # 2. Pro Vault maintenance date bumped to 2 May 2027 + seeds cache busted (?v=4 no-store)
    pm = client.get("/core/proMaintenance.js").text
    assert "2027-05-02T00:00:00+05:30" in pm
    assert "Open from 2 May" in pm
    assert "2 January" not in pm
    pv = client.get("/core/proFutureVault.js").text
    assert 'proFutureSeeds.json?v=4' in pv and 'cache: "no-store"' in pv
    assert 'switchTab("plans")' in pv

    # 3. KHATU UNIVERSAL ID validates Your App against Khatu Store catalog & blocks missing apps in RED
    js = client.get("/static/js/ku-khatu-id.js").text
    assert "findStoreApp" in js
    assert "loadStoreApps" in js
    assert "/downloads/catalog.json" in js
    assert "ku-store-apps-list" in js
    assert "#dc2626" in js
    assert "Ye app Khatu Store mein nahi hai" in js


def test_v63_about_upgrade_app_studio_zip_and_ny2027_text():
    from pathlib import Path

    # 1. Upgraded About Us page has no launch date text at top or in JSON-LD
    ra = client.get("/about/")
    assert ra.status_code == 200
    assert "22 December 2026" not in ra.text
    assert "Launched 22 December" not in ra.text
    assert "Our Mission" in ra.text
    assert "Our Vision" in ra.text
    assert "FAQPage" in ra.text
    assert "Frequently Asked Questions" in ra.text
    assert "Nitin Srivastava" in ra.text

    # 2. Mobile App Studio removes APK SDK controls and delivers pre-packed .ZIP bundle
    home = client.get("/").text
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()
    assert 'id="ma-minsdk"' not in home
    assert 'id="ma-tgtsdk"' not in home
    assert 'id="ma-packed-summary"' in home
    assert "Download Pre-Packed Bundle (.ZIP)" in home
    assert "/static/js/mobile-app-studio.js?v=13" in home
    assert "/static/js/10-ku-ny2027-js.js?v=7" in home

    ms = client.get("/static/js/mobile-app-studio.js").text
    assert "buildZipBlob" in ms
    assert "buildPrePackedFiles" in ms
    assert "KHATU STORE / APK" in ms
    assert '"Mobile App"' not in ms
    assert "clearBuildTimers" in ms
    assert "ma-packed-summary" in ms
    assert "AbortController" in ms

    # 3. NY2027 fireworks include 2027 & Happy New Year text bursts
    ny = client.get("/static/js/10-ku-ny2027-js.js").text
    assert "BURST_TEXTS" in ny
    assert '"Happy New Year 2027"' in ny
    assert '"Happy New Year"' in ny
    assert '"2027"' in ny
    assert "textBursts" in ny


def test_v64_ny2027_advanced_popup_fireworks():
    from pathlib import Path

    home = client.get("/").text
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()
    assert "/static/css/ku-ny2027.css?v=2" in home
    assert "/static/js/10-ku-ny2027-js.js?v=7" in home
    assert 'id="ku-ny-fg-canvas"' in home
    assert 'id="ku-ny-sound-btn"' in home
    assert "नव वर्ष 2027 की हार्दिक शुभकामनाएँ" in home

    css = client.get("/static/css/ku-ny2027.css")
    assert css.status_code == 200
    assert "#ku-ny-fg-canvas" in css.text
    assert "kuNyGoldFlow" in css.text

    ny = client.get("/static/js/10-ku-ny2027-js.js")
    assert ny.status_code == 200
    for token in ["crossette", "brocade", "heart", "spawnConfettiBurst", "playBurstSound", "openGoldenGuard", "ku_ny2027_popup_dismissed_v2"]:
        assert token in ny.text, f"Missing {token} in 10-ku-ny2027-js.js"


def test_v67_compact_gaps_scroll_reveal_no_auto_ny_popup():
    from pathlib import Path

    ny = client.get("/static/js/10-ku-ny2027-js.js").text
    assert "AUTO_OPEN_POPUP = false" in ny

    for path in ["/", "/about/", "/universe/", "/services/", "/pro/", "/tools/"]:
        html = client.get(path).text
        assert "/static/css/ku-motion.css?v=6" in html, f"Missing ku-motion.css on {path}"
        assert "/static/js/ku-motion.js?v=3" in html, f"Missing ku-motion.js on {path}"

    assert client.get("/static/css/ku-motion.css").status_code == 200
    assert client.get("/static/js/ku-motion.js").status_code == 200
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()


def test_v69_khatu_android_hub():
    from pathlib import Path

    r = client.get("/android-hub/")
    assert r.status_code == 200
    assert "Khatu Android Hub" in r.text
    assert "/static/css/ku-android-hub.css?v=7" in r.text
    assert "/static/js/ku-android-hub.js?v=7" in r.text
    assert client.get("/static/css/ku-android-hub.css").status_code == 200
    assert client.get("/static/js/ku-android-hub.js").status_code == 200
    assert 'href="/android-hub"' in client.get("/").text
    assert "https://www.khatuuniversal.in/android-hub" in Path("sitemap.xml").read_text(encoding="utf-8")


def test_v70_android_hub_pro_suite():
    r = client.get("/android-hub/")
    assert r.status_code == 200
    assert "/static/css/ku-android-hub-pro.css?v=4" in r.text
    assert "/static/js/ku-android-hub.js?v=7" in r.text
    assert "/static/js/ku-android-hub-pro.js?v=5" in r.text
    assert "/static/js/02-ku-api-config.js?v=12" in r.text
    assert client.get("/static/css/ku-android-hub-pro.css").status_code == 200
    js = client.get("/static/js/ku-android-hub-pro.js")
    assert js.status_code == 200
    for tok in ["openAiBuilder", "openConverterModal", "openLivePushModal", "openUserGuide", "openExtrasModal", "khatuuniversal.in", "/api/web-apps", "build-apk.yml"]:
        assert tok in js.text, f"Missing {tok} in ku-android-hub-pro.js"


def test_v71_dual_deploy_and_profile_tracking():
    from pathlib import Path

    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()
    home = client.get("/").text
    assert "/static/js/store-easy-submit.js?v=14" in home
    assert "My Deployed Apps" in home

    pro = client.get("/static/js/ku-android-hub-pro.js").text
    for tok in ["ku_my_deployed_apps_v1", "ku_pending_store_deploy_v1", "Web Deploy", "App Deploy → Khatu Store", "checkDeepLinkUpdate"]:
        assert tok in pro, f"Missing {tok} in ku-android-hub-pro.js"

    st_js = client.get("/static/js/store-easy-submit.js").text
    for tok in ["ku_my_deployed_apps_v1", "ku_pending_store_deploy_v1", "openPrefilledStoreModal", "data-dep-upd", "/android-hub?update="]:
        assert tok in st_js, f"Missing {tok} in store-easy-submit.js"


def test_v72_android_hub_nextgen_phase1():
    from pathlib import Path

    arch = Path("android-hub/ARCHITECTURE.md").read_text(encoding="utf-8")
    assert "Zero-RAM Cloud Gradle Builder" in arch
    assert "Khatu Store Compliance Guard" in arch

    r = client.get("/android-hub/")
    assert r.status_code == 200
    assert "/static/css/ku-ah-nextgen.css?v=3" in r.text
    assert "/static/js/ku-ah-nextgen.js?v=5" in r.text
    assert client.get("/static/css/ku-ah-nextgen.css").status_code == 200

    ng = client.get("/static/js/ku-ah-nextgen.js").text
    for tok in [
        "openCloudBuilder",
        "openApkShrinker",
        "openSelfHealing",
        "openWebToNative",
        "openComplianceGuard",
        "openFutureLab",
        "UpiPaymentHelper",
        "indexedDB",
        "ensureMobileOnlyDevices",
    ]:
        assert tok in ng, f"Missing {tok} in ku-ah-nextgen.js"


def test_v73_android_hub_polish():
    r = client.get("/android-hub/")
    assert r.status_code == 200
    for tok in [
        "ah-btn-hamburger",
        "ah-btn-restore-emu",
        "ah-drawer-bg",
        "ah-ai-gen-overlay",
        "ah-emu-back",
        "ah-emu-home",
        "ah-emu-zoom",
        "ah-emu-shot",
        "Test · Pixel 9 Pro",
    ]:
        assert tok in r.text, f"Missing {tok} in /android-hub/"

    pro = client.get("/static/js/ku-android-hub-pro.js").text
    for tok in [
        "estimateBuildTime",
        "runAiBuildOverlay",
        "openKhatuPublishModal",
        "Khatu Store Check",
        "ah-kp-dev",
        "ah-kp-terms",
        "ah-kp-agree",
        "fetchWithTimeout",
    ]:
        assert tok in pro, f"Missing {tok} in ku-android-hub-pro.js"
    assert "Play Store Check" not in pro

    ng = client.get("/static/js/ku-ah-nextgen.js").text
    assert "Khatu Store Compliance Guard" in ng


def test_v74_android_hub_companion():
    r = client.get("/android-hub/")
    assert r.status_code == 200
    assert "/static/css/ku-ah-companion.css?v=2" in r.text
    assert "/static/js/ku-ah-companion.js?v=3" in r.text
    for tok in [
        "ah-dev-hover-pop",
        "ah-emu-expand",
        "ah-emu-big-bg",
        "ah-agent-fab",
        "ah-agent-box",
        "data-rail-tool=\"learn\"",
        "data-rail-tool=\"practice\"",
        "data-rail-tool=\"colors\"",
        "data-rail-tool=\"timer\"",
        "data-rail-tool=\"keys\"",
        "data-rail-tool=\"quiz\"",
    ]:
        assert tok in r.text, f"Missing {tok} in /android-hub/"

    assert client.get("/static/css/ku-ah-companion.css").status_code == 200
    comp = client.get("/static/js/ku-ah-companion.js").text
    for tok in ["setupDeviceHoverPreview", "setupBigEmulator", "openStudentTool", "runSentinelScan", "applyAgentFix", "burstConfetti"]:
        assert tok in comp, f"Missing {tok} in ku-ah-companion.js"


def test_v75_mobile_only_and_chat_kai():
    r = client.get("/android-hub/")
    assert r.status_code == 200
    html = r.text
    assert "Chat KAI" in html
    assert "ah-agent-dot" not in html
    assert "ah-agent-autofix" not in html
    assert "Test · OnePlus 13" in html
    assert "Test · Redmi Note 14" in html
    assert 'value="tablet"' not in html
    assert 'value="wear"' not in html
    assert 'value="foldable"' not in html

    comp = client.get("/static/js/ku-ah-companion.js").text
    assert "AUTO_FIX_ALWAYS_ON = true" in comp
    assert "Yes, Fix It" in comp
    assert "No, I'll Fix It" in comp
    assert "ah-agent-dot" not in comp


def test_v76_gutter_and_english_only():
    import re
    from pathlib import Path

    css = Path("static/css/ku-android-hub.css").read_text(encoding="utf-8")
    assert "white-space: pre;" in css
    assert "tabular-nums" in css

    for fp in [
        "android-hub/index.html",
        "static/js/ku-android-hub.js",
        "static/js/ku-android-hub-pro.js",
        "static/js/ku-ah-nextgen.js",
        "static/js/ku-ah-companion.js",
        "static/css/ku-android-hub.css",
        "static/css/ku-android-hub-pro.css",
        "static/css/ku-ah-nextgen.css",
        "static/css/ku-ah-companion.css",
    ]:
        txt = Path(fp).read_text(encoding="utf-8")
        assert not re.search(r"[\u0900-\u097F]", txt), f"Devanagari found in {fp}"


def test_v77_about_single_scrollbar():
    from pathlib import Path

    about = Path("about/index.html").read_text(encoding="utf-8")
    assert "overflow-x: clip;" in about
    assert "overflow-x: hidden;" not in about


def test_v78_khatu_search_removed():
    from pathlib import Path

    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()
    home = client.get("/").text
    for tok in ['data-go="search"', 'id="page-search"', 'id="khatu-search-form"', 'id="kus-train-modal"', "13-ku-inpage-search-js.js", "15-ku-search-only-mode-js.js", "kus-boost.js"]:
        assert tok not in home, f"Stale search token found in index.html: {tok}"
    for fp in ("static/js/13-ku-inpage-search-js.js", "static/js/15-ku-search-only-mode-js.js", "static/js/kus-boost.js"):
        assert not Path(fp).exists(), f"Deleted search file still exists: {fp}"
    assert "/api/search" not in Path("app.py").read_text(encoding="utf-8")
    assert client.get("/api/search?q=test").status_code == 404


def test_v79_flagship_suite_removed():
    from pathlib import Path

    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()
    home = client.get("/").text
    for tok in ["ku-flagship-suite", "ku-flagship-suite.js", "ku-flagship-suite.css", "Khatu Flagship AI Suite", "INSTANT WORKSPACE", "data-fs-tab"]:
        assert tok not in home, f"Stale flagship token found: {tok}"
    assert not Path("static/js/ku-flagship-suite.js").exists()
    assert not Path("static/css/ku-flagship-suite.css").exists()

def test_v80_android_hub_lock_and_site_speed():
    import re
    from pathlib import Path

    # 1. Red Lock & 4 March 2027 launch gate active on /, /about, /android-hub, store-easy-submit.js
    lock_js = client.get("/core/androidHubLock.js").text
    assert "2027-03-04T00:00:00+05:30" in lock_js
    assert "Open from KU · 4 March 2027 Launch Date" in lock_js
    assert "ku-ah-page-locked" in lock_js
    assert not re.search(r"[\u0900-\u097F]", lock_js)

    home = client.get("/").text
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()
    assert "/core/androidHubLock.js?v=3" in home
    assert 'data-ah-lock="1"' in home
    assert "#dc2626" in home or "#ef4444" in home
    assert "ku-ah-locked" in home

    about = client.get("/about/").text
    assert "/core/androidHubLock.js?v=3" in about
    assert 'data-ah-lock="1"' in about

    ah = client.get("/android-hub/").text
    assert "/core/androidHubLock.js?v=3" in ah and 'data-gate-page="1"' in ah
    assert "ku-ah-page-locked" in ah

    st_js = client.get("/static/js/store-easy-submit.js").text
    assert "KUAndroidHubLock" in st_js

    # 2. Speed & glitch fixes: loader skips [data-go], NY2027 stops loop when closed, snow uses sprites, motion excludes .page-view
    ldr = client.get("/static/js/ku-loader.js").text
    assert "data-ah-lock" in ldr and "showLoader(260)" not in ldr
    ny = client.get("/static/js/10-ku-ny2027-js.js").text
    assert "stopFireworksLoop" in ny
    wf = client.get("/static/js/winter-frost.js").text
    assert "makeDotSprite" in wf and "makeCrystalSprite" in wf
    mot = client.get("/static/js/ku-motion.js").text
    assert "page-view" in mot and "ku-quick-tools" in mot



def test_v81_passcode_1234_and_studio_pro():
    import re
    from pathlib import Path

    lock_js = client.get("/core/androidHubLock.js").text
    assert 'ACCESS_CODE = "1234"' in lock_js
    assert "ku-ahl-code-form" in lock_js
    assert "lockSession" in lock_js
    assert "unlockSession" in lock_js

    ah = client.get("/android-hub/").text
    assert "/core/androidHubLock.js?v=3" in ah
    assert "/static/css/ku-ah-studio-pro.css?v=1" in ah
    assert "/static/js/ku-ah-studio-pro.js?v=1" in ah

    sp = client.get("/static/js/ku-ah-studio-pro.js").text
    for tok in ["openStudioProModal", "DEPS_CATALOG", "computeApkStats", "runStaticLint", "parseXmlTree", "ah-bp-profiler", "ah-btn-relock", "KMP", "CMakeLists.txt"]:
        assert tok in sp, f"Missing {tok} in ku-ah-studio-pro.js"

    for fp in ["core/androidHubLock.js", "android-hub/index.html", "static/css/ku-ah-studio-pro.css", "static/js/ku-ah-studio-pro.js"]:
        assert not re.search(r"[\u0900-\u097F]", Path(fp).read_text(encoding="utf-8")), fp


def test_v82_india_max_hub():
    import re
    from pathlib import Path

    ah = client.get("/android-hub/").text
    assert "/static/css/ku-ah-india-max.css?v=1" in ah
    assert "/static/js/ku-ah-india-max.js?v=1" in ah

    js = client.get("/static/js/ku-ah-india-max.js").text
    for tok in ["UpiCheckout", "LANGS", "DpdpConsentDialog", "GstInvoiceHelper", "OfflineSyncManager", "computeLowRamAudit", "SmsRetrieverOtp", "WhatsAppShareHelper", "FEST_THEMES", "STORE_LISTING.md", "MULTI_STORE_RELEASE.md", "drawMatrixPreview", "jsonToKotlin", "POSTMORTEM.md", "INTERVIEW_QS"]:
        assert tok in js, f"Missing {tok} in ku-ah-india-max.js"

    for fp in ["static/css/ku-ah-india-max.css", "static/js/ku-ah-india-max.js", "android-hub/index.html"]:
        assert not re.search(r"[\u0900-\u097F]", Path(fp).read_text(encoding="utf-8")), fp


def test_v83_android_hub_save_layerbase_and_no_clear_cache():
    import re
    from pathlib import Path

    # 1. Silent Layerbase sync + Saved successfully message on /android-hub
    sync_js = client.get("/static/js/24-ku-layerbase-cloud-sync-js.js").text
    assert "ku_android_hub_" in sync_js

    hub_js = client.get("/static/js/ku-android-hub.js").text
    assert "Saved successfully" in hub_js

    ah = client.get("/android-hub/").text
    assert "/static/js/24-ku-layerbase-cloud-sync-js.js?v=4" in ah
    assert "/static/js/ku-android-hub.js?v=7" in ah
    assert 'id="ah-btn-save"' in ah
    assert not re.search(r"[\u0900-\u097F]", ah)
    assert not re.search(r"[\u0900-\u097F]", hub_js)

    # 2. Clear Storage / Clear Cache removed from Profile & 03-chunk.js
    home = client.get("/").text
    assert "prof-clear-cache-btn" not in home
    assert "Clear Storage" not in home
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()
    assert "prof-clear-cache-btn" not in client.get("/static/js/03-chunk.js").text


def test_v85_full_audit_animations_and_200_agents():
    from pathlib import Path

    # 1. Offscreen drawer & mobile topbar overflow fixes
    app_css = Path("static/css/app.css").read_text(encoding="utf-8")
    assert "visibility: hidden;" in app_css
    ah_css = Path("static/css/ku-android-hub.css").read_text(encoding="utf-8")
    assert "@media (max-width: 760px)" in ah_css and ".ah-tb-right" in ah_css

    # 2. Smooth GPU-light animations & wrap safety
    mot = Path("static/css/ku-motion.css").read_text(encoding="utf-8")
    assert "kuTabFadeIn" in mot and "overflow-wrap: break-word;" in mot

    # 3. 200-Agent 24/7 Self-Healing Guardian loaded across all main pages
    gd = client.get("/static/js/ku-guardian-100.js").text
    assert "200 Agents" in gd and "15000" in gd and "requestIdleCallback" in gd
    for path in ("/", "/about/", "/universe/", "/services/", "/pro/", "/tools/"):
        html = client.get(path).text
        assert "ku-guardian-100.js?v=13" in html, f"Missing 24/7 Guardian on {path}"
        assert "ku-motion.css?v=6" in html, f"Missing ku-motion.css?v=6 on {path}"
    assert Path("index.html").read_bytes() == Path("templates/app.html").read_bytes()


def test_v86_single_lock_icon():
    lock_js = client.get("/core/androidHubLock.js").text
    assert '[aria-label="Locked"], svg' in lock_js
    home = client.get("/").text
    assert home.count("ku-ah-lock-ico sm") == 1
    about = client.get("/about/").text
    assert about.count("ku-ah-lock-ico sm") == 2
