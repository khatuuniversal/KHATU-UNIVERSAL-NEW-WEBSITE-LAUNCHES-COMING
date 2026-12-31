/* KHATU UNIVERSAL — Virtualized 16 Services Hub (Sharded JSON, 24-card DOM Cap, 7 Lazy Engines, Per-Tool AI Agents) */
(function () {
  "use strict";

  const PAGE_SIZE = 24;
  const FAV_KEY = "ku_services_favs_v1";
  const REC_KEY = "ku_services_recent_v1";
  const PROF_KEY = "khatu_universal_profile_v1";

  const ICONS = {
    image: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    resize: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    minimize: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/></svg>',
    crop: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6.13 1L6 16a2 2 0 0 0 2 2h15"/><path d="M1 6.13L16 6a2 2 0 0 1 2 2v15"/></svg>',
    frame: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="3"/><line x1="4" y1="9" x2="20" y2="9"/></svg>',
    doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/></svg>',
    refresh: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    droplet: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    grid: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2l8 3.5v6c0 5-3.4 9.5-8 10.5-4.6-1-8-5.5-8-10.5v-6L12 2z"/><path d="M9 12l2 2 4-4"/></svg>',
    blur: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
    sliders: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
    monitor: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/></svg>',
    type: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    box: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>',
    code: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    link: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/></svg>',
    receipt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2z"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>',
    award: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14.5L7 22l5-2.5L17 22l-1.5-7.5"/></svg>',
    calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>',
    video: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="5" width="15" height="14" rx="2"/><polygon points="23 7 17 12 23 17 23 7"/></svg>',
    bolt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    hash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/></svg>',
    clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    timer: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 6 12 13 2 6"/></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    mic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/></svg>',
    volume: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/></svg>',
    chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    percent: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg>',
    gauge: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/></svg>',
    cpu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>',
    heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/></svg>'
  };

  const ENGINE_FILES = {
    canvas: "/services/engines/canvasImageEngine.js?v=4",
    conv: "/services/engines/converterEngine.js?v=2",
    calc: "/services/engines/calculatorEngine.js?v=3",
    text: "/services/engines/textEngine.js?v=2",
    dev: "/services/engines/devCodeEngine.js?v=2",
    gen: "/services/engines/generatorEngine.js?v=3",
    prompt: "/services/engines/aiPromptEngine.js?v=1"
  };

  const loadedEngines = {};
  const shardCache = {};
  window.KUServiceEngines = window.KUServiceEngines || {};

  let manifest = { total: 0, categories: [] };
  let searchIndex = [];
  let activeCat = "All";
  let visibleLimit = PAGE_SIZE;
  let activeSlug = null;
  let activeCleanup = null;
  let savedScrollY = 0;
  let searchTimer = null;

  function loadArr(key) {
    try { const v = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(v) ? v : []; } catch (_) { return []; }
  }
  function saveArr(key, arr) {
    const raw = JSON.stringify(arr);
    try { localStorage.setItem(key, raw); } catch (_) {}
    try {
      const p = JSON.parse(localStorage.getItem(PROF_KEY) || "null");
      if (p && p.authMode === "google" && p.user && p.user.email && typeof window.kuApiUrl === "function") {
        fetch(window.kuApiUrl("/api/workspace"), {
          method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include",
          body: JSON.stringify({ accountKey: String(p.user.email).trim().toLowerCase(), dataKey: key, dataValue: raw })
        }).catch(() => {});
      }
    } catch (_) {}
  }

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (k === "class") n.className = attrs[k];
        else if (k === "text") n.textContent = attrs[k];
        else if (k === "style") n.setAttribute("style", attrs[k]);
        else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
        else n.setAttribute(k, attrs[k]);
      });
    }
    if (Array.isArray(children)) children.forEach((c) => { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function toast(msg) {
    const t = document.getElementById("ksh-toast"); if (!t) return;
    t.textContent = String(msg || ""); t.classList.remove("hidden");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.add("hidden"), 2400);
  }
  function copy(text, label) {
    if (!text) return toast("Nothing to copy.");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(String(text)).then(() => toast(label || "Copied!")).catch(() => toast("Copy failed."));
    else toast("Clipboard unavailable.");
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function formatINR(num) { return isFinite(num) ? Number(num).toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "0"; }

  function loadEngine(key) {
    if (window.KUServiceEngines[key]) return Promise.resolve(window.KUServiceEngines[key]);
    if (loadedEngines[key]) return loadedEngines[key];
    if (!ENGINE_FILES[key]) return Promise.reject(new Error("Unknown engine: " + key));
    loadedEngines[key] = new Promise((resolve, reject) => {
      let settled = false;
      const done = (ok, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(tm);
        if (ok) resolve(val);
        else { delete loadedEngines[key]; reject(val); }
      };
      const tm = setTimeout(() => done(false, new Error("Engine load timed out — tap again to retry.")), 8000);
      const s = document.createElement("script");
      s.src = ENGINE_FILES[key];
      s.async = true;
      s.onload = () => window.KUServiceEngines[key] ? done(true, window.KUServiceEngines[key]) : done(false, new Error("Engine missing"));
      s.onerror = () => { s.remove(); done(false, new Error("Failed loading engine")); };
      document.head.appendChild(s);
    });
    return loadedEngines[key];
  }
  function preloadAllEngines() {
    Object.keys(ENGINE_FILES).forEach((k, i) => {
      setTimeout(() => { loadEngine(k).catch(() => {}); }, 250 + i * 90);
    });
  }

  async function loadShard(catId) {
    if (shardCache[catId]) return shardCache[catId];
    const r = await fetch("/data/catalog/" + catId + ".json?v=3");
    if (!r.ok) throw new Error("Shard HTTP " + r.status);
    const d = await r.json();
    shardCache[catId] = d;
    return d;
  }

  window.KUHub = { el, toast, copy, downloadBlob, formatINR, openService, openPalette, getCatalog: () => ({ total: manifest.total, categories: manifest.categories, services: searchIndex }), ICONS };

  function isPinned(slug) { return loadArr(FAV_KEY).some((x) => (typeof x === "string" ? x : x.slug) === slug); }
  function togglePin(slug) {
    const arr = loadArr(FAV_KEY).filter((x) => (typeof x === "string" ? x : x.slug) !== slug);
    const was = isPinned(slug);
    if (!was) arr.unshift({ slug, ts: Date.now() });
    saveArr(FAV_KEY, arr.slice(0, 60));
    renderGrid(false); renderQuickBar(); updatePinBtn();
    toast(was ? "Unpinned." : "Pinned to quick bar.");
  }
  function recordRecent(slug) {
    const arr = loadArr(REC_KEY).filter((x) => (typeof x === "string" ? x : x.slug) !== slug);
    arr.unshift({ slug, ts: Date.now() });
    saveArr(REC_KEY, arr.slice(0, 10));
    renderQuickBar();
  }
  function updatePinBtn() {
    const btn = document.getElementById("kshm-pin"); if (!btn || !activeSlug) return;
    const on = isPinned(activeSlug); btn.textContent = on ? "Pinned" : "Pin";
  }

  function renderPills() {
    const wrap = document.getElementById("ksh-cats"); if (!wrap) return;
    wrap.innerHTML = "";
    const add = (id, label, color) => {
      wrap.appendChild(el("button", {
        type: "button",
        class: "ksh-pill" + (activeCat === id ? " active" : ""),
        style: color ? "--pill-c:" + color + ";" : "",
        text: label,
        role: "tab",
        "aria-selected": activeCat === id ? "true" : "false",
        onclick: () => { activeCat = id; visibleLimit = PAGE_SIZE; renderPills(); renderGrid(true); }
      }));
    };
    add("All", "All (" + manifest.total + ")", "#00E5FF");
    manifest.categories.forEach((c) => add(c.id, c.name + " (" + c.count + ")", c.color));
    add("Pinned", "Pinned", "#E879F9");
  }

  function renderQuickBar() {
    const bar = document.getElementById("ksh-quick-bar"), chips = document.getElementById("ksh-quick-chips");
    if (!bar || !chips) return;
    const list = loadArr(REC_KEY).map((x) => (typeof x === "string" ? x : x.slug)).slice(0, 6).map((sl) => searchIndex.find((it) => it.s === sl)).filter(Boolean);
    if (!list.length) { bar.classList.add("hidden"); return; }
    bar.classList.remove("hidden"); chips.innerHTML = "";
    list.forEach((it) => chips.appendChild(el("button", { type: "button", class: "ksh-qchip", style: "border-color:" + it.col + "55;", text: it.n, onclick: () => openService(it.s) })));
  }

  function getFiltered() {
    const q = (document.getElementById("ksh-search")?.value || "").trim().toLowerCase();
    document.getElementById("ksh-search-clear")?.classList.toggle("hidden", !q);
    const favSet = new Set(loadArr(FAV_KEY).map((x) => (typeof x === "string" ? x : x.slug)));
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    return searchIndex.filter((it) => {
      if (activeCat === "Pinned" && !favSet.has(it.s)) return false;
      if (activeCat !== "All" && activeCat !== "Pinned" && it.c !== activeCat) return false;
      return !tokens.length || tokens.every((tk) => it.k.includes(tk));
    });
  }

  function renderGrid(reset) {
    const grid = document.getElementById("ksh-grid");
    const empty = document.getElementById("ksh-empty");
    const countLbl = document.getElementById("ksh-count-label");
    const moreWrap = document.getElementById("ksh-more-wrap");
    const moreMeta = document.getElementById("ksh-more-meta");
    if (!grid) return;

    const all = getFiltered();
    if (reset) visibleLimit = PAGE_SIZE;
    const slice = all.slice(0, visibleLimit);
    const favSet = new Set(loadArr(FAV_KEY).map((x) => (typeof x === "string" ? x : x.slug)));

    if (countLbl) countLbl.textContent = `Showing ${slice.length} of ${all.length} matching (${manifest.total} total live)`;
    grid.innerHTML = "";
    if (!slice.length) { empty?.classList.remove("hidden"); moreWrap?.classList.add("hidden"); return; }
    empty?.classList.add("hidden");

    const frag = document.createDocumentFragment();
    const PM = window.KUProceduralMatrix;
    const launchCard = (cardEl, fn) => {
      if (!cardEl) return fn();
      cardEl.classList.add("ku-launching");
      setTimeout(() => { cardEl.classList.remove("ku-launching"); fn(); }, 80);
    };
    slice.forEach((it, idx) => {
      const pinned = favSet.has(it.s);
      const col = (window.KUFX && window.KUFX.uniqueColor) ? window.KUFX.uniqueColor(it.s, idx) : it.col;
      const ico = el("div", { class: "ksh-c-ico", "aria-hidden": "true" });
      ico.innerHTML = ICONS[it.i] || ICONS.layers;
      const infoBtn = el("button", {
        type: "button",
        class: "ksh-card-i",
        title: "Tool info & quick guide",
        "aria-label": "Info for " + it.n,
        onclick: (ev) => {
          ev.stopPropagation();
          if (PM && PM.showInfoPopover) {
            PM.showInfoPopover({ title: it.n, desc: it.d, domainName: it.cn, nicheName: "Creators & Students", modeName: "Local Instant", accent: col, onOpen: () => openService(it.s, false, col) });
          } else openService(it.s, false, col);
        }
      });
      infoBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';
      const cardEl = el("article", {
        class: "ksh-card",
        style: `--cc:${col};animation-delay:${Math.min((idx % 24) * 16, 240)}ms;cursor:pointer;`
      }, [
        el("div", { class: "ksh-c-top" }, [
          ico,
          el("div", { class: "ksh-c-top-right" }, [el("span", { class: "ksh-c-cat", text: it.cn }), infoBtn])
        ]),
        el("h3", { class: "ksh-c-title", text: it.n }),
        el("p", { class: "ksh-c-desc", text: it.d }),
        el("div", { class: "ksh-c-foot" }, [
          el("button", { type: "button", class: "ksh-open-btn", text: "Open Page", onclick: (ev) => { ev.stopPropagation(); launchCard(cardEl, () => openService(it.s, false, col)); } }),
          el("button", { type: "button", class: "ksh-pin-btn" + (pinned ? " on" : ""), text: pinned ? "Pinned" : "Pin", onclick: (ev) => { ev.stopPropagation(); togglePin(it.s); } })
        ])
      ]);
      cardEl.addEventListener("click", () => launchCard(cardEl, () => openService(it.s, false, col)));
      frag.appendChild(cardEl);
    });
    grid.appendChild(frag);

    const rem = all.length - slice.length;
    if (moreWrap) moreWrap.classList.toggle("hidden", rem <= 0);
    if (moreMeta && rem > 0) moreMeta.textContent = `${rem} more services ready — zero lag virtual batch loading.`;
  }

  async function openService(slug, fromHash, cardCol) {
    const idxEntry = searchIndex.find((x) => x.s === slug);
    if (!idxEntry) {
      if (activeSlug) closeModal(true);
      return toast("Service not found.");
    }
    if (typeof activeCleanup === "function") { try { activeCleanup(); } catch (_) {} activeCleanup = null; }
    activeSlug = idxEntry.s;
    const accent = cardCol || ((window.KUFX && window.KUFX.uniqueColor) ? window.KUFX.uniqueColor(idxEntry.s, searchIndex.indexOf(idxEntry)) : idxEntry.col);

    const hubMain = document.getElementById("ksh-hub-main");
    const modal = document.getElementById("ksh-modal");
    const shell = document.getElementById("ksh-modal-shell");
    const body = document.getElementById("kshm-body");
    const title = document.getElementById("kshm-title");
    const cat = document.getElementById("kshm-cat");
    const ico = document.getElementById("kshm-ico");
    const back = document.getElementById("kshm-back");
    if (!modal || !body) return;
    if (hubMain && !hubMain.classList.contains("hidden")) savedScrollY = window.scrollY || 0;

    if (shell) {
      shell.style.setProperty("--modal-c", accent);
      shell.classList.remove("ku-open-anim");
      void shell.offsetWidth;
      shell.classList.add("ku-open-anim");
    }
    if (title) title.textContent = idxEntry.n;
    if (cat) { cat.textContent = idxEntry.cn; cat.style.color = accent; }
    if (ico) { ico.innerHTML = ICONS[idxEntry.i] || ICONS.layers; ico.style.color = accent; ico.style.borderColor = accent; }
    if (back) back.textContent = "Back to " + manifest.total + " Services";
    body.innerHTML = "";
    body.appendChild(el("p", { class: "ke-note", text: "Loading dedicated service page..." }));
    hubMain?.classList.add("hidden");
    modal.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = `${idxEntry.n} | KHATU UNIVERSAL`;
    updatePinBtn(); recordRecent(idxEntry.s);
    if (!fromHash && window.location.hash !== "#" + idxEntry.s) history.pushState({ slug: idxEntry.s }, "", "#" + idxEntry.s);

    try {
      const [shard, eng] = await Promise.all([loadShard(idxEntry.c), loadEngine(idxEntry.e)]);
      if (activeSlug !== idxEntry.s) return;
      const fullSv = shard.services.find((x) => x.slug === idxEntry.s) || {
        slug: idxEntry.s, name: idxEntry.n, desc: idxEntry.d, categoryId: idxEntry.c, category: idxEntry.cn, color: idxEntry.col, engine: idxEntry.e, icon: idxEntry.i, preset: {}
      };
      body.innerHTML = "";
      let toolCleanup = null;
      let vidCleanup = null;
      let agentCleanup = null;
      const toolStage = document.createElement("div");
      const agentStage = document.createElement("div");

      const mountSubTool = async (subSlug, subEngName, subLabel, subPreset) => {
        if (typeof toolCleanup === "function") { try { toolCleanup(); } catch (_) {} toolCleanup = null; }
        toolStage.innerHTML = "";
        toolStage.appendChild(el("p", { class: "ke-note", text: "Loading " + (subLabel || subSlug) + "..." }));
        try {
          const subEng = await loadEngine(subEngName || fullSv.engine);
          if (activeSlug !== idxEntry.s) return;
          const isInitial = subSlug === fullSv.slug && (!subEngName || subEngName === fullSv.engine) && !subPreset;
          const pr = subPreset || (isInitial ? (fullSv.preset || {}) : {});
          const renderTarget = { ...fullSv, slug: subSlug, name: subLabel || fullSv.name, engine: subEngName || fullSv.engine, preset: pr };
          if (renderTarget.engine === "calc" && pr.kind) renderTarget.slug = pr.kind;
          if (renderTarget.engine === "conv" && pr.table) renderTarget.slug = pr.table;
          if (renderTarget.engine === "dev" && pr.mode) renderTarget.slug = pr.mode;
          if (renderTarget.engine === "gen" && pr.mode) renderTarget.slug = pr.mode;
          toolStage.innerHTML = "";
          const c = subEng.render(toolStage, renderTarget, window.KUHub);
          if (typeof c === "function") toolCleanup = c;
          // Auto-sync AI agent guide title on tab switch
          if (window.KUServiceAgent && typeof window.KUServiceAgent.attach === "function") {
            if (typeof agentCleanup === "function") { try { agentCleanup(); } catch (_) {} agentCleanup = null; }
            agentStage.innerHTML = "";
            agentCleanup = window.KUServiceAgent.attach(agentStage, renderTarget, window.KUHub, accent);
          }
        } catch (subErr) {
          toolStage.innerHTML = "";
          toolStage.appendChild(el("div", { class: "ke-panel", text: "Could not load sub-tool: " + ((subErr && subErr.message) || "error") }));
        }
      };

      // Attach All-in-One multi-tab switcher compressing 800 real working tools (16 x 50)
      if (window.KUSuperSuite && typeof window.KUSuperSuite.renderSwitcher === "function") {
        window.KUSuperSuite.renderSwitcher(body, fullSv.slug, accent, (subSlug, subEng, subLabel, subPreset) => {
          mountSubTool(subSlug, subEng, subLabel, subPreset);
        });
      }

      // Attach real free in-browser Video & Sound Studio (with AI Edit) on media/video/reel/audio creator tools
      if (/video|reel|short|storyboard|cartoon|animat|trailer|promo|voiceover|podcast/i.test((fullSv.slug || "") + " " + (fullSv.name || ""))) {
        const vSlot = document.createElement("div");
        vSlot.style.marginBottom = "16px";
        body.appendChild(vSlot);
        const goVid = () => {
          if (window.KUVideoStudio && typeof window.KUVideoStudio.mount === "function") {
            vidCleanup = window.KUVideoStudio.mount(vSlot, { title: fullSv.name, script: fullSv.desc || "" });
          }
        };
        if (window.KUVideoStudio && window.KUVideoStudio.applyAiEditCommand) goVid();
        else {
          const vs = document.createElement("script");
          vs.src = "/core/videoStudioEngine.js?v=2";
          vs.onload = goVid;
          document.head.appendChild(vs);
        }
      }

      body.appendChild(toolStage);
      body.appendChild(agentStage);
      activeCleanup = () => {
        if (typeof toolCleanup === "function") try { toolCleanup(); } catch (_) {}
        if (typeof vidCleanup === "function") try { vidCleanup(); } catch (_) {}
        if (typeof agentCleanup === "function") try { agentCleanup(); } catch (_) {}
      };

      // Render default primary tool immediately (using preloaded eng to avoid extra wait)
      const pr0 = fullSv.preset || {};
      const renderSv = { ...fullSv };
      if (fullSv.engine === "calc" && pr0.kind) renderSv.slug = pr0.kind;
      if (fullSv.engine === "conv" && pr0.table) renderSv.slug = pr0.table;
      if (fullSv.engine === "dev" && pr0.mode) renderSv.slug = pr0.mode;
      if (fullSv.engine === "gen" && pr0.mode) renderSv.slug = pr0.mode;
      const c0 = eng.render(toolStage, renderSv, window.KUHub);
      if (typeof c0 === "function") toolCleanup = c0;
      if (window.KUServiceAgent && typeof window.KUServiceAgent.attach === "function") {
        agentCleanup = window.KUServiceAgent.attach(agentStage, fullSv, window.KUHub, accent);
      }
    } catch (err) {
      body.innerHTML = "";
      body.appendChild(el("div", { class: "ke-panel", text: "Could not load tool: " + (err && err.message || "error") }));
    }
  }

  function closeModal(fromPop) {
    if (typeof activeCleanup === "function") { try { activeCleanup(); } catch (_) {} activeCleanup = null; }
    activeSlug = null;
    document.getElementById("ksh-modal")?.classList.add("hidden");
    document.getElementById("ksh-hub-main")?.classList.remove("hidden");
    document.title = "16 Unified Super-Services Hub | KHATU UNIVERSAL";
    if (!fromPop && window.location.hash) history.pushState(null, "", window.location.pathname + window.location.search);
    window.scrollTo({ top: savedScrollY || 0, behavior: "instant" });
  }

  function openPalette() {
    const pal = document.getElementById("ksh-palette"), inp = document.getElementById("ksh-pal-input");
    if (!pal || !inp) return;
    pal.classList.remove("hidden"); inp.value = ""; renderPalette(""); setTimeout(() => inp.focus(), 20);
  }
  function closePalette() { document.getElementById("ksh-palette")?.classList.add("hidden"); }
  function renderPalette(q) {
    const list = document.getElementById("ksh-pal-list"); if (!list) return;
    list.innerHTML = "";
    const toks = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const hits = searchIndex.filter((it) => !toks.length || toks.every((t) => it.k.includes(t))).slice(0, 24);
    hits.forEach((it, idx) => {
      const col = (window.KUFX && window.KUFX.uniqueColor) ? window.KUFX.uniqueColor(it.s, idx) : it.col;
      list.appendChild(el("button", { type: "button", class: "ksh-pal-item", onclick: () => { closePalette(); openService(it.s, false, col); } }, [
        el("strong", { style: "color:" + col + ";", text: it.n }),
        el("span", { text: it.cn })
      ]));
    });
  }

  async function init() {
    try {
      const [mr, sr] = await Promise.all([fetch("/data/catalog/manifest.json?v=3"), fetch("/data/catalog/search-index.json?v=3")]);
      manifest = await mr.json(); searchIndex = await sr.json();
    } catch (_) { toast("Failed loading."); return; }

    const badge = document.getElementById("ksh-live-badge");
    const totalMerged = (window.KUSuperSuite && window.KUSuperSuite.totalMergedCount) ? window.KUSuperSuite.totalMergedCount() : manifest.total;
    if (badge) badge.textContent = `${manifest.total} SUPER-STUDIOS · ${totalMerged} TOOLS`;
    renderPills(); renderQuickBar(); renderGrid(true);
    preloadAllEngines();

    document.getElementById("ksh-search")?.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => renderGrid(true), 110);
    });
    document.getElementById("ksh-search-clear")?.addEventListener("click", () => { document.getElementById("ksh-search").value = ""; renderGrid(true); });
    document.getElementById("ksh-reset-btn")?.addEventListener("click", () => { document.getElementById("ksh-search").value = ""; activeCat = "All"; renderPills(); renderGrid(true); });
    document.getElementById("ksh-more-btn")?.addEventListener("click", () => { visibleLimit += PAGE_SIZE; renderGrid(false); });
    document.getElementById("kshm-back")?.addEventListener("click", () => closeModal(false));
    document.getElementById("kshm-x")?.addEventListener("click", () => closeModal(false));
    document.getElementById("kshm-pin")?.addEventListener("click", () => activeSlug && togglePin(activeSlug));
    document.getElementById("kshm-share")?.addEventListener("click", () => activeSlug && copy(window.location.origin + "/services/#" + activeSlug, "Share link copied!"));
    document.getElementById("kshm-qr")?.addEventListener("click", () => {
      if (!activeSlug || !window.KUFX) return;
      const entry = searchIndex.find((x) => x.s === activeSlug);
      const col = window.KUFX.uniqueColor(activeSlug, searchIndex.indexOf(entry));
      window.KUFX.showQRPreview(window.location.origin + "/services/#" + activeSlug, entry ? entry.n : activeSlug, col);
    });
    document.getElementById("ksh-cmd-btn")?.addEventListener("click", openPalette);
    document.getElementById("ksh-palette")?.addEventListener("click", (e) => { if (e.target.id === "ksh-palette") closePalette(); });
    document.getElementById("ksh-pal-input")?.addEventListener("input", (e) => renderPalette(e.target.value));
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
      else if (e.key === "Escape") {
        const qr = document.getElementById("ku-fx-qr-modal");
        if (qr) { qr.remove(); return; }
        if (document.getElementById("ku-card-info-modal")) return;
        closePalette();
        if (activeSlug) closeModal(false);
      }
    });
    const syncRoute = () => { const h = (window.location.hash || "").slice(1); if (h) openService(h, true); else closeModal(true); };
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("popstate", syncRoute);

    const initHash = (window.location.hash || "").slice(1);
    if (initHash && searchIndex.some((x) => x.s === initHash)) openService(initHash, true);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
