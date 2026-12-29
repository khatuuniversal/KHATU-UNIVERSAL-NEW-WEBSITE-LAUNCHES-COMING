/* KHATU UNIVERSAL — Curated Flagship Software Hub (Top 6 Modular Web Apps)
 * Clean extensionless routing: /software and /software/<slug> (no HTML extensions in URLs, links, or exports).
 * Built-in Google Gemini API (GEMINI_API_KEY) workflow + Download -> Activation Key -> Instant Launch gate.
 * All remaining 3 Crore+ tools remain untouched in /universe and /services.
 */
(function () {
  "use strict";

  const VAULT_KEY = "ku_software_vault_v1";
  const GEMINI_KEY_STORAGE = "ku_sw_gemini_api_key_v1";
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
      size: "Cloud + Local",
      sector: "Creator Studio",
      color: "#00E5FF",
      defaultMode: "video",
      desc: "Plan high-retention Shorts, Reels, and YouTube videos with shot lists, hooks, camera direction, lighting cues, caption overlays, and export checklists.",
      placeholder: "Describe your video topic, target audience, duration (e.g. 60s Short or 8m YouTube), and style...",
      highlights: [
        "Shot-by-shot visual & camera movement planner",
        "Hook + retention pacing breakdown with caption cues",
        "Built-in Gemini API (GEMINI_API_KEY) + offline generator"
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
      size: "Cloud + Local",
      sector: "Creator Studio",
      color: "#A855F7",
      defaultMode: "script",
      desc: "Convert raw ideas or lessons into timed scripts, numbered storyboard frames, spoken dialogue, B-roll callouts, and ready-to-shoot scene sheets.",
      placeholder: "Enter your story idea, tutorial topic, or product pitch to convert into timed scenes...",
      highlights: [
        "Time-coded scenes from 00:00 hook to CTA outro",
        "Dialogue + visual frame + B-roll cue separation",
        "One-click copy for teleprompters and production docs"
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
      size: "Cloud + Local",
      sector: "Engineering",
      color: "#FB7185",
      defaultMode: "auto",
      desc: "Compact engineering workspace for code review checklists, debugging blueprints, API/regex helpers, security audits, and live Gemini-powered coding assistance.",
      placeholder: "Paste a bug description, feature spec, or code snippet you want reviewed or scaffolded...",
      highlights: [
        "Debugging triage, edge-case & security review checklist",
        "API contract, test-case & clean architecture templates",
        "Live Gemini API coding mode with offline fallback"
      ],
      samplePrompt: "Design a clean REST endpoint in Python FastAPI with input validation and rate limiting"
    }
  ];

  const ICONS = {
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>',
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
    const path = (window.location.pathname || "/").replace(/\/+$/, "");
    const m = path.match(/^\/software\/([a-z0-9-]+)$/i);
    return m ? m[1].toLowerCase() : "";
  }
  function pushSoftwareRoute(slug) {
    try {
      const target = softwareRoute(slug);
      if (window.location.pathname !== target) {
        if (!previousUrl) previousUrl = window.location.pathname + window.location.search + window.location.hash;
        window.history.pushState({ kuSoftware: slug }, "", target);
      }
    } catch (_) {}
  }
  function restorePreviousRoute() {
    try {
      const backTo = previousUrl || (window.location.pathname.startsWith("/software/") ? "/software" : null);
      previousUrl = null;
      if (backTo && window.location.pathname !== backTo) {
        window.history.pushState({}, "", backTo);
      }
    } catch (_) {}
  }

  // Cryptographically random Activation Key generator: KU-ACT-XXXX-XXXX-XXXX
  function generateActivationKey() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 12; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    const chars = Array.from(bytes).map((b) => alphabet[b % alphabet.length]);
    return `KU-ACT-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8, 12).join("")}`;
  }

  // Deterministic checksum for activation verification without embedding plaintext keys in exports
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

  // Modern JSON Launcher Manifest export (extensionless launch URL, zero legacy markup downloads)
  function buildLauncherManifest(rec) {
    return {
      schema: "khatu-universal/software-launcher/v1",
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
      license: {
        tier: "FREE",
        status: rec.status || "ACTIVE",
        keyChecksum: hashKeySync(rec.activationKey),
        note: "Open launchUrl and enter your Activation Key from Profile -> My Software Vault."
      },
      aiConfig: {
        envVar: "GEMINI_API_KEY",
        defaultModel: "gemini-2.5-flash",
        supportedModels: ["gemini-2.5-flash", "gemini-2.0-flash"],
        offlineFallback: true
      },
      workflows: ["video", "script", "multi", "auto"],
      samplePrompt: rec.samplePrompt || "",
      exportedAt: rec.downloadedAt || new Date().toISOString()
    };
  }

  function triggerManifestDownload(rec) {
    try {
      const manifest = buildLauncherManifest(rec);
      const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = rec.slug.replace(/[^a-z0-9_-]/gi, "-").slice(0, 48);
      a.download = `khatu-${safeName}-launcher.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1800);
    } catch (_) {}
  }

  // Tailored offline workflow generator per flagship software package
  function buildOfflineOutput(rec, mode, briefRaw) {
    const brief = String(briefRaw || "").trim() || rec.samplePrompt || rec.domain;
    const words = brief.split(/\s+/).filter(Boolean).length;
    const estSec = Math.max(4, Math.round((words / 145) * 60));

    if (rec.slug === "ai-video-studio-lite") {
      return [
        `=== AI VIDEO STUDIO LITE · ${mode.toUpperCase()} PLAN ===`,
        `Route: ${softwareRoute(rec.slug)}`,
        `Topic: ${brief}`,
        `Mode: Offline Studio Blueprint (save GEMINI_API_KEY above for live Gemini API)`,
        ``,
        `[00:00-00:04] HOOK FRAME`,
        `  Visual: Tight close-up / bold motion graphic introducing the core tension.`,
        `  Overlay: Short 4-word headline matching "${brief.slice(0, 40)}"`,
        `[00:04-00:22] CORE EXPLAINER`,
        `  Visual: 3 fast-cut B-roll shots + simple diagram callouts every 3-4 seconds.`,
        `  Audio: Clear voiceover (~140 WPM) + subtle ambient bed at -18 dB.`,
        `[00:22-00:45] PROOF & WALKTHROUGH`,
        `  Visual: Split-screen before/after or real-world example.`,
        `[00:45-END] PAYOFF & CTA`,
        `  Visual: Recap 1 key takeaway + clean end-card prompt.`,
        ``,
        `Export Checklist: 1080x1920 (Shorts/Reels) or 1920x1080 (YouTube), 30/60 fps, -14 LUFS loudness, readable captions.`
      ].join("\n");
    }

    if (rec.slug === "script-storyboard-generator") {
      return [
        `=== SCRIPT & STORYBOARD GENERATOR · ${mode.toUpperCase()} ===`,
        `Route: ${softwareRoute(rec.slug)}`,
        `Project Brief: ${brief}`,
        `Mode: Offline Storyboard Compiler (add GEMINI_API_KEY for live Gemini generation)`,
        ``,
        `SCENE 01 [00:00-00:06] — OPENING HOOK`,
        `  FRAME: Medium close-up, high contrast subject, clean backdrop.`,
        `  VO: "Here is the fastest way to understand ${brief.slice(0, 48)}."`,
        `  TEXT: KEY IDEA #1`,
        ``,
        `SCENE 02 [00:06-00:20] — CONTEXT & SETUP`,
        `  FRAME: Overhead/wide shot showing the problem or starting setup.`,
        `  VO: Break down the main challenge in one plain sentence.`,
        `  B-ROLL: Quick 2-second cutaway illustrating common mistakes.`,
        ``,
        `SCENE 03 [00:20-00:42] — STEP-BY-STEP DEMO`,
        `  FRAME: Tight action shots highlighting steps 1, 2, and 3 sequentially.`,
        `  VO: Keep each step under 12 words for easy viewer retention.`,
        ``,
        `SCENE 04 [00:42-00:55] — SUMMARY & NEXT STEP`,
        `  FRAME: Return to speaker/result frame with clean checklist overlay.`,
        `  VO: Recap the outcome and prompt viewers to save or try step 1.`
      ].join("\n");
    }

    if (rec.slug === "legacy-pc-booster") {
      return [
        `=== LEGACY PC BOOSTER · SAFE TUNE-UP PLAN ===`,
        `Route: ${softwareRoute(rec.slug)}`,
        `System Profile: ${brief}`,
        `Safety Notice: All commands below are non-destructive system diagnostics/cleanup.`,
        ``,
        `1. WINDOWS SAFE CLEANUP (PowerShell as Admin):`,
        `   Remove-Item "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue`,
        `   sfc /scannow`,
        `   cleanmgr`,
        `   # Inspect startup apps: Ctrl+Shift+Esc -> Startup tab`,
        ``,
        `2. LINUX SAFE CLEANUP (Terminal):`,
        `   sudo apt clean && sudo apt autoremove -y`,
        `   free -h && df -h`,
        `   systemd-analyze blame | head -n 15`,
        ``,
        `3. HIGH-IMPACT HARDWARE / OS CHECKLIST:`,
        `   - Disable unnecessary Startup programs & browser background extensions.`,
        `   - Keep at least 15-20% free disk space on the OS drive.`,
        `   - Enable browser Memory Saver / sleeping tabs on 4 GB - 8 GB RAM PCs.`,
        `   - Upgrading from HDD to SATA/NVMe SSD delivers the biggest speed jump.`
      ].join("\n");
    }

    if (rec.slug === "document-pdf-master") {
      return [
        `================================================================`,
        `DOCUMENT & PDF MASTER — PRINT-READY DRAFT`,
        `================================================================`,
        `Prepared: ${new Date().toLocaleDateString("en-IN")}`,
        `Subject: ${brief}`,
        ``,
        `1. EXECUTIVE SUMMARY`,
        `   This structured draft outlines scope, deliverables, and next actions for:`,
        `   "${brief}"`,
        ``,
        `2. KEY SECTIONS & DELIVERABLES`,
        `   [ ] Section A — Scope & Requirements Summary`,
        `   [ ] Section B — Timeline & Milestone Breakdown`,
        `   [ ] Section C — Pricing / GST / Resource Summary`,
        `   [ ] Section D — Approval, Terms & Sign-Off`,
        ``,
        `3. NEXT STEPS`,
        `   Click "Print / Save as PDF" below to export cleanly with zero uploads.`
      ].join("\n");
    }

    if (rec.slug === "audio-voice-studio") {
      return [
        `=== AUDIO & VOICE STUDIO · PACING & PREP REPORT ===`,
        `Script Word Count: ${words} words`,
        `Estimated Voiceover Time:`,
        `  - Fast / Reels (165 WPM): ~${Math.max(3, Math.round((words / 165) * 60))} sec`,
        `  - Natural / YouTube (145 WPM): ~${estSec} sec`,
        `  - Calm / Tutorial (120 WPM): ~${Math.max(5, Math.round((words / 120) * 60))} sec`,
        ``,
        `MIC & ROOM PREP CHECKLIST:`,
        `  [ ] Record 6-8 inches from mic, slightly off-axis to reduce plosives.`,
        `  [ ] Silence fans/AC and capture 5s room tone for noise cleanup.`,
        `  [ ] Target peaks between -12 dB and -6 dB (avoid clipping at 0 dB).`,
        `  [ ] High-pass at 80 Hz; gentle clarity lift near 3-4 kHz.`,
        ``,
        `TIP: Click "Play 440 Hz Test Tone" below to verify headphones/speakers.`
      ].join("\n");
    }

    return [
      `=== CODE ASSISTANT · ENGINEERING BLUEPRINT ===`,
      `Route: ${softwareRoute(rec.slug)}`,
      `Request: ${brief}`,
      `Mode: Offline Review & Scaffold (${mode.toUpperCase()} · add GEMINI_API_KEY for live generation)`,
      ``,
      `1. ARCHITECTURE CHECKLIST:`,
      `   - Separate input validation, core logic, and I/O layers cleanly.`,
      `   - Handle empty, malformed, and timeout cases explicitly.`,
      `   - Keep secrets in environment variables (never hardcode API keys).`,
      ``,
      `2. SECURITY & QUALITY GATES:`,
      `   - Sanitize untrusted inputs; avoid dynamic code execution and raw markup injection.`,
      `   - Add rate limiting, clear error codes, and least-privilege scopes.`,
      `   - Add 1 happy-path test + 2 boundary/failure tests before shipping.`,
      ``,
      `3. IMPLEMENTATION PLAN:`,
      `   Phase 1: Define data contract & schemas.`,
      `   Phase 2: Implement core module with strict error handling.`,
      `   Phase 3: Verify via automated tests & edge-case dry runs.`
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
    const list = el("ul", { style: "margin:6px 0 0;padding-left:18px;color:#CBD5E1;font-size:0.8rem;line-height:1.55;" },
      (item.highlights || []).map((h) => el("li", { text: h }))
    );
    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", {}, [
          el("span", { class: "ku-sw-tag", text: `${item.sector} · SYSTEM SPECS` }),
          el("h3", { text: item.name })
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close info", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.84rem;color:#CBD5E1;line-height:1.5;", text: item.desc }),
      el("div", { class: "ku-sw-panel", style: "margin-bottom:12px;font-size:0.8rem;" }, [
        el("div", { text: `Clean App Route: ${softwareRoute(item.slug)}` }),
        el("div", { text: `Edition: ${item.edition} (${item.size})` }),
        el("div", { text: `Category: ${item.domain} · Ideal For: ${item.niche}` }),
        el("div", { text: "AI Engine: Built-in Google Gemini API (GEMINI_API_KEY) + offline fallback" }),
        el("div", { text: "Export: JSON Launcher Manifest (no legacy standalone file dumps)" }),
        list
      ]),
      el("div", { style: "display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;" }, [
        el("button", { type: "button", class: "ku-sw-btn", text: "Get Key & Open App", onclick: () => { close(); downloadSoftware(item, col); } }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Close", onclick: close })
      ])
    );
  }

  // Component: Full-Page Unlocked Software Workspace at /software/<slug>
  function WorkspaceComponent(rec, col) {
    document.querySelectorAll(".ku-sw-fullpage").forEach((n) => n.remove());
    pushSoftwareRoute(rec.slug);
    const prevOverflow = document.body.style.overflow;
    const page = el("section", { class: "ku-sw-fullpage", id: "ku-sw-active-app", style: `--swc:${col || "#00E5FF"};`, "aria-label": rec.name });
    const close = () => {
      page.remove();
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onEsc);
      restorePreviousRoute();
    };
    const onEsc = (ev) => { if (ev.key === "Escape") close(); };
    document.addEventListener("keydown", onEsc);

    const gemIn = el("input", { type: "password", class: "ku-sw-input", id: "ku-sw-gem-key", placeholder: "GEMINI_API_KEY (optional — stored only in your browser)" });
    try { gemIn.value = localStorage.getItem(GEMINI_KEY_STORAGE) || ""; } catch (_) {}
    const gemModel = el("select", { class: "ku-sw-sel", id: "ku-sw-gem-model" }, [
      el("option", { value: "gemini-2.5-flash", text: "gemini-2.5-flash" }),
      el("option", { value: "gemini-2.0-flash", text: "gemini-2.0-flash" })
    ]);
    const gemStat = el("span", { style: "font-size:0.76rem;color:#4ADE80;font-weight:700;", text: gemIn.value ? "GEMINI_API_KEY Active" : "Offline Local Mode Ready" });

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
      text: `Activated: ${rec.name}\nRoute: ${softwareRoute(rec.slug)}\nKey: ${rec.activationKey}\nEnter a brief above (or leave blank for the sample) and click Run AI Workflow.`
    });

    const runWorkflow = async () => {
      const brief = briefIn.value.trim() || rec.samplePrompt || `${rec.domain} — ${rec.engine}`;
      const apiKey = gemIn.value.trim();
      outBox.textContent = `Running ${activeWf} workflow...`;
      if (apiKey && apiKey !== "GEMINI_API_KEY") {
        try {
          const prompt = `Software: ${rec.name}\nRoute: ${softwareRoute(rec.slug)}\nWorkflow: ${activeWf}\nDomain: ${rec.domain}\nTarget: ${rec.niche}\nBrief: ${brief}\nReturn a crisp, structured, immediately usable output.`;
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(gemModel.value)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
          });
          const d = await r.json();
          const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) { outBox.textContent = txt; return; }
        } catch (_) {}
      }
      outBox.textContent = buildOfflineOutput(rec, activeWf, brief);
    };

    const actionRow = [
      el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-wf-run", text: "Run AI Workflow", onclick: runWorkflow }),
      el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Output", onclick: () => copyText(outBox.textContent, "Workflow output copied!") }),
      el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy App URL", onclick: () => copyText(`${ORIGIN}${softwareRoute(rec.slug)}`, "Clean app URL copied!") })
    ];
    if (rec.slug === "document-pdf-master") {
      actionRow.push(el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Print / Save as PDF", onclick: () => window.print() }));
    }
    if (rec.slug === "audio-voice-studio") {
      actionRow.push(el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Play 440 Hz Test Tone", onclick: playTestTone }));
    }

    const head = el("header", { class: "ku-sw-fp-head" }, [
      el("div", {}, [
        el("span", { class: "ku-sw-tag", text: `${softwareRoute(rec.slug)} · ACTIVATED` }),
        el("h2", { text: rec.name })
      ]),
      el("div", { style: "display:flex;gap:8px;align-items:center;" }, [
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Back to Software Hub", onclick: close }),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close software", onclick: close }, [svg("close", 16)])
      ])
    ]);

    const body = el("div", { class: "ku-sw-fp-body" }, [
      el("div", { class: "ku-sw-panel" }, [
        el("strong", { style: "color:#00E5FF;font-size:0.86rem;", text: "Google Gemini API Configuration (GEMINI_API_KEY)" }),
        el("div", { style: "display:flex;flex-wrap:wrap;gap:8px;" }, [gemIn, gemModel]),
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center;" }, [
          el("button", {
            type: "button", class: "ku-sw-btn", text: "Save GEMINI_API_KEY",
            onclick: () => {
              const v = gemIn.value.trim();
              try { if (v) localStorage.setItem(GEMINI_KEY_STORAGE, v); else localStorage.removeItem(GEMINI_KEY_STORAGE); } catch (_) {}
              gemStat.textContent = v ? "GEMINI_API_KEY Active" : "Offline Local Mode Ready";
              toast(v ? "GEMINI_API_KEY saved in browser." : "Cleared GEMINI_API_KEY.");
            }
          }),
          gemStat
        ])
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
  }

  // Component: Locked Activation Key Gate
  function ActivationGateComponent(rec, col) {
    if (rec.status === "DEACTIVATED") {
      toast("This software is deactivated. Reactivate it in Profile -> My Software Vault.");
      return;
    }
    pushSoftwareRoute(rec.slug);
    const { modal, close } = makeModal(col || "#00E5FF");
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
      if (hashKeySync(entered) !== hashKeySync(rec.activationKey)) {
        errEl.textContent = "Invalid Activation Key. View your key in Profile -> My Software Vault.";
        return;
      }
      close();
      WorkspaceComponent(rec, col);
      toast(`${rec.name} unlocked!`);
    };
    keyIn.addEventListener("keydown", (e) => { if (e.key === "Enter") tryUnlock(); });

    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", {}, [
          el("span", { class: "ku-sw-tag", text: `SECURITY LOCK · ${softwareRoute(rec.slug)}` }),
          el("h3", { text: "Enter Your Activation Key" })
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close gate", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.82rem;color:#CBD5E1;line-height:1.48;", text: `Unlock "${rec.name}" (${softwareRoute(rec.slug)}) by entering the unique key generated when you downloaded it.` }),
      keyIn,
      errEl,
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;" }, [
        el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-act-unlock", style: "flex:1;", text: "Unlock & Launch Software", onclick: tryUnlock }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Cancel", onclick: close })
      ]),
      el("p", { style: "margin:11px 0 0;font-size:0.74rem;color:#94A3B8;text-align:center;", text: "Lost your key? Open Profile -> My Software Vault to reveal and copy it anytime." })
    );
    setTimeout(() => keyIn.focus(), 60);
  }

  // Component: Download Complete! Modal with Activation Key & clean route launch
  function DownloadModalComponent(rec, col) {
    const { modal, close } = makeModal(col || "#00E5FF");
    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", {}, [
          el("span", { class: "ku-sw-tag", text: "FLAGSHIP APP · LAUNCHER JSON SAVED" }),
          el("h3", { text: "Download Complete!" })
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close modal", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0;font-size:0.84rem;color:#E2E8F0;font-weight:600;", text: rec.name }),
      el("div", { style: "font-size:0.74rem;color:#38BDF8;margin-top:4px;font-family:ui-monospace,monospace;", text: `Clean URL: ${softwareRoute(rec.slug)}` }),
      el("div", { style: "font-size:0.72rem;color:#94A3B8;margin-top:10px;text-transform:uppercase;letter-spacing:0.06em;font-weight:800;", text: `Your Activation Key: ${rec.activationKey}` }),
      el("div", { class: "ku-sw-key-big", id: "ku-sw-dl-key", text: rec.activationKey }),
      el("p", { style: "margin:0 0 13px;font-size:0.8rem;color:#CBD5E1;line-height:1.48;", text: "This software is saved in your Profile. You can view your key anytime from there." }),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, [
        el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-dl-copy", text: "Copy Activation Key", onclick: () => copyText(rec.activationKey, "Activation Key copied!") }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", id: "ku-sw-dl-launch", text: "Launch Software Now", onclick: () => { close(); ActivationGateComponent(rec, col); } }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Close", onclick: close })
      ])
    );
  }

  const vaultRenderers = [];
  function notifyVaultChanged() { vaultRenderers.forEach((fn) => { try { fn(); } catch (_) {} }); }

  function downloadSoftware(item, col) {
    const key = generateActivationKey();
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
      samplePrompt: item.samplePrompt || "",
      activationKey: key,
      status: "ACTIVE",
      downloadedAt: new Date().toISOString()
    };
    const vault = readArr(VAULT_KEY);
    vault.unshift(rec);
    writeArr(VAULT_KEY, vault.slice(0, 120));
    notifyVaultChanged();
    triggerManifestDownload(rec);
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
        el("span", { class: "ku-sw-free-chip", text: "SAVED KEYS & CLEAN ROUTES" })
      ]));
      if (!list.length) {
        host.appendChild(el("p", { style: "margin:0;font-size:0.82rem;color:#94A3B8;", text: "No saved software yet. Visit Services -> Software Hub (or /software) to grab any of the 6 flagship web apps." }));
        return;
      }
      const vlist = el("div", { class: "ku-sw-vlist" });
      list.forEach((rec, idx) => {
        const isActive = rec.status !== "DEACTIVATED";
        const isRev = revealed.has(rec.id);
        const masked = rec.activationKey ? `KU-ACT-••••-••••-${rec.activationKey.slice(-4)}` : "N/A";
        const col = colorForSlug(rec.slug, idx);
        vlist.appendChild(el("article", { class: "ku-sw-vitem" }, [
          el("div", { class: "ku-sw-vitem-top" }, [
            el("div", {}, [
              el("strong", { style: "color:#FFFFFF;font-size:0.9rem;", text: rec.name }),
              el("div", { style: "font-size:0.72rem;color:#94A3B8;", text: `${softwareRoute(rec.slug)} · ${rec.edition} · ${rec.domain}` })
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
              text: "Launch",
              onclick: () => ActivationGateComponent(rec, col)
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost", style: "padding:6px 10px;font-size:0.74rem;",
              text: "Re-download JSON",
              onclick: () => { triggerManifestDownload(rec); toast("Downloaded launcher manifest for " + rec.name); }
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
        el("span", { class: "ku-sw-tag", text: it.tag }),
        el("div", { style: "display:inline-flex;gap:5px;align-items:center;" }, [
          el("span", { class: "ku-sw-free-chip", text: "FREE" }),
          el("button", { type: "button", class: "ku-sw-icon-btn", title: "System specs & info", "aria-label": "Info for " + it.name, onclick: () => SpecsModalComponent(it, col) }, [svg("info", 13)])
        ])
      ]),
      el("h4", { text: it.name }),
      el("p", { text: it.desc }),
      el("div", { class: "ku-sw-ed-row" }, [
        el("span", { class: "ku-sw-ed-chip", text: softwareRoute(it.slug) }),
        el("span", { class: "ku-sw-ed-chip", text: it.size })
      ]),
      el("div", { class: "ku-sw-c-foot" }, [
        el("button", { type: "button", class: "ku-sw-btn", style: "flex:1;", text: "Get & Launch App", onclick: () => downloadSoftware(it, col) }, [svg("download", 13)]),
        el("a", {
          href: softwareRoute(it.slug),
          class: "ku-sw-btn-ghost",
          style: "padding:7px 11px;font-size:0.74rem;",
          text: "Open",
          onclick: (ev) => {
            ev.preventDefault();
            openBySlug(it.slug);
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
    pushSoftwareRoute(slug);
    const saved = readArr(VAULT_KEY).find((x) => x.slug === slug && x.status !== "DEACTIVATED");
    if (saved) {
      ActivationGateComponent(saved, item.color);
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
        el("div", { class: "ku-sw-eyebrow" }, [el("span", { class: "ku-sw-dot" }), el("span", { text: "FLAGSHIP SOFTWARE HUB · CLEAN /SOFTWARE/<APP> ROUTES" })]),
        el("h3", { text: "Software Hub — Top 6 Flagship Web Apps" }),
        el("p", { text: "Six curated, high-value web software apps with clean extensionless URLs, built-in Google Gemini API (GEMINI_API_KEY) support, JSON launcher manifests, and Activation Key security." })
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
      el("div", { class: "ku-sw-stat" }, [el("strong", { "data-ku-count": "1", text: String(FLAGSHIP_SOFTWARE.length) }), el("span", { text: "Flagship Web Apps" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "100% FREE" }), el("span", { text: "Zero Payment Required" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "CLEAN URLS" }), el("span", { text: "Modular /software Routes" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "3 Cr+" }), el("span", { text: "Tools in Main Directory" })])
    ]);

    const gridEl = el("div", { class: "ku-sw-grid ku-sw-grid-curated", id: "ku-sw-grid" }, FLAGSHIP_SOFTWARE.map(CardComponent));

    const routeBanner = el("div", { class: "ku-sw-route-banner" }, [
      el("div", {}, [
        el("strong", { text: "Looking for the other 3 Crore+ tools and specialized utilities?" }),
        el("p", { text: "Nothing was deleted. Every calculator, converter, study simulator, and creator utility lives inside the main Tools & Services directories." })
      ]),
      el("div", { style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center;" }, [
        el("a", { href: "/universe", class: "ku-sw-btn", text: "Open 3.3 Cr+ Tools Universe" }, [svg("arrowRight", 13)]),
        el("a", { href: "/services", class: "ku-sw-btn-ghost", text: "1,200+ Services Directory" })
      ])
    ]);

    host.append(head, stats, gridEl, routeBanner);
    if (window.KUCounters) window.KUCounters.animateAll(stats, true);
  }

  function init() {
    const vaultHost = document.getElementById("ku-prof-software-vault-mount");
    if (vaultHost) VaultComponent(vaultHost);

    const hubHost = document.getElementById("ku-software-hub-mount");
    if (hubHost) HubComponent(hubHost);

    // Handle direct /software/<slug> URL load and browser Back/Forward
    const initialSlug = parseSoftwareSlugFromPath();
    if (initialSlug) {
      setTimeout(() => openBySlug(initialSlug), 80);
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
      openBySlug,
      generateActivationKey,
      hashKeySync,
      buildLauncherManifest,
      downloadSoftware,
      openActivationGate: ActivationGateComponent,
      refreshVault: notifyVaultChanged
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
