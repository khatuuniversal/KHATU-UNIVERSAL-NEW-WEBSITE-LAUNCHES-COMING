/* KHATU UNIVERSAL — Smart Mobile App Development Studio (Pre-Packed ZIP Bundle, Topic-to-App, Build Popup, Store Bridge & Custom Android OS Guide) */
(function () {
  "use strict";

  const BP_KEY = "ku_mobile_app_blueprint_v2";
  const OS_KEY = "ku_custom_android_os_steps_v1";

  let screens = ["Home", "Catalog", "Orders", "Profile"];
  let activeScreenIdx = 0;
  let buildTimers = [];
  let slugTouched = false;
  let pkgTouched = false;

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
        Notes: [["My Study Notes", "Create, search & export notes cleanly."], ["Saved Formulas", "Quick offline revision sheets."]],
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
        Settings: [["Backup & Sync", "Keep your notes and drafts safe."], ["Theme", "Switch Arctic Light & Midnight Dark."]]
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
        About: [["Official Info", "Verified publisher details & links."], ["Contact", "Reach the team via Customer Support."]]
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

  function safePkgFromName(name) {
    const part = slugify(name).replace(/-/g, "").slice(0, 24) || "smartapp";
    return "in.khatuuniversal." + (/^[0-9]/.test(part) ? "app" + part : part);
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

  function buildIconSvgFile(c) {
    const inner = renderAppIcon(c.logoEmoji)
      .replace('width="18" height="18"', 'width="240" height="240" x="136" y="136"')
      .replace(/currentColor/g, "#FFFFFF");
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${escHtml(c.color)}"/>
      <stop offset="100%" stop-color="${escHtml(c.color2)}"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="url(#bg)"/>
  ${inner}
</svg>
`;
  }

  function apiUrl(p) {
    return typeof window.kuApiUrl === "function" ? window.kuApiUrl(p) : p;
  }

  function readCfg() {
    const name = (document.getElementById("ma-name")?.value || "Khatu Smart App").trim();
    const tagline = (document.getElementById("ma-tagline")?.value || "Fast, modern & built with KHATU UNIVERSAL").trim();
    const pkg = (document.getElementById("ma-pkg")?.value || safePkgFromName(name)).trim();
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
    const version = (document.getElementById("ma-ver")?.value || "1.0.0").trim() || "1.0.0";
    const vcode = Math.max(1, Math.floor(Number(document.getElementById("ma-vcode")?.value || 1) || 1));
    const signMode = document.getElementById("ma-sign")?.value || "release";
    const feats = Array.from(document.querySelectorAll("[data-ma-feat]:checked")).map((el) => el.getAttribute("data-ma-feat"));
    const cleanScreens = screens.filter(Boolean).slice(0, 5);
    return {
      name, tagline, pkg, tpl, color, color2, logoEmoji, bannerStyle, headerStyle,
      font, layout, radius, greeting, webSlug, version, vcode, signMode, feats,
      screens: cleanScreens.length >= 2 ? cleanScreens : ["Home", "Profile"]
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
      pkg: safePkgFromName(shortName),
      tpl: tplKey,
      color: customColor,
      screens: [...preset.screens],
      feats: [...preset.feats]
    };
  }

  function permissionList(c) {
    return [
      "android.permission.INTERNET",
      c.feats.includes("push") ? "android.permission.POST_NOTIFICATIONS" : "",
      c.feats.includes("camera") ? "android.permission.CAMERA" : "",
      c.feats.includes("location") ? "android.permission.ACCESS_FINE_LOCATION" : "",
      c.feats.includes("biometric") ? "android.permission.USE_BIOMETRIC" : ""
    ].filter(Boolean);
  }

  function buildStandaloneAppHtml(c) {
    const preset = PRESETS[c.tpl] || PRESETS.store;
    const dark = c.feats.includes("dark");
    const bannerBg =
      c.bannerStyle === "solid"
        ? c.color
        : c.bannerStyle === "midnight"
        ? "#050e1c"
        : c.bannerStyle === "aurora"
        ? `linear-gradient(135deg, #0b2545 0%, ${c.color} 45%, ${c.color2} 78%, #38bdf8 100%)`
        : `linear-gradient(135deg, ${c.color} 0%, ${c.color2} 100%)`;
    const screenData = {};
    c.screens.forEach((s) => {
      screenData[s] = preset.cards[s] || [
        [`${s} Overview`, `Interactive ${s.toLowerCase()} section ready inside ${c.name}.`],
        ["Quick Action", `Active features: ${c.feats.slice(0, 3).join(", ") || "Core App"}.`]
      ];
    });
    const safeJson = JSON.stringify({
      name: c.name,
      tagline: c.tagline,
      greeting: c.greeting,
      screens: c.screens,
      cards: screenData,
      color: c.color,
      color2: c.color2,
      layout: c.layout,
      radius: c.radius,
      dark,
      liveUrl: `https://www.khatuuniversal.in/apps/${c.webSlug}`
    }).replace(/</g, "\\u003c");

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="theme-color" content="${escHtml(c.color)}">
  <title>${escHtml(c.name)}</title>
  <link rel="manifest" href="./manifest.json">
  <link rel="icon" href="./icon.svg" type="image/svg+xml">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: '${escHtml(c.font)}', system-ui, -apple-system, sans-serif;
      background: ${dark ? "#071120" : "#f8fafc"};
      color: ${dark ? "#f0f9ff" : "#0f172a"};
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
    }
    .app-header {
      background: ${bannerBg};
      color: #fff;
      padding: ${c.headerStyle === "compact" ? "14px 18px" : "24px 20px 20px"};
      text-align: ${c.headerStyle === "centered" ? "center" : "left"};
      box-shadow: 0 6px 20px rgba(15, 23, 42, 0.16);
    }
    .app-header-row {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .app-header img { width: 36px; height: 36px; border-radius: 10px; border: 1.5px solid rgba(255,255,255,0.45); }
    .app-header h1 { margin: 0; font-size: 1.25rem; }
    .app-header p { margin: 6px 0 0; font-size: 0.85rem; opacity: 0.92; }
    main {
      flex: 1;
      width: 100%;
      max-width: 720px;
      margin: 0 auto;
      padding: 16px 14px 86px;
      display: ${c.layout === "grid" ? "grid" : "flex"};
      ${c.layout === "grid" ? "grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));" : "flex-direction: column;"}
      gap: 12px;
      align-content: start;
    }
    .card {
      background: ${dark ? "#0f2542" : "#ffffff"};
      border: 1.5px solid ${dark ? "#26456c" : "#cbd5e1"};
      border-radius: ${c.radius}px;
      padding: 14px 16px;
      box-shadow: 0 4px 12px rgba(15,23,42,0.05);
    }
    .card.full { ${c.layout === "grid" ? "grid-column: 1 / -1;" : ""} border-left: 4px solid ${escHtml(c.color2)}; }
    .card h2 { margin: 0 0 4px; font-size: 0.96rem; }
    .card p { margin: 0; font-size: 0.84rem; color: ${dark ? "#cbd5e1" : "#475569"}; line-height: 1.5; }
    nav.bottom-nav {
      position: fixed;
      left: 0; right: 0; bottom: 0;
      display: flex;
      justify-content: space-around;
      gap: 4px;
      padding: 8px 8px calc(8px + env(safe-area-inset-bottom));
      background: ${dark ? "#0b1c33" : "#ffffff"};
      border-top: 1.5px solid ${dark ? "#1e3a5f" : "#e2e8f0"};
    }
    nav.bottom-nav button {
      flex: 1;
      border: 0;
      background: transparent;
      color: ${dark ? "#cbd5e1" : "#475569"};
      font-weight: 700;
      font-size: 0.78rem;
      padding: 9px 6px;
      border-radius: ${Math.min(18, c.radius)}px;
      cursor: pointer;
    }
    nav.bottom-nav button.active {
      color: ${escHtml(c.color)};
      background: ${escHtml(c.color)}1f;
    }
  </style>
</head>
<body>
  <header class="app-header">
    <div class="app-header-row">
      <img src="./icon.svg" alt="${escHtml(c.name)}">
      <h1>${escHtml(c.name)}</h1>
    </div>
    <p id="app-sub">${escHtml(c.tagline)}</p>
  </header>
  <main id="app-body"></main>
  <nav class="bottom-nav" id="app-nav" aria-label="App Navigation"></nav>
  <script>
    (function () {
      var APP = ${safeJson};
      var active = 0;
      var body = document.getElementById("app-body");
      var sub = document.getElementById("app-sub");
      var nav = document.getElementById("app-nav");
      function esc(s) {
        return String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
      }
      function draw() {
        var scr = APP.screens[active] || APP.screens[0];
        sub.textContent = scr + " · " + APP.tagline;
        var html = "";
        if (active === 0 && APP.greeting) {
          html += '<div class="card full"><h2>' + esc(APP.greeting) + '</h2><p>Online URL: ' + esc(APP.liveUrl) + '</p></div>';
        }
        (APP.cards[scr] || []).forEach(function (pair) {
          html += '<div class="card"><h2>' + esc(pair[0]) + '</h2><p>' + esc(pair[1]) + '</p></div>';
        });
        body.innerHTML = html;
        nav.innerHTML = APP.screens.map(function (t, i) {
          return '<button type="button" class="' + (i === active ? 'active' : '') + '" data-i="' + i + '">' + esc(t) + '</button>';
        }).join("");
        nav.querySelectorAll("button").forEach(function (b) {
          b.onclick = function () { active = Number(b.getAttribute("data-i")) || 0; draw(); };
        });
      }
      draw();
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./service-worker.js").catch(function () {});
      }
    })();
  </script>
</body>
</html>
`;
  }

  function buildPrePackedFiles(c) {
    const perms = permissionList(c);
    const liveUrl = `https://www.khatuuniversal.in/apps/${c.webSlug}`;
    const manifestJson = JSON.stringify({
      name: c.name,
      short_name: c.name.slice(0, 12),
      description: c.tagline,
      start_url: "./index.html",
      display: "standalone",
      background_color: c.feats.includes("dark") ? "#071120" : "#f8fafc",
      theme_color: c.color,
      orientation: "portrait",
      icons: [{ src: "./icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any maskable" }]
    }, null, 2);

    const swJs = `const CACHE_NAME = "${slugify(c.name)}-v${c.vcode}";
const PRECACHE = ["./", "./index.html", "./manifest.json", "./icon.svg", "./offline.html"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", (e) => {
  e.respondWith(caches.match(e.request).then((res) => res || fetch(e.request).catch(() => caches.match("./offline.html"))));
});
`;

    const offlineHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Offline — ${escHtml(c.name)}</title>
  <style>body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;padding:24px;text-align:center}.box{max-width:360px;background:#fff;border:1.5px solid #cbd5e1;border-radius:18px;padding:24px}h1{margin:0 0 8px;color:${escHtml(c.color)};font-size:1.3rem}p{margin:0 0 16px;color:#475569;font-size:.9rem}button{background:${escHtml(c.color)};color:#fff;border:0;padding:10px 18px;border-radius:10px;font-weight:700;cursor:pointer}</style>
</head>
<body>
  <div class="box">
    <h1>You are Offline</h1>
    <p>${escHtml(c.name)} works best with an internet connection. Reconnect and tap retry.</p>
    <button onclick="location.reload()">Retry</button>
  </div>
</body>
</html>
`;

    const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="${escHtml(c.pkg)}">
${perms.map((p) => `  <uses-permission android:name="${p}" />`).join("\n")}
  <application android:allowBackup="false" android:usesCleartextTraffic="false" android:label="${escHtml(c.name)}">
    <activity android:name=".MainActivity" android:exported="true">
      <intent-filter>
        <action android:name="android.intent.action.MAIN" />
        <category android:name="android.intent.category.LAUNCHER" />
      </intent-filter>
    </activity>
  </application>
</manifest>
`;

    const gradleKts = `plugins {
  id("com.android.application")
  id("org.jetbrains.kotlin.android")
}
android {
  namespace = "${c.pkg}"
  compileSdk = 35
  defaultConfig {
    applicationId = "${c.pkg}"
    minSdk = 24
    targetSdk = 35
    versionCode = ${c.vcode}
    versionName = "${c.version}"
  }
}
`;

    const mainActivity = `package ${c.pkg}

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
    webView.loadUrl("${liveUrl}")
  }
}
`;

    const appConfigJson = JSON.stringify({
      appName: c.name,
      packageId: c.pkg,
      version: c.version,
      versionCode: c.vcode,
      buildMode: c.signMode,
      category: c.tpl,
      tagline: c.tagline,
      greeting: c.greeting,
      liveUrl,
      theme: {
        primary: c.color,
        accent: c.color2,
        bannerStyle: c.bannerStyle,
        headerStyle: c.headerStyle,
        font: c.font,
        layout: c.layout,
        cardRadius: c.radius,
        darkMode: c.feats.includes("dark")
      },
      screens: c.screens,
      features: c.feats
    }, null, 2);

    const permissionsJson = JSON.stringify({
      policy: "least-privilege",
      permissions: perms
    }, null, 2);

    const readme = `KHATU UNIVERSAL — Pre-Packed Mobile App Bundle
================================================
App Name : ${c.name}
Package  : ${c.pkg}
Version  : ${c.version} (code ${c.vcode})
Mode     : ${c.signMode}
Live URL : ${liveUrl}
Screens  : ${c.screens.join(", ")}
Features : ${c.feats.join(", ") || "Core"}

Included Pre-Packed Files:
- index.html                  (Runnable standalone mobile web app)
- manifest.json               (Installable PWA manifest)
- service-worker.js           (Offline caching engine)
- offline.html                (Custom offline fallback page)
- icon.svg                    (Vector app launcher icon)
- app-config.json             (All branding, theme, screens & settings)
- permissions.json            (Least-privilege permissions list)
- android/AndroidManifest.xml (Pre-configured Android manifest)
- android/build.gradle.kts    (Ready Gradle config)
- android/MainActivity.kt     (WebView launcher pointing to your live app URL)

How to Run Immediately:
1. Extract this ZIP folder.
2. Open index.html in Chrome/Edge (or host the folder on any web server for full offline PWA install).
3. Want an installable signed .apk on Khatu Store? Click "Request Signed APK" or publish under KHATU STORE -> + Publish APK.
`;

    return [
      { name: "index.html", content: buildStandaloneAppHtml(c) },
      { name: "manifest.json", content: manifestJson },
      { name: "service-worker.js", content: swJs },
      { name: "offline.html", content: offlineHtml },
      { name: "icon.svg", content: buildIconSvgFile(c) },
      { name: "app-config.json", content: appConfigJson },
      { name: "permissions.json", content: permissionsJson },
      { name: "android/AndroidManifest.xml", content: androidManifest },
      { name: "android/build.gradle.kts", content: gradleKts },
      { name: "android/MainActivity.kt", content: mainActivity },
      { name: "README.txt", content: readme }
    ];
  }

  // Zero-dependency CRC32 + stored (method 0) ZIP builder
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function buildZipBlob(files) {
    const enc = new TextEncoder();
    const locals = [];
    const centrals = [];
    let offset = 0;

    files.forEach((f) => {
      const nameBytes = enc.encode(f.name);
      const dataBytes = enc.encode(f.content);
      const crc = crc32(dataBytes);

      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8 flag
      lv.setUint16(8, 0, true); // stored
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5421, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      locals.push(lh, dataBytes);

      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5421, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);
      centrals.push(ch);

      offset += lh.length + dataBytes.length;
    });

    const cdSize = centrals.reduce((s, b) => s + b.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...locals, ...centrals, eocd], { type: "application/zip" });
  }

  function downloadBundle() {
    const c = readCfg();
    const files = buildPrePackedFiles(c);
    const blob = buildZipBlob(files);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slugify(c.name)}-v${c.version}-prepacked-app.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    toast(`Downloaded pre-packed bundle (${files.length} files inside .ZIP)!`);
  }

  function renderPackedSummary(c) {
    const el = document.getElementById("ma-packed-summary");
    if (!el) return;
    const files = buildPrePackedFiles(c);
    el.innerHTML =
      `<strong style="color:#7dd3fc;display:block;margin-bottom:4px;">Pre-Packed Bundle Contents (${files.length} Ready Files):</strong>` +
      `<div style="display:flex;flex-wrap:wrap;gap:5px;">` +
      files.map((f) => `<span style="padding:2px 7px;border-radius:999px;background:rgba(255,255,255,0.08);border:1px solid rgba(125,211,252,0.28);font-size:0.72rem;">${escHtml(f.name)}</span>`).join("") +
      `</div>`;
    el.style.display = "block";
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
        `<div class="ku-phone-card" style="grid-column:${isGrid ? "1 / -1" : "auto"};border-left:3px solid ${c.color};${cardStyle}"><strong style="${dark ? "color:#7dd3fc!important;" : ""}">Pre-Packed Ready (.ZIP)</strong><span>${escHtml(c.pkg)} · v${escHtml(c.version)} (${c.signMode})</span></div>`;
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

  function clearBuildTimers() {
    while (buildTimers.length) clearTimeout(buildTimers.pop());
  }

  function runBuildPopup(modeTitle, subText, onComplete) {
    const modal = document.getElementById("ma-build-modal");
    const titleEl = document.getElementById("ma-build-title");
    const subEl = document.getElementById("ma-build-sub");
    const fill = document.getElementById("ma-build-fill");
    const steps = Array.from(document.querySelectorAll("#ma-build-steps [data-ms]"));
    const doneActions = document.getElementById("ma-build-done-actions");
    const summaryEl = document.getElementById("ma-packed-summary");
    if (!modal) { if (onComplete) onComplete(); return; }

    clearBuildTimers();
    if (titleEl) titleEl.textContent = modeTitle;
    if (subEl) subEl.textContent = subText;
    if (fill) fill.style.width = "8%";
    if (doneActions) doneActions.style.display = "none";
    if (summaryEl) summaryEl.style.display = "none";
    steps.forEach((s) => (s.className = ""));
    modal.classList.add("open");

    const timings = [
      { ms: 220, pct: 22, idx: 0 },
      { ms: 500, pct: 46, idx: 1 },
      { ms: 820, pct: 72, idx: 2 },
      { ms: 1120, pct: 90, idx: 3 },
      { ms: 1420, pct: 100, idx: 4 }
    ];
    timings.forEach((step) => {
      const tid = setTimeout(() => {
        if (fill) fill.style.width = step.pct + "%";
        steps.forEach((el, i) => {
          if (i < step.idx) el.className = "done";
          else if (i === step.idx) el.className = step.idx === 4 ? "done" : "active";
          else el.className = "";
        });
        if (step.idx === 4) {
          if (titleEl) titleEl.textContent = "Pre-Packed App Bundle Ready!";
          renderPackedSummary(readCfg());
          if (doneActions) doneActions.style.display = "flex";
          const badge = document.getElementById("ma-ready-badge");
          if (badge) badge.textContent = "Pre-Packed & Ready";
          if (onComplete) onComplete();
        }
      }, step.ms);
      buildTimers.push(tid);
    });
  }

  function closeBuildModal() {
    clearBuildTimers();
    document.getElementById("ma-build-modal")?.classList.remove("open");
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
      set("ma-sign", d.signMode);
      if (Array.isArray(d.screens)) {
        const clean = d.screens.map((s) => String(s || "").trim().slice(0, 14)).filter(Boolean).slice(0, 5);
        if (clean.length >= 2) screens = clean;
      }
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
    if (status) status.textContent = "Publishing your app to khatuuniversal.in...";
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 18000) : null;
    try {
      const res = await fetch(apiUrl("/api/web-apps"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller ? controller.signal : undefined,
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
    } catch (err) {
      const isTimeout = err && err.name === "AbortError";
      if (status) status.textContent = isTimeout
        ? "Server is waking up — please tap Publish again in a few seconds."
        : "Network error while publishing. Please try again.";
      toast(isTimeout ? "Server waking up — retry shortly." : "Network error publishing web app.");
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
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
    slugTouched = false;
    pkgTouched = false;
    screens = [...gen.screens];
    activeScreenIdx = 0;
    document.querySelectorAll("[data-ma-feat]").forEach((cb) => {
      cb.checked = gen.feats.includes(cb.getAttribute("data-ma-feat"));
    });
    renderScreensList();
    renderPhone();
    runBuildPopup(
      "Generating Pre-Packed App...",
      `Building "${gen.name}" UI, icons, offline files, permissions & Android wrapper...`,
      () => saveDraft()
    );
  }

  function addScreen() {
    const inp = document.getElementById("ma-new-screen");
    const name = (inp?.value || "").trim().slice(0, 14);
    if (!name) return;
    if (screens.length >= 5) {
      toast("Max 5 bottom-nav screens for clean mobile UX.");
      return;
    }
    if (screens.some((s) => s.toLowerCase() === name.toLowerCase())) {
      toast(`"${name}" screen already exists.`);
      return;
    }
    screens.push(name);
    if (inp) inp.value = "";
    renderScreensList();
    renderPhone();
  }

  function init() {
    if (!document.getElementById("page-mobile-studio")) return;
    loadDraft();

    const nameEl = document.getElementById("ma-name");
    const slugEl = document.getElementById("ma-web-slug");
    const pkgEl = document.getElementById("ma-pkg");
    slugEl?.addEventListener("input", () => { slugTouched = true; });
    pkgEl?.addEventListener("input", () => { pkgTouched = true; });
    nameEl?.addEventListener("input", () => {
      const n = nameEl.value || "Khatu Smart App";
      if (!slugTouched && slugEl) slugEl.value = slugify(n);
      if (!pkgTouched && pkgEl) pkgEl.value = safePkgFromName(n);
    });

    [
      "ma-name", "ma-tagline", "ma-pkg", "ma-tpl", "ma-color", "ma-color2",
      "ma-logo-emoji", "ma-banner-style", "ma-header-style", "ma-font",
      "ma-layout", "ma-radius", "ma-greeting", "ma-web-slug",
      "ma-ver", "ma-vcode", "ma-sign"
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

    const createBtn = document.getElementById("ma-create-app-btn");
    const topicInput = document.getElementById("ma-topic-input");
    const triggerCreate = () => {
      const val = (topicInput?.value || "").trim();
      if (!val) {
        toast("Enter an app topic first (e.g., Grocery Store App)!");
        topicInput?.focus();
        return;
      }
      applyTopic(val);
    };
    createBtn?.addEventListener("click", triggerCreate);
    topicInput?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        triggerCreate();
      }
    });

    document.querySelectorAll("[data-ma-topic]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const topic = chip.getAttribute("data-ma-topic") || "";
        if (topicInput) topicInput.value = topic;
        applyTopic(topic);
      });
    });

    document.getElementById("ma-add-screen-btn")?.addEventListener("click", addScreen);
    document.getElementById("ma-new-screen")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addScreen();
      }
    });

    document.getElementById("ma-build-apk-btn")?.addEventListener("click", () => {
      const c = readCfg();
      runBuildPopup(
        "Building Pre-Packed App Bundle...",
        `Pre-packing ${c.name} v${c.version} (${c.signMode}) with every required file...`,
        () => saveDraft()
      );
    });
    document.getElementById("ma-dl-bundle-btn")?.addEventListener("click", downloadBundle);
    document.getElementById("ma-modal-dl-btn")?.addEventListener("click", downloadBundle);
    document.getElementById("ma-modal-close-btn")?.addEventListener("click", closeBuildModal);
    document.getElementById("ma-build-modal")?.addEventListener("click", (e) => {
      if (e.target && e.target.id === "ma-build-modal") closeBuildModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.getElementById("ma-build-modal")?.classList.contains("open")) {
        closeBuildModal();
      }
    });
    document.getElementById("ma-modal-store-btn")?.addEventListener("click", () => {
      closeBuildModal();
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
        if (sel) sel.value = "KHATU STORE / APK";
        if (msg) {
          msg.value = `Signed APK Build Request\nApp Name: ${c.name}\nPackage: ${c.pkg}\nVersion: ${c.version} (${c.vcode})\nMode: ${c.signMode}\nLive URL: https://www.khatuuniversal.in/apps/${c.webSlug}\nScreens: ${c.screens.join(", ")}\nFeatures: ${c.feats.join(", ")}\nTagline: ${c.tagline}`;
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
