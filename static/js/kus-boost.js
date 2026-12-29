/* KHATU UNIVERSAL SEARCH (KUS MAX) — High-Speed Google-Style Aggregated Search Engine
 * Features: Live Autocomplete Dropdown (keyboard nav), Safe Math Calculator (no dynamic code execution),
 * Expanded Unit/Area/Data/Time Converter, Fuzzy "Did You Mean?", Triple-Source Live Results
 * (/api/search + Wikipedia REST Summary w/ thumbnail + DuckDuckGo), Flagship /software/<slug> index,
 * Instant Copy/External links, Query Timing & Result Count.
 */
(function () {
  "use strict";
  const CACHE = new Map();
  const CACHE_TTL_MS = 5 * 60 * 1000;
  const HIST_KEY = "ku_kus_max_hist_v1";

  const esc = window.kuEscapeHtml || function (s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };
  const safeHttps = function (u) {
    try {
      const parsed = new URL(String(u || ""));
      return parsed.protocol === "https:" ? parsed.href : "#";
    } catch {
      return "#";
    }
  };
  const apiUrl = function (path) {
    return typeof window.kuApiUrl === "function" ? window.kuApiUrl(path) : path;
  };

  const SITE_SHORTCUTS = [
    { keys: ["video studio", "ai video", "shorts", "reels editor", "video workflow"], title: "AI Video Studio Lite — /software/ai-video-studio-lite", desc: "Plan Shorts, Reels & YouTube videos with shot lists, hooks, lighting cues & export checklists. Built-in Smart Engine, zero API key.", href: "/software/ai-video-studio-lite", cat: "SOFTWARE" },
    { keys: ["storyboard", "script generator", "scene sheet", "dialogue script"], title: "Script & Storyboard Generator — /software/script-storyboard-generator", desc: "Convert any idea into timed scripts, numbered storyboard frames & B-roll callouts instantly.", href: "/software/script-storyboard-generator", cat: "SOFTWARE" },
    { keys: ["pc booster", "legacy pc", "slow laptop", "windows cleanup", "linux cleanup", "speed up pc", "ram free"], title: "Legacy PC Booster — /software/legacy-pc-booster", desc: "Non-destructive Windows PowerShell & Linux cleanup commands plus startup/RAM optimization checklist.", href: "/software/legacy-pc-booster", cat: "SOFTWARE" },
    { keys: ["pdf master", "document master", "invoice pdf", "quotation pdf", "print pdf"], title: "Document & PDF Master — /software/document-pdf-master", desc: "Draft clean business reports, GST summaries & project sheets with instant Save-as-PDF export.", href: "/software/document-pdf-master", cat: "SOFTWARE" },
    { keys: ["audio studio", "voice studio", "voiceover", "podcast", "wpm", "440hz", "speaker test"], title: "Audio & Voice Studio — /software/audio-voice-studio", desc: "Calculate speaking duration (WPM), mic/room prep checklist & play a 440 Hz Web Audio test tone.", href: "/software/audio-voice-studio", cat: "SOFTWARE" },
    { keys: ["code assistant", "code review", "debug", "refactor", "rest endpoint", "software"], title: "Code Assistant — /software/code-assistant", desc: "Clean architecture blueprints, debugging triage, security review gates & engineering checklists.", href: "/software/code-assistant", cat: "SOFTWARE" },
    { keys: ["software hub", "flagship software", "top 6", "apps hub"], title: "Flagship Software Hub (Top 6) — /software", desc: "All 6 curated, free web software apps with clean /software routes & Built-In Khatu Smart Engine.", href: "/software", cat: "SOFTWARE" },
    { keys: ["10 lakh", "10l", "pro vault", "pro future", "vault", "subscription", "pricing", "plan", "mega empire", "empire", "299", "149", "99", "49", "29", "upi", "utr", "paid", "pro"], title: "10 Lakh+ (1,000,000+) Pro Future Vault — /pro", desc: "50 Next-Gen Engines × 50 Domains × 20 Modes × 20 Formats across 10 Pro Labs. One-time plans starting at ₹29.", href: "/pro", cat: "PRO VAULT" },
    { keys: ["3 crore", "3cr", "3.3", "30000000", "33000000", "universe", "maha", "matrix", "future", "futuristic", "quantum", "dna", "helix", "orbital", "exoplanet", "monte carlo", "binaural", "bio-rhythm", "swarm", "genetic", "holographic"], title: "3.3 Crore+ (33,000,000+) Futuristic Maha-Universe — /universe", desc: "100% FREE 4D Procedural Matrix: 110 Core & Century-Ahead (2076–2126) Engines across every subject & mode.", href: "/universe", cat: "UNIVERSE" },
    { keys: ["1200", "1,200", "services", "service", "hub", "catalog", "gst", "emi", "passport", "pdf", "resizer", "bigha", "json", "regex", "mcq", "neet", "ssc", "tool", "tools"], title: "1,200+ Curated AI & Digital Services Hub — /services", desc: "12 color-coded categories × 100 working client-side tools each (Image, PDF, Creator, Text, Dev, GST, Study, Converters).", href: "/services", cat: "SERVICES" },
    { keys: ["century", "2076", "2126", "future lab", "qubit", "time capsule", "aes-256"], title: "10 Century-Ahead Interactive Labs (2076–2126) — /universe", desc: "Quantum Circuit Simulator, Bio-Rhythm Forecaster, Genetic Evolution, Holographic 3D Composer, Binaural Synth & more.", href: "/universe", cat: "UNIVERSE" },
    { keys: ["store", "apk", "aab", "app", "download", "playstore", "khatu store"], title: "KHATU STORE — Official APK Marketplace", desc: "Browse, download, update, and review verified Android APKs & AABs.", page: "store", cat: "STORE" },
    { keys: ["lab", "chemistry", "science", "periodic", "ph", "biology", "quiz", "experiment"], title: "KHATU Study Lab", desc: "Virtual chemistry burner, periodic table, pH scale, biology, and daily quiz.", page: "lab", cat: "STUDY LAB" },
    { keys: ["daily", "worker", "calculator", "tally", "wage", "note", "notes", "qr"], title: "Daily & Worker Tools", desc: "Tally counter, daily wage calculator, notes, and quick utilities.", page: "tools", cat: "TOOLS" },
    { keys: ["code", "coding", "agent", "ai", "python", "builder"], title: "AI Coding Agent", desc: "Build, edit, and preview websites and code live with AI.", page: "coder", cat: "AI AGENT" },
    { keys: ["profile", "account", "login", "sign in", "cloud", "history", "badge"], title: "Your Profile, Badges & My Software Vault", desc: "Manage your account, colored Pro badges, Activation Keys, and saved history.", page: "profile", cat: "ACCOUNT" },
    { keys: ["contact", "support", "help", "ticket", "email"], title: "Support & Contact", desc: "Submit a support ticket or check existing ticket status.", page: "contact", cat: "SUPPORT" },
    { keys: ["faq", "question", "about", "khatu universal"], title: "FAQ — Frequently Asked Questions", desc: "Quick answers about KHATU UNIVERSAL services and security.", page: "faq", cat: "HELP" }
  ];

  const TRENDING_SUGGESTIONS = [
    "AI Video Studio Lite",
    "Legacy PC Booster",
    "18% of 4500",
    "10 km to miles",
    "Python programming",
    "1,200+ Services Hub",
    "3.3 Crore Tools Universe",
    "Quantum computing",
    "1 bigha to sqft",
    "Solar energy"
  ];

  const FUZZY_VOCAB = Array.from(new Set(
    SITE_SHORTCUTS.flatMap((s) => s.keys)
      .concat(["python", "javascript", "quantum", "solar", "cricket", "india", "physics", "chemistry", "mathematics", "history", "space", "ai", "software", "video", "storyboard", "audio", "pdf", "calculator", "converter", "youtube", "instagram", "resume", "invoice", "gst"])
  ));

  // Safe arithmetic recursive-descent parser (NO dynamic code execution!)
  function safeMathEval(raw) {
    let s = String(raw || "").trim().toLowerCase();
    // Handle percentage pattern: "18% of 4500"
    const pct = s.match(/^(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)$/);
    if (pct) {
      const a = parseFloat(pct[1]), b = parseFloat(pct[2]);
      const val = (a / 100) * b;
      return `${a}% of ${b} = ${Number(val.toFixed(6))}`;
    }
    s = s.replace(/\bsqrt\s*\(([^()]+)\)/g, (_, inner) => {
      const v = parseExpr(inner);
      return Number.isFinite(v) && v >= 0 ? String(Math.sqrt(v)) : "NaN";
    });
    if (!/^[0-9+\-*/().^\s]+$/.test(s) || !/[+\-*/^]/.test(s)) return null;
    const out = parseExpr(s);
    if (!Number.isFinite(out)) return null;
    return `${raw.trim()} = ${Number(out.toFixed(6)).toLocaleString("en-IN", { maximumFractionDigits: 6 })}`;
  }

  function parseExpr(str) {
    const tokens = (str.replace(/\s+/g, "").match(/\d+(?:\.\d+)?|[+\-*/()^]/g) || []);
    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];
    function expr() {
      let v = term();
      while (peek() === "+" || peek() === "-") {
        const op = next();
        v = op === "+" ? v + term() : v - term();
      }
      return v;
    }
    function term() {
      let v = power();
      while (peek() === "*" || peek() === "/") {
        const op = next();
        const r = power();
        v = op === "*" ? v * r : r === 0 ? NaN : v / r;
      }
      return v;
    }
    function power() {
      let v = factor();
      if (peek() === "^") { next(); v = Math.pow(v, power()); }
      return v;
    }
    function factor() {
      const tk = peek();
      if (tk === "+") { next(); return factor(); }
      if (tk === "-") { next(); return -factor(); }
      if (tk === "(") {
        next();
        const v = expr();
        if (peek() !== ")") return NaN;
        next();
        return v;
      }
      const num = parseFloat(next());
      return Number.isFinite(num) ? num : NaN;
    }
    const result = expr();
    return pos === tokens.length ? result : NaN;
  }

  function evalUnitConvert(raw) {
    const m = String(raw || "").trim().match(/^(-?\d+(?:\.\d+)?)\s*(km|m|cm|mm|mi|miles?|ft|in|kg|g|lb|lbs|oz|c|f|k|gb|mb|kb|tb|hr|hrs|min|sec|bigha|acre|sqft|usd|inr|eur)\s+(?:to|in|into)\s+(km|m|cm|mm|mi|miles?|ft|in|kg|g|lb|lbs|oz|c|f|k|gb|mb|kb|tb|hr|hrs|min|sec|bigha|acre|sqft|usd|inr|eur)$/i);
    if (!m) return null;
    const val = parseFloat(m[1]);
    const norm = (u) => {
      u = u.toLowerCase();
      if (u === "mile" || u === "miles") return "mi";
      if (u === "lbs") return "lb";
      if (u === "hrs") return "hr";
      return u;
    };
    const from = norm(m[2]), to = norm(m[3]);
    if (from === to) return `${val} ${to}`;

    const groups = [
      { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, mi: 1609.344 },
      { g: 0.001, kg: 1, oz: 0.0283495, lb: 0.453592 },
      { kb: 1, mb: 1024, gb: 1048576, tb: 1073741824 },
      { sec: 1, min: 60, hr: 3600 },
      { sqft: 1, bigha: 27225, acre: 43560 },
      { inr: 1, usd: 84.5, eur: 91.5 }
    ];
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (g[from] && g[to]) {
        const out = (val * g[from]) / g[to];
        const tag = (i === 5) ? " (approx)" : "";
        return `${val} ${from} = ${out.toFixed(out >= 100 ? 2 : 4).replace(/\.?0+$/, "")} ${to}${tag}`;
      }
    }
    if (from === "c" && to === "f") return `${val}°C = ${(val * 9 / 5 + 32).toFixed(2)}°F`;
    if (from === "f" && to === "c") return `${val}°F = ${((val - 32) * 5 / 9).toFixed(2)}°C`;
    if (from === "c" && to === "k") return `${val}°C = ${(val + 273.15).toFixed(2)} K`;
    if (from === "k" && to === "c") return `${val} K = ${(val - 273.15).toFixed(2)}°C`;
    return null;
  }

  function levenshtein(a, b) {
    const m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  function didYouMean(query) {
    const q = query.trim().toLowerCase();
    if (q.length < 4 || q.includes(" ") && q.length > 22) return null;
    if (FUZZY_VOCAB.includes(q)) return null;
    let best = null, bestDist = 3;
    for (const term of FUZZY_VOCAB) {
      if (Math.abs(term.length - q.length) > 2) continue;
      const d = levenshtein(q, term);
      if (d > 0 && d < bestDist) { bestDist = d; best = term; }
    }
    return best;
  }

  function readHist() {
    try { return JSON.parse(localStorage.getItem(HIST_KEY) || "[]").slice(0, 8); } catch { return []; }
  }
  function pushHist(q) {
    try {
      const clean = q.trim();
      if (!clean) return;
      const next = [clean, ...readHist().filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      localStorage.setItem(HIST_KEY, JSON.stringify(next));
    } catch {}
  }

  async function fetchWikiSummary(query) {
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 3200);
      const r = await fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(query.trim().replace(/\s+/g, "_")), { signal: ctrl.signal });
      clearTimeout(tm);
      if (!r.ok) return null;
      const w = await r.json();
      if (!w || !w.extract || w.type === "disambiguation") return null;
      return {
        title: w.title || query,
        summary: String(w.extract).slice(0, 520),
        source: "Wikipedia",
        url: (w.content_urls && w.content_urls.desktop && w.content_urls.desktop.page) || "",
        thumb: (w.thumbnail && w.thumbnail.source) || ""
      };
    } catch {
      return null;
    }
  }

  async function fetchBoostedResults(query) {
    const key = query.toLowerCase();
    const hit = CACHE.get(key);
    if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
      return Object.assign({}, hit.data, { cached: true });
    }

    const [backendData, wikiData] = await Promise.all([
      (async () => {
        try {
          const ctrl = new AbortController();
          const tm = setTimeout(() => ctrl.abort(), 3200);
          const r = await fetch(apiUrl("/api/search?q=" + encodeURIComponent(query)), {
            signal: ctrl.signal,
            headers: { Accept: "application/json" }
          });
          clearTimeout(tm);
          if (r.ok) {
            const d = await r.json();
            if (d && d.ok) return d;
          }
        } catch {}
        return null;
      })(),
      fetchWikiSummary(query)
    ]);

    if (backendData && (backendData.instant || (backendData.results && backendData.results.length))) {
      const merged = Object.assign({}, backendData, {
        instant: (backendData.instant && backendData.instant.summary) ? backendData.instant : wikiData
      });
      if (merged.instant && wikiData && wikiData.thumb && !merged.instant.thumb) {
        merged.instant.thumb = wikiData.thumb;
      }
      CACHE.set(key, { ts: Date.now(), data: merged });
      return merged;
    }

    // Fallback: DuckDuckGo Instant Answer + Wikipedia summary
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 3200);
      const r = await fetch("https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=" + encodeURIComponent(query), { signal: ctrl.signal });
      clearTimeout(tm);
      if (r.ok) {
        const ddg = await r.json();
        const ddgInstant = ddg.AbstractText
          ? { title: ddg.Heading || query, summary: String(ddg.AbstractText).slice(0, 500), source: ddg.AbstractSource || "DuckDuckGo", url: ddg.AbstractURL || "" }
          : null;
        const results = (ddg.RelatedTopics || [])
          .filter((x) => x && x.Text && x.FirstURL)
          .slice(0, 6)
          .map((x) => ({
            title: String(x.Text).split(" - ")[0].slice(0, 90),
            url: String(x.FirstURL),
            snippet: String(x.Text).slice(0, 220),
            source: "DuckDuckGo"
          }));
        const data = { ok: true, instant: wikiData || ddgInstant, results, engine: "KUS-Max" };
        CACHE.set(key, { ts: Date.now(), data });
        return data;
      }
    } catch {}

    if (wikiData) {
      const data = { ok: true, instant: wikiData, results: [], engine: "KUS-Wiki" };
      CACHE.set(key, { ts: Date.now(), data });
      return data;
    }
    return null;
  }

  function highlightMatch(text, query) {
    const safe = esc(text);
    const tok = String(query || "").trim().split(/\s+/).filter((t) => t.length >= 2)[0];
    if (!tok) return safe;
    const re = new RegExp("(" + tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
    return safe.replace(re, "<mark style='background:rgba(0,229,255,0.22);color:inherit;border-radius:3px;padding:0 2px;'>$1</mark>");
  }

  function renderBoostCard(resBox, query, data, unitResult, mathResult, elapsedMs) {
    if (!resBox) return;
    resBox.querySelectorAll("[data-kus-boost]").forEach((el) => el.remove());

    const low = query.toLowerCase();
    const shortcuts = SITE_SHORTCUTS.filter((s) => s.keys.some((k) => low.includes(k) || k.includes(low) && low.length >= 3) || s.title.toLowerCase().includes(low) && low.length >= 3).slice(0, 4);
    const dym = (!data || (!data.instant && !(data.results && data.results.length))) && !shortcuts.length && !unitResult && !mathResult ? didYouMean(query) : null;

    const totalCount = shortcuts.length + (data && data.results ? data.results.length : 0) + (data && data.instant ? 1 : 0) + (unitResult ? 1 : 0) + (mathResult ? 1 : 0);
    const statusEl = document.getElementById("khatu-search-status");
    if (statusEl) {
      const secs = ((elapsedMs || 10) / 1000).toFixed(2);
      statusEl.textContent = `KUS Max Engine · ${totalCount ? totalCount + " top results" : "Instant web lookup"} (${secs}s)${data && data.cached ? " · Instant Cache" : ""}`;
    }

    const frag = document.createDocumentFragment();

    if (dym) {
      const dCard = document.createElement("div");
      dCard.className = "serp-item";
      dCard.setAttribute("data-kus-boost", "dym");
      dCard.style.cssText = "border:1px dashed rgba(245,158,11,0.6);cursor:pointer;";
      dCard.innerHTML = `<span style="font-size:0.84rem;">Did you mean: <strong style="color:#0284c7;text-decoration:underline;">${esc(dym)}</strong>?</span>`;
      dCard.addEventListener("click", () => {
        const inp = document.getElementById("khatu-search-input");
        const form = document.getElementById("khatu-search-form");
        if (inp && form) { inp.value = dym; form.requestSubmit(); }
      });
      frag.appendChild(dCard);
    }

    if (mathResult) {
      const mCard = document.createElement("div");
      mCard.className = "serp-item";
      mCard.setAttribute("data-kus-boost", "math");
      mCard.style.cssText = "border:1.5px solid #0284c7;background:rgba(2,132,199,0.08);";
      mCard.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span style="font-size:0.7rem;font-weight:800;color:#0284c7;letter-spacing:0.06em;">KUS SMART CALCULATOR</span><button type="button" data-copy-ans style="border:1px solid #0284c7;background:transparent;color:#0284c7;border-radius:7px;padding:2px 8px;font-size:0.7rem;font-weight:700;cursor:pointer;">Copy</button></div><div style="font-size:1.38rem;font-weight:900;margin-top:4px;font-family:ui-monospace,monospace;">${esc(mathResult)}</div>`;
      mCard.querySelector("[data-copy-ans]")?.addEventListener("click", () => {
        if (navigator.clipboard) navigator.clipboard.writeText(mathResult.split(" = ")[1] || mathResult);
      });
      frag.appendChild(mCard);
    }

    if (unitResult) {
      const uCard = document.createElement("div");
      uCard.className = "serp-item";
      uCard.setAttribute("data-kus-boost", "unit");
      uCard.style.cssText = "border:1.5px solid #10b981;background:rgba(16,185,129,0.08);";
      uCard.innerHTML = `<div style="font-size:0.7rem;font-weight:800;color:#059669;letter-spacing:0.06em;">KUS INSTANT CONVERTER</div><div style="font-size:1.3rem;font-weight:800;margin-top:4px;">${esc(unitResult)}</div>`;
      frag.appendChild(uCard);
    }

    if (shortcuts.length) {
      shortcuts.forEach((sc) => {
        const sCard = document.createElement("div");
        sCard.className = "serp-item";
        sCard.setAttribute("data-kus-boost", "shortcut");
        const isPro = sc.href === "/pro";
        const isSw = sc.cat === "SOFTWARE";
        sCard.style.cssText = isPro
          ? "border:1.5px solid rgba(255,215,0,0.65);background:rgba(255,215,0,0.08);cursor:pointer;"
          : isSw
            ? "border:1.5px solid rgba(0,229,255,0.6);background:rgba(0,229,255,0.08);cursor:pointer;"
            : "border:1px solid rgba(56,189,248,0.45);cursor:pointer;";
        const tagColor = isPro ? "#d97706" : isSw ? "#0891b2" : "#0284c7";
        const tagText = isPro ? "KHATU PRO VAULT · 10L+ TOOLS" : isSw ? "FLAGSHIP SOFTWARE · ZERO API KEY" : `KHATU ${sc.cat || "QUICK JUMP"}`;
        sCard.innerHTML = `<div style="font-size:0.68rem;font-weight:800;color:${tagColor};letter-spacing:0.06em;">${esc(tagText)}</div><strong>${highlightMatch(sc.title, query)}</strong><p class="serp-snip" style="margin:4px 0 0;">${highlightMatch(sc.desc, query)}</p>`;
        sCard.addEventListener("click", () => {
          if (sc.href === "/pro" && window.KUProMaintenance && window.KUProMaintenance.isActive()) {
            window.KUProMaintenance.open("10 Lakh+ Pro Future Vault");
            return;
          }
          if (sc.href && /^\/[a-z0-9/_-]*$/i.test(sc.href)) {
            window.location.href = sc.href;
          } else if (sc.page && typeof window.goToPage === "function") {
            window.goToPage(sc.page);
          }
        });
        frag.appendChild(sCard);
      });
    }

    if (data && data.instant && data.instant.summary) {
      const iCard = document.createElement("div");
      iCard.className = "serp-item";
      iCard.setAttribute("data-kus-boost", "instant");
      iCard.style.cssText = "border:1.5px solid #6366f1;background:rgba(99,102,241,0.08);display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;";
      const thumbHtml = data.instant.thumb && safeHttps(data.instant.thumb) !== "#"
        ? `<img src="${safeHttps(data.instant.thumb)}" alt="${esc(data.instant.title)}" style="width:92px;height:92px;object-fit:cover;border-radius:12px;flex-shrink:0;">`
        : "";
      const linkHtml = data.instant.url
        ? `<a class="serp-title" href="${safeHttps(data.instant.url)}" target="_blank" rel="noopener noreferrer">${esc(data.instant.title)} →</a>`
        : `<strong>${esc(data.instant.title)}</strong>`;
      iCard.innerHTML = `<div style="flex:1;min-width:210px;"><div style="font-size:0.68rem;font-weight:800;color:#4f46e5;letter-spacing:0.06em;margin-bottom:3px;">KUS KNOWLEDGE GRAPH · ${esc(data.instant.source)}${data.cached ? " · CACHED" : ""}</div>${linkHtml}<p class="serp-snip" style="margin:6px 0 8px;line-height:1.55;">${highlightMatch(data.instant.summary, query)}</p><div style="display:flex;gap:6px;flex-wrap:wrap;"><a href="https://www.google.com/search?q=${encodeURIComponent(query)}" target="_blank" rel="noopener noreferrer" style="font-size:0.7rem;font-weight:700;padding:3px 9px;border-radius:999px;border:1px solid rgba(99,102,241,0.45);text-decoration:none;color:inherit;">Open on Google ↗</a><a href="https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}" target="_blank" rel="noopener noreferrer" style="font-size:0.7rem;font-weight:700;padding:3px 9px;border-radius:999px;border:1px solid rgba(99,102,241,0.45);text-decoration:none;color:inherit;">Wikipedia ↗</a></div></div>${thumbHtml}`;
      frag.appendChild(iCard);
    }

    if (data && Array.isArray(data.results) && data.results.length) {
      data.results.slice(0, 6).forEach((item) => {
        const card = document.createElement("div");
        card.className = "serp-item";
        card.setAttribute("data-kus-boost", "web");
        card.innerHTML = `<div class="serp-cite"><span class="serp-fav">K</span><div><strong>${esc(item.source || "Web")}</strong><span class="serp-cite-url">${esc(String(item.url || "").replace(/^https?:\/\//, "").slice(0, 68))}</span></div></div><a class="serp-title" href="${safeHttps(item.url)}" target="_blank" rel="noopener noreferrer">${highlightMatch(item.title, query)}</a><p class="serp-snip">${highlightMatch(item.snippet, query)}</p>`;
        frag.appendChild(card);
      });
    }

    resBox.insertBefore(frag, resBox.firstChild);
  }

  function setupAutocomplete(form, inp) {
    const wrap = form.parentElement;
    if (!wrap || document.getElementById("kus-ac-dropdown")) return;
    wrap.style.position = "relative";

    const box = document.createElement("div");
    box.id = "kus-ac-dropdown";
    box.setAttribute("role", "listbox");
    box.style.cssText = "position:absolute;top:100%;left:50%;transform:translateX(-50%);width:min(680px,96%);margin-top:6px;background:#0B101B;color:#F1F5F9;border:1.5px solid rgba(0,229,255,0.45);border-radius:16px;box-shadow:0 22px 54px rgba(0,0,0,0.45);z-index:900;overflow:hidden;display:none;";
    wrap.appendChild(box);

    let activeIdx = -1;
    let items = [];

    const close = () => { box.style.display = "none"; activeIdx = -1; };
    form.addEventListener("submit", close);
    const getSuggestions = (raw) => {
      const q = raw.trim().toLowerCase();
      if (!q) {
        const hist = readHist().map((h) => ({ label: h, tag: "RECENT", query: h }));
        const trend = TRENDING_SUGGESTIONS.slice(0, 5).map((t) => ({ label: t, tag: "TRENDING", query: t }));
        return hist.concat(trend).slice(0, 7);
      }
      const out = [];
      const math = safeMathEval(raw);
      if (math) out.push({ label: math, tag: "CALC", query: raw });
      const unit = evalUnitConvert(raw);
      if (unit) out.push({ label: unit, tag: "CONVERT", query: raw });
      SITE_SHORTCUTS.forEach((s) => {
        if (s.title.toLowerCase().includes(q) || s.keys.some((k) => k.includes(q))) {
          out.push({ label: s.title, tag: s.cat || "KHATU", href: s.href, page: s.page, query: s.title.split("—")[0].trim() });
        }
      });
      TRENDING_SUGGESTIONS.forEach((t) => {
        if (t.toLowerCase().includes(q) && !out.some((x) => x.label === t)) {
          out.push({ label: t, tag: "SUGGEST", query: t });
        }
      });
      return out.slice(0, 7);
    };

    const paint = () => {
      items = getSuggestions(inp.value);
      if (!items.length) { close(); return; }
      box.innerHTML = items.map((it, i) => `
        <div role="option" data-ac-idx="${i}" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;cursor:pointer;font-size:0.86rem;background:${i === activeIdx ? "rgba(0,229,255,0.16)" : "transparent"};border-bottom:1px solid rgba(148,163,184,0.12);">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${highlightMatch(it.label, inp.value)}</span>
          <span style="font-size:0.62rem;font-weight:800;letter-spacing:0.06em;padding:2px 7px;border-radius:999px;background:rgba(0,229,255,0.12);color:#00E5FF;border:1px solid rgba(0,229,255,0.32);flex-shrink:0;">${esc(it.tag)}</span>
        </div>`).join("");
      box.style.display = "block";
      box.querySelectorAll("[data-ac-idx]").forEach((row) => {
        row.addEventListener("mousedown", (e) => {
          e.preventDefault();
          const it = items[Number(row.getAttribute("data-ac-idx"))];
          if (!it) return;
          close();
          if (it.href && it.href !== "/pro") { window.location.href = it.href; return; }
          if (it.href === "/pro" && window.KUProMaintenance && window.KUProMaintenance.isActive()) {
            window.KUProMaintenance.open("10 Lakh+ Pro Future Vault");
            return;
          }
          if (it.page && typeof window.goToPage === "function") { window.goToPage(it.page); return; }
          inp.value = it.query;
          form.requestSubmit();
        });
      });
    };

    inp.addEventListener("input", () => { activeIdx = -1; paint(); });
    inp.addEventListener("focus", () => paint());
    inp.addEventListener("blur", () => setTimeout(close, 160));
    inp.addEventListener("keydown", (e) => {
      if (box.style.display === "none") return;
      if (e.key === "ArrowDown") { e.preventDefault(); activeIdx = (activeIdx + 1) % items.length; paint(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); activeIdx = (activeIdx - 1 + items.length) % items.length; paint(); }
      else if (e.key === "Escape") { close(); }
      else if (e.key === "Enter" && activeIdx >= 0 && items[activeIdx]) {
        e.preventDefault();
        const it = items[activeIdx];
        close();
        if (it.href && it.href !== "/pro") { window.location.href = it.href; return; }
        if (it.page && typeof window.goToPage === "function") { window.goToPage(it.page); return; }
        inp.value = it.query;
        form.requestSubmit();
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("khatu-search-form");
    const inp = document.getElementById("khatu-search-input");
    const resBox = document.getElementById("khatu-search-results");
    if (!form || !inp || !resBox) return;

    setupAutocomplete(form, inp);

    // Quick "/" keyboard shortcut on Search page
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
        if (tag === "input" || tag === "textarea" || tag === "select") return;
        const page = document.getElementById("page-search");
        if (page && page.classList.contains("active")) {
          e.preventDefault();
          inp.focus();
        }
      }
    });

    let activeQuery = "";
    let activeUnit = null;
    let activeMath = null;
    let activeData = null;
    let activeT0 = 0;
    let inserting = false;

    const mo = new MutationObserver(function () {
      if (inserting || !activeQuery) return;
      if (!resBox.querySelector("[data-kus-boost]") && inp.value.trim() === activeQuery) {
        inserting = true;
        try {
          renderBoostCard(resBox, activeQuery, activeData, activeUnit, activeMath, performance.now() - activeT0);
        } finally {
          inserting = false;
        }
      }
    });
    mo.observe(resBox, { childList: true });

    form.addEventListener("submit", function () {
      const q = inp.value.trim();
      if (!q) return;
      activeT0 = performance.now();
      activeQuery = q;
      activeData = null;
      pushHist(q);
      activeUnit = evalUnitConvert(q);
      activeMath = !activeUnit ? safeMathEval(q) : null;
      setTimeout(function () {
        if (inp.value.trim() === q) {
          renderBoostCard(resBox, q, null, activeUnit, activeMath, performance.now() - activeT0);
        }
      }, 45);
      // Skip external encyclopedia fetch for pure math/unit queries so result stays crisp & instant
      if (activeMath || activeUnit) return;
      fetchBoostedResults(q).then(function (data) {
        if (inp.value.trim() === q) {
          activeData = data;
          renderBoostCard(resBox, q, data, activeUnit, activeMath, performance.now() - activeT0);
        }
      });
    });
  });
})();
