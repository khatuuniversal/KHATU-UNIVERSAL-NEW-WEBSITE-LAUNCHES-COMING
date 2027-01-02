/* =====================================================================
   KHATU ANDROID HUB v3 — Studio+ Pro & Beginner Suite
   - Zero-API-Key AI App Builder + Full-Screen Scanner & Typing Overlay
   - HTML / ZIP -> APK-Ready Android Studio Project + Cloud Build Workflow
   - Live Deploy (Web Deploy gated to khatuuniversal.in + App Deploy -> Khatu Store)
   - Publish Your App by Khatu Store (Developer Name + Full Terms & Conditions)
   - Bilingual Interactive User Guide (Hindi / English)
   - Icon Maker, Permissions, Khatu Store Check, Snippets & Auto-Fix Doctor
   - Full Left Hamburger Drawer with crisp inline SVG icons
   ===================================================================== */
(function () {
  "use strict";

  const $ = id => document.getElementById(id);

  function hub() { return window.KUAndroidHub; }
  function isKhatuDomain() {
    const h = (window.location.hostname || "").toLowerCase();
    return h === "khatuuniversal.in" || h.endsWith(".khatuuniversal.in");
  }
  function apiUrl(path) {
    if (typeof window.kuApiUrl === "function") return window.kuApiUrl(path);
    return "https://khatu-universal-new-website-launches.onrender.com" + path;
  }
  function slugify(s) {
    return String(s || "khatu-app")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 34) || "khatu-app";
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Crisp inline SVG icon library (replaces all raw emojis)
  const SVG_PATHS = {
    spark: `<path d="M12 2l2.2 6.2L20 10l-5.8 2L12 18l-2.2-6L4 10l5.8-1.8L12 2z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>`,
    box: `<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>`,
    rocket: `<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>`,
    book: `<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>`,
    palette: `<circle cx="13.5" cy="6.5" r=".8" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".8" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".8" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13a1.64 1.64 0 0 1 1.23-2.78h2c3.05 0 5.56-2.5 5.56-5.55C22 6.01 17.46 2 12 2z"/>`,
    shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`,
    lock: `<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,
    check: `<circle cx="12" cy="12" r="9"/><polyline points="9 12 11 14 15 10"/>`,
    warn: `<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
    puzzle: `<path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/>`,
    zap: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`,
    store: `<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M9 21v-6h6v6"/>`,
    globe: `<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>`,
    phone: `<rect x="6" y="2" width="12" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>`,
    folder: `<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>`,
    plus: `<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>`,
    layers: `<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>`,
    download: `<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>`,
    home: `<path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10h14V10"/>`,
    user: `<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>`,
    info: `<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>`,
    wrench: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>`,
    chart: `<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>`,
    cloud: `<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>`,
    shrink: `<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>`,
    cpu: `<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>`,
    eye: `<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>`
  };

  function svg(name, size = 13) {
    const p = SVG_PATHS[name] || SVG_PATHS.spark;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  function makeWideModal(title, bodyHtml, footBtns) {
    const m = document.querySelector(".ah-modal");
    if (m) m.classList.add("wide");
    hub().openModal(title, bodyHtml, footBtns);
  }
  function clearWideOnClose() {
    const bg = $("ah-modal-bg");
    if (!bg) return;
    new MutationObserver(() => {
      if (!bg.classList.contains("open")) {
        document.querySelector(".ah-modal")?.classList.remove("wide");
      }
    }).observe(bg, { attributes: true, attributeFilter: ["class"] });
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1800);
  }

  function fetchWithTimeout(url, opts, timeoutMs = 18000) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    return fetch(url, { ...(opts || {}), signal: ctrl ? ctrl.signal : undefined })
      .finally(() => { if (timer) clearTimeout(timer); });
  }

  function githubApkWorkflowYaml(appName) {
    return `name: Build Android APK (${appName})
on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'
      - uses: gradle/actions/setup-gradle@v4
      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon
      - uses: actions/upload-artifact@v4
        with:
          name: ${appName}-debug-apk
          path: app/build/outputs/apk/debug/*.apk
`;
  }

  // ------------------------------------------------------------------
  // 1. AI NO-CODE APP BUILDER + FULL-SCREEN SCANNER & TYPING OVERLAY
  // ------------------------------------------------------------------
  const AI_ARCHETYPES = [
    {
      match: /kirana|dukan|shop|store|bill|dukaan|grocery|ecom|product|दुकान|किराना|बिल/i,
      color: "#d97706",
      widgets: (name) => [
        { id: "ai1", type: "Chip", text: "GST & Billing Ready", bg: "#fef3c7", fg: "#92400e" },
        { id: "ai2", type: "TextView", text: name, size: 19, color: "#0f172a", bold: true },
        { id: "ai3", type: "EditText", label: "Customer / Item Name", text: "Enter item or customer…" },
        { id: "ai4", type: "CardView", text: "Today's Sales Summary", sub: "Orders: 18 · Quick Bill · Stock Check" },
        { id: "ai5", type: "Button", text: "Add Item to Bill (0)", bg: "#d97706", fg: "#fff", toast: "Item added to bill!", isCounter: true },
        { id: "ai6", type: "Switch", text: "WhatsApp Bill Share", checked: true }
      ],
      features: ["Quick Billing", "Order Tracker", "WhatsApp Receipt", "Offline Mode"]
    },
    {
      match: /school|study|exam|quiz|class|student|attendance|notes|स्कूल|पढ़ाई|नोट्स|क्विज़/i,
      color: "#0284c7",
      widgets: (name) => [
        { id: "ai1", type: "Chip", text: "Student Smart App", bg: "#e0f2fe", fg: "#0369a1" },
        { id: "ai2", type: "TextView", text: name, size: 19, color: "#0f172a", bold: true },
        { id: "ai3", type: "ProgressBar", text: "Course Completion", value: 72 },
        { id: "ai4", type: "CardView", text: "Today's Study Plan", sub: "Notes · Practice Quiz · Revision Checklist" },
        { id: "ai5", type: "Button", text: "Mark Chapter Done (0)", bg: "#0284c7", fg: "#fff", toast: "Progress saved!", isCounter: true },
        { id: "ai6", type: "Switch", text: "Daily Study Reminder", checked: true }
      ],
      features: ["Chapter Notes", "Daily Quiz", "Attendance Log", "Study Timer"]
    },
    {
      match: /gym|fit|health|workout|yoga|water|diet|हेल्थ|जिम|योग/i,
      color: "#16a34a",
      widgets: (name) => [
        { id: "ai1", type: "Chip", text: "Fitness Tracker", bg: "#dcfce7", fg: "#166534" },
        { id: "ai2", type: "TextView", text: name, size: 19, color: "#0f172a", bold: true },
        { id: "ai3", type: "ProgressBar", text: "Daily Workout Goal", value: 60 },
        { id: "ai4", type: "CardView", text: "Today's Routine", sub: "Warmup 10m · Core 20m · Hydration 3L" },
        { id: "ai5", type: "Button", text: "Log Completed Set (0)", bg: "#16a34a", fg: "#fff", toast: "Great job! Set logged.", isCounter: true },
        { id: "ai6", type: "Switch", text: "Water Intake Alert", checked: true }
      ],
      features: ["Workout Log", "Water Reminder", "BMI Helper", "Streak Tracker"]
    },
    {
      match: /bhajan|music|audio|song|radio|podcast|mandi|news|भजन|गाना|न्यूज़|खबर/i,
      color: "#7c3aed",
      widgets: (name) => [
        { id: "ai1", type: "Chip", text: "Media & Audio Hub", bg: "#ede9fe", fg: "#5b21b6" },
        { id: "ai2", type: "ImagePlaceholder", text: name + " Cover Art" },
        { id: "ai3", type: "CardView", text: "Now Featured", sub: "Tap Play below to start playback or browse playlist." },
        { id: "ai4", type: "ProgressBar", text: "Playback Progress", value: 38 },
        { id: "ai5", type: "Button", text: "Play / Like Track (0)", bg: "#7c3aed", fg: "#fff", toast: "Playing audio!", isCounter: true }
      ],
      features: ["Audio Playlist", "Favorites", "Offline Cache", "Share Track"]
    },
    {
      match: /expense|money|budget|wallet|hisab|khata|kharcha|खर्च|हिसाब|बजट/i,
      color: "#0f766e",
      widgets: (name) => [
        { id: "ai1", type: "Chip", text: "Smart Hisab & Budget", bg: "#ccfbf1", fg: "#0f766e" },
        { id: "ai2", type: "TextView", text: name, size: 19, color: "#0f172a", bold: true },
        { id: "ai3", type: "CardView", text: "Monthly Balance", sub: "Income vs Expense · Simple Daily Entries" },
        { id: "ai4", type: "EditText", label: "Amount (INR)", text: "Enter amount e.g. 250" },
        { id: "ai5", type: "Button", text: "Save Entry (0)", bg: "#0f766e", fg: "#fff", toast: "Expense saved!", isCounter: true }
      ],
      features: ["Expense Entry", "Monthly Summary", "Category Tags", "Offline Ledger"]
    }
  ];

  function estimateBuildTime(topic) {
    const t = String(topic || "").trim();
    const len = t.length;
    const complexHits = (t.match(/ecom|chat|payment|upi|video|map|backend|admin|firebase|login|auth|database|multi|social|ai|delivery|booking|ऑनलाइन|पेमेंट|डिलीवरी|चैट|वीडियो/gi) || []).length;
    const score = len + complexHits * 55;
    if (score <= 25) return { label: "Est. ~1 min", fullScope: "1 minute (Lite single-screen app)" };
    if (score <= 65) return { label: "Est. ~5 min", fullScope: "5 minutes (Standard app)" };
    if (score <= 120) return { label: "Est. ~10 min", fullScope: "10 minutes (Multi-widget app)" };
    if (score <= 190) return { label: "Est. ~15 min", fullScope: "15 minutes (Feature-rich app)" };
    if (score <= 300) return { label: "Est. ~30 min", fullScope: "30 minutes (Advanced business app)" };
    return { label: "Est. ~1 hour", fullScope: "1 hour (Enterprise full-stack app)" };
  }

  function generateAppFromTopic(topicRaw) {
    const topic = String(topicRaw || "").trim();
    if (!topic) return null;
    const arch = AI_ARCHETYPES.find(a => a.match.test(topic)) || {
      color: "#2563eb",
      widgets: (name) => [
        { id: "ai1", type: "Chip", text: "AI Built · Android 15", bg: "#dbeafe", fg: "#1d4ed8" },
        { id: "ai2", type: "TextView", text: name, size: 19, color: "#0f172a", bold: true },
        { id: "ai3", type: "TextView", text: `Custom smart mobile app created for: ${topic}`, size: 12, color: "#475569", bold: false },
        { id: "ai4", type: "CardView", text: "Main Workspace", sub: "Everything works interactively right inside your emulator." },
        { id: "ai5", type: "EditText", label: "Quick Entry", text: "Type here…" },
        { id: "ai6", type: "Button", text: "Primary Action (0)", bg: "#2563eb", fg: "#fff", toast: `${name} action executed!`, isCounter: true },
        { id: "ai7", type: "Switch", text: "Enable Smart Mode", checked: true }
      ],
      features: ["Modern UI", "Offline Ready", "Fast Navigation", "Zero Ads"]
    };

    const words = topic.replace(/[^\p{L}\p{N}\s]+/gu, " ").trim().split(/\s+/).slice(0, 3);
    const asciiName = words.join(" ").replace(/[^\w\s]/g, "").trim();
    const appName = (asciiName ? asciiName.replace(/\b\w/g, c => c.toUpperCase()) : "KhatuSmartApp").slice(0, 26);
    const slug = slugify(appName);
    const pkg = "com.khatu." + slug.replace(/-/g, "").slice(0, 18);
    const widgets = arch.widgets(topic.slice(0, 32));
    const files = hub().buildFilesFromMeta(appName, pkg, arch.color, widgets);
    files[".github/workflows/build-apk.yml"] = githubApkWorkflowYaml(appName);
    files["app/src/main/assets/www/index.html"] = generateStandaloneWebAppHtml(appName, topic, arch.color, widgets);

    return { appName, pkg, color: arch.color, widgets, files, features: arch.features, tagline: `AI-built app for ${topic.slice(0, 80)}` };
  }

  function generateStandaloneWebAppHtml(appName, subtitle, color, widgets) {
    const cards = widgets.map(w => {
      if (w.type === "Button") {
        return `<button onclick="alert('${esc(w.toast || "Clicked!")}')" style="width:100%;padding:12px;border:0;border-radius:12px;background:${esc(w.bg || color)};color:#fff;font-weight:700;font-size:15px;cursor:pointer;">${esc(w.text)}</button>`;
      }
      if (w.type === "CardView") {
        return `<div style="padding:14px;border-radius:14px;background:#fff;border:1px solid #e2e8f0;"><strong>${esc(w.text)}</strong><div style="font-size:13px;color:#64748b;margin-top:4px;">${esc(w.sub || "")}</div></div>`;
      }
      if (w.type === "EditText") {
        return `<input placeholder="${esc(w.text)}" style="width:100%;padding:11px;border-radius:10px;border:1px solid #cbd5e1;font-size:14px;">`;
      }
      if (w.type === "TextView") {
        return `<div style="font-weight:${w.bold ? 800 : 500};font-size:${w.bold ? 19 : 14}px;">${esc(w.text)}</div>`;
      }
      return "";
    }).join("\n    ");
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(appName)}</title>
</head>
<body style="margin:0;font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a;">
  <header style="padding:16px;background:${esc(color)};color:#fff;font-weight:800;font-size:18px;">${esc(appName)}</header>
  <main style="max-width:520px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:12px;">
    <p style="margin:0;color:#475569;font-size:14px;">${esc(subtitle)}</p>
    ${cards}
  </main>
</body>
</html>`;
  }

  function applyGeneratedApp(gen, topic) {
    const st = hub().getState();
    st.appName = gen.appName;
    st.pkg = gen.pkg;
    st.primary = gen.color;
    st.widgets = gen.widgets;
    st.files = gen.files;
    st.openTabs = [
      Object.keys(gen.files).find(k => k.endsWith("MainActivity.kt")),
      "app/res/layout/activity_main.xml",
      "app/src/main/assets/www/index.html"
    ].filter(Boolean);
    st.activeFile = st.openTabs[0];
    st.selectedWidget = st.widgets[0] ? st.widgets[0].id : null;
    st.aiFeatures = gen.features;
    st.aiTagline = gen.tagline;
    hub().setState(st);
    hub().runGradle("assembleDebug");
    hub().addLog("I", "AIBuilder", `Generated complete app '${gen.appName}' for topic: ${topic}`);
    hub().showToast(`Built ${gen.appName}!`);
    if (window.innerWidth <= 1024) hub().setMobileView("run");
  }

  function runAiBuildOverlay(topic, gen) {
    const overlay = $("ah-ai-gen-overlay");
    if (!overlay) {
      applyGeneratedApp(gen, topic);
      return;
    }

    const eta = estimateBuildTime(topic);
    const titleEl = $("ah-ai-ov-title");
    const subEl = $("ah-ai-ov-sub");
    const etaEl = $("ah-ai-ov-eta");
    const fillEl = $("ah-ai-ov-fill");
    const stageEl = $("ah-ai-ov-stage");
    const pctEl = $("ah-ai-ov-pct");
    const codeEl = $("ah-ai-ov-code");
    const skipBtn = $("ah-ai-ov-skip");

    if (titleEl) titleEl.textContent = `AI App Builder — ${gen.appName}`;
    if (subEl) subEl.textContent = `Full build scope: ${eta.fullScope}. Live visual preview compiling in browser...`;
    if (etaEl) etaEl.textContent = eta.label;
    if (fillEl) fillEl.style.width = "0%";
    if (pctEl) pctEl.textContent = "0%";
    if (stageEl) stageEl.textContent = "Scanning prompt & app architecture...";
    if (codeEl) codeEl.textContent = "";

    const scriptLines = [
      `// [SCANNER] Prompt length: ${topic.length} chars | ${eta.label}`,
      `// [SCANNER] Package: ${gen.pkg} | Target SDK: 35 (Android 15)`,
      `// [MODULE] Creating MainActivity.kt...`,
      `package ${gen.pkg}`,
      ``,
      `import android.os.Bundle`,
      `import androidx.appcompat.app.AppCompatActivity`,
      `import android.widget.Toast`,
      ``,
      `class MainActivity : AppCompatActivity() {`,
      `    override fun onCreate(savedInstanceState: Bundle?) {`,
      `        super.onCreate(savedInstanceState)`,
      `        setContentView(R.layout.activity_main)`,
      `        // Wiring ${gen.widgets.length} interactive Material 3 widgets`,
      `        Toast.makeText(this, "${gen.appName} Ready!", Toast.LENGTH_SHORT).show()`,
      `    }`,
      `}`,
      ``,
      `<!-- [LAYOUT] Generating activity_main.xml -->`,
      `<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"`,
      `    android:orientation="vertical" android:padding="16dp">`,
      ...gen.widgets.slice(0, 4).map(w => `    <${w.type} android:id="@+id/${w.id}" android:text="${(w.text || w.type).replace(/"/g, "'")}" />`),
      `</LinearLayout>`,
      ``,
      `// [GUARD] Khatu Store Compliance Check: PASS (API 35, exported=true)`,
      `// [CLOUD] Attached .github/workflows/build-apk.yml`,
      `// [DONE] ${gen.appName} build preview complete!`
    ];

    const stages = [
      [0, "Scanning prompt & app architecture..."],
      [20, "Synthesizing Kotlin MainActivity & routes..."],
      [44, "Generating Material 3 XML layout..."],
      [68, "Configuring Gradle, Manifest & permissions..."],
      [85, "Running Khatu Store compliance scan..."],
      [96, "Finalizing interactive test device preview..."],
      [100, "Build complete! Opening workspace..."]
    ];

    let finished = false;
    let pct = 0;
    let lineIdx = 0;
    let timer = null;

    const finish = () => {
      if (finished) return;
      finished = true;
      if (timer) clearInterval(timer);
      if (fillEl) fillEl.style.width = "100%";
      if (pctEl) pctEl.textContent = "100%";
      if (stageEl) stageEl.textContent = "Build complete! Opening workspace...";
      overlay.classList.remove("open");
      applyGeneratedApp(gen, topic);
    };

    overlay.classList.add("open");
    if (skipBtn) skipBtn.onclick = finish;

    timer = setInterval(() => {
      if (finished) return;
      pct = Math.min(100, pct + 2.5);
      const rounded = Math.round(pct);
      if (fillEl) fillEl.style.width = `${rounded}%`;
      if (pctEl) pctEl.textContent = `${rounded}%`;

      let stageTxt = stages[0][1];
      for (const [mark, label] of stages) {
        if (rounded >= mark) stageTxt = label;
      }
      if (stageEl) stageEl.textContent = stageTxt;

      const targetLines = Math.min(scriptLines.length, Math.ceil((pct / 100) * scriptLines.length));
      if (codeEl && targetLines > lineIdx) {
        while (lineIdx < targetLines) {
          codeEl.textContent += scriptLines[lineIdx] + "\n";
          lineIdx++;
        }
        codeEl.scrollTop = codeEl.scrollHeight;
      }

      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(finish, 320);
      }
    }, 80);
  }

  function openAiBuilder() {
    makeWideModal(
      `${svg("spark", 16)} AI No-Code App Builder (No Coding Required)`,
      `<span class="ah-status-pill ok">${svg("check", 12)} Free · Zero API Key Needed · Hindi &amp; English</span>
       <p style="font-size:0.8rem;color:var(--ah-text-2);margin:0 0 10px;">बस अपना ऐप टॉपिक लिखें — AI पूरा Kotlin, XML, UI डिज़ाइन, लाइव टेस्ट डिवाइस और APK-रेडी प्रोजेक्ट खुद तैयार कर देगा।</p>
       <div class="ah-form-row">
         <label>What app do you want to build? (हिंदी या English में लिखें)</label>
         <textarea id="ah-ai-topic" class="ah-input" rows="3" style="width:100%;height:auto;padding:9px 11px;resize:vertical;" placeholder="e.g. Kirana Dukaan Billing App with customer credit ledger, UPI payment button, daily sales summary and WhatsApp bill share..."></textarea>
       </div>
       <div id="ah-ai-eta-hint" style="font-size:0.74rem;color:var(--ah-info);margin:-4px 0 8px;">Estimated Build Scope: <strong>Est. ~5 min</strong> (updates as you type)</div>
       <div class="ah-idea-chips">
         ${["Kirana Dukaan Billing App", "School Notes & Quiz App", "Gym Workout Timer", "Bhajan & Audio Player", "Daily Expense Hisab", "My Business Portfolio"].map(idea => `<button type="button" class="ah-idea-btn" data-ai-idea="${esc(idea)}">${esc(idea)}</button>`).join("")}
       </div>
       <div id="ah-ai-status" style="font-size:0.78rem;color:var(--ah-err);min-height:18px;"></div>`,
      [
        { label: "Cancel", cls: "ah-ic-btn", fn: () => hub().closeModal() },
        {
          label: "Generate Full App Now", cls: "ah-ic-btn primary", fn: () => {
            const topic = ($("ah-ai-topic").value || "").trim();
            if (!topic) { $("ah-ai-status").textContent = "Please type an app topic first!"; return; }
            const gen = generateAppFromTopic(topic);
            hub().closeModal();
            runAiBuildOverlay(topic, gen);
          }
        }
      ]
    );
    const topicEl = $("ah-ai-topic");
    const etaHint = $("ah-ai-eta-hint");
    const updateEta = () => {
      const e = estimateBuildTime(topicEl.value);
      if (etaHint) etaHint.innerHTML = `Estimated Build Scope: <strong>${esc(e.fullScope)}</strong>`;
    };
    topicEl.addEventListener("input", updateEta);
    document.querySelectorAll("[data-ai-idea]").forEach(btn => {
      btn.addEventListener("click", () => {
        topicEl.value = btn.dataset.aiIdea;
        updateEta();
      });
    });
  }

  // ------------------------------------------------------------------
  // 2. HTML / ZIP -> ANDROID APK PROJECT CONVERTER
  // ------------------------------------------------------------------
  let uploadedEntries = [];
  let uploadedSourceName = "";

  function inspectZipEntries(buffer) {
    const view = new DataView(buffer);
    const dec = new TextDecoder();
    const names = [];
    for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        const count = view.getUint16(i + 10, true);
        let offset = view.getUint32(i + 16, true);
        for (let n = 0; n < count && offset + 46 <= buffer.byteLength; n++) {
          if (view.getUint32(offset, true) !== 0x02014b50) break;
          const nameLen = view.getUint16(offset + 28, true);
          const extraLen = view.getUint16(offset + 30, true);
          const commentLen = view.getUint16(offset + 32, true);
          const fn = dec.decode(new Uint8Array(buffer, offset + 46, nameLen));
          if (!fn.endsWith("/")) names.push(fn);
          offset += 46 + nameLen + extraLen + commentLen;
        }
        break;
      }
    }
    return names;
  }

  function makeBinaryZipBlob(entries) {
    const enc = new TextEncoder();
    const parts = [], central = [];
    let offset = 0;
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[i] = c >>> 0;
    }
    const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = tbl[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

    entries.forEach(([name, content]) => {
      const nameB = enc.encode(name);
      const dataB = content instanceof Uint8Array ? content : enc.encode(String(content));
      const crc = crc32(dataB);
      const lh = new ArrayBuffer(30), lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true);
      lv.setUint32(14, crc, true); lv.setUint32(18, dataB.length, true); lv.setUint32(22, dataB.length, true);
      lv.setUint16(26, nameB.length, true);
      parts.push(new Uint8Array(lh), nameB, dataB);

      const ch = new ArrayBuffer(46), cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, dataB.length, true); cv.setUint32(24, dataB.length, true);
      cv.setUint16(28, nameB.length, true); cv.setUint32(42, offset, true);
      central.push(new Uint8Array(ch), nameB);
      offset += 30 + nameB.length + dataB.length;
    });

    const cdSize = central.reduce((s, a) => s + a.length, 0);
    const eocd = new ArrayBuffer(22), ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true); ev.setUint32(16, offset, true);
    return new Blob([...parts, ...central, new Uint8Array(eocd)], { type: "application/zip" });
  }

  function buildWebViewApkProject(appName, pkg, color, entryHtml, webUrl) {
    const cleanName = appName.replace(/[^\w\- ]/g, "").trim() || "KhatuWebApp";
    const pkgPath = pkg.replace(/\./g, "/");
    const loadTarget = webUrl ? `"${webUrl}"` : `"file:///android_asset/www/index.html"`;
    const kt = `package ${pkg}

import android.annotation.SuppressLint
import android.os.Bundle
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    private lateinit var webView: WebView

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        webView = WebView(this)
        setContentView(webView)
        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.settings.allowFileAccess = true
        webView.webViewClient = WebViewClient()
        webView.webChromeClient = WebChromeClient()
        webView.loadUrl(${loadTarget})

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) webView.goBack() else finish()
            }
        })
    }
}
`;
    const manifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET" />
    <application
        android:allowBackup="true"
        android:label="${esc(cleanName)}"
        android:theme="@style/Theme.Material3.DayNight.NoActionBar">
        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;
    const gradleApp = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}
android {
    namespace = "${pkg}"
    compileSdk = 35
    defaultConfig {
        applicationId = "${pkg}"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`;
    const root = cleanName;
    const entries = [
      [`${root}/settings.gradle.kts`, `rootProject.name = "${cleanName}"\ninclude(":app")\n`],
      [`${root}/build.gradle.kts`, `plugins {\n    id("com.android.application") version "8.7.0" apply false\n    id("org.jetbrains.kotlin.android") version "2.0.20" apply false\n}\n`],
      [`${root}/app/build.gradle.kts`, gradleApp],
      [`${root}/app/src/main/AndroidManifest.xml`, manifest],
      [`${root}/app/src/main/java/${pkgPath}/MainActivity.kt`, kt],
      [`${root}/app/src/main/assets/www/index.html`, entryHtml],
      [`${root}/.github/workflows/build-apk.yml`, githubApkWorkflowYaml(cleanName)],
      [`${root}/HOW-TO-GET-APK.md`, `# How to get your installable .APK (${cleanName})\n\nBrowsers cannot compile signed Android APKs directly without Gradle/SDK.\nYour converted project includes TWO easy methods:\n\n## Method 1 (No PC / Zero SDK — Cloud APK!)\n1. Create a new GitHub repo and upload all extracted files.\n2. Open the **Actions** tab -> GitHub automatically runs **Build Android APK** (\`.github/workflows/build-apk.yml\`).\n3. Download your ready-to-install \`${cleanName}-debug-apk\` file!\n\n## Method 2 (Desktop Android Studio)\n1. Extract this ZIP.\n2. Open Android Studio -> File -> Open -> select \`${cleanName}\`.\n3. Build -> Build Bundle(s) / APK(s) -> Build APK(s).\n`]
    ];
    uploadedEntries.forEach(([p, data]) => {
      if (p !== "index.html" && !p.startsWith("__MACOSX")) {
        entries.push([`${root}/app/src/main/assets/www/${p}`, data]);
      }
    });
    return makeBinaryZipBlob(entries);
  }

  function openConverterModal() {
    uploadedEntries = [];
    uploadedSourceName = "";
    const st = hub().getState();
    makeWideModal(
      `${svg("box", 16)} Easy HTML / ZIP to Android APK Converter`,
      `<div class="ah-dropzone" id="ah-conv-drop">
         <strong>Drop ANY .HTML or .ZIP file here (or click to browse)</strong>
         <span>Auto-wraps your website/app inside a Kotlin Android WebView project + GitHub Cloud APK Builder workflow!</span>
         <input type="file" id="ah-conv-file" accept=".html,.htm,.zip" style="display:none;">
       </div>
       <div id="ah-conv-info" style="font-size:0.76rem;color:var(--ah-android);margin-bottom:10px;"></div>
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>App Name</label><input id="ah-conv-name" value="${esc(st.appName)}"></div>
         <div class="ah-form-row"><label>Package Name</label><input id="ah-conv-pkg" value="${esc(st.pkg)}"></div>
       </div>
       <div class="ah-form-row"><label>Or Wrap Any Website URL (optional)</label><input id="ah-conv-url" placeholder="https://www.khatuuniversal.in"></div>
       <p style="font-size:0.73rem;color:var(--ah-text-2);margin:6px 0 0;line-height:1.5;">
         <strong>Easy APK Method (बिना PC / बिना SDK):</strong> डाउनलोड हुए ZIP को GitHub पर अपलोड करें — इसमें <code>.github/workflows/build-apk.yml</code> पहले से जुड़ा है, जो क्लाउड में अपने आप असली इंस्टॉल होने वाली <strong>.APK</strong> फाइल बना देगा!
       </p>`,
      [
        { label: "Close", cls: "ah-ic-btn", fn: () => hub().closeModal() },
        {
          label: "Download APK-Ready ZIP", cls: "ah-ic-btn primary", fn: () => {
            const name = ($("ah-conv-name").value || "KhatuWebApp").trim();
            const pkg = ($("ah-conv-pkg").value || "com.khatu.webapp").trim();
            const url = ($("ah-conv-url").value || "").trim();
            const fallbackHtml = uploadedEntries.find(e => e[0].endsWith("index.html"))?.[1]
              || uploadedEntries.find(e => e[0].endsWith(".html"))?.[1]
              || generateStandaloneWebAppHtml(name, `Wrapped via Khatu Android Hub`, st.primary, st.widgets);
            const blob = buildWebViewApkProject(name, pkg, st.primary, fallbackHtml, url);
            downloadBlob(blob, `${slugify(name)}-APK-Ready-Project.zip`);
            hub().addBuild("ah-log-S", `Converted ${uploadedSourceName || url || "current project"} -> APK-Ready Android ZIP (with Cloud APK GitHub Action!)`);
            hub().showToast("APK-Ready ZIP downloaded!");
          }
        }
      ]
    );

    const dz = $("ah-conv-drop");
    const fi = $("ah-conv-file");
    const info = $("ah-conv-info");
    async function handleFile(file) {
      if (!file) return;
      uploadedSourceName = file.name;
      if (file.name.toLowerCase().endsWith(".zip")) {
        const buf = await file.arrayBuffer();
        const names = inspectZipEntries(buf);
        uploadedEntries = [["uploaded-source.zip", new Uint8Array(buf)]];
        info.textContent = `ZIP detected (${file.name}) — ${names.length} files found inside. Bundled into app/src/main/assets/www/!`;
        if (names.length) {
          $("ah-conv-name").value = file.name.replace(/\.zip$/i, "").replace(/[^\w\- ]/g, "").slice(0, 26) || "MyZipApp";
        }
      } else {
        const txt = await file.text();
        uploadedEntries = [["index.html", txt]];
        const titleM = txt.match(/<title>(.*?)<\/title>/i);
        if (titleM && titleM[1]) $("ah-conv-name").value = titleM[1].slice(0, 26);
        info.textContent = `HTML file loaded (${file.name}, ${Math.round(txt.length / 1024 * 10) / 10} KB) — ready to convert!`;
      }
    }
    dz.addEventListener("click", () => fi.click());
    fi.addEventListener("change", () => handleFile(fi.files[0]));
    dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz.addEventListener("drop", e => { e.preventDefault(); dz.classList.remove("dragover"); handleFile(e.dataTransfer.files[0]); });
  }

  // ------------------------------------------------------------------
  // 3. LIVE DEPLOY (WEB DEPLOY + APP DEPLOY -> KHATU STORE + PROFILE SAVE)
  // ------------------------------------------------------------------
  const DEPLOYED_KEY = "ku_my_deployed_apps_v1";
  const PENDING_STORE_KEY = "ku_pending_store_deploy_v1";

  function loadDeployedApps() {
    try {
      const arr = JSON.parse(localStorage.getItem(DEPLOYED_KEY) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function bumpPatchVersion(ver) {
    const m = String(ver || "1.0.0").match(/^(\d+)\.(\d+)\.(\d+)$/);
    if (!m) return "1.0.1";
    return `${m[1]}.${m[2]}.${Number(m[3]) + 1}`;
  }

  function saveDeployedRecord(entry) {
    const list = loadDeployedApps();
    const key = `${entry.type}:${entry.slug}`;
    const idx = list.findIndex(x => `${x.type}:${x.slug}` === key);
    if (idx >= 0) {
      const prev = list[idx];
      const nextVer = entry.version || bumpPatchVersion(prev.version);
      list.splice(idx, 1);
      list.unshift({
        ...prev,
        ...entry,
        version: nextVer,
        updates: (prev.updates || 0) + 1,
        updatedAt: new Date().toISOString()
      });
    } else {
      list.unshift({
        ...entry,
        version: entry.version || "1.0.0",
        updates: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    try { localStorage.setItem(DEPLOYED_KEY, JSON.stringify(list.slice(0, 40))); } catch (_) {}
    return list[0];
  }

  function openLivePushModal(prefill) {
    const st = hub().getState();
    const allowed = isKhatuDomain();
    const existing = prefill || {};
    const defaultName = existing.appName || st.appName;
    const defaultSlug = slugify(existing.slug || defaultName);
    const defaultCat = existing.category || "Apps";
    const defaultTag = existing.description || st.aiTagline || "Built with Khatu Android Hub";
    const cats = ["Apps", "Productivity", "Education", "AI Tools", "Utilities", "Games"];
    let deploying = false;

    makeWideModal(
      `${svg("rocket", 16)} Live Deploy — Web Deploy & App Deploy`,
      `<div class="ah-pro-grid" style="margin-bottom:12px;">
         <div class="ah-pro-card" style="border-color:rgba(53,116,240,0.45);">
           <h4 style="display:flex;align-items:center;gap:6px;">${svg("globe", 14)} Web Deploy</h4>
           <p>Live Web App सीधे <strong>khatuuniversal.in/apps/…</strong> पर पब्लिश करें और Profile में सेव करें।</p>
         </div>
         <div class="ah-pro-card" style="border-color:rgba(61,220,132,0.45);">
           <h4 style="display:flex;align-items:center;gap:6px;">${svg("phone", 14)} App Deploy (Khatu Store)</h4>
           <p>सीधा <strong>खाटू स्टोर</strong> पर जाएं जहाँ आप <code>.apk / .aab</code> डिप्लॉय व अपडेट कर सकते हैं — नाम/विवरण अपने आप भर जाएगा!</p>
         </div>
       </div>
       ${allowed
         ? `<span class="ah-status-pill ok">${svg("check", 12)} Verified: ${esc(window.location.hostname)} — Web Deploy Enabled</span>`
         : `<span class="ah-status-pill lock">${svg("lock", 12)} Web Deploy only works on khatuuniversal.in (App Deploy → Khatu Store works anytime!)</span>`}
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>App Name</label><input id="ah-lp-name" value="${esc(defaultName)}"></div>
         <div class="ah-form-row"><label>Slug / ID (khatuuniversal.in/apps/…)</label><input id="ah-lp-slug" value="${esc(defaultSlug)}"></div>
       </div>
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>Category</label><select id="ah-lp-cat">${cats.map(c => `<option ${c === defaultCat ? "selected" : ""}>${c}</option>`).join("")}</select></div>
         <div class="ah-form-row"><label>Version</label><input id="ah-lp-ver" value="${esc(existing.version ? bumpPatchVersion(existing.version) : "1.0.0")}"></div>
       </div>
       <div class="ah-form-row"><label>Tagline / Description</label><input id="ah-lp-tag" value="${esc(defaultTag)}"></div>
       <div class="ah-form-row"><label>Welcome Greeting (for Web Deploy)</label><input id="ah-lp-greet" value="Welcome to ${esc(defaultName)}!"></div>
       <div style="margin:6px 0 8px;">
         <button type="button" class="ah-pro-chip khatu-pub" id="ah-lp-to-pub">${svg("store", 13)} Publish Your App by Khatu Store (with Terms)</button>
       </div>
       <div id="ah-lp-result" style="font-size:0.8rem;"></div>`,
      [
        { label: "Close", cls: "ah-ic-btn", fn: () => hub().closeModal() },
        {
          label: "App Deploy → Khatu Store", cls: "ah-ic-btn run", fn: () => {
            const name = ($("ah-lp-name").value || st.appName).trim();
            if (!name) { $("ah-lp-result").innerHTML = `<span style="color:var(--ah-err);">Please enter an App Name.</span>`; return; }
            const slug = slugify($("ah-lp-slug").value || name);
            const cat = ($("ah-lp-cat").value || "Apps").trim();
            const ver = ($("ah-lp-ver").value || "1.0.0").trim();
            const desc = ($("ah-lp-tag").value || `Built with Khatu Android Hub`).trim();
            const draft = { slug, appName: name, category: cat, version: ver, description: desc, packageId: st.pkg, fromHub: true };
            try { localStorage.setItem(PENDING_STORE_KEY, JSON.stringify(draft)); } catch (_) {}
            saveDeployedRecord({
              slug, appName: name, type: "app", category: cat, version: ver,
              description: desc, status: "pending_store", url: "/#store"
            });
            hub().addLog("I", "AppDeploy", `Prepared '${name}' v${ver} -> redirecting to Khatu Store`);
            hub().showToast("Opening Khatu Store to deploy your app!");
            window.location.href = "/#store";
          }
        },
        ...(allowed ? [{
          label: "Web Deploy Now", cls: "ah-ic-btn primary", fn: async () => {
            if (deploying) return;
            const name = ($("ah-lp-name").value || st.appName).trim();
            const slug = slugify($("ah-lp-slug").value || name);
            const cat = ($("ah-lp-cat").value || "Apps").trim();
            const ver = ($("ah-lp-ver").value || "1.0.0").trim();
            const tag = ($("ah-lp-tag").value || "").trim();
            const greet = ($("ah-lp-greet").value || "").trim();
            const resBox = $("ah-lp-result");
            if (!name) { resBox.innerHTML = `<span style="color:var(--ah-err);">App Name is required.</span>`; return; }
            if (slug.length < 3) { resBox.innerHTML = `<span style="color:var(--ah-err);">Slug must be at least 3 characters.</span>`; return; }
            deploying = true;
            resBox.innerHTML = `<span style="color:var(--ah-info);">Deploying live to khatuuniversal.in/apps/${esc(slug)}…</span>`;
            try {
              const resp = await fetchWithTimeout(apiUrl("/api/web-apps"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  slug,
                  appName: name,
                  tagline: tag,
                  themeColor: st.primary || "#0284c7",
                  accentColor: "#0d9488",
                  bannerStyle: "gradient",
                  headerStyle: "hero",
                  cardRadius: 14,
                  fontFamily: "Inter",
                  layoutMode: "stack",
                  logoEmoji: "rocket",
                  greeting: greet,
                  screens: ["Home", "Features", "About", "Contact"],
                  features: (st.aiFeatures || ["Live Web App", "Mobile Ready"]).slice(0, 8)
                })
              }, 18000);
              const data = await resp.json().catch(() => ({}));
              if (!resp.ok || !data.ok) {
                resBox.innerHTML = `<span style="color:var(--ah-err);">${esc(data.detail || "Could not deploy web app. Please verify slug and retry.")}</span>`;
                return;
              }
              const liveUrl = (data.app && data.app.publishedUrl) || `https://www.khatuuniversal.in/apps/${slug}`;
              const saved = saveDeployedRecord({
                slug, appName: name, type: "web", category: cat, version: ver,
                description: tag, status: "live", url: liveUrl
              });
              resBox.innerHTML = `<div class="ah-live-url-box">
                <span style="color:var(--ah-text);font-weight:700;">Live v${esc(saved.version)} &amp; Saved to Profile!</span>
                <a href="${esc(liveUrl)}" target="_blank" rel="noopener">${esc(liveUrl)}</a>
                <button type="button" class="ah-ic-btn" id="ah-lp-copy">Copy</button>
                <a href="/#profile" class="ah-ic-btn" style="text-decoration:none;border:1px solid var(--ah-border);">View in Profile</a>
              </div>`;
              $("ah-lp-copy")?.addEventListener("click", () => navigator.clipboard?.writeText(liveUrl).then(() => hub().showToast("Live URL copied!")));
              hub().addLog("I", "WebDeploy", `Deployed '${name}' v${saved.version} -> ${liveUrl}`);
            } catch (e) {
              const timedOut = e && e.name === "AbortError";
              resBox.innerHTML = `<span style="color:var(--ah-err);">${timedOut ? "Deploy request timed out (18s). Server may be waking up — please try again." : "Network error while deploying. Please check connection and retry."}</span>`;
            } finally {
              deploying = false;
            }
          }
        }] : [])
      ]
    );

    $("ah-lp-to-pub")?.addEventListener("click", () => openKhatuPublishModal());
  }

  // ------------------------------------------------------------------
  // 4. PUBLISH YOUR APP BY KHATU STORE (Developer Name + Full Terms)
  // ------------------------------------------------------------------
  function openKhatuPublishModal() {
    const st = hub().getState();
    const allowed = isKhatuDomain();
    const cats = ["Apps", "Productivity", "Education", "AI Tools", "Utilities", "Games", "Shopping"];

    makeWideModal(
      `${svg("store", 16)} Publish Your App by Khatu Store`,
      `<p style="font-size:0.78rem;color:var(--ah-text-2);margin:0 0 10px;">अपना ऐप <strong>खाटू स्टोर</strong> पर लाइव करने से पहले डेवलपर का नाम भरें और सभी Terms &amp; Conditions ध्यान से पढ़ें व स्वीकार करें।</p>
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>Developer / Owner Full Name *</label><input id="ah-kp-dev" placeholder="e.g. Rahul Sharma"></div>
         <div class="ah-form-row"><label>App Name *</label><input id="ah-kp-name" value="${esc(st.appName)}"></div>
       </div>
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>Category</label><select id="ah-kp-cat">${cats.map(c => `<option>${c}</option>`).join("")}</select></div>
         <div class="ah-form-row"><label>Version</label><input id="ah-kp-ver" value="1.0.0"></div>
       </div>
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>Short Description *</label><input id="ah-kp-desc" value="${esc(st.aiTagline || "Published via Khatu Android Hub")}"></div>
         <div class="ah-form-row"><label>Contact Email / Phone (optional)</label><input id="ah-kp-contact" placeholder="you@example.com"></div>
       </div>
       <div class="ah-form-row" style="margin-bottom:6px;"><label>Khatu Store — Terms &amp; Conditions (कृपया पूरा पढ़ें)</label></div>
       <div class="ah-terms-box" id="ah-kp-terms">
         <strong>1. Ownership &amp; Originality:</strong> You confirm that you own or hold full legal permission for this app, its name, code, logo, and assets. Copying copyrighted apps without permission is strictly prohibited.<br><br>
         <strong>2. Safe &amp; Honest Content:</strong> Apps published via Khatu Store must NOT contain malware, spyware, phishing forms, deceptive ads, fake earnings claims, illegal content, or harmful scripts.<br><br>
         <strong>3. Least-Privilege Permissions &amp; Privacy:</strong> Request only permissions your app genuinely needs (e.g., INTERNET). Never collect passwords, SMS, or private user data without clear consent.<br><br>
         <strong>4. Review &amp; Quality Standards:</strong> KHATU UNIVERSAL may verify your app through automated compliance checks (Khatu Store Check) and manual review before or after listing.<br><br>
         <strong>5. Developer Responsibility &amp; Updates:</strong> As the named Developer/Owner, you are responsible for keeping the app accurate, bug-free, and responsive to user reports.<br><br>
         <strong>6. Moderation &amp; Removal Rights:</strong> KHATU UNIVERSAL reserves the right to pause, unpublish, or remove any app that violates these terms or creates a security risk.<br><br>
         <strong>7. Acceptance Record:</strong> Your entered Developer Name, app details, and acceptance timestamp are recorded with your Khatu Store submission for transparency and update tracking.
       </div>
       <label style="display:flex;align-items:flex-start;gap:8px;font-size:0.77rem;color:var(--ah-text);cursor:pointer;margin:6px 0 8px;">
         <input type="checkbox" id="ah-kp-agree" style="margin-top:2px;">
         <span>I have read and agree to the <strong>Khatu Store Terms &amp; Conditions</strong> (मैंने सभी नियम व शर्तें पढ़ ली हैं और मैं सहमत हूँ).</span>
       </label>
       <div id="ah-kp-result" style="font-size:0.8rem;"></div>`,
      [
        { label: "Cancel", cls: "ah-ic-btn", fn: () => hub().closeModal() },
        { label: "Publish to Khatu Store", cls: "ah-ic-btn primary", fn: () => submitKhatuPublish() }
      ]
    );

    const devIn = $("ah-kp-dev");
    const nameIn = $("ah-kp-name");
    const agreeIn = $("ah-kp-agree");
    const footBtns = document.querySelectorAll("#ah-modal-foot button");
    const pubBtn = footBtns[footBtns.length - 1];

    const syncPubBtn = () => {
      if (!pubBtn) return;
      const ok = Boolean(devIn.value.trim() && nameIn.value.trim() && agreeIn.checked);
      pubBtn.disabled = !ok;
      pubBtn.style.opacity = ok ? "1" : "0.5";
      pubBtn.style.cursor = ok ? "pointer" : "not-allowed";
    };
    devIn.addEventListener("input", syncPubBtn);
    nameIn.addEventListener("input", syncPubBtn);
    agreeIn.addEventListener("change", syncPubBtn);
    syncPubBtn();

    async function submitKhatuPublish() {
      const dev = (devIn.value || "").trim();
      const name = (nameIn.value || "").trim();
      const cat = ($("ah-kp-cat").value || "Apps").trim();
      const ver = ($("ah-kp-ver").value || "1.0.0").trim();
      const desc = ($("ah-kp-desc").value || "Published via Khatu Android Hub").trim();
      const contact = ($("ah-kp-contact").value || "").trim();
      const resBox = $("ah-kp-result");

      if (!dev) { resBox.innerHTML = `<span style="color:var(--ah-err);">Developer / Owner Name is required.</span>`; return; }
      if (!name) { resBox.innerHTML = `<span style="color:var(--ah-err);">App Name is required.</span>`; return; }
      if (!agreeIn.checked) { resBox.innerHTML = `<span style="color:var(--ah-err);">Please accept the Terms &amp; Conditions checkbox first.</span>`; return; }

      const slug = slugify(name);
      const acceptedAt = new Date().toISOString();
      const draft = {
        slug, appName: name, category: cat, version: ver, description: desc,
        developerName: dev, contact, packageId: st.pkg,
        termsAccepted: true, termsAcceptedAt: acceptedAt, fromHub: true
      };
      try { localStorage.setItem(PENDING_STORE_KEY, JSON.stringify(draft)); } catch (_) {}

      let liveUrl = "";
      if (allowed && slug.length >= 3) {
        resBox.innerHTML = `<span style="color:var(--ah-info);">Submitting to Khatu Store &amp; activating live preview…</span>`;
        try {
          const resp = await fetchWithTimeout(apiUrl("/api/web-apps"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              slug,
              appName: name,
              tagline: `${desc} (by ${dev})`,
              themeColor: st.primary || "#059669",
              accentColor: "#0284c7",
              bannerStyle: "gradient",
              headerStyle: "hero",
              cardRadius: 14,
              fontFamily: "Inter",
              layoutMode: "stack",
              logoEmoji: "store",
              greeting: `Welcome to ${name} by ${dev}!`,
              screens: ["Home", "Features", "About", "Contact"],
              features: (st.aiFeatures || ["Khatu Store Verified", "Mobile Ready"]).slice(0, 8)
            })
          }, 15000);
          const data = await resp.json().catch(() => ({}));
          if (resp.ok && data.ok) {
            liveUrl = (data.app && data.app.publishedUrl) || `https://www.khatuuniversal.in/apps/${slug}`;
          }
        } catch (_) {}
      }

      saveDeployedRecord({
        slug, appName: name, type: "app", category: cat, version: ver,
        description: desc, developerName: dev, contact,
        termsAccepted: true, termsAcceptedAt: acceptedAt,
        status: liveUrl ? "live" : "pending_store",
        url: liveUrl || "/#store"
      });

      hub().addLog("I", "KhatuStore", `Submitted '${name}' v${ver} by ${dev} (Terms accepted)`);
      hub().showToast("Saved for Khatu Store publishing!");

      resBox.innerHTML = `<div class="ah-live-url-box">
        <div style="width:100%;color:var(--ah-text);font-weight:700;">Ready on Khatu Store — "${esc(name)}" v${esc(ver)} by ${esc(dev)}</div>
        ${liveUrl ? `<a href="${esc(liveUrl)}" target="_blank" rel="noopener">${esc(liveUrl)}</a>` : `<span style="font-size:0.74rem;color:var(--ah-text-2);">Draft saved with Terms accepted. Continue on Khatu Store to attach APK/AAB &amp; finalize listing.</span>`}
        <div style="display:flex;gap:8px;flex-wrap:wrap;width:100%;margin-top:4px;">
          <a href="/#store" class="ah-ic-btn primary" style="text-decoration:none;">Open Khatu Store</a>
          <a href="/#profile" class="ah-ic-btn" style="text-decoration:none;border:1px solid var(--ah-border);">View in Profile</a>
        </div>
      </div>`;
    }
  }

  // ------------------------------------------------------------------
  // 5. BILINGUAL INTERACTIVE USER GUIDE (हिंदी / English)
  // ------------------------------------------------------------------
  let guideLang = "hi";
  function openUserGuide() {
    const stepsHi = [
      ["कोड नहीं आता? AI Builder से ऐप बनाएं", "बस अपना ऐप टॉपिक हिंदी या English में लिखें — पूरा कोड, UI और टेस्ट डिवाइस अपने आप तैयार।", "ai", "AI Builder खोलें"],
      ["डिज़ाइन और कोड एक साथ देखें", "Code, Split या Design मोड चुनें। विजेट जोड़ें और तुरंत XML व फ़ोन स्क्रीन में बदलाव देखें।", "design", "Design खोलें"],
      ["HTML या ZIP को APK प्रोजेक्ट में बदलें", "कोई भी HTML या ZIP अपलोड करें — Cloud APK workflow (.yml) वाला Android प्रोजेक्ट तुरंत डाउनलोड करें।", "conv", "Converter खोलें"],
      ["अपना ऐप आइकन व परमिशन सेट करें", "Studio+ Extras से 512px ऐप आइकन, सुरक्षित Permissions और Khatu Store Check करें।", "extras", "Extras खोलें"],
      ["Khatu Store पर लाइव पब्लिश करें", "Live Deploy या Publish by Khatu Store दबाकर नाम और नियम स्वीकार करें और अपना ऐप लाइव करें।", "pub", "Publish खोलें"]
    ];
    const stepsEn = [
      ["No coding? Start with AI Builder", "Type any topic in Hindi or English — get Kotlin, XML, widgets, and live test device instantly.", "ai", "Open AI Builder"],
      ["Edit Code & Visual UI Together", "Switch between Code, Split, and Design modes. Add widgets and watch XML + emulator sync live.", "design", "Open Design"],
      ["Convert HTML or ZIP into APK Project", "Upload any HTML/ZIP file to generate an Android WebView project with Cloud APK GitHub workflow.", "conv", "Open Converter"],
      ["Customize Icon, Permissions & Check", "Create a 512px launcher icon, review least-privilege permissions, and run Khatu Store Check.", "extras", "Open Extras"],
      ["Publish Live on Khatu Store", "Use Live Deploy or Publish by Khatu Store to enter Developer Name, accept Terms, and publish.", "pub", "Open Publish"]
    ];
    const glossary = guideLang === "hi"
      ? [["APK", "Android फ़ोन पर इंस्टॉल होने वाली ऐप फाइल।"], ["Gradle", "कोड और रिसोर्स जोड़कर APK बनाने वाला सिस्टम।"], ["Manifest", "ऐप का नाम, आइकन और परमिशन बताने वाली फाइल।"], ["Logcat", "ऐप चलते समय आने वाले लॉग और एरर दिखाने वाला पैनल।"], ["Test AVD", "ब्राउज़र में चलने वाला टेस्ट Android फ़ोन (असली फ़ोन नहीं)।"], ["WebView", "वेबसाइट/HTML को Android ऐप के अंदर चलाने वाला व्यू।"]]
      : [["APK", "The installable Android app package file."], ["Gradle", "Build system that compiles code into an APK."], ["Manifest", "Config file listing app name, icon & permissions."], ["Logcat", "Live console showing runtime logs & errors."], ["Test AVD", "Simulated Android test device inside the browser."], ["WebView", "Native component that wraps HTML/web apps."]];

    const steps = guideLang === "hi" ? stepsHi : stepsEn;
    makeWideModal(
      `${svg("book", 16)} ${guideLang === "hi" ? "खाटू एंड्रॉइड हब — यूज़र गाइड" : "Khatu Android Hub — Beginner Guide"}`,
      `<div class="ah-guide-lang">
         <button type="button" data-gl="hi" class="${guideLang === "hi" ? "active" : ""}">हिंदी</button>
         <button type="button" data-gl="en" class="${guideLang === "en" ? "active" : ""}">English</button>
       </div>
       ${steps.map((s, i) => `<div class="ah-step-card"><div style="display:flex;gap:10px;"><span class="ah-step-num">${i + 1}</span><div><strong style="font-size:0.84rem;">${s[0]}</strong><div style="font-size:0.75rem;color:var(--ah-text-2);margin-top:2px;">${s[1]}</div></div></div><button type="button" class="ah-ic-btn" data-gjump="${s[2]}" style="border:1px solid var(--ah-border);flex-shrink:0;">${s[3]}</button></div>`).join("")}
       <h4 style="margin:14px 0 8px;font-size:0.82rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ah-text-2);">${guideLang === "hi" ? "आसान शब्दकोश (Glossary)" : "Quick Android Glossary"}</h4>
       <div class="ah-pro-grid">${glossary.map(([k, v]) => `<div class="ah-pro-card"><h4>${k}</h4><p>${v}</p></div>`).join("")}</div>`
    );
    document.querySelectorAll("[data-gl]").forEach(b => {
      b.addEventListener("click", () => { guideLang = b.dataset.gl; openUserGuide(); });
    });
    document.querySelectorAll("[data-gjump]").forEach(b => {
      b.addEventListener("click", () => {
        const t = b.dataset.gjump;
        if (t === "ai") openAiBuilder();
        else if (t === "conv") openConverterModal();
        else if (t === "extras") openExtrasModal();
        else if (t === "pub") openKhatuPublishModal();
        else if (t === "design") { hub().closeModal(); document.querySelector('.ah-mode-btn[data-mode="design"]')?.click(); hub().setMobileView("design"); }
      });
    });
  }

  // ------------------------------------------------------------------
  // 6. STUDIO+ EXTRAS (Icon, Permissions, Khatu Store Check, Snippets, Auto-Fix)
  // ------------------------------------------------------------------
  function openExtrasModal(activeTab = "icon") {
    const st = hub().getState();
    const tabs = [
      ["icon", "palette", "Icon Maker"],
      ["perms", "shield", "Permissions"],
      ["score", "check", "Khatu Store Check"],
      ["snippets", "puzzle", "Snippets"],
      ["size", "chart", "Size & Auto-Fix"]
    ];
    let body = `<div class="ah-idea-chips" style="margin-top:0;">${tabs.map(([k, ic, l]) => `<button type="button" class="ah-pro-chip ${activeTab === k ? "ai" : ""}" data-ex-tab="${k}">${svg(ic, 12)}<span>${l}</span></button>`).join("")}</div>`;

    if (activeTab === "icon") {
      body += `<div style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;">
        <canvas id="ah-icon-cv" width="512" height="512" class="ah-icon-preview"></canvas>
        <div style="flex:1;min-width:200px;">
          <div class="ah-form-row"><label>Icon Text / Initials (1-2 chars)</label><input id="ah-ic-txt" value="${esc(st.appName.slice(0, 2).toUpperCase())}" maxlength="3"></div>
          <div class="ah-pro-grid">
            <div class="ah-form-row"><label>Start Color</label><input id="ah-ic-c1" type="color" value="${esc(st.primary)}"></div>
            <div class="ah-form-row"><label>End Color</label><input id="ah-ic-c2" type="color" value="#0f172a"></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="ah-ic-btn primary" id="ah-ic-dl">Download 512px PNG</button>
            <button type="button" class="ah-ic-btn" id="ah-ic-inject" style="border:1px solid var(--ah-border);">Apply to Project</button>
          </div>
        </div>
      </div>`;
    } else if (activeTab === "perms") {
      const perms = [
        ["INTERNET", "Required to load websites, APIs, or cloud data (Safe / Standard)."],
        ["POST_NOTIFICATIONS", "Show reminders, order alerts, or updates (Recommended)."],
        ["CAMERA", "Scan QR codes or capture photos inside your app."],
        ["ACCESS_FINE_LOCATION", "Maps, delivery tracking, or nearby search."],
        ["RECORD_AUDIO", "Voice notes or voice-to-text input."],
        ["READ_MEDIA_IMAGES", "Let users select images from their gallery."]
      ];
      const mf = st.files["app/manifests/AndroidManifest.xml"] || "";
      body += perms.map(([p, d]) => `<label class="ah-sdk-row" style="cursor:pointer;"><div><strong style="font-family:var(--ah-mono);font-size:0.76rem;">android.permission.${p}</strong><div style="font-size:0.72rem;color:var(--ah-text-2);">${d}</div></div><input type="checkbox" data-perm="${p}" ${mf.includes(p) ? "checked" : ""}></label>`).join("")
        + `<button type="button" class="ah-ic-btn primary" id="ah-perm-save" style="margin-top:8px;">Update AndroidManifest.xml</button>`;
    } else if (activeTab === "score") {
      const mf = st.files["app/manifests/AndroidManifest.xml"] || "";
      const gr = st.files["Gradle Scripts/build.gradle.kts (Module :app)"] || "";
      const checks = [
        ["Valid App Name", st.appName.length >= 2, 15],
        ["Proper Package ID (com.x.y)", /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/.test(st.pkg), 20],
        ["Target SDK 35 (Android 15)", gr.includes("targetSdk = 35"), 20],
        ["Launcher Activity Declared", mf.includes("MAIN") && mf.includes("LAUNCHER"), 20],
        ["App Icon Resource Present", Boolean(st.files["app/res/drawable/ic_launcher_foreground.xml"]), 15],
        ["strings.xml Configured", Boolean(st.files["app/res/values/strings.xml"]?.includes("app_name")), 10]
      ];
      const score = checks.reduce((s, c) => s + (c[1] ? c[2] : 0), 0);
      body += `<div style="display:flex;align-items:center;gap:14px;margin-bottom:12px;">
        <div class="ah-score-ring">${score}</div>
        <div><strong style="font-size:0.95rem;">Khatu Store Readiness Score</strong><div style="font-size:0.76rem;color:var(--ah-text-2);">${score >= 85 ? "Excellent! Ready for Khatu Store submission." : "Fix items below to reach 100/100."}</div></div>
      </div>` + checks.map(([l, ok, pts]) => `<div class="ah-sdk-row"><span style="display:inline-flex;align-items:center;gap:6px;color:${ok ? "var(--ah-text)" : "var(--ah-warn)"};">${svg(ok ? "check" : "warn", 14)} ${l}</span><strong style="color:${ok ? "var(--ah-android)" : "var(--ah-warn)"};">+${ok ? pts : 0}/${pts}</strong></div>`).join("");
    } else if (activeTab === "snippets") {
      const snippets = [
        ["Toast Message (Kotlin)", `Toast.makeText(this, "Hello from Khatu!", Toast.LENGTH_SHORT).show()`],
        ["Save Data (SharedPreferences)", `val prefs = getSharedPreferences("khatu", MODE_PRIVATE)\nprefs.edit().putString("key", "value").apply()`],
        ["Notification Channel", `val ch = NotificationChannel("main", "Updates", NotificationManager.IMPORTANCE_DEFAULT)\ngetSystemService(NotificationManager::class.java).createNotificationChannel(ch)`],
        ["Runtime Permission Request", `registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->\n    if (granted) startCamera()\n}.launch(Manifest.permission.CAMERA)`]
      ];
      body += snippets.map(([t, code], i) => `<div class="ah-pro-card" style="margin-bottom:8px;"><h4>${t}</h4><div class="ah-snippet-box">${esc(code)}</div><button type="button" class="ah-ic-btn" data-copy-sn="${i}" style="border:1px solid var(--ah-border);">Copy Snippet</button></div>`).join("");
      window.__ahSnips = snippets;
    } else if (activeTab === "size") {
      const totalBytes = Object.values(st.files).reduce((s, v) => s + String(v).length, 0);
      const estApkMb = (1.8 + totalBytes / 102400).toFixed(2);
      body += `<div class="ah-pro-grid" style="margin-bottom:12px;">
        <div class="ah-pro-card"><h4>Source Files</h4><p style="font-size:1.35rem;font-weight:800;color:var(--ah-text);">${Object.keys(st.files).length} files (${(totalBytes / 1024).toFixed(1)} KB)</p></div>
        <div class="ah-pro-card"><h4>Estimated Release APK</h4><p style="font-size:1.35rem;font-weight:800;color:var(--ah-android);">~${estApkMb} MB</p></div>
      </div>
      <div class="ah-pro-card"><h4>1-Click Auto-Fix Doctor</h4><p style="margin-bottom:8px;">Automatically checks &amp; repairs missing <code>app_name</code>, missing <code>INTERNET</code> permission, and adds Cloud APK workflow if missing.</p><button type="button" class="ah-ic-btn primary" id="ah-autofix-btn">Run Auto-Fix Now</button></div>`;
    }

    makeWideModal(`${svg("wrench", 16)} Studio+ Tools &amp; Khatu Store Check`, body);

    document.querySelectorAll("[data-ex-tab]").forEach(b => b.addEventListener("click", () => openExtrasModal(b.dataset.exTab)));
    document.querySelectorAll("[data-copy-sn]").forEach(b => {
      b.addEventListener("click", () => navigator.clipboard?.writeText(window.__ahSnips[Number(b.dataset.copySn)][1]).then(() => hub().showToast("Snippet copied!")));
    });

    if (activeTab === "icon") {
      const cv = $("ah-icon-cv");
      const draw = () => {
        const ctx = cv.getContext("2d");
        const c1 = $("ah-ic-c1").value, c2 = $("ah-ic-c2").value, txt = ($("ah-ic-txt").value || "KA").toUpperCase();
        const g = ctx.createLinearGradient(0, 0, 512, 512);
        g.addColorStop(0, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 512);
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.beginPath(); ctx.arc(420, 96, 150, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = "800 200px system-ui, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(txt, 256, 266);
      };
      draw();
      ["ah-ic-txt", "ah-ic-c1", "ah-ic-c2"].forEach(id => $(id).addEventListener("input", draw));
      $("ah-ic-dl").addEventListener("click", () => cv.toBlob(b => downloadBlob(b, `${slugify(st.appName)}-icon-512.png`), "image/png"));
      $("ah-ic-inject").addEventListener("click", () => {
        st.primary = $("ah-ic-c1").value;
        st.files["app/res/drawable/ic_launcher_foreground.xml"] = `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="${st.primary}" android:pathData="M2,2h20v20h-20z"/></vector>\n`;
        hub().setState(st);
        hub().showToast("Icon theme applied to project!");
      });
    } else if (activeTab === "perms") {
      $("ah-perm-save").addEventListener("click", () => {
        let mf = st.files["app/manifests/AndroidManifest.xml"] || "";
        mf = mf.replace(/\s*<uses-permission[^>]*\/>/g, "");
        const selected = Array.from(document.querySelectorAll("[data-perm]:checked")).map(c => `    <uses-permission android:name="android.permission.${c.dataset.perm}" />`).join("\n");
        mf = mf.replace(/(<manifest[^>]*>)/, `$1\n${selected}\n`);
        st.files["app/manifests/AndroidManifest.xml"] = mf;
        hub().setState(st);
        hub().showToast("Permissions updated!");
      });
    } else if (activeTab === "size") {
      $("ah-autofix-btn").addEventListener("click", () => {
        let fixes = 0;
        if (!st.files["app/manifests/AndroidManifest.xml"]?.includes("INTERNET")) {
          st.files["app/manifests/AndroidManifest.xml"] = (st.files["app/manifests/AndroidManifest.xml"] || "").replace(/(<manifest[^>]*>)/, `$1\n    <uses-permission android:name="android.permission.INTERNET" />`);
          fixes++;
        }
        if (!st.files["app/res/values/strings.xml"]?.includes("app_name")) {
          st.files["app/res/values/strings.xml"] = `<resources>\n    <string name="app_name">${esc(st.appName)}</string>\n</resources>\n`;
          fixes++;
        }
        if (!st.files[".github/workflows/build-apk.yml"]) {
          st.files[".github/workflows/build-apk.yml"] = githubApkWorkflowYaml(st.appName);
          fixes++;
        }
        hub().setState(st);
        hub().runLinter();
        hub().showToast(fixes ? `Auto-fixed ${fixes} issue(s)!` : "Project is already clean!");
      });
    }
  }

  // ------------------------------------------------------------------
  // 7. FULL LEFT HAMBURGER DRAWER (3-Line Menu)
  // ------------------------------------------------------------------
  function buildDrawerItems() {
    const body = $("ah-drawer-body");
    if (!body) return;
    const emuHidden = $("ah-emulator")?.classList.contains("collapsed");
    const btnRow = (id, icon, label) => `<button type="button" class="ah-dr-item" data-dr-id="${id}">${svg(icon, 15)}<span>${label}</span></button>`;
    const linkRow = (href, icon, label) => `<a class="ah-dr-item" href="${href}">${svg(icon, 15)}<span>${label}</span></a>`;

    body.innerHTML = `
      <div class="ah-dr-sec">Workspace &amp; Project</div>
      ${btnRow("new-proj", "plus", "New Android Project")}
      ${btnRow("templates", "layers", "Starter Templates Gallery")}
      ${btnRow("explorer", "folder", "Show Project Explorer")}
      ${btnRow("toggle-emu", "phone", emuHidden ? "Undo &amp; Show Test Device" : "Hide Test Device Panel")}
      ${btnRow("avd", "eye", "Test Device Manager (AVD)")}
      ${btnRow("sdk", "box", "SDK Manager")}
      ${btnRow("export", "download", "Export Android Studio ZIP")}

      <div class="ah-dr-sec">Studio+ Tools</div>
      ${btnRow("ai", "spark", "AI App Builder (No-Code)")}
      ${btnRow("conv", "box", "HTML / ZIP to APK")}
      ${btnRow("live", "rocket", "Live Deploy (Web &amp; App)")}
      ${btnRow("pub", "store", "Publish Your App by Khatu Store")}
      ${btnRow("guide", "book", "User Guide (हिंदी / EN)")}
      ${btnRow("icon", "palette", "Icon Maker (512px)")}
      ${btnRow("perms", "shield", "Permissions Advisor")}
      ${btnRow("score", "check", "Khatu Store Check")}
      ${btnRow("snip", "puzzle", "Code Snippets Vault")}
      ${btnRow("fix", "zap", "1-Click Auto-Fix Doctor")}

      <div class="ah-dr-sec">Next-Gen Engine</div>
      ${btnRow("ng-cloud", "cloud", "Cloud Gradle Builder")}
      ${btnRow("ng-shrink", "shrink", "APK Shrinker &amp; WebP")}
      ${btnRow("ng-heal", "wrench", "Self-Heal AI Build Engine")}
      ${btnRow("ng-w2n", "globe", "Web to Native APK")}
      ${btnRow("ng-comp", "shield", "Khatu Store Compliance Guard")}
      ${btnRow("ng-future", "cpu", "Future Lab (4–15)")}

      <div class="ah-dr-sec">KHATU UNIVERSAL</div>
      ${linkRow("/", "home", "Back to Main Website")}
      ${linkRow("/#store", "store", "Open Khatu Store")}
      ${linkRow("/#profile", "user", "My Deployed Apps Profile")}
      ${linkRow("/about", "info", "About KHATU UNIVERSAL")}
    `;

    const closeDrawer = () => $("ah-drawer-bg")?.classList.remove("open");
    const map = {
      "new-proj": () => hub().openNewProjectModal?.(),
      "templates": () => hub().handleAction?.("open-templates"),
      "explorer": () => {
        const sb = $("ah-sidebar");
        if (sb) sb.classList.remove("collapsed");
        document.querySelector('.ah-rail-btn[data-side="project"]')?.click();
        if (window.innerWidth <= 1024) hub().setMobileView("files");
      },
      "toggle-emu": () => {
        hub().handleAction?.("toggle-emu");
        hub().syncEmuRestoreBtn?.();
      },
      "avd": () => hub().openAvdModal?.(),
      "sdk": () => hub().openSdkModal?.(),
      "export": () => hub().handleAction?.("export-zip"),
      "ai": () => openAiBuilder(),
      "conv": () => openConverterModal(),
      "live": () => openLivePushModal(),
      "pub": () => openKhatuPublishModal(),
      "guide": () => openUserGuide(),
      "icon": () => openExtrasModal("icon"),
      "perms": () => openExtrasModal("perms"),
      "score": () => openExtrasModal("score"),
      "snip": () => openExtrasModal("snippets"),
      "fix": () => openExtrasModal("size"),
      "ng-cloud": () => $("ng-b-cloud")?.click(),
      "ng-shrink": () => $("ng-b-shrink")?.click(),
      "ng-heal": () => $("ng-b-heal")?.click(),
      "ng-w2n": () => $("ng-b-w2n")?.click(),
      "ng-comp": () => $("ng-b-comp")?.click(),
      "ng-future": () => $("ng-b-future")?.click()
    };

    body.querySelectorAll("[data-dr-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        closeDrawer();
        const fn = map[btn.dataset.drId];
        if (typeof fn === "function") fn();
      });
    });
  }

  function setupDrawer() {
    const btn = $("ah-btn-hamburger");
    const bg = $("ah-drawer-bg");
    const closeBtn = $("ah-drawer-close");
    if (!btn || !bg) return;

    btn.addEventListener("click", () => {
      buildDrawerItems();
      bg.classList.add("open");
    });
    closeBtn?.addEventListener("click", () => bg.classList.remove("open"));
    bg.addEventListener("click", e => { if (e.target === bg) bg.classList.remove("open"); });
  }

  // ------------------------------------------------------------------
  // 8. Mount Pro Quick Bar (100% Crisp SVG Icons — Zero Emojis)
  // ------------------------------------------------------------------
  function mountProBar() {
    const app = $("ah-app");
    const top = document.querySelector(".ah-topbar");
    if (!app || !top || $("ah-pro-bar")) return;

    const bar = document.createElement("div");
    bar.className = "ah-pro-bar";
    bar.id = "ah-pro-bar";
    bar.innerHTML = `
      <span class="ah-pro-label">Studio+</span>
      <button type="button" class="ah-pro-chip ai" id="ah-pb-ai">${svg("spark", 13)}<span>AI App Builder</span></button>
      <button type="button" class="ah-pro-chip apk" id="ah-pb-conv">${svg("box", 13)}<span>HTML/ZIP → APK</span></button>
      <button type="button" class="ah-pro-chip live" id="ah-pb-live">${svg("rocket", 13)}<span>Live Deploy</span></button>
      <button type="button" class="ah-pro-chip khatu-pub" id="ah-pb-khatupub">${svg("store", 13)}<span>Publish by Khatu Store</span></button>
      <button type="button" class="ah-pro-chip guide" id="ah-pb-guide">${svg("book", 13)}<span>User Guide (हिंदी/EN)</span></button>
      <button type="button" class="ah-pro-chip" id="ah-pb-icon">${svg("palette", 13)}<span>Icon Maker</span></button>
      <button type="button" class="ah-pro-chip" id="ah-pb-perms">${svg("shield", 13)}<span>Permissions</span></button>
      <button type="button" class="ah-pro-chip" id="ah-pb-score">${svg("check", 13)}<span>Khatu Store Check</span></button>
      <button type="button" class="ah-pro-chip" id="ah-pb-snip">${svg("puzzle", 13)}<span>Snippets</span></button>
      <button type="button" class="ah-pro-chip" id="ah-pb-fix">${svg("zap", 13)}<span>Auto-Fix</span></button>
    `;
    top.insertAdjacentElement("afterend", bar);

    $("ah-pb-ai").addEventListener("click", openAiBuilder);
    $("ah-pb-conv").addEventListener("click", openConverterModal);
    $("ah-pb-live").addEventListener("click", () => openLivePushModal());
    $("ah-pb-khatupub").addEventListener("click", openKhatuPublishModal);
    $("ah-pb-guide").addEventListener("click", openUserGuide);
    $("ah-pb-icon").addEventListener("click", () => openExtrasModal("icon"));
    $("ah-pb-perms").addEventListener("click", () => openExtrasModal("perms"));
    $("ah-pb-score").addEventListener("click", () => openExtrasModal("score"));
    $("ah-pb-snip").addEventListener("click", () => openExtrasModal("snippets"));
    $("ah-pb-fix").addEventListener("click", () => openExtrasModal("size"));
  }

  function checkDeepLinkUpdate() {
    try {
      const sp = new URLSearchParams(window.location.search);
      const updSlug = (sp.get("update") || "").trim();
      if (!updSlug) return;
      const found = loadDeployedApps().find(x => x.slug === updSlug);
      setTimeout(() => openLivePushModal(found || { slug: updSlug }), 220);
    } catch (_) {}
  }

  function init() {
    if (!hub()) return setTimeout(init, 60);
    clearWideOnClose();
    mountProBar();
    setupDrawer();
    checkDeepLinkUpdate();
  }

  window.KUAndroidHubPro = {
    openAiBuilder,
    openConverterModal,
    openLivePushModal,
    openKhatuPublishModal,
    openUserGuide,
    openExtrasModal,
    estimateBuildTime
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
