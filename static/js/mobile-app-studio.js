/* KHATU UNIVERSAL — Smart Mobile App Development Studio (Topic-to-App, Build Popup, APK Bundle, Store Bridge & Custom Android OS Guide) */
(function () {
  "use strict";

  const BP_KEY = "ku_mobile_app_blueprint_v2";
  const OS_KEY = "ku_custom_android_os_steps_v1";

  let screens = ["Home", "Catalog", "Orders", "Profile"];
  let activeScreenIdx = 0;

  const PRESETS = {
    store: {
      cat: "Apps",
      color: "#0284c7",
      tagline: "Browse catalog, manage cart & track live orders",
      screens: ["Home", "Catalog", "Orders", "Profile"],
      feats: ["offline", "push", "sync"],
      cards: {
        Home: [["Featured Deals", "Top offers & categories ready for one-tap shopping."], ["Fast Search", "Instant search across all store products."]],
        Catalog: [["Categories", "Groceries, Daily Needs, Electronics & more."], ["Smart Filters", "Sort by price, rating, and availability."]],
        Orders: [["Live Order Status", "Track packed, shipped, and delivered updates."], ["Order History", "One-tap reorder from previous bills."]],
        Profile: [["Saved Addresses", "Manage delivery locations securely."], ["Support", "Direct WhatsApp & ticket help inside the app."]]
      }
    },
    study: {
      cat: "Education",
      color: "#0d9488",
      tagline: "Daily quizzes, notes, streaks & smart revision",
      screens: ["Learn", "Quiz", "Notes", "Rank"],
      feats: ["offline", "push", "sync", "dark"],
      cards: {
        Learn: [["Today's Lesson", "Structured chapter summaries & key formulas."], ["Subject Hub", "Science, Math, Coding & General Knowledge."]],
        Quiz: [["Daily 5-Q Challenge", "Earn +10 pts per right answer & build streaks."], ["Instant Review", "See explanations right after submitting."]],
        Notes: [["My Study Notes", "Create, search & export notes for NotebookLM."], ["Saved Formulas", "Quick offline revision sheets."]],
        Rank: [["Leaderboard", "Compare weekly streak points safely."], ["Badges", "Unlock milestones every 7 days."]]
      }
    },
    utility: {
      cat: "Utilities",
      color: "#2563eb",
      tagline: "Fast offline tools, billing, counter & notes",
      screens: ["Tools", "Billing", "Notes", "Settings"],
      feats: ["offline", "sync", "camera"],
      cards: {
        Tools: [["Smart Tally Counter", "Track daily stock, items, bags & units offline."], ["QR & Unit Tools", "Instant calculators & QR generation."]],
        Billing: [["Quick Invoice", "Add items, tax/discount & calculate totals."], ["Daily Summary", "Track cash, UPI & pending balances."]],
        Notes: [["Work Notes", "Auto-saved checklists & reminders."], ["Export", "Share clean text summaries anytime."]],
        Settings: [["Cloud Backup", "Sync safely with Khatu Cloud."], ["Theme", "Switch Arctic Light & Midnight Dark."]]
      }
    },
    portfolio: {
      cat: "Apps",
      color: "#0f766e",
      tagline: "Latest updates, articles, media & community links",
      screens: ["Feed", "Featured", "Saved", "About"],
      feats: ["offline", "push", "dark"],
      cards: {
        Feed: [["Breaking Updates", "Curated articles and live announcements."], ["Categories", "Tech, Education, India & Tutorials."]],
        Featured: [["Top Stories", "Highlighted guides & video explainers."], ["Trending", "Most-read posts this week."]],
        Saved: [["Bookmarks", "Read saved stories even without internet."], ["History", "Resume right where you left off."]],
        About: [["Official Info", "Verified publisher details & links."], ["Contact", "Reach the team via Support or WhatsApp."]]
      }
    }
  };

  const OS_STEPS = [
    {
      title: "1. Prepare Your Linux Build Machine",
      desc: "Use Ubuntu 22.04/24.04 LTS (64-bit) with 16–32 GB RAM and 300–400 GB free SSD space. Install essential build packages.",
      cmd: "sudo apt update && sudo apt install -y git-core gnupg flex bison build-essential zip curl zlib1g-dev libc6-dev-i386 libncurses5 x11proto-core-dev libx11-dev libgl1-mesa-dev libxml2-utils xsltproc unzip fontconfig python3"
    },
    {
      title: "2. Install Google's `repo` Tool",
      desc: "AOSP spans hundreds of Git repositories. Google's `repo` CLI downloads and syncs them together cleanly.",
      cmd: "mkdir -p ~/bin && curl https://storage.googleapis.com/git-repo-downloads/repo > ~/bin/repo && chmod a+x ~/bin/repo && export PATH=~/bin:$PATH"
    },
    {
      title: "3. Initialize & Sync Android Open Source (AOSP)",
      desc: "Create your workspace folder, pick an Android release branch (e.g., Android 14/15), and sync the source tree.",
      cmd: "mkdir -p ~/aosp && cd ~/aosp && repo init -u https://android.googlesource.com/platform/manifest -b android-15.0.0_r1 && repo sync -c -j$(nproc --all)"
    },
    {
      title: "4. Choose Target Device & Environment Setup",
      desc: "Load AOSP build scripts and pick your emulator or supported device target (start with emulator first to stay 100% safe!).",
      cmd: "source build/envsetup.sh && lunch sdk_phone64_x86_64-trunk_staging-userdebug"
    },
    {
      title: "5. Customize Your OS Branding, UI & Apps",
      desc: "Edit SystemUI (`frameworks/base/packages/SystemUI`), boot animation (`bootanimation.zip`), default wallpaper, and add your own APK inside `packages/apps/`.",
      cmd: "mkdir -p packages/apps/MyCustomLauncher && ls frameworks/base/packages/SystemUI"
    },
    {
      title: "6. Compile Your Custom Android OS",
      desc: "Run the full AOSP build (`m`). First compile takes 1–3 hours depending on CPU cores & SSD speed; later rebuilds are fast.",
      cmd: "m -j$(nproc --all)"
    },
    {
      title: "7. Test Safely in the Android Emulator",
      desc: "Launch your freshly built Android OS inside QEMU/Emulator before touching any physical phone.",
      cmd: "emulator"
    },
    {
      title: "8. Sign Builds & Plan Updates (OTA)",
      desc: "Before distributing to real phones, generate private release keys (never commit them to Git!), sign images with `sign_target_files_apks`, and set up verified boot.",
      cmd: "development/tools/make_key releasekey '/CN=MyCustomOS/'"
    }
  ];

  function slugify(s) {
    return String(s || "khatuapp").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32) || "khatu-app";
  }

  function escHtml(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }


  const APP_ICONS = {
    rocket: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>',
    bolt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    smartphone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    bag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>'
  };
  function renderAppIcon(key) {
    const k = String(key || "rocket").toLowerCase();
    return APP_ICONS[k] || APP_ICONS.smartphone;
  }

  function apiUrl(p) {
    return typeof window.kuApiUrl === "function" ? window.kuApiUrl(p) : p;
  }

  function readCfg() {
    const name = (document.getElementById("ma-name")?.value || "Khatu Smart App").trim();
    const tagline = (document.getElementById("ma-tagline")?.value || "Fast, modern & built with KHATU UNIVERSAL").trim();
    const pkg = (document.getElementById("ma-pkg")?.value || ("in.khatuuniversal." + slugify(name).replace(/-/g, ""))).trim();
    const tpl = document.getElementById("ma-tpl")?.value || "store";
    const color = document.getElementById("ma-color")?.value || "#0284c7";
    const color2 = document.getElementById("ma-color2")?.value || "#0d9488";
    const logoEmoji = (document.getElementById("ma-logo-emoji")?.value || "rocket").trim().toLowerCase().slice(0, 16) || "rocket";
    const bannerStyle = document.getElementById("ma-banner-style")?.value || "gradient";
    const headerStyle = document.getElementById("ma-header-style")?.value || "hero";
    const font = document.getElementById("ma-font")?.value || "Inter";
    const layout = document.getElementById("ma-layout")?.value || "stack";
    const radius = Math.min(26, Math.max(4, Number(document.getElementById("ma-radius")?.value || 14) || 14));
    const greeting = (document.getElementById("ma-greeting")?.value || "Welcome to our official app!").trim().slice(0, 100);
    const webSlug = slugify(document.getElementById("ma-web-slug")?.value || name);
    const version = (document.getElementById("ma-ver")?.value || "1.0.0").trim();
    const vcode = Number(document.getElementById("ma-vcode")?.value || 1) || 1;
    const minSdk = document.getElementById("ma-minsdk")?.value || "24";
    const tgtSdk = document.getElementById("ma-tgtsdk")?.value || "35";
    const signMode = document.getElementById("ma-sign")?.value || "release";
    const feats = Array.from(document.querySelectorAll("[data-ma-feat]:checked")).map((el) => el.getAttribute("data-ma-feat"));
    return {
      name, tagline, pkg, tpl, color, color2, logoEmoji, bannerStyle, headerStyle,
      font, layout, radius, greeting, webSlug, version, vcode, minSdk, tgtSdk, signMode, feats,
      screens: [...screens]
    };
  }

  function inferFromTopic(topicRaw) {
    const t = String(topicRaw || "").trim();
    const low = t.toLowerCase();
    let tplKey = "store";
    if (/study|quiz|school|exam|note|learn|edu|class|college|student/.test(low)) tplKey = "study";
    else if (/bill|tally|calc|tool|shop|invoice|tracker|fitness|water|attendance|util/.test(low)) tplKey = "utility";
    else if (/news|blog|video|portal|portfolio|media|brand|social/.test(low)) tplKey = "portfolio";

    const preset = PRESETS[tplKey];
    const words = t.replace(/[^a-zA-Z0-9\s]/g, "").trim().split(/\s+/).filter(Boolean);
    const shortName = words.slice(0, 3).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ") || "Khatu Smart App";

    let customColor = preset.color;
    if (/fitness|health|gym|green|eco/.test(low)) customColor = "#059669";
    else if (/food|restaurant|grocery|kirana|orange/.test(low)) customColor = "#ea580c";
    else if (/quiz|study|exam|purple|ai/.test(low)) customColor = "#7c3aed";
    else if (/news|media|red/.test(low)) customColor = "#dc2626";

    return {
      name: shortName.slice(0, 32),
      tagline: (t || preset.tagline).slice(0, 88),
      pkg: "in.khatuuniversal." + slugify(shortName).replace(/-/g, ""),
      tpl: tplKey,
      color: customColor,
      screens: [...preset.screens],
      feats: [...preset.feats]
    };
  }

  function buildFullBundleText(c) {
    const perms = [
      '    <uses-permission android:name="android.permission.INTERNET" />',
      c.feats.includes("push") ? '    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />' : "",
      c.feats.includes("camera") ? '    <uses-permission android:name="android.permission.CAMERA" />' : "",
      c.feats.includes("location") ? '    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />' : "",
      c.feats.includes("biometric") ? '    <uses-permission android:name="android.permission.USE_BIOMETRIC" />' : ""
    ].filter(Boolean).join("\n");

    return `# KHATU UNIVERSAL — Android APK-Ready Build Bundle
App Name: ${c.name}
Package ID: ${c.pkg}
Version: ${c.version} (code ${c.vcode})
SDK: minSdk=${c.minSdk}, targetSdk=${c.tgtSdk}
Signing Mode: ${c.signMode}
Screens: ${c.screens.join(", ")}
Features: ${c.feats.join(", ") || "Core"}

---
## File 1: app/src/main/AndroidManifest.xml
\`\`\`xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="${c.pkg}">
${perms}
  <application android:allowBackup="false" android:usesCleartextTraffic="false" android:label="${c.name}">
    <activity android:name=".MainActivity" android:exported="true">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
\`\`\`

## File 2: app/build.gradle.kts
\`\`\`kotlin
plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }
android {
  namespace = "${c.pkg}"
  compileSdk = ${c.tgtSdk}
  defaultConfig {
    applicationId = "${c.pkg}"
    minSdk = ${c.minSdk}
    targetSdk = ${c.tgtSdk}
    versionCode = ${c.vcode}
    versionName = "${c.version}"
  }
}
\`\`\`

## File 3: app/src/main/java/MainActivity.kt
\`\`\`kotlin
package ${c.pkg}
import android.os.Bundle
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val webView = WebView(this)
    setContentView(webView)
    window.statusBarColor = android.graphics.Color.parseColor("${c.color}")
    webView.settings.javaScriptEnabled = true
    webView.settings.domStorageEnabled = true
    webView.settings.allowFileAccess = false
    webView.settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
    webView.webViewClient = WebViewClient()
    webView.loadUrl("https://www.khatuuniversal.in/")
  }
}
\`\`\`

## How to Compile Final Signed APK
1. Open the project in Android Studio (or run \`./gradlew assemble${c.signMode === "release" ? "Release" : "Debug"}\`).
2. Locate the generated \`.apk\` under \`app/build/outputs/apk/\`.
3. Upload the signed \`.apk\` directly to **KHATU STORE → + Publish APK**!
`;
  }

  function downloadBundle() {
    const c = readCfg();
    const content = buildFullBundleText(c);
    const blob = new Blob([content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(c.name)}-v${c.version}-apk-bundle.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    toast("Downloaded APK project bundle!");
  }

  function renderScreensList() {
    const wrap = document.getElementById("ma-screens-list");
    if (!wrap) return;
    wrap.innerHTML = screens
      .map(
        (name, idx) =>
          `<span class="ma-screen-pill">${escHtml(name)}${screens.length > 2 ? `<button type="button" data-ma-del-screen="${idx}" aria-label="Remove ${escHtml(name)}">×</button>` : ""}</span>`
      )
      .join("");
    wrap.querySelectorAll("[data-ma-del-screen]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = Number(b.getAttribute("data-ma-del-screen"));
        screens.splice(i, 1);
        if (activeScreenIdx >= screens.length) activeScreenIdx = 0;
        renderScreensList();
        renderPhone();
      });
    });
  }

  function renderPhone() {
    const c = readCfg();
    const preset = PRESETS[c.tpl] || PRESETS.store;
    const dark = c.feats.includes("dark");
    const curScreen = screens[activeScreenIdx] || screens[0] || "Home";

    const status = document.getElementById("ma-prev-status");
    const head = document.getElementById("ma-prev-header");
    const title = document.getElementById("ma-prev-title");
    const sub = document.getElementById("ma-prev-sub");
    const body = document.getElementById("ma-prev-body");
    const nav = document.getElementById("ma-prev-nav");
    const screenEl = document.getElementById("ma-prev-screen");
    const radVal = document.getElementById("ma-radius-val");

    if (radVal) radVal.textContent = String(c.radius);
    if (status) status.style.background = c.bannerStyle === "midnight" ? "#050e1c" : c.color;
    if (head) {
      const bg =
        c.bannerStyle === "solid"
          ? c.color
          : c.bannerStyle === "midnight"
          ? "#050e1c"
          : c.bannerStyle === "aurora"
          ? `linear-gradient(135deg, #0b2545 0%, ${c.color} 45%, ${c.color2} 78%, #38bdf8 100%)`
          : `linear-gradient(135deg, ${c.color} 0%, ${c.color2} 100%)`;
      head.style.background = bg;
      head.style.textAlign = c.headerStyle === "centered" ? "center" : "left";
      head.style.padding = c.headerStyle === "compact" ? "10px 14px" : "16px 14px";
    }
    if (title) title.innerHTML = `<span style="display:inline-flex;align-items:center;gap:7px;vertical-align:middle;">${renderAppIcon(c.logoEmoji)}<span>${escHtml(c.name)}</span></span>`;
    if (sub) sub.textContent = `${curScreen} · ${c.tagline}`;
    if (screenEl) {
      screenEl.style.background = dark ? "#071120" : "#f8fafc";
      screenEl.style.fontFamily = `'${c.font}', system-ui, sans-serif`;
    }

    const cards = preset.cards[curScreen] || [
      [`${curScreen} Overview`, `Interactive ${curScreen.toLowerCase()} screen ready inside ${c.name}.`],
      ["Quick Action", `Synced features: ${c.feats.slice(0, 3).join(", ") || "Core Shell"}.`]
    ];

    const isGrid = c.layout === "grid";
    const cardStyle = `border-radius:${c.radius}px;${dark ? "background:#0f2542;border-color:#26456c;color:#f0f9ff;" : ""}`;

    if (body) {
      body.style.display = isGrid ? "grid" : "flex";
      body.style.gridTemplateColumns = isGrid ? "repeat(2, minmax(0, 1fr))" : "";
      body.style.flexDirection = isGrid ? "" : "column";
      body.style.gap = "8px";
      const greetHtml =
        activeScreenIdx === 0 && c.greeting
          ? `<div class="ku-phone-card" style="grid-column:${isGrid ? "1 / -1" : "auto"};border-left:3px solid ${c.color2};${cardStyle}"><strong style="${dark ? "color:#ffffff!important;" : ""}">${escHtml(c.greeting)}</strong><span>Live URL: khatuuniversal.in/apps/${escHtml(c.webSlug)}</span></div>`
          : "";
      body.innerHTML =
        greetHtml +
        cards
          .map(
            ([t, d]) =>
              `<div class="ku-phone-card" style="${cardStyle}"><strong style="${dark ? "color:#ffffff!important;" : ""}">${escHtml(t)}</strong><span>${escHtml(d)}</span></div>`
          )
          .join("") +
        `<div class="ku-phone-card" style="grid-column:${isGrid ? "1 / -1" : "auto"};border-left:3px solid ${c.color};${cardStyle}"><strong style="${dark ? "color:#7dd3fc!important;" : ""}">Android ${c.tgtSdk === "35" ? "15" : "14"} Build</strong><span>${escHtml(c.pkg)} · v${escHtml(c.version)} (${c.signMode})</span></div>`;
    }

    if (nav) {
      nav.style.background = dark ? "#0b1c33" : "#ffffff";
      nav.style.borderTopColor = dark ? "#1e3a5f" : "#e2e8f0";
      nav.innerHTML = screens
        .slice(0, 5)
        .map(
          (t, i) =>
            `<button type="button" class="ma-phone-nav-btn" data-ma-tab="${i}" style="border-radius:${Math.min(18, c.radius)}px;color:${i === activeScreenIdx ? c.color : dark ? "#cbd5e1" : "#475569"};${i === activeScreenIdx ? `background:${c.color}1f;` : ""}">${escHtml(t)}</button>`
        )
        .join("");
      nav.querySelectorAll("[data-ma-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeScreenIdx = Number(btn.getAttribute("data-ma-tab")) || 0;
          renderPhone();
        });
      });
    }
  }

  function runBuildPopup(modeTitle, subText, onComplete) {
    const modal = document.getElementById("ma-build-modal");
    const titleEl = document.getElementById("ma-build-title");
    const subEl = document.getElementById("ma-build-sub");
    const fill = document.getElementById("ma-build-fill");
    const steps = Array.from(document.querySelectorAll("#ma-build-steps [data-ms]"));
    const doneActions = document.getElementById("ma-build-done-actions");
    if (!modal) { if (onComplete) onComplete(); return; }

    if (titleEl) titleEl.textContent = modeTitle;
    if (subEl) subEl.textContent = subText;
    if (fill) fill.style.width = "8%";
    if (doneActions) doneActions.style.display = "none";
    steps.forEach((s) => (s.className = ""));
    modal.classList.add("open");

    const timings = [
      { ms: 260, pct: 22, idx: 0 },
      { ms: 580, pct: 46, idx: 1 },
      { ms: 940, pct: 72, idx: 2 },
      { ms: 1280, pct: 90, idx: 3 },
      { ms: 1620, pct: 100, idx: 4 }
    ];
    timings.forEach((step) => {
      setTimeout(() => {
        if (fill) fill.style.width = step.pct + "%";
        steps.forEach((el, i) => {
          if (i < step.idx) el.className = "done";
          else if (i === step.idx) el.className = step.idx === 4 ? "done" : "active";
          else el.className = "";
        });
        if (step.idx === 4) {
          if (titleEl) titleEl.textContent = "App Build Ready!";
          if (doneActions) doneActions.style.display = "flex";
          const badge = document.getElementById("ma-ready-badge");
          if (badge) badge.textContent = "Built & Ready";
          if (onComplete) onComplete();
        }
      }, step.ms);
    });
  }

  function publishDraftToKhatuStore() {
    const c = readCfg();
    const preset = PRESETS[c.tpl] || PRESETS.store;
    if (typeof window.goToPage === "function") window.goToPage("store");
    setTimeout(() => {
      document.getElementById("ks-open-easy-btn")?.click();
      setTimeout(() => {
        const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
        set("kse-name", c.name);
        set("kse-cat", preset.cat);
        set("kse-desc", `${c.name} — ${c.tagline}. Screens: ${c.screens.join(", ")}.`);
        set("kse-disclaimer", `Official ${c.name} release built with KHATU UNIVERSAL Mobile App Studio. Safe for users.`);
        toast("Draft ready — select your .apk or .aab file to submit!");
      }, 140);
    }, 240);
  }

  function renderOsGuide() {
    const wrap = document.getElementById("ku-os-steps");
    const badge = document.getElementById("ku-os-prog-badge");
    if (!wrap) return;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(OS_KEY) || "{}"); } catch (_) {}

    const doneCount = OS_STEPS.filter((_, i) => Boolean(saved[i])).length;
    if (badge) badge.textContent = `${doneCount} / ${OS_STEPS.length} Steps Done`;

    wrap.innerHTML = OS_STEPS.map(
      (st, i) => `<div class="ku-os-step">
        <div class="ku-os-step-head">
          <label><input type="checkbox" data-os-step="${i}" ${saved[i] ? "checked" : ""}><span>${escHtml(st.title)}</span></label>
        </div>
        <p>${escHtml(st.desc)}</p>
        <div class="ku-os-cmd-row"><code>${escHtml(st.cmd)}</code><button type="button" data-os-copy="${i}">Copy</button></div>
      </div>`
    ).join("");

    wrap.querySelectorAll("[data-os-step]").forEach((cb) => {
      cb.addEventListener("change", () => {
        const idx = cb.getAttribute("data-os-step");
        saved[idx] = cb.checked;
        const s = JSON.stringify(saved);
        try { localStorage.setItem(OS_KEY, s); } catch (_) {}
        try { if (typeof window.kuSyncWorkspaceKey === "function") window.kuSyncWorkspaceKey(OS_KEY, s); } catch (_) {}
        const cnt = OS_STEPS.filter((_, i) => Boolean(saved[i])).length;
        if (badge) badge.textContent = `${cnt} / ${OS_STEPS.length} Steps Done`;
      });
    });

    wrap.querySelectorAll("[data-os-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const st = OS_STEPS[Number(btn.getAttribute("data-os-copy"))];
        if (!st) return;
        try {
          await navigator.clipboard.writeText(st.cmd);
          btn.textContent = "Copied!";
          setTimeout(() => (btn.textContent = "Copy"), 1200);
        } catch (_) {}
      });
    });
  }

  function saveDraft() {
    const s = JSON.stringify(readCfg());
    try { localStorage.setItem(BP_KEY, s); } catch (_) {}
    try { if (typeof window.kuSyncWorkspaceKey === "function") window.kuSyncWorkspaceKey(BP_KEY, s); } catch (_) {}
    toast("App draft saved!");
  }

  function loadDraft() {
    try {
      const d = JSON.parse(localStorage.getItem(BP_KEY) || "null");
      if (!d) return;
      const set = (id, v) => { const el = document.getElementById(id); if (el && v != null) el.value = v; };
      set("ma-name", d.name);
      set("ma-tagline", d.tagline);
      set("ma-pkg", d.pkg);
      set("ma-tpl", d.tpl);
      set("ma-color", d.color);
      set("ma-color2", d.color2);
      set("ma-logo-emoji", d.logoEmoji);
      set("ma-banner-style", d.bannerStyle);
      set("ma-header-style", d.headerStyle);
      set("ma-font", d.font);
      set("ma-layout", d.layout);
      set("ma-radius", d.radius);
      set("ma-greeting", d.greeting);
      set("ma-web-slug", d.webSlug);
      set("ma-ver", d.version);
      set("ma-vcode", d.vcode);
      set("ma-minsdk", d.minSdk);
      set("ma-tgtsdk", d.tgtSdk);
      set("ma-sign", d.signMode);
      if (Array.isArray(d.screens) && d.screens.length >= 2) screens = d.screens.slice(0, 6);
      if (Array.isArray(d.feats)) {
        document.querySelectorAll("[data-ma-feat]").forEach((cb) => {
          cb.checked = d.feats.includes(cb.getAttribute("data-ma-feat"));
        });
      }
    } catch (_) {}
  }

  let lastPublishedUrl = "";

  function renderPublishedList(apps) {
    const wrap = document.getElementById("ma-pub-list");
    if (!wrap) return;
    if (!Array.isArray(apps) || !apps.length) {
      wrap.innerHTML = "";
      return;
    }
    wrap.innerHTML = apps
      .slice(0, 6)
      .map((a) => {
        const href = apiUrl("/apps/" + encodeURIComponent(a.slug));
        return `<div class="ma-pub-item">
          <span style="display:inline-flex;align-items:center;gap:6px;">${renderAppIcon(a.logoEmoji)}<strong>${escHtml(a.appName)}</strong> · <code>khatuuniversal.in/apps/${escHtml(a.slug)}</code></span>
          <a href="${escHtml(href)}" target="_blank" rel="noopener noreferrer" style="color:var(--ku-glacier);font-weight:800;text-decoration:none;">Open ↗</a>
        </div>`;
      })
      .join("");
  }

  async function refreshPublishedApps() {
    try {
      const r = await fetch(apiUrl("/api/web-apps"));
      if (r.ok) {
        const d = await r.json();
        if (d && d.ok && Array.isArray(d.apps)) renderPublishedList(d.apps);
      }
    } catch (_) {}
  }

  async function publishWebApp() {
    const c = readCfg();
    const btn = document.getElementById("ma-publish-web-btn");
    const status = document.getElementById("ma-pub-status");
    const openLink = document.getElementById("ma-open-live-web");
    const copyBtn = document.getElementById("ma-copy-live-web");
    const slugEl = document.getElementById("ma-web-slug");
    const cleanSlug = slugify(c.webSlug);
    if (slugEl) slugEl.value = cleanSlug;

    if (cleanSlug.length < 3) {
      toast("App slug must be at least 3 characters.");
      return;
    }
    if (btn) { btn.disabled = true; btn.textContent = "Publishing..."; }
    try {
      const res = await fetch(apiUrl("/api/web-apps"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: cleanSlug,
          appName: c.name,
          tagline: c.tagline,
          themeColor: c.color,
          accentColor: c.color2,
          bannerStyle: c.bannerStyle,
          headerStyle: c.headerStyle,
          cardRadius: c.radius,
          fontFamily: c.font,
          layoutMode: c.layout,
          logoEmoji: c.logoEmoji,
          greeting: c.greeting,
          screens: c.screens,
          features: c.feats
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok || !data.app) {
        if (status) status.textContent = data.detail || "Could not publish app. Check name & slug.";
        toast(data.detail || "Publish failed.");
        return;
      }
      const appRec = data.app;
      lastPublishedUrl = appRec.publishedUrl || ("https://www.khatuuniversal.in/apps/" + appRec.slug);
      const chromeHref = apiUrl("/apps/" + appRec.slug);
      if (openLink) {
        openLink.href = chromeHref;
        openLink.style.display = "inline-flex";
      }
      if (copyBtn) copyBtn.style.display = "inline-flex";
      if (status) {
        status.innerHTML = `Live now on <strong>${escHtml(lastPublishedUrl)}</strong> — ready to open smoothly in Google Chrome!`;
      }
      saveDraft();
      refreshPublishedApps();
      toast("Published live on khatuuniversal.in!");
    } catch (_) {
      if (status) status.textContent = "Network error while publishing. Please try again.";
      toast("Network error publishing web app.");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Publish Live on Web"; }
    }
  }

  function applyTopic(topicText) {
    const gen = inferFromTopic(topicText);
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    set("ma-name", gen.name);
    set("ma-tagline", gen.tagline);
    set("ma-pkg", gen.pkg);
    set("ma-tpl", gen.tpl);
    set("ma-color", gen.color);
    set("ma-web-slug", slugify(gen.name));
    screens = [...gen.screens];
    activeScreenIdx = 0;
    document.querySelectorAll("[data-ma-feat]").forEach((cb) => {
      cb.checked = gen.feats.includes(cb.getAttribute("data-ma-feat"));
    });
    runBuildPopup(
      "Generating App From Your Topic...",
      `Building "${gen.name}" screens, navigation, permissions & APK blueprint...`,
      () => {
        renderScreensList();
        renderPhone();
        saveDraft();
      }
    );
  }

  function init() {
    if (!document.getElementById("page-mobile-studio")) return;
    loadDraft();

    [
      "ma-name", "ma-tagline", "ma-pkg", "ma-tpl", "ma-color", "ma-color2",
      "ma-logo-emoji", "ma-banner-style", "ma-header-style", "ma-font",
      "ma-layout", "ma-radius", "ma-greeting", "ma-web-slug",
      "ma-ver", "ma-vcode", "ma-minsdk", "ma-tgtsdk", "ma-sign"
    ].forEach((id) => {
      document.getElementById(id)?.addEventListener("input", renderPhone);
      document.getElementById(id)?.addEventListener("change", renderPhone);
    });
    document.querySelectorAll("[data-ma-feat]").forEach((cb) => cb.addEventListener("change", renderPhone));

    document.getElementById("ma-publish-web-btn")?.addEventListener("click", publishWebApp);
    document.getElementById("ma-copy-live-web")?.addEventListener("click", async () => {
      const target = lastPublishedUrl || ("https://www.khatuuniversal.in/apps/" + readCfg().webSlug);
      try {
        await navigator.clipboard.writeText(target);
        toast("Copied " + target);
      } catch (_) {
        toast(target);
      }
    });

    document.getElementById("ma-create-app-btn")?.addEventListener("click", () => {
      const val = (document.getElementById("ma-topic-input")?.value || "").trim();
      if (!val) {
        toast("Enter an app topic first (e.g., Grocery Store App)!");
        document.getElementById("ma-topic-input")?.focus();
        return;
      }
      applyTopic(val);
    });

    document.querySelectorAll("[data-ma-topic]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const topic = chip.getAttribute("data-ma-topic") || "";
        const inp = document.getElementById("ma-topic-input");
        if (inp) inp.value = topic;
        applyTopic(topic);
      });
    });

    document.getElementById("ma-add-screen-btn")?.addEventListener("click", () => {
      const inp = document.getElementById("ma-new-screen");
      const name = (inp?.value || "").trim().slice(0, 14);
      if (!name) return;
      if (screens.length >= 5) {
        toast("Max 5 bottom-nav screens for clean mobile UX.");
        return;
      }
      screens.push(name);
      if (inp) inp.value = "";
      renderScreensList();
      renderPhone();
    });

    document.getElementById("ma-build-apk-btn")?.addEventListener("click", () => {
      const c = readCfg();
      runBuildPopup(
        "Building APK Project Package...",
        `Compiling blueprint for ${c.name} (API ${c.tgtSdk}, ${c.signMode})...`,
        () => saveDraft()
      );
    });
    document.getElementById("ma-dl-bundle-btn")?.addEventListener("click", downloadBundle);
    document.getElementById("ma-modal-dl-btn")?.addEventListener("click", downloadBundle);
    document.getElementById("ma-modal-close-btn")?.addEventListener("click", () => {
      document.getElementById("ma-build-modal")?.classList.remove("open");
    });
    document.getElementById("ma-modal-store-btn")?.addEventListener("click", () => {
      document.getElementById("ma-build-modal")?.classList.remove("open");
      publishDraftToKhatuStore();
    });
    document.getElementById("ma-publish-store")?.addEventListener("click", publishDraftToKhatuStore);
    document.getElementById("ma-save-bp")?.addEventListener("click", saveDraft);

    document.getElementById("ma-request-apk")?.addEventListener("click", () => {
      const c = readCfg();
      if (typeof window.goToPage === "function") window.goToPage("contact");
      setTimeout(() => {
        const sel = document.getElementById("cf-topic");
        const msg = document.getElementById("cf-msg");
        if (sel) sel.value = "Mobile App";
        if (msg) {
          msg.value = `Signed APK Build Request\nApp Name: ${c.name}\nPackage: ${c.pkg}\nVersion: ${c.version} (${c.vcode})\nSDK: ${c.minSdk} -> ${c.tgtSdk} (${c.signMode})\nScreens: ${c.screens.join(", ")}\nFeatures: ${c.feats.join(", ")}\nTagline: ${c.tagline}`;
          msg.focus();
        }
      }, 250);
    });

    renderScreensList();
    renderPhone();
    renderOsGuide();
    refreshPublishedApps();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
