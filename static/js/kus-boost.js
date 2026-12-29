/* KHATU UNIVERSAL SEARCH (KUS) — Pro Aggregated Search Booster */
(function () {
  "use strict";
  const CACHE = new Map();
  const CACHE_TTL_MS = 5 * 60 * 1000;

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
    { keys: ["10 lakh", "10l", "pro vault", "pro future", "vault", "subscription", "pricing", "plan", "mega empire", "empire", "299", "149", "99", "49", "29", "upi", "utr", "paid", "pro"], title: "10 Lakh+ (1,000,000+) Pro Future Vault — /pro", desc: "NEW! 50 Next-Gen Engines × 50 Domains × 20 Modes × 20 Formats across 10 Pro Labs (Swarm, Quantum Decision, Post-Quantum Vault, Spatial UI, Binaural, Genetic, Media, Code, Pricing, Science). Plans: ₹29 / ₹49 / ₹99 / ₹149 / ₹299 with Google Sign-In & UPI (7839363405@ptyes).", href: "/pro" },
    { keys: ["3 crore", "3cr", "3.3", "30000000", "33000000", "universe", "maha", "matrix", "future", "futuristic", "quantum", "dna", "helix", "orbital", "exoplanet", "monte carlo", "binaural", "bio-rhythm", "swarm", "genetic", "holographic"], title: "3.3 Crore+ (33,000,000+) Futuristic Maha-Universe — /universe", desc: "100% FREE 4D Procedural Matrix: 110 Core & Century-Ahead (2076–2126) Engines × 100 Domains × 60 Sub-Niches × 50 Modes with distinct colors, Info (i) guide, Close (×), Pin & QR Share.", href: "/universe" },
    { keys: ["1200", "1,200", "services", "service", "hub", "catalog", "gst", "emi", "passport", "pdf", "resizer", "bigha", "json", "regex", "mcq", "neet", "ssc", "tool", "tools"], title: "1,200+ Curated AI & Digital Services Hub — /services", desc: "12 color-coded categories × 100 working client-side tools each (Image, PDF, Creator, Text, Dev, GST/Finance, Exam/Study, Converters, Productivity, Prompts, Daily, Lab) with per-tool AI Agents.", href: "/services" },
    { keys: ["century", "2076", "2126", "future lab", "qubit", "time capsule", "aes-256"], title: "10 Century-Ahead Interactive Labs (2076–2126) — /universe", desc: "Live Quantum Circuit Simulator, Bio-Rhythm Forecaster, Genetic Evolution, Holographic 3D Composer, Binaural Synth, AES-256 Vault, Orbital Mechanics, Monte Carlo, 5-Agent Swarm & DNA Helix.", href: "/universe" },
    { keys: ["store", "apk", "aab", "app", "download", "playstore", "khatu store"], title: "KHATU STORE — Official APK Marketplace", desc: "Browse, download, update, and review verified Android APKs & AABs.", page: "store" },
    { keys: ["lab", "chemistry", "science", "periodic", "ph", "biology", "quiz", "experiment"], title: "KHATU Study Lab", desc: "Virtual chemistry burner, periodic table, pH scale, biology, and daily quiz.", page: "lab" },
    { keys: ["daily", "worker", "calculator", "tally", "wage", "note", "notes", "qr"], title: "Daily & Worker Tools", desc: "Tally counter, daily wage calculator, notes, and quick utilities.", page: "tools" },
    { keys: ["code", "coding", "agent", "ai", "html", "python", "builder"], title: "AI Coding Agent", desc: "Build, edit, and preview websites and code live with AI.", page: "coder" },
    { keys: ["profile", "account", "login", "sign in", "cloud", "history", "badge"], title: "Your Profile, Badges & Pro Vault", desc: "Manage your Google account, colored Pro badges, saved notes, and app upload history.", page: "profile" },
    { keys: ["contact", "support", "help", "ticket", "email"], title: "Support & Contact", desc: "Submit a support ticket or check existing ticket status.", page: "contact" },
    { keys: ["faq", "question", "about", "khatu universal"], title: "FAQ — Frequently Asked Questions", desc: "Quick answers about KHATU UNIVERSAL services and security.", page: "faq" },
  ];

  function evalUnitConvert(raw) {
    const m = String(raw || "").trim().match(/^(-?\d+(?:\.\d+)?)\s*(km|m|cm|mm|mi|ft|in|kg|g|lb|oz|c|f)\s+(?:to|in|into)\s+(km|m|cm|mm|mi|ft|in|kg|g|lb|oz|c|f)$/i);
    if (!m) return null;
    const val = parseFloat(m[1]);
    const from = m[2].toLowerCase();
    const to = m[3].toLowerCase();
    if (from === to) return `${val} ${to}`;

    const len = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, mi: 1609.344 };
    const wt = { g: 0.001, kg: 1, oz: 0.0283495, lb: 0.453592 };
    if (len[from] && len[to]) {
      const out = (val * len[from]) / len[to];
      return `${val} ${from} = ${out.toFixed(out >= 100 ? 2 : 4).replace(/\.?0+$/, "")} ${to}`;
    }
    if (wt[from] && wt[to]) {
      const out = (val * wt[from]) / wt[to];
      return `${val} ${from} = ${out.toFixed(out >= 100 ? 2 : 4).replace(/\.?0+$/, "")} ${to}`;
    }
    if (from === "c" && to === "f") return `${val}°C = ${(val * 9 / 5 + 32).toFixed(2)}°F`;
    if (from === "f" && to === "c") return `${val}°F = ${((val - 32) * 5 / 9).toFixed(2)}°C`;
    return null;
  }

  async function fetchBoostedResults(query) {
    const key = query.toLowerCase();
    const hit = CACHE.get(key);
    if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
      return Object.assign({}, hit.data, { cached: true });
    }
    // Try Python FastAPI /api/search first (fast parallel Wikipedia + DuckDuckGo)
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 3600);
      const r = await fetch(apiUrl("/api/search?q=" + encodeURIComponent(query)), {
        signal: ctrl.signal,
        headers: { Accept: "application/json" },
      });
      clearTimeout(tm);
      if (r.ok) {
        const d = await r.json();
        if (d && d.ok && (d.instant || (d.results && d.results.length))) {
          CACHE.set(key, { ts: Date.now(), data: d });
          return d;
        }
      }
    } catch {}

    // Fallback: direct DuckDuckGo Instant Answer API (zero backend needed on Vercel)
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 3500);
      const r = await fetch(
        "https://api.duckduckgo.com/?format=json&no_html=1&skip_disambig=1&q=" + encodeURIComponent(query),
        { signal: ctrl.signal }
      );
      clearTimeout(tm);
      if (r.ok) {
        const ddg = await r.json();
        const instant = ddg.AbstractText
          ? { title: ddg.Heading || query, summary: String(ddg.AbstractText).slice(0, 500), source: ddg.AbstractSource || "DuckDuckGo", url: ddg.AbstractURL || "" }
          : null;
        const results = (ddg.RelatedTopics || [])
          .filter((x) => x && x.Text && x.FirstURL)
          .slice(0, 5)
          .map((x) => ({
            title: String(x.Text).split(" - ")[0].slice(0, 90),
            url: String(x.FirstURL),
            snippet: String(x.Text).slice(0, 220),
            source: "DuckDuckGo",
          }));
        const data = { ok: true, instant, results, engine: "KUS-Direct" };
        CACHE.set(key, { ts: Date.now(), data });
        return data;
      }
    } catch {}
    return null;
  }

  function renderBoostCard(resBox, query, data, unitResult) {
    if (!resBox) return;
    resBox.querySelectorAll("[data-kus-boost]").forEach((el) => el.remove());

    const low = query.toLowerCase();
    const shortcuts = SITE_SHORTCUTS.filter((s) => s.keys.some((k) => low.includes(k))).slice(0, 3);

    const frag = document.createDocumentFragment();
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
        sCard.style.cssText = isPro
          ? "border:1.5px solid rgba(255,215,0,0.65);background:rgba(255,215,0,0.08);cursor:pointer;"
          : "border:1px solid rgba(56,189,248,0.45);cursor:pointer;";
        const tagColor = isPro ? "#d97706" : "#0284c7";
        const tagText = isPro ? "KHATU PRO VAULT · 10L+ TOOLS" : "KHATU QUICK JUMP";
        sCard.innerHTML = `<div style="font-size:0.68rem;font-weight:800;color:${tagColor};letter-spacing:0.06em;">${tagText}</div><strong>${esc(sc.title)}</strong><p class="serp-snip" style="margin:4px 0 0;">${esc(sc.desc)}</p>`;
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
      iCard.style.cssText = "border:1.5px solid #6366f1;background:rgba(99,102,241,0.07);";
      const linkHtml = data.instant.url
        ? `<a class="serp-title" href="${safeHttps(data.instant.url)}" target="_blank" rel="noopener noreferrer">${esc(data.instant.title)} →</a>`
        : `<strong>${esc(data.instant.title)}</strong>`;
      iCard.innerHTML = `<div style="font-size:0.68rem;font-weight:800;color:#4f46e5;letter-spacing:0.06em;margin-bottom:3px;">KUS INSTANT ANSWER · ${esc(data.instant.source)}${data.cached ? " · CACHED" : ""}</div>${linkHtml}<p class="serp-snip" style="margin:6px 0 0;">${esc(data.instant.summary)}</p>`;
      frag.appendChild(iCard);
    }

    if (data && Array.isArray(data.results) && data.results.length) {
      data.results.slice(0, 4).forEach((item) => {
        const card = document.createElement("div");
        card.className = "serp-item";
        card.setAttribute("data-kus-boost", "web");
        card.innerHTML = `<div class="serp-cite"><span class="serp-fav">K</span><div><strong>${esc(item.source || "Web")}</strong><span class="serp-cite-url">${esc(String(item.url || "").replace(/^https?:\/\//, "").slice(0, 68))}</span></div></div><a class="serp-title" href="${safeHttps(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.title)}</a><p class="serp-snip">${esc(item.snippet)}</p>`;
        frag.appendChild(card);
      });
    }

    resBox.insertBefore(frag, resBox.firstChild);
  }

  document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("khatu-search-form");
    const inp = document.getElementById("khatu-search-input");
    const resBox = document.getElementById("khatu-search-results");
    if (!form || !inp || !resBox) return;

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

    form.addEventListener("submit", function () {
      const q = inp.value.trim();
      if (!q) return;
      const unitResult = evalUnitConvert(q);
      setTimeout(function () {
        renderBoostCard(resBox, q, null, unitResult);
      }, 60);
      fetchBoostedResults(q).then(function (data) {
        if (data && inp.value.trim() === q) {
          renderBoostCard(resBox, q, data, unitResult);
        }
      });
    });
  });
})();
