/* KHATU UNIVERSAL — Curated Flagship Software Hub (Top 6 Modular Web Apps)
 * Clean extensionless routing: /software and /software/<slug> (no HTML extensions in URLs, links, or exports).
 * Built-In Khatu Smart Engine (zero API key required!) + Download -> Activation Key -> Instant Launch gate.
 * All remaining 1.3 Crore+ tools remain untouched in /universe and /services.
 */
(function () {
  "use strict";

  const VAULT_KEY = "ku_software_vault_v1";
  const ORIGIN = (typeof window !== "undefined" && window.location && window.location.origin) ? window.location.origin : "https://www.khatuuniversal.in";

  // Top 6 curated flagship web software packages
  const FLAGSHIP_SOFTWARE = [
    {
      slug: "ai-video-studio-lite",
      name: "AI Video Studio Lite",
      engine: "Video Workflow Studio",
      domain: "YouTube, Shorts & Reels",
      niche: "Creators & Editors",
      edition: "Modular Web App",
      tag: "VIDEO STUDIO",
      size: "Built-In Engine",
      sector: "Creator Studio",
      color: "#00E5FF",
      defaultMode: "video",
      desc: "Plan high-retention Shorts, Reels, and YouTube videos with shot lists, hooks, camera direction, lighting cues, caption overlays, and export checklists — zero API key needed.",
      placeholder: "Describe your video topic, target audience, duration (e.g. 60s Short or 8m YouTube), and style...",
      presets: [
        "60s YouTube Short on how solar panels work at night",
        "8-minute beginner guide to editing Reels on a phone",
        "Product launch teaser video script (30 seconds)"
      ],
      highlights: [
        "Shot-by-shot visual & camera movement planner",
        "Hook + retention pacing breakdown with caption cues",
        "Built-in Smart Engine — works instantly with zero API key"
      ],
      samplePrompt: "60-second YouTube Short explaining how solar panels work at night for beginners"
    },
    {
      slug: "script-storyboard-generator",
      name: "Script & Storyboard Generator",
      engine: "Storyboard Engine",
      domain: "Scripting & Pre-Production",
      niche: "Filmmakers & Educators",
      edition: "Modular Web App",
      tag: "STORYBOARD",
      size: "Built-In Engine",
      sector: "Creator Studio",
      color: "#A855F7",
      defaultMode: "script",
      desc: "Convert raw ideas or lessons into timed scripts, numbered storyboard frames, spoken dialogue, B-roll callouts, and ready-to-shoot scene sheets.",
      placeholder: "Enter your story idea, tutorial topic, or product pitch to convert into timed scenes...",
      presets: [
        "3-minute explainer script for a budget home study desk",
        "Short documentary outline on Indian space missions",
        "Educational Reel script on saving money as a student"
      ],
      highlights: [
        "Time-coded scenes from 00:00 hook to CTA outro",
        "Dialogue + visual frame + B-roll cue separation",
        "Export ready-to-read script as .txt or copy in one click"
      ],
      samplePrompt: "3-minute explainer script on building a clean home study desk on a budget"
    },
    {
      slug: "legacy-pc-booster",
      name: "Legacy PC Booster",
      engine: "System Optimization Suite",
      domain: "Windows & Linux Tune-Up",
      niche: "Students, Offices & Old PCs",
      edition: "Diagnostic Web App",
      tag: "SYSTEM UTILITY",
      size: "Zero Install",
      sector: "PC Performance",
      color: "#22C55E",
      defaultMode: "auto",
      desc: "Practical speed-up playbook and safe cleanup command generator (Windows PowerShell & Linux) to audit startup apps, free RAM, clear temp bloat, and revive slower PCs.",
      placeholder: "Describe your PC specs (OS, RAM, SSD/HDD) and slowness symptom (slow boot, high RAM, disk full)...",
      presets: [
        "Windows 10, 4 GB RAM, HDD — very slow startup & lag",
        "Windows 11 laptop running hot with 100% disk usage",
        "Ubuntu Linux desktop low on disk space & slow boot"
      ],
      highlights: [
        "Non-destructive Windows (sfc/DISM/temp) & Linux commands",
        "Startup bloat, browser cache & virtual memory audit list",
        "Step-by-step thermal, storage & RAM triage guide"
      ],
      samplePrompt: "Windows 10 laptop, 4 GB RAM, 500 GB HDD, takes 3 minutes to boot and lags with Chrome"
    },
    {
      slug: "document-pdf-master",
      name: "Document & PDF Master",
      engine: "Print-to-PDF Composer",
      domain: "Docs, Invoices & Reports",
      niche: "Businesses & Students",
      edition: "PDF Web Studio",
      tag: "DOCS & PDF",
      size: "Offline Ready",
      sector: "Productivity",
      color: "#F59E0B",
      defaultMode: "multi",
      desc: "Draft clean reports, GST-ready summaries, project proposals, study sheets, and structured notes with instant browser Print / Save-as-PDF export.",
      placeholder: "Enter your document title, key bullet points, client/project details, or invoice summary...",
      presets: [
        "Quotation summary for a 5-page business website",
        "Monthly shop expense & GST summary sheet",
        "Student project report outline with milestones"
      ],
      highlights: [
        "Structured executive summary, table & action blocks",
        "Direct Save-as-PDF / Print button built into workspace",
        "100% private local processing — zero file uploads"
      ],
      samplePrompt: "Project quotation summary for a 5-page business website with deliverables and timeline"
    },
    {
      slug: "audio-voice-studio",
      name: "Audio & Voice Studio",
      engine: "Web Audio & VO Suite",
      domain: "Voiceover, Podcast & Audio",
      niche: "Podcasters & Narrators",
      edition: "Web Audio Studio",
      tag: "AUDIO LAB",
      size: "Offline Ready",
      sector: "Media Lab",
      color: "#38BDF8",
      defaultMode: "multi",
      desc: "Check reading duration & voiceover WPM pacing, generate breath-mark narration scripts, EQ/mic prep checklists, and play a browser 440 Hz speaker/headphone test tone.",
      placeholder: "Paste your narration script or describe your mic/room setup to generate pacing & audio prep...",
      presets: [
        "45-second calm podcast intro with breath marks",
        "USB mic setup & noise reduction checklist for home room",
        "Energetic YouTube intro pacing test (150 WPM)"
      ],
      highlights: [
        "Live word-count & speaking duration calculator (WPM)",
        "Built-in Web Audio 440 Hz speaker/earphone test tone",
        "Room noise, pop-filter & basic EQ preset checklist"
      ],
      samplePrompt: "Welcome to our channel. Today we cover five simple habits that make learning faster and calmer every morning."
    },
    {
      slug: "code-assistant",
      name: "Code Assistant",
      engine: "Dev Engineering Assistant",
      domain: "Web, Python & Automation",
      niche: "Developers & Learners",
      edition: "Developer Web App",
      tag: "DEV WORKSPACE",
      size: "Built-In Engine",
      sector: "Engineering",
      color: "#FB7185",
      defaultMode: "auto",
      desc: "Compact engineering workspace for code review checklists, debugging blueprints, API/regex helpers, security audits, and architecture plans — ready out of the box.",
      placeholder: "Paste a bug description, feature spec, or task you want reviewed or scaffolded...",
      presets: [
        "Python FastAPI REST endpoint with input validation",
        "Debug slow website loading & Core Web Vitals checklist",
        "Secure authentication & session checklist for web app"
      ],
      highlights: [
        "Debugging triage, edge-case & security review checklist",
        "API contract, test-case & clean architecture templates",
        "Zero external key setup — instant built-in engineering output"
      ],
      samplePrompt: "Design a clean REST endpoint in Python FastAPI with input validation and rate limiting"
    }
  ];

  const ICONS = {
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    arrowRight: '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>'
  };

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (k === "class") n.className = attrs[k];
        else if (k === "text") n.textContent = attrs[k];
        else if (k === "style") n.setAttribute("style", attrs[k]);
        else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== false && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
      });
    }
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return n;
  }

  function svg(name, size) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", String(size || 15));
    s.setAttribute("height", String(size || 15));
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2.2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONS[name] || ICONS.info;
    return s;
  }

  function toast(msg) {
    let t = document.getElementById("ku-sw-toast");
    if (!t) {
      t = el("div", { id: "ku-sw-toast", class: "ku-sw-toast ku-sw-hidden", role: "status", "aria-live": "polite" });
      document.body.appendChild(t);
    }
    t.textContent = String(msg || "");
    t.classList.remove("ku-sw-hidden");
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.add("ku-sw-hidden"), 2500);
  }

  function copyText(val, okMsg) {
    const str = String(val || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).then(() => toast(okMsg || "Copied!")).catch(() => toast("Copy failed."));
    } else {
      const ta = document.createElement("textarea");
      ta.value = str;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast(okMsg || "Copied!"); } catch (_) { toast("Copy failed."); }
      ta.remove();
    }
  }

  function downloadTxt(filename, text) {
    try {
      const blob = new Blob([String(text || "")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1600);
      toast("Saved " + filename);
    } catch (_) {
      toast("Download failed.");
    }
  }

  function readArr(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (_) { return []; }
  }
  function writeArr(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function findSoftware(slug) {
    return FLAGSHIP_SOFTWARE.find((x) => x.slug === slug) || null;
  }

  function softwareRoute(slug) {
    return `/software/${encodeURIComponent(slug)}`;
  }

  function colorForSlug(slug, idx) {
    const match = findSoftware(slug);
    if (match && match.color) return match.color;
    let h = 2166136261;
    const s = String(slug || idx || 0);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    const hue = ((h >>> 0) + (idx || 0) * 137.508) % 360;
    return `hsl(${hue.toFixed(0)}, 90%, 60%)`;
  }

  // Clean History API Router for /software and /software/<slug>
  let previousUrl = null;
  function parseSoftwareSlugFromPath() {
    if (typeof window !== "undefined" && window.__KU_LOCAL_APP_SLUG__) {
      return String(window.__KU_LOCAL_APP_SLUG__).toLowerCase();
    }
    const path = (window.location.pathname || "/").replace(/\/+$/, "");
    const m = path.match(/^\/software\/([a-z0-9-]+)$/i);
    return m ? m[1].toLowerCase() : "";
  }
  function pushSoftwareRoute(slug) {
    if (typeof window !== "undefined" && window.__KU_LOCAL_APP_SLUG__) return;
    try {
      const target = softwareRoute(slug);
      if (window.location.pathname !== target) {
        if (!previousUrl) previousUrl = window.location.pathname + window.location.search + window.location.hash;
        window.history.pushState({ kuSoftware: slug }, "", target);
      }
    } catch (_) {}
  }
  function restorePreviousRoute() {
    if (typeof window !== "undefined" && window.__KU_LOCAL_APP_SLUG__) return;
    try {
      const backTo = previousUrl || (window.location.pathname.startsWith("/software/") ? "/software" : null);
      previousUrl = null;
      if (backTo && window.location.pathname !== backTo) {
        window.history.pushState({}, "", backTo);
      }
    } catch (_) {}
  }

  const ACT_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  function hashKeySync(raw) {
    const s = String(raw || "").trim().toUpperCase();
    let h1 = 0xdeadbeef ^ s.length;
    let h2 = 0x41c6ce57 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
  }

  function keyChecksum2(part10, slug) {
    const h = hashKeySync(`KU::${String(slug || "").toLowerCase()}::${String(part10 || "").toUpperCase()}::2027`);
    const v1 = parseInt(h.slice(0, 4), 16) % ACT_ALPHABET.length;
    const v2 = parseInt(h.slice(4, 8), 16) % ACT_ALPHABET.length;
    return ACT_ALPHABET[v1] + ACT_ALPHABET[v2];
  }

  // Cryptographically random Activation Key with embedded offline checksum: KU-ACT-XXXX-XXXX-XXXX
  function generateActivationKey(slug) {
    const bytes = new Uint8Array(10);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 10; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    const part10 = Array.from(bytes).map((b) => ACT_ALPHABET[b % ACT_ALPHABET.length]).join("");
    const full12 = part10 + keyChecksum2(part10, slug || "global");
    return `KU-ACT-${full12.slice(0, 4)}-${full12.slice(4, 8)}-${full12.slice(8, 12)}`;
  }

  function verifyKeyChecksum(entered, slug) {
    const norm = String(entered || "").trim().toUpperCase();
    const m = norm.match(/^KU-ACT-([A-Z0-9]{4})-([A-Z0-9]{4})-([A-Z0-9]{4})$/);
    if (!m) return false;
    const raw12 = m[1] + m[2] + m[3];
    const part10 = raw12.slice(0, 10);
    const tail2 = raw12.slice(10, 12);
    return keyChecksum2(part10, slug || "global") === tail2 || keyChecksum2(part10, "global") === tail2;
  }

  function isDedicatedAppMode() {
    if (typeof window === "undefined") return false;
    if (window.__KU_LOCAL_APP_SLUG__) return true;
    const qs = window.location.search || "";
    if (/[?&](standalone|app)=1\b/.test(qs)) return true;
    return isStandaloneApp();
  }

  function applyDedicatedAppChrome() {
    if (document.getElementById("ku-sw-dedicated-css")) return;
    const st = document.createElement("style");
    st.id = "ku-sw-dedicated-css";
    st.textContent = `
      header.ku-sw-topnav, footer.ku-mega-footer, #ku-software-hub-mount,
      #ku-prof-software-vault-mount, #ku-nav-undo-bar, #ku-global-nav-bar,
      .ku-sw-standalone-main, #ku-page-loader {
        display: none !important;
      }
      html, body {
        margin: 0 !important; padding: 0 !important;
        background: #F1F5F9 !important; color: #0F172A !important;
        overflow: hidden !important; height: 100% !important;
      }
    `;
    document.head.appendChild(st);
  }

  function appIconUrl(slug, size) {
    if (typeof window !== "undefined" && window.__KU_LOCAL_APP_SLUG__) return "/icon.png";
    const safe = String(slug || "ai-video-studio-lite").replace(/[^a-z0-9-]/gi, "");
    const sz = size === 512 ? 512 : 192;
    return `/static/img/sw-icons/${safe}-${sz}.png`;
  }

  function appIconEl(slug, name, size, radius) {
    const px = size || 38;
    const br = radius || Math.round(px * 0.24);
    return el("img", {
      src: appIconUrl(slug, px > 128 ? 512 : 192),
      alt: (name || slug || "App") + " icon",
      width: String(px),
      height: String(px),
      loading: "lazy",
      decoding: "async",
      style: `width:${px}px;height:${px}px;border-radius:${br}px;object-fit:cover;flex-shrink:0;border:1px solid #CBD5E1;box-shadow:0 4px 12px rgba(15,23,42,0.14);background:#FFFFFF;`
    });
  }

  // Real standalone install state (PWA with per-app manifest & scoped Service Worker)
  let deferredInstallPrompt = null;
  let activeManifestSlug = "";
  let installPromptBound = false;

  function isStandaloneApp() {
    try {
      return Boolean(
        (window.matchMedia && (window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: minimal-ui)").matches)) ||
        window.navigator.standalone === true
      );
    } catch (_) { return false; }
  }

  function onSoftwarePage() {
    return /^\/software(\/|$)/i.test(window.location.pathname || "/");
  }

  function isOnExactAppRoute(slug) {
    return parseSoftwareSlugFromPath() === String(slug || "").toLowerCase();
  }

  function setupInstallHooks() {
    if (installPromptBound || typeof window === "undefined") return;
    installPromptBound = true;
    window.addEventListener("beforeinstallprompt", (ev) => {
      ev.preventDefault();
      deferredInstallPrompt = ev;
      document.querySelectorAll("[data-ku-sw-install-btn]").forEach((b) => {
        b.removeAttribute("data-ku-sw-waiting");
        if (b.dataset.readyLabel) b.textContent = b.dataset.readyLabel;
      });
    });
    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      toast("Standalone app installed on your device!");
      document.querySelectorAll("[data-ku-sw-install-btn]").forEach((b) => {
        b.textContent = "Installed App";
        b.setAttribute("disabled", "disabled");
      });
    });
    if (onSoftwarePage() && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/software/sw.js", { scope: "/software/" }).catch(() => {});
    }
  }

  function applyAppIdentity(item) {
    if (!item || typeof document === "undefined") return;
    if (!onSoftwarePage()) return;
    activeManifestSlug = item.slug;
    const manifestHref = `/software/manifests/${encodeURIComponent(item.slug)}.webmanifest`;
    let link = document.getElementById("ku-sw-manifest");
    if (!link) {
      link = document.createElement("link");
      link.id = "ku-sw-manifest";
      link.rel = "manifest";
      document.head.appendChild(link);
    }
    if (link.getAttribute("href") !== manifestHref) link.setAttribute("href", manifestHref);

    const iconHref = appIconUrl(item.slug, 192);
    const fav = document.getElementById("ku-sw-favicon") || document.querySelector('link[rel="icon"]');
    if (fav) fav.setAttribute("href", iconHref);
    const apple = document.getElementById("ku-sw-apple-icon");
    if (apple) apple.setAttribute("href", iconHref);
    const theme = document.querySelector('meta[name="theme-color"]');
    if (theme && item.color) theme.setAttribute("content", item.color);
    document.title = `${item.name} | KHATU UNIVERSAL`;
  }

  function openInstallGuideModal(item, col) {
    const { modal, close } = makeModal(col || item.color || "#00E5FF");
    const steps = [
      "Windows / Mac / Linux (Chrome or Edge): Address bar ke right side par Install icon (monitor with arrow) par click karke 'Install' dabayein — alag desktop app window ban jayegi.",
      "Android (Chrome): Upar 3-dots menu (⋮) -> 'Install app' ya 'Add to Home screen' dabayein — home screen par alag app icon aa jayega.",
      "iPhone / iPad (Safari): Niche Share icon -> 'Add to Home Screen' dabayein.",
      "Zero VS Code / Zero raw code files: Koi .json ya code file download nahi hoti — seedha standalone software chalta hai."
    ];
    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", { style: "display:flex;align-items:center;gap:10px;" }, [
          appIconEl(item.slug, item.name, 42),
          el("div", {}, [
            el("span", { class: "ku-sw-tag", text: "STANDALONE APP INSTALL" }),
            el("h3", { text: `Install ${item.name}` })
          ])
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close install guide", onclick: close }, [svg("close", 15)])
      ]),
      el("div", { class: "ku-sw-panel", style: "margin-bottom:12px;font-size:0.8rem;line-height:1.55;" },
        steps.map((s) => el("div", { style: "padding:4px 0;border-bottom:1px solid rgba(148,163,184,0.16);", text: s }))
      ),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;" }, [
        el("button", {
          type: "button",
          class: "ku-sw-btn",
          text: "Open App Window",
          onclick: () => {
            close();
            openStandaloneAppWindow(item.slug);
          }
        }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Close", onclick: close })
      ])
    );
  }

  function openStandaloneAppWindow(slug) {
    const target = `${ORIGIN}${softwareRoute(slug)}`;
    const isDesktop = typeof window.innerWidth === "number" && window.innerWidth >= 860;
    if (isDesktop) {
      const w = Math.min(1260, Math.max(920, window.screen.availWidth - 80));
      const h = Math.min(840, Math.max(660, window.screen.availHeight - 80));
      const pop = window.open(target, `ku_app_${slug}`, `popup=yes,width=${w},height=${h},menubar=no,toolbar=no,location=yes,status=no`);
      if (pop) {
        try { pop.focus(); } catch (_) {}
        toast("Standalone app window opened!");
        return;
      }
    }
    window.location.href = softwareRoute(slug);
  }

  function triggerAppInstall(item, col) {
    if (!item) return;
    if (isStandaloneApp()) {
      toast(`${item.name} is already running as a standalone app!`);
      return;
    }
    // Always navigate to the exact /software/<slug> page first so the browser binds that app's own manifest & icon
    if (!isOnExactAppRoute(item.slug)) {
      window.location.href = `${softwareRoute(item.slug)}?install=1`;
      return;
    }
    applyAppIdentity(item);
    if (deferredInstallPrompt) {
      const p = deferredInstallPrompt;
      deferredInstallPrompt = null;
      p.prompt();
      p.userChoice
        .then((res) => {
          if (res && res.outcome === "accepted") toast(`Installing ${item.name} as a standalone app...`);
          else toast("Install cancelled — you can install anytime from the app header.");
        })
        .catch(() => openInstallGuideModal(item, col));
      return;
    }
    openInstallGuideModal(item, col);
  }

  function detectPlatform() {
    const ua = (typeof navigator !== "undefined" && navigator.userAgent) ? navigator.userAgent : "";
    if (/android/i.test(ua)) return "android";
    if (/windows|win64|win32/i.test(ua)) return "windows";
    return "other";
  }

  function binaryUrlFor(slug, kind) {
    const safe = String(slug || "").replace(/[^a-z0-9-]/gi, "");
    if (kind === "apk") return `/downloads/${safe}.apk`;
    if (kind === "mac") return `/downloads/${safe}-mac.zip`;
    return `/downloads/${safe}.exe`;
  }

  function downloadBinary(slug, kind) {
    const safe = String(slug || "").replace(/[^a-z0-9-]/gi, "");
    const url = binaryUrlFor(safe, kind);
    const filename = kind === "apk" ? `${safe}.apk` : (kind === "mac" ? `${safe}-mac.zip` : `${safe}.exe`);
    const a = document.createElement("a");
    a.href = url;
    a.setAttribute("download", filename);
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast(
      kind === "apk"
        ? `Downloading Android app (${filename})...`
        : kind === "mac"
          ? `Downloading Mac app (${filename})...`
          : `Downloading Windows software (${filename})...`
    );
  }

  // Internal app metadata descriptor (NOT downloaded as a code/JSON file to the user)
  function buildLauncherManifest(rec) {
    return {
      schema: "khatu-universal/standalone-app/v3",
      app: {
        slug: rec.slug,
        name: rec.name,
        engine: rec.engine,
        edition: rec.edition,
        sector: rec.sector,
        domain: rec.domain,
        targetAudience: rec.niche
      },
      launchUrl: `${ORIGIN}${softwareRoute(rec.slug)}`,
      webManifest: `${ORIGIN}/software/manifests/${rec.slug}.webmanifest`,
      icon192: `${ORIGIN}${appIconUrl(rec.slug, 192)}`,
      icon512: `${ORIGIN}${appIconUrl(rec.slug, 512)}`,
      license: {
        tier: "FREE",
        status: rec.status || "ACTIVE",
        keyChecksum: hashKeySync(rec.activationKey)
      },
      smartEngine: {
        mode: "built-in",
        requiresApiKey: false,
        instantOfflineReady: true
      }
    };
  }

  // Built-In Khatu Smart Engine — works instantly with zero external API keys
  function runSmartEngine(rec, mode, briefRaw, style, lang) {
    const brief = String(briefRaw || "").trim() || rec.samplePrompt || rec.domain;
    const words = brief.split(/\s+/).filter(Boolean).length;
    const estSec = Math.max(4, Math.round((words / 145) * 60));
    const introNote =
      lang === "hinglish" ? "Language: Hinglish | Zero API Key · Built-In Smart Engine" :
      lang === "hindi" ? "भाषा: हिंदी | बिना API Key · इनबिल्ट स्मार्ट इंजन" :
      "Language: English | Zero API Key · Built-In Smart Engine";
    const styleLabel =
      style === "checklist" ? "QUICK CHECKLIST" :
      style === "steps" ? "STEP-BY-STEP GUIDE" :
      style === "production" ? "PRODUCTION READY" :
      "DETAILED BLUEPRINT";

    let body = [];
    if (rec.slug === "ai-video-studio-lite") {
      body = lang === "hinglish" ? [
        `[00:00-00:04] HOOK FRAME: Strong close-up + bold text overlay — "${brief.slice(0, 42)}"`,
        `[00:04-00:22] MAIN POINT: 3 fast B-roll cuts, har 3 second me visual change, clear voiceover (~140 WPM).`,
        `[00:22-00:45] LIVE PROOF: Before/after ya simple real example dikhao taaki viewer ruke.`,
        `[00:45-END] PAYOFF & CTA: Ek crisp takeaway + "Save / Share" prompt.`,
        `Export Settings: 1080x1920 (Shorts/Reels) ya 1920x1080 (YouTube), 30/60 fps, -14 LUFS audio.`
      ] : lang === "hindi" ? [
        `[00:00-00:04] हुक फ्रेम: विषय "${brief.slice(0, 42)}" पर दमदार शुरुआत और बड़ा टेक्स्ट।`,
        `[00:04-00:22] मुख्य व्याख्या: हर 3-4 सेकंड में नया B-roll शॉट और साफ वॉइसओवर (~140 WPM)।`,
        `[00:22-00:45] उदाहरण और प्रमाण: स्क्रीन पर आसान तुलना या स्टेप-बाय-स्टेप डेमो दिखाएँ।`,
        `[00:45-अंत] निष्कर्ष व CTA: मुख्य सीख दोहराएँ और अगला एक्शन बताएँ।`,
        `एक्सपोर्ट सेटिंग्स: 1080x1920 (Shorts/Reels) या 1920x1080 (YouTube), 30/60 fps, -14 LUFS।`
      ] : [
        `[00:00-00:04] HOOK FRAME: Tight visual + bold 4-word headline for "${brief.slice(0, 42)}"`,
        `[00:04-00:22] CORE EXPLAINER: 3 fast B-roll cuts + diagram callouts every 3-4 seconds (~140 WPM).`,
        `[00:22-00:45] PROOF & WALKTHROUGH: Split-screen before/after or real-world demo.`,
        `[00:45-END] PAYOFF & CTA: Crisp 1-line takeaway + clean end-card prompt.`,
        `Export Spec: 1080x1920 (Shorts/Reels) or 1920x1080 (YouTube), 30/60 fps, -14 LUFS loudness.`
      ];
    } else if (rec.slug === "script-storyboard-generator") {
      body = [
        `SCENE 01 [00:00-00:06] — OPENING HOOK`,
        `  FRAME: Medium close-up, high contrast subject, clean backdrop.`,
        `  VO: "${lang === "hinglish" ? "Aaj hum seedhe dekhenge:" : lang === "hindi" ? "आज हम आसानी से समझेंगे:" : "Here is the fastest breakdown of:"} ${brief.slice(0, 52)}"`,
        `  ON-SCREEN TEXT: CORE IDEA #1`,
        `SCENE 02 [00:06-00:22] — PROBLEM & SETUP`,
        `  FRAME: Overhead/wide shot introducing the starting setup and main challenge.`,
        `  B-ROLL: 2-second cutaway showing the most common mistake viewers make.`,
        `SCENE 03 [00:22-00:44] — 3-STEP WALKTHROUGH`,
        `  FRAME: Tight action shots numbered Step 1, Step 2, Step 3 (under 12 words per line).`,
        `SCENE 04 [00:44-00:58] — RECAP & NEXT ACTION`,
        `  FRAME: Clean result frame with checklist overlay and clear closing cue.`
      ];
    } else if (rec.slug === "legacy-pc-booster") {
      body = [
        `1. WINDOWS SAFE CLEANUP (Run PowerShell as Administrator):`,
        `   Remove-Item "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue`,
        `   sfc /scannow`,
        `   DISM /Online /Cleanup-Image /RestoreHealth`,
        `   cleanmgr`,
        `2. LINUX SAFE CLEANUP (Terminal):`,
        `   sudo apt clean && sudo apt autoremove -y`,
        `   free -h && df -h`,
        `   systemd-analyze blame | head -n 15`,
        `3. PRACTICAL SPEED CHECKLIST:`,
        `   [ ] Disable heavy Startup apps (Task Manager -> Startup tab).`,
        `   [ ] Turn ON browser Memory Saver / Sleeping Tabs on 4 GB - 8 GB RAM.`,
        `   [ ] Keep 15-20% free storage on the OS drive.`,
        `   [ ] On older HDD laptops, a SATA/NVMe SSD upgrade delivers 4x-6x faster boot.`
      ];
    } else if (rec.slug === "document-pdf-master") {
      body = [
        `================================================================`,
        `DOCUMENT & PDF MASTER — ${styleLabel}`,
        `Prepared: ${new Date().toLocaleDateString("en-IN")}`,
        `Subject: ${brief}`,
        `================================================================`,
        `1. EXECUTIVE SUMMARY`,
        `   Clean structured document prepared for: ${brief}`,
        `2. DELIVERABLES & BREAKDOWN`,
        `   [ ] Section A — Scope, Objectives & Key Requirements`,
        `   [ ] Section B — Timeline, Phases & Owners`,
        `   [ ] Section C — Cost / GST Summary Table`,
        `   [ ] Section D — Approval & Sign-Off Terms`,
        `3. EXPORT: Click "Print / Save as PDF" below for instant PDF output.`
      ];
    } else if (rec.slug === "audio-voice-studio") {
      body = [
        `SCRIPT WORD COUNT: ${words} words`,
        `ESTIMATED VOICEOVER DURATION:`,
        `  - Fast / Reels (165 WPM): ~${Math.max(3, Math.round((words / 165) * 60))} sec`,
        `  - Natural / YouTube (145 WPM): ~${estSec} sec`,
        `  - Calm / Tutorial (120 WPM): ~${Math.max(5, Math.round((words / 120) * 60))} sec`,
        `MIC & ROOM PREP CHECKLIST:`,
        `  [ ] Keep mic 6-8 inches away, slightly off-axis to reduce plosives.`,
        `  [ ] Record 5 seconds of quiet room tone before speaking for noise cleanup.`,
        `  [ ] Target recording peaks between -12 dB and -6 dB.`,
        `  [ ] Start EQ: High-pass at 80 Hz + gentle clarity lift around 3.5 kHz.`,
        `TIP: Use "Play 440 Hz Test Tone" below to verify headphones or speakers.`
      ];
    } else {
      body = [
        `1. ARCHITECTURE & DESIGN CHECKLIST:`,
        `   - Separate validation, core business logic, and I/O layers cleanly.`,
        `   - Handle empty, malformed, timeout, and offline states gracefully.`,
        `   - Keep secrets strictly in environment variables (never in client code).`,
        `2. SECURITY & RELIABILITY GATES:`,
        `   - Sanitize all untrusted inputs; avoid dynamic code execution and raw markup injection.`,
        `   - Add rate limiting, consistent error codes, and least-privilege access checks.`,
        `3. EXECUTION PLAN:`,
        `   Phase 1: Define clear schemas & request/response contracts.`,
        `   Phase 2: Build clean modular functions with unit tests.`,
        `   Phase 3: Run edge-case verification before shipping.`
      ];
    }

    if (style === "checklist") {
      body = body.map((line) => (line.trim() && !line.trim().startsWith("[") && !line.startsWith("=") ? `[ ] ${line.trim()}` : line));
    }

    return [
      `=== ${rec.name.toUpperCase()} · ${mode.toUpperCase()} (${styleLabel}) ===`,
      `Route: ${softwareRoute(rec.slug)} | ${introNote}`,
      `Brief: ${brief}`,
      ``,
      ...body,
      ``,
      `Status: Completed instantaneously with zero API keys or external sign-up.`
    ].join("\n");
  }

  function playTestTone() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) { toast("Web Audio API is unavailable in this browser."); return; }
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = 440;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.85);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.9);
      setTimeout(() => { try { ctx.close(); } catch (_) {} }, 1000);
      toast("Playing 440 Hz test tone...");
    } catch (_) {
      toast("Audio playback blocked by browser settings.");
    }
  }

  function makeModal(accent) {
    const overlay = el("div", { class: "ku-sw-overlay", role: "dialog", "aria-modal": "true" });
    const modal = el("div", { class: "ku-sw-modal", style: `--swc:${accent || "#00E5FF"};` });
    const close = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (ev) => { if (ev.key === "Escape") close(); };
    overlay.addEventListener("click", (ev) => { if (ev.target === overlay) close(); });
    document.addEventListener("keydown", onKey);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    return { overlay, modal, close };
  }

  // Component: System Specs Modal
  function SpecsModalComponent(item, col) {
    const { modal, close } = makeModal(col);
    const list = el("ul", { style: "margin:6px 0 0;padding-left:18px;color:#334155;font-size:0.8rem;line-height:1.55;" },
      (item.highlights || []).map((h) => el("li", { text: h }))
    );
    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", { style: "display:flex;align-items:center;gap:10px;" }, [
          appIconEl(item.slug, item.name, 42),
          el("div", {}, [
            el("span", { class: "ku-sw-tag", text: `${item.sector} · STANDALONE APP` }),
            el("h3", { text: item.name })
          ])
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close info", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.84rem;color:#334155;line-height:1.5;", text: item.desc }),
      el("div", { class: "ku-sw-panel", style: "margin-bottom:12px;font-size:0.8rem;" }, [
        el("div", { text: `Clean App Route: ${softwareRoute(item.slug)}` }),
        el("div", { text: `Edition: ${item.edition} (${item.size})` }),
        el("div", { text: `Category: ${item.domain} · Ideal For: ${item.niche}` }),
        el("div", { text: "Engine: Built-In Khatu Smart Engine (NO API Key Required)" }),
        el("div", { text: "Install: Dedicated Standalone App Window (Zero VS Code / Zero Code Files)" }),
        list
      ]),
      el("div", { style: "display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;" }, [
        el("button", { type: "button", class: "ku-sw-btn", text: "Install & Launch App", onclick: () => { close(); downloadSoftware(item, col); } }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Close", onclick: close })
      ])
    );
  }

  // Component: Full-Page Unlocked Software Workspace with Built-In Smart Engine (NO API Key!)
  function WorkspaceComponent(rec, col) {
    document.querySelectorAll(".ku-sw-fullpage").forEach((n) => n.remove());
    pushSoftwareRoute(rec.slug);
    const prevOverflow = document.body.style.overflow;
    const page = el("section", { class: "ku-sw-fullpage", id: "ku-sw-active-app", style: `--swc:${col || "#00E5FF"};`, "aria-label": rec.name });
    let vidStop = null;
    let maxStop = null;
    const close = () => {
      if (typeof vidStop === "function") try { vidStop(); } catch (_) {}
      if (typeof maxStop === "function") try { maxStop(); } catch (_) {}
      page.remove();
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onEsc);
      restorePreviousRoute();
    };
    const onEsc = (ev) => { if (ev.key === "Escape") close(); };
    document.addEventListener("keydown", onEsc);

    const styleSel = el("select", { class: "ku-sw-sel", id: "ku-sw-style", "aria-label": "Output style" }, [
      el("option", { value: "blueprint", text: "Style: Detailed Blueprint" }),
      el("option", { value: "checklist", text: "Style: Quick Checklist" }),
      el("option", { value: "steps", text: "Style: Step-by-Step Guide" }),
      el("option", { value: "production", text: "Style: Production Ready" })
    ]);
    const langSel = el("select", { class: "ku-sw-sel", id: "ku-sw-lang", "aria-label": "Output language" }, [
      el("option", { value: "english", text: "Language: English" }),
      el("option", { value: "hinglish", text: "Language: Hinglish" }),
      el("option", { value: "hindi", text: "Language: Hindi" })
    ]);

    let activeWf = rec.defaultMode || "video";
    const tabsWrap = el("div", { class: "ku-sw-tabs" });
    const wfBtns = [];
    [["video", "Video Generation Workflow"], ["script", "Script & Storyboard"], ["multi", "Multimodal Analysis"], ["auto", "Task Automation"]].forEach(([id, lbl]) => {
      const b = el("button", {
        type: "button",
        class: id === activeWf ? "ku-sw-btn" : "ku-sw-btn-ghost",
        text: lbl,
        onclick: () => {
          activeWf = id;
          wfBtns.forEach((x) => { x.btn.className = x.id === id ? "ku-sw-btn" : "ku-sw-btn-ghost"; });
        }
      });
      wfBtns.push({ id, btn: b });
      tabsWrap.appendChild(b);
    });

    const briefIn = el("textarea", {
      class: "ku-sw-input",
      rows: "4",
      id: "ku-sw-wf-in",
      placeholder: rec.placeholder || `Describe your ${rec.domain} project, scene, or task...`
    });
    const outBox = el("div", {
      class: "ku-sw-out",
      id: "ku-sw-wf-out",
      text: `Activated: ${rec.name}\nRoute: ${softwareRoute(rec.slug)}\nBuilt-In Khatu Smart Engine: Ready (no API key needed).\nClick a quick preset chip or enter your brief above and press Run Smart Engine.`
    });

    const executeRun = () => {
      outBox.textContent = runSmartEngine(rec, activeWf, briefIn.value, styleSel.value, langSel.value);
    };

    const presetRow = el("div", { class: "ku-sw-tabs" }, (rec.presets || []).map((pr) =>
      el("button", {
        type: "button",
        class: "ku-sw-pill",
        text: pr,
        onclick: () => {
          briefIn.value = pr;
          executeRun();
        }
      })
    ));

    const actionRow = [
      el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-wf-run", text: "Run Smart Engine", onclick: executeRun }),
      el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Output", onclick: () => copyText(outBox.textContent, "Output copied!") }),
      el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Download .txt Report", onclick: () => downloadTxt(`khatu-${rec.slug}-output.txt`, outBox.textContent) }),
      el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy App URL", onclick: () => copyText(`${ORIGIN}${softwareRoute(rec.slug)}`, "Clean app URL copied!") })
    ];
    if (rec.slug === "document-pdf-master") {
      actionRow.push(el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Print / Save as PDF", onclick: () => window.print() }));
    }
    if (rec.slug === "audio-voice-studio") {
      actionRow.push(el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Play 440 Hz Test Tone", onclick: playTestTone }));
    }

    applyAppIdentity(rec);
    const installBtn = isStandaloneApp()
      ? el("span", { class: "ku-sw-free-chip", text: "INSTALLED APP" })
      : el("button", {
          type: "button",
          class: "ku-sw-btn",
          "data-ku-sw-install-btn": "1",
          "data-ready-label": "Install App",
          text: "Install App",
          onclick: () => triggerAppInstall(rec, col)
        }, [svg("download", 13)]);

    const dedicated = isDedicatedAppMode();
    const headActions = dedicated
      ? [
          el("span", { class: "ku-sw-free-chip", text: "ACTIVATED" }),
          el("button", {
            type: "button", class: "ku-sw-btn-ghost", text: "Lock / Change Key",
            onclick: () => {
              try { localStorage.removeItem("ku_activated_" + rec.slug); } catch (_) {}
              ActivationGateComponent(rec, col);
            }
          })
        ]
      : [
          el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Windows .EXE", onclick: () => downloadBinary(rec.slug, "exe") }, [svg("download", 13)]),
          el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Mac .ZIP", onclick: () => downloadBinary(rec.slug, "mac") }, [svg("download", 13)]),
          el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Android .APK", onclick: () => downloadBinary(rec.slug, "apk") }, [svg("download", 13)]),
          installBtn,
          el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Back to Software Hub", onclick: close }),
          el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close software", onclick: close }, [svg("close", 16)])
        ];

    const head = el("header", { class: "ku-sw-fp-head" }, [
      el("div", { style: "display:flex;align-items:center;gap:11px;" }, [
        appIconEl(rec.slug, rec.name, 42),
        el("div", {}, [
          el("span", { class: "ku-sw-tag", text: dedicated ? "MAX EDITION · STANDALONE SOFTWARE" : `${softwareRoute(rec.slug)} · STANDALONE APP` }),
          el("h2", { text: rec.name })
        ])
      ]),
      el("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap;" }, headActions)
    ]);

    const maxSlot = el("div", { class: "ku-sw-panel", id: "ku-sw-max-mount" });
    const videoSlot = (rec.slug === "ai-video-studio-lite" || rec.slug === "script-storyboard-generator" || rec.slug === "audio-voice-studio")
      ? el("div", { class: "ku-sw-panel", id: "ku-sw-video-mount" })
      : null;

    const body = el("div", { class: "ku-sw-fp-body" }, [
      maxSlot,
      videoSlot,
      el("div", { class: "ku-sw-panel" }, [
        el("div", { style: "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;" }, [
          el("strong", { style: "color:#0284C7;font-size:0.88rem;", text: "Built-In Khatu Smart Engine" }),
          el("span", { class: "ku-sw-free-chip", text: "READY · NO API KEY REQUIRED" })
        ]),
        el("div", { style: "display:flex;flex-wrap:wrap;gap:8px;" }, [styleSel, langSel]),
        (rec.presets && rec.presets.length) ? presetRow : null
      ]),
      el("div", { class: "ku-sw-panel" }, [
        tabsWrap,
        briefIn,
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, actionRow),
        outBox
      ])
    ]);

    page.append(head, body);
    document.body.appendChild(page);
    document.body.style.overflow = "hidden";

    const mountMax = () => {
      if (window.KUFlagshipMax && typeof window.KUFlagshipMax.mount === "function") {
        maxStop = window.KUFlagshipMax.mount(maxSlot, rec.slug, { toast });
      }
    };
    if (window.KUFlagshipMax && typeof window.KUFlagshipMax.mount === "function") mountMax();
    else {
      const ms = document.createElement("script");
      ms.src = "/core/flagshipAppsMax.js?v=2";
      ms.onload = mountMax;
      document.head.appendChild(ms);
    }

    if (videoSlot) {
      const mountNow = () => {
        if (window.KUVideoStudio && typeof window.KUVideoStudio.mount === "function") {
          vidStop = window.KUVideoStudio.mount(videoSlot, { title: rec.name, script: (rec.presets || []).join("\n"), mood: rec.slug === "audio-voice-studio" ? "lofi" : "auto" });
        }
      };
      if (window.KUVideoStudio && window.KUVideoStudio.applyAiEditCommand) mountNow();
      else {
        const s = document.createElement("script");
        s.src = "/core/videoStudioEngine.js?v=3";
        s.onload = mountNow;
        document.head.appendChild(s);
      }
    }
  }

  // Component: Locked Activation Key Gate (direct software start — works 100% offline!)
  function ActivationGateComponent(rec, col) {
    if (rec.status === "DEACTIVATED") {
      toast("This software is deactivated. Reactivate it in Profile -> My Software Vault.");
      return;
    }
    const dedicated = isDedicatedAppMode();
    if (dedicated) applyDedicatedAppChrome();
    else pushSoftwareRoute(rec.slug);
    const { modal, close } = makeModal(col || rec.color || "#00E5FF");
    const keyIn = el("input", {
      type: "text",
      class: "ku-sw-input",
      id: "ku-sw-act-input",
      style: "width:100%;text-align:center;font-family:ui-monospace,monospace;letter-spacing:0.08em;font-weight:800;",
      placeholder: "KU-ACT-XXXX-XXXX-XXXX",
      autocomplete: "off",
      "aria-label": "Enter Your Activation Key"
    });
    const errEl = el("div", { class: "ku-sw-err", id: "ku-sw-act-err" });
    const tryUnlock = () => {
      const entered = keyIn.value.trim().toUpperCase();
      const matchVault = rec.activationKey && hashKeySync(entered) === hashKeySync(rec.activationKey);
      const matchChecksum = verifyKeyChecksum(entered, rec.slug);
      if (!matchVault && !matchChecksum) {
        errEl.textContent = "Invalid Activation Key for this software. Copy your exact KU-ACT-XXXX-XXXX-XXXX code from the Download window or Profile -> My Software Vault.";
        return;
      }
      try { localStorage.setItem("ku_activated_" + rec.slug, entered); } catch (_) {}
      close();
      WorkspaceComponent(Object.assign({}, rec, { activationKey: entered }), col || rec.color);
      toast(`${rec.name} activated!`);
      try {
        const prof = JSON.parse(localStorage.getItem("khatu_universal_profile_v1") || "null");
        const em = prof && prof.authMode === "google" && prof.user && prof.user.email ? prof.user.email : "";
        const nm = prof && prof.user && (prof.user.displayName || prof.user.name) ? (prof.user.displayName || prof.user.name) : "Creator";
        if (em && typeof window.kuSendEmail === "function") {
          window.kuSendEmail("software_activation", em, "", {
            name: nm,
            app_name: rec.name,
            app_slug: rec.slug,
            key_last4: entered.slice(-4)
          });
        }
      } catch (_) {}
    };
    keyIn.addEventListener("keydown", (e) => { if (e.key === "Enter") tryUnlock(); });

    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", { style: "display:flex;align-items:center;gap:11px;" }, [
          appIconEl(rec.slug, rec.name, 46),
          el("div", {}, [
            el("span", { class: "ku-sw-tag", text: dedicated ? `${rec.name.toUpperCase()} · ACTIVATION` : `SECURITY LOCK · ${softwareRoute(rec.slug)}` }),
            el("h3", { text: "Enter Your Activation Key" })
          ])
        ]),
        dedicated ? null : el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close gate", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.82rem;color:#334155;line-height:1.48;", text: dedicated ? `Activate "${rec.name}" using your KU-ACT key to start the full standalone software immediately.` : `Unlock "${rec.name}" (${softwareRoute(rec.slug)}) by entering the unique key generated when you downloaded it.` }),
      keyIn,
      errEl,
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;" }, [
        el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-act-unlock", style: "flex:1;justify-content:center;padding:11px;", text: dedicated ? "Activate & Start Software" : "Unlock & Launch Software", onclick: tryUnlock }),
        dedicated ? null : el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Cancel", onclick: close })
      ]),
      el("p", { style: "margin:11px 0 0;font-size:0.74rem;color:#475569;text-align:center;", text: "Apna code bhool gaye? Website par Download Software popup ya Profile -> My Software Vault se copy karein." })
    );
    setTimeout(() => keyIn.focus(), 60);
  }

  // Component: Software Download Modal — Windows Download / Mac Download + Copy Code right below
  function DownloadModalComponent(rec, col) {
    const { modal, close } = makeModal(col || "#00E5FF");
    const appMeta = findSoftware(rec.slug) || rec;
    const companyLogo = el("img", {
      src: "/static/img/ku-asset-5ba817aa9a.png",
      alt: "KHATU UNIVERSAL",
      width: "22",
      height: "22",
      style: "width:22px;height:22px;border-radius:6px;object-fit:cover;border:1px solid rgba(56,189,248,0.4);"
    });
    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", { style: "display:flex;align-items:center;gap:11px;" }, [
          appIconEl(rec.slug, rec.name, 48),
          el("div", {}, [
            el("div", { style: "display:inline-flex;align-items:center;gap:6px;margin-bottom:3px;" }, [
              companyLogo,
              el("span", { class: "ku-sw-tag", text: "KHATU UNIVERSAL · MAX EDITION" })
            ]),
            el("h3", { text: rec.name })
          ])
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close modal", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.82rem;color:#334155;line-height:1.45;", text: "Apna system chunein aur software file download karein (custom icon + KHATU UNIVERSAL branding embedded):" }),
      // Primary 2-button choice: Windows Download | Mac Download
      el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:14px;" }, [
        el("button", {
          type: "button",
          class: "ku-sw-btn",
          id: "ku-sw-dl-exe",
          style: "padding:12px 14px;font-size:0.88rem;justify-content:center;background:linear-gradient(135deg,#0284c7,#2563eb);color:#FFFFFF;",
          text: "Windows Download",
          onclick: () => downloadBinary(rec.slug, "exe")
        }, [svg("download", 15)]),
        el("button", {
          type: "button",
          class: "ku-sw-btn",
          id: "ku-sw-dl-mac",
          style: "padding:12px 14px;font-size:0.88rem;justify-content:center;background:linear-gradient(135deg,#334155,#0f172a);color:#FFFFFF;border:1px solid rgba(148,163,184,0.45);",
          text: "Mac Download",
          onclick: () => downloadBinary(rec.slug, "mac")
        }, [svg("download", 15)])
      ]),
      // Access / Activation Code + prominent Copy Code button right below
      el("div", { style: "font-size:0.72rem;color:#475569;text-transform:uppercase;letter-spacing:0.06em;font-weight:800;" }, [
        document.createTextNode(`Your Activation Key: ${rec.activationKey}`)
      ]),
      el("div", { class: "ku-sw-key-big", id: "ku-sw-dl-key", text: rec.activationKey }),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;" }, [
        el("button", {
          type: "button",
          class: "ku-sw-btn",
          id: "ku-sw-dl-copy",
          style: "flex:1;justify-content:center;",
          text: "Copy Code",
          onclick: () => copyText(rec.activationKey, "Code copied! (" + rec.activationKey + ")")
        }, [svg("copy", 14)]),
        el("button", {
          type: "button",
          class: "ku-sw-btn-ghost",
          id: "ku-sw-dl-launch",
          text: "Open App Now",
          onclick: () => {
            close();
            if (isOnExactAppRoute(rec.slug)) ActivationGateComponent(rec, col);
            else openStandaloneAppWindow(rec.slug);
          }
        })
      ]),
      // Secondary options: Zero-warning standalone install + Android APK
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #E2E8F0;" }, [
        el("button", {
          type: "button",
          class: "ku-sw-btn-ghost",
          id: "ku-sw-dl-install",
          style: "font-size:0.78rem;padding:8px 12px;background:#F0FDF4;border-color:#86EFAC;color:#166534;",
          "data-ku-sw-install-btn": "1",
          "data-ready-label": "Install App (Avast-Safe / Zero Warning)",
          text: isStandaloneApp() ? "Installed App" : "Install App (Avast-Safe / Zero Warning)",
          disabled: isStandaloneApp() ? "disabled" : null,
          onclick: () => triggerAppInstall(appMeta, col)
        }),
        el("button", {
          type: "button",
          class: "ku-sw-btn-ghost",
          id: "ku-sw-dl-apk",
          style: "font-size:0.78rem;padding:8px 12px;",
          text: "Android (.APK)",
          onclick: () => downloadBinary(rec.slug, "apk")
        })
      ]),
      (() => {
        const hashTxt = el("span", { text: "Loading verified SHA-256 checksum..." });
        const box = el("div", { class: "ku-sw-safety-box" }, [
          el("strong", { text: "Verified File Safety & Antivirus Notice" }),
          el("div", { style: "margin-top:3px;", text: "This software is saved in your Profile. You can view your key anytime from there. Clean local build using official Win32 ShellExecuteW (no hidden shell launchers). If Avast or SmartScreen warns about an unsigned new app, use 'Install App (Avast-Safe / Zero Warning)' above or verify the SHA-256 hash below." }),
          el("div", { class: "ku-sw-hash-row" }, [
            hashTxt,
            el("button", { type: "button", class: "ku-sw-pill", text: "checksums.sha256", onclick: () => window.open("/downloads/checksums.sha256", "_blank", "noopener") })
          ])
        ]);
        fetch("/downloads/security-manifest.json", { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((m) => {
            const info = m && m.files && m.files[`${rec.slug}.exe`];
            if (info && info.sha256) hashTxt.textContent = `EXE SHA-256: ${info.sha256}`;
            else hashTxt.textContent = "Check /downloads/checksums.sha256 to verify file integrity.";
          })
          .catch(() => { hashTxt.textContent = "Check /downloads/checksums.sha256 to verify file integrity."; });
        return box;
      })()
    );
  }

  const vaultRenderers = [];
  function notifyVaultChanged() { vaultRenderers.forEach((fn) => { try { fn(); } catch (_) {} }); }

  function downloadSoftware(item, col) {
    const key = generateActivationKey(item.slug);
    const rec = {
      id: `sw_${Date.now()}_${Math.floor(Math.random() * 9999)}`,
      slug: item.slug,
      name: item.name,
      engine: item.engine,
      domain: item.domain,
      niche: item.niche,
      edition: item.edition,
      size: item.size,
      sector: item.sector,
      desc: item.desc,
      defaultMode: item.defaultMode || "video",
      placeholder: item.placeholder || "",
      presets: item.presets || [],
      samplePrompt: item.samplePrompt || "",
      activationKey: key,
      status: "ACTIVE",
      downloadedAt: new Date().toISOString()
    };
    const vault = readArr(VAULT_KEY);
    vault.unshift(rec);
    writeArr(VAULT_KEY, vault.slice(0, 120));
    notifyVaultChanged();
    applyAppIdentity(item);
    DownloadModalComponent(rec, col || colorForSlug(item.slug, 0));
    return rec;
  }

  // Component: Profile -> My Software Vault
  function VaultComponent(host) {
    if (!host || host.dataset.swVaultMounted === "1") return;
    host.dataset.swVaultMounted = "1";
    host.classList.add("ku-sw-vault");

    const revealed = new Set();
    const render = () => {
      const list = readArr(VAULT_KEY);
      host.innerHTML = "";
      host.appendChild(el("div", { class: "ku-sw-vault-head" }, [
        el("h3", { text: `My Software Vault (${list.length})` }),
        el("span", { class: "ku-sw-free-chip", text: "SAVED KEYS & STANDALONE APPS" })
      ]));
      if (!list.length) {
        host.appendChild(el("p", { style: "margin:0;font-size:0.82rem;color:#475569;", text: "No saved software yet. Visit Services -> Software Hub (or /software) to install any of the 6 flagship standalone apps." }));
        return;
      }
      const vlist = el("div", { class: "ku-sw-vlist" });
      list.forEach((rec, idx) => {
        const isActive = rec.status !== "DEACTIVATED";
        const isRev = revealed.has(rec.id);
        const masked = rec.activationKey ? `KU-ACT-••••-••••-${rec.activationKey.slice(-4)}` : "N/A";
        const col = colorForSlug(rec.slug, idx);
        // Hydrate presets from current flagship catalog for older vault records
        const curMeta = findSoftware(rec.slug);
        const enriched = curMeta ? Object.assign({}, curMeta, rec, { presets: curMeta.presets }) : rec;
        vlist.appendChild(el("article", { class: "ku-sw-vitem" }, [
          el("div", { class: "ku-sw-vitem-top" }, [
            el("div", { style: "display:flex;align-items:center;gap:10px;min-width:0;" }, [
              appIconEl(rec.slug, rec.name, 36),
              el("div", { style: "min-width:0;" }, [
                el("strong", { style: "color:#FFFFFF;font-size:0.9rem;", text: rec.name }),
                el("div", { style: "font-size:0.72rem;color:#475569;", text: `${softwareRoute(rec.slug)} · ${rec.edition} · ${rec.domain}` })
              ])
            ]),
            el("span", { class: "ku-sw-status " + (isActive ? "active" : "deactivated"), text: isActive ? "ACTIVE" : "DEACTIVATED" })
          ]),
          el("div", { class: "ku-sw-keybox" }, [
            el("span", { class: "ku-sw-key-txt", text: isRev ? rec.activationKey : masked }),
            el("div", { style: "display:flex;gap:6px;" }, [
              el("button", {
                type: "button", class: "ku-sw-btn-ghost", style: "padding:4px 8px;font-size:0.7rem;",
                text: isRev ? "Hide" : "Reveal Key",
                onclick: () => { if (isRev) revealed.delete(rec.id); else revealed.add(rec.id); render(); }
              }),
              el("button", {
                type: "button", class: "ku-sw-btn", style: "padding:4px 9px;font-size:0.7rem;",
                text: "Copy",
                onclick: () => copyText(rec.activationKey, "Activation Key copied!")
              })
            ])
          ]),
          el("div", { class: "ku-sw-vacts" }, [
            el("button", {
              type: "button", class: "ku-sw-btn", style: "padding:6px 11px;font-size:0.74rem;",
              disabled: isActive ? null : "disabled",
              text: "Open App",
              onclick: () => ActivationGateComponent(enriched, col)
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost", style: "padding:6px 10px;font-size:0.74rem;",
              text: "Download .EXE",
              onclick: () => downloadBinary(rec.slug, "exe")
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost", style: "padding:6px 10px;font-size:0.74rem;",
              text: "Download Mac",
              onclick: () => downloadBinary(rec.slug, "mac")
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost", style: "padding:6px 10px;font-size:0.74rem;",
              text: "Download .APK",
              onclick: () => downloadBinary(rec.slug, "apk")
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost", style: "padding:6px 10px;font-size:0.74rem;",
              text: isActive ? "Deactivate" : "Reactivate",
              onclick: () => {
                const all = readArr(VAULT_KEY);
                const hit = all.find((x) => x.id === rec.id);
                if (hit) { hit.status = isActive ? "DEACTIVATED" : "ACTIVE"; writeArr(VAULT_KEY, all); render(); }
              }
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost ku-sw-btn-danger", style: "padding:6px 10px;font-size:0.74rem;",
              text: "Remove",
              onclick: () => {
                const filtered = readArr(VAULT_KEY).filter((x) => x.id !== rec.id);
                writeArr(VAULT_KEY, filtered);
                render();
                toast("Removed from My Software Vault.");
              }
            })
          ])
        ]));
      });
      host.appendChild(vlist);
    };

    vaultRenderers.push(render);
    render();
  }

  // Component: Software Card
  function CardComponent(it) {
    const col = it.color;
    return el("article", { class: "ku-sw-card", style: `--swc:${col};` }, [
      el("div", { class: "ku-sw-c-top" }, [
        el("span", { class: "ku-sw-tag", text: `${it.tag} · MAX` }),
        el("div", { style: "display:inline-flex;gap:5px;align-items:center;" }, [
          el("span", { class: "ku-sw-free-chip", text: "FREE" }),
          el("button", { type: "button", class: "ku-sw-icon-btn", title: "System specs & info", "aria-label": "Info for " + it.name, onclick: () => SpecsModalComponent(it, col) }, [svg("info", 13)])
        ])
      ]),
      el("div", { style: "display:flex;align-items:center;gap:11px;margin:2px 0;" }, [
        appIconEl(it.slug, it.name, 46),
        el("h4", { style: "margin:0;", text: it.name })
      ]),
      el("p", { text: it.desc }),
      el("div", { class: "ku-sw-ed-row" }, [
        el("span", { class: "ku-sw-ed-chip", text: "Win · Mac · APK" }),
        el("span", { class: "ku-sw-ed-chip", text: "MAX Edition" })
      ]),
      el("div", { class: "ku-sw-c-foot" }, [
        el("button", { type: "button", class: "ku-sw-btn", style: "flex:1;", text: "Download Software", onclick: () => downloadSoftware(it, col) }, [svg("download", 13)]),
        el("a", {
          href: softwareRoute(it.slug),
          class: "ku-sw-btn-ghost",
          style: "padding:7px 11px;font-size:0.74rem;",
          text: "Open App",
          onclick: (ev) => {
            if (isOnExactAppRoute(it.slug)) {
              ev.preventDefault();
              openBySlug(it.slug);
            }
          }
        })
      ])
    ]);
  }

  // Open a clean /software/<slug> route directly (no login redirect!)
  function openBySlug(slug) {
    const item = findSoftware(slug);
    if (!item) {
      toast("Software route not found — showing all 6 flagship apps.");
      return;
    }
    applyAppIdentity(item);
    pushSoftwareRoute(slug);
    const saved = readArr(VAULT_KEY).find((x) => x.slug === slug && x.status !== "DEACTIVATED");
    if (saved) {
      ActivationGateComponent(Object.assign({}, item, saved, { presets: item.presets }), item.color);
    } else {
      SpecsModalComponent(item, item.color);
    }
  }

  // Component: Main Curated Software Hub
  function HubComponent(host) {
    if (!host || host.dataset.swHubMounted === "1") return;
    host.dataset.swHubMounted = "1";
    host.classList.add("ku-sw-hub");

    const head = el("div", { class: "ku-sw-head" }, [
      el("div", {}, [
        el("div", { class: "ku-sw-eyebrow" }, [el("span", { class: "ku-sw-dot" }), el("span", { text: "FLAGSHIP SOFTWARE HUB · MAX .EXE & .APK PACKAGES" })]),
        el("h3", { text: "Software Hub — Top 6 MAX Standalone Apps" }),
        el("p", { text: "Download real Windows (.EXE) & Android (.APK) software files — ZERO code files, ZERO VS Code, zero API key required. Har software apne naam ke hisaab se MAX upgraded hai." })
      ]),
      el("div", { class: "ku-sw-head-actions" }, [
        ...(window.location.pathname.startsWith("/software") ? [] : [el("a", { href: "/software", class: "ku-sw-btn-ghost", text: "Dedicated /software Hub" })]),
        el("button", {
          type: "button", class: "ku-sw-btn-ghost",
          text: "My Software Vault",
          onclick: () => {
            if (typeof window.goToPage === "function" && document.getElementById("page-profile")) {
              window.goToPage("profile");
              setTimeout(() => document.getElementById("ku-prof-software-vault-mount")?.scrollIntoView({ behavior: "smooth", block: "start" }), 220);
            } else {
              document.getElementById("ku-prof-software-vault-mount")?.scrollIntoView({ behavior: "smooth", block: "start" });
            }
          }
        })
      ])
    ]);

    const stats = el("div", { class: "ku-sw-stats" }, [
      el("div", { class: "ku-sw-stat" }, [el("strong", { "data-ku-count": "1", text: String(FLAGSHIP_SOFTWARE.length) }), el("span", { text: "Standalone Apps" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "100% FREE" }), el("span", { text: "Zero Payment Required" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "NO API KEY" }), el("span", { text: "Built-In Smart Engine" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "1.3 Cr+" }), el("span", { text: "Tools in Main Directory" })])
    ]);

    const gridEl = el("div", { class: "ku-sw-grid ku-sw-grid-curated", id: "ku-sw-grid" }, FLAGSHIP_SOFTWARE.map(CardComponent));

    const routeBanner = el("div", { class: "ku-sw-route-banner" }, [
      el("div", {}, [
        el("strong", { text: "Looking for the other 1.3 Crore+ tools and specialized utilities?" }),
        el("p", { text: "Nothing was deleted. Every calculator, converter, study simulator, and creator utility lives inside the main Tools & Services directories." })
      ]),
      el("div", { style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center;" }, [
        el("a", { href: "/universe", class: "ku-sw-btn", text: "Open 1.3 Cr+ Tools Universe" }, [svg("arrowRight", 13)]),
        el("a", { href: "/services", class: "ku-sw-btn-ghost", text: "16 Services Directory" })
      ])
    ]);

    host.append(head, stats, gridEl, routeBanner);
    if (window.KUCounters) window.KUCounters.animateAll(stats, true);
  }

  function init() {
    setupInstallHooks();

    // Heartbeat so embedded desktop launcher exits cleanly when window closes
    if (window.__KU_LOCAL_APP_SLUG__) {
      setInterval(() => { fetch("/__ku_ping").catch(() => {}); }, 3000);
      fetch("/__ku_ping").catch(() => {});
    }

    const initialSlug = parseSoftwareSlugFromPath();
    const dedicated = isDedicatedAppMode();

    if (dedicated && initialSlug) {
      const initialItem = findSoftware(initialSlug);
      if (initialItem) {
        applyDedicatedAppChrome();
        applyAppIdentity(initialItem);
        let activatedKey = "";
        try { activatedKey = localStorage.getItem("ku_activated_" + initialSlug) || ""; } catch (_) {}
        const rec = Object.assign({}, initialItem, { activationKey: activatedKey, status: "ACTIVE" });
        setTimeout(() => {
          if (activatedKey) {
            WorkspaceComponent(rec, initialItem.color);
          } else {
            ActivationGateComponent(rec, initialItem.color);
          }
        }, 40);
        window.KUSoftwareHub = {
          TOTAL: FLAGSHIP_SOFTWARE.length,
          SOFTWARE: FLAGSHIP_SOFTWARE,
          routeFor: softwareRoute,
          appIconUrl,
          isStandaloneApp,
          isDedicatedAppMode,
          verifyKeyChecksum,
          openBySlug,
          triggerAppInstall,
          openStandaloneAppWindow,
          downloadBinary,
          binaryUrlFor,
          detectPlatform,
          generateActivationKey,
          hashKeySync,
          buildLauncherManifest,
          runSmartEngine,
          downloadSoftware,
          openActivationGate: ActivationGateComponent,
          refreshVault: notifyVaultChanged
        };
        return;
      }
    }

    const vaultHost = document.getElementById("ku-prof-software-vault-mount");
    if (vaultHost) VaultComponent(vaultHost);

    const hubHost = document.getElementById("ku-software-hub-mount");
    if (hubHost) HubComponent(hubHost);

    if (initialSlug) {
      const initialItem = findSoftware(initialSlug);
      if (initialItem) applyAppIdentity(initialItem);
      const wantsInstall = /[?&]install=1\b/.test(window.location.search || "");
      setTimeout(() => {
        if (wantsInstall && initialItem) {
          const saved = readArr(VAULT_KEY).find((x) => x.slug === initialSlug && x.status !== "DEACTIVATED");
          if (saved) DownloadModalComponent(Object.assign({}, initialItem, saved), initialItem.color);
          else downloadSoftware(initialItem, initialItem.color);
        } else {
          openBySlug(initialSlug);
        }
      }, 80);
    }
    window.addEventListener("popstate", () => {
      const slug = parseSoftwareSlugFromPath();
      if (!slug) {
        document.querySelectorAll(".ku-sw-fullpage").forEach((n) => n.remove());
        document.body.style.overflow = "";
      } else {
        openBySlug(slug);
      }
    });

    window.KUSoftwareHub = {
      TOTAL: FLAGSHIP_SOFTWARE.length,
      SOFTWARE: FLAGSHIP_SOFTWARE,
      routeFor: softwareRoute,
      appIconUrl,
      isStandaloneApp,
      isDedicatedAppMode,
      verifyKeyChecksum,
      openBySlug,
      triggerAppInstall,
      openStandaloneAppWindow,
      downloadBinary,
      binaryUrlFor,
      detectPlatform,
      generateActivationKey,
      hashKeySync,
      buildLauncherManifest,
      runSmartEngine,
      downloadSoftware,
      openActivationGate: ActivationGateComponent,
      refreshVault: notifyVaultChanged
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
