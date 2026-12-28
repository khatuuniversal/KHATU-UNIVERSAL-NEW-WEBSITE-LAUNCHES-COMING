/* KHATU UNIVERSAL — 204 Live Services Hub (Dynamic Catalog, Lazy Engines, Search, Ctrl+K, Storage Sync) */
(function () {
  "use strict";

  const FAV_KEY = "ku_services_favs_v1";
  const REC_KEY = "ku_services_recent_v1";
  const PROF_KEY = "khatu_universal_profile_v1";

  // Clean original geometric SVG icons (NO star-shaped icons)
  const ICONS = {
    image: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
    resize: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    minimize: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>',
    crop: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6.13 1L6 16a2 2 0 0 0 2 2h15"/><path d="M1 6.13L16 6a2 2 0 0 1 2 2v15"/></svg>',
    frame: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><line x1="4" y1="9" x2="20" y2="9"/></svg>',
    doc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>',
    layers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/></svg>',
    refresh: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    droplet: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
    grid: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3.5v6c0 5-3.4 9.5-8 10.5-4.6-1-8-5.5-8-10.5v-6L12 2z"/><path d="M9 12l2 2 4-4"/></svg>',
    blur: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/></svg>',
    sliders: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="11" cy="17" r="2"/></svg>',
    monitor: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
    type: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>',
    box: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
    code: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    link: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    receipt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2v20l3-2 3 2 2-2 2 2 3-2 3 2V2l-3 2-3-2-2 2-2-2-3 2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="14" y2="13"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>',
    award: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14.5L7 22l5-2.5L17 22l-1.5-7.5"/></svg>',
    calendar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    video: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="2"/><polygon points="23 7 17 12 23 17 23 7"/></svg>',
    bolt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    hash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/></svg>',
    clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>',
    timer: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><polyline points="22 6 12 13 2 6"/></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    mic: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/></svg>',
    volume: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    chart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    percent: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="19" y1="5" x2="5" y2="19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/></svg>',
    gauge: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    globe: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>',
    cpu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="6"/><line x1="15" y1="1" x2="15" y2="6"/><line x1="9" y1="18" x2="9" y2="23"/><line x1="15" y1="18" x2="15" y2="23"/><line x1="1" y1="9" x2="6" y2="9"/><line x1="1" y1="15" x2="6" y2="15"/><line x1="18" y1="9" x2="23" y2="9"/><line x1="18" y1="15" x2="23" y2="15"/></svg>'
  };

  const ENGINE_FILES = {
    canvas: "/services/engines/canvasImageEngine.js?v=1",
    conv: "/services/engines/converterEngine.js?v=1",
    calc: "/services/engines/calculatorEngine.js?v=1",
    text: "/services/engines/textEngine.js?v=1",
    dev: "/services/engines/devCodeEngine.js?v=1",
    gen: "/services/engines/generatorEngine.js?v=1"
  };

  const loadedEngines = {};
  window.KUServiceEngines = window.KUServiceEngines || {};

  let catalog = { total: 0, categories: [], services: [] };
  let activeCat = "All";
  let activeSlug = null;
  let activeCleanup = null;

  function loadArr(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (_) {
      return [];
    }
  }

  function saveArr(key, arr) {
    const raw = JSON.stringify(arr);
    try { localStorage.setItem(key, raw); } catch (_) {}
    // Reuse existing session/workspace API if signed in with Google
    try {
      const p = JSON.parse(localStorage.getItem(PROF_KEY) || "null");
      if (p && p.authMode === "google" && p.user && p.user.email && typeof window.kuApiUrl === "function") {
        fetch(window.kuApiUrl("/api/workspace"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            accountKey: String(p.user.email).trim().toLowerCase(),
            dataKey: key,
            dataValue: raw
          })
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
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c == null) return;
        n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return n;
  }

  function toast(msg) {
    const t = document.getElementById("ksh-toast");
    if (!t) return;
    t.textContent = String(msg || "");
    t.classList.remove("hidden");
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.add("hidden"), 2400);
  }

  function copy(text, label) {
    if (!text) return toast("Nothing to copy.");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(text)).then(() => toast(label || "Copied!")).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement("textarea");
    ta.value = String(text);
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); toast(label || "Copied!"); } catch (_) { toast("Copy failed."); }
    ta.remove();
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function formatINR(num) {
    if (!isFinite(num)) return "0";
    return Number(num).toLocaleString("en-IN", { maximumFractionDigits: 2 });
  }

  function loadEngine(engineKey) {
    if (window.KUServiceEngines[engineKey]) return Promise.resolve(window.KUServiceEngines[engineKey]);
    if (loadedEngines[engineKey]) return loadedEngines[engineKey];
    const src = ENGINE_FILES[engineKey];
    if (!src) return Promise.reject(new Error("Unknown engine: " + engineKey));
    loadedEngines[engineKey] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.defer = true;
      s.onload = () => {
        if (window.KUServiceEngines[engineKey]) resolve(window.KUServiceEngines[engineKey]);
        else reject(new Error("Engine failed to register: " + engineKey));
      };
      s.onerror = () => reject(new Error("Failed to load engine script."));
      document.head.appendChild(s);
    });
    return loadedEngines[engineKey];
  }

  // Expose lightweight helper API to all 6 engines
  window.KUHub = {
    el,
    toast,
    copy,
    downloadBlob,
    formatINR,
    openService,
    openPalette,
    getCatalog: () => catalog,
    ICONS
  };

  function isPinned(slug) {
    return loadArr(FAV_KEY).some((x) => (typeof x === "string" ? x : x.slug) === slug);
  }

  function togglePin(slug) {
    const arr = loadArr(FAV_KEY).filter((x) => (typeof x === "string" ? x : x.slug) !== slug);
    const was = isPinned(slug);
    if (!was) arr.unshift({ slug, ts: Date.now() });
    saveArr(FAV_KEY, arr.slice(0, 40));
    renderGrid();
    renderQuickBar();
    updatePinBtn();
    toast(was ? "Unpinned service." : "Pinned to your quick bar.");
  }

  function recordRecent(slug) {
    const arr = loadArr(REC_KEY).filter((x) => (typeof x === "string" ? x : x.slug) !== slug);
    arr.unshift({ slug, ts: Date.now() });
    saveArr(REC_KEY, arr.slice(0, 10));
    renderQuickBar();
  }

  function updatePinBtn() {
    const btn = document.getElementById("kshm-pin");
    if (!btn || !activeSlug) return;
    const on = isPinned(activeSlug);
    btn.textContent = on ? "Pinned" : "Pin";
    btn.style.borderColor = on ? "var(--cyan)" : "";
    btn.style.color = on ? "var(--cyan)" : "";
  }

  function renderPills() {
    const wrap = document.getElementById("ksh-cats");
    if (!wrap) return;
    wrap.innerHTML = "";
    const addPill = (id, label) => {
      const btn = el("button", {
        type: "button",
        class: "ksh-pill" + (activeCat === id ? " active" : ""),
        text: label,
        role: "tab",
        "aria-selected": activeCat === id ? "true" : "false",
        onclick: () => {
          activeCat = id;
          renderPills();
          renderGrid();
        }
      });
      wrap.appendChild(btn);
    };
    addPill("All", "All (" + catalog.total + ")");
    catalog.categories.forEach((c) => addPill(c.id, c.name + " (" + c.count + ")"));
    addPill("Pinned", "Pinned");
  }

  function renderQuickBar() {
    const bar = document.getElementById("ksh-quick-bar");
    const chips = document.getElementById("ksh-quick-chips");
    if (!bar || !chips) return;
    const rec = loadArr(REC_KEY).map((x) => (typeof x === "string" ? x : x.slug));
    const list = rec.slice(0, 7).map((s) => catalog.services.find((it) => it.slug === s)).filter(Boolean);
    if (!list.length) { bar.classList.add("hidden"); return; }
    bar.classList.remove("hidden");
    chips.innerHTML = "";
    list.forEach((sv) => {
      chips.appendChild(el("button", {
        type: "button",
        class: "ksh-qchip",
        text: sv.name,
        onclick: () => openService(sv.slug)
      }));
    });
  }

  function matchFuzzy(item, q) {
    if (!q) return true;
    const tokens = q.split(/\s+/).filter(Boolean);
    const hay = item.keywords || (item.name + " " + item.desc + " " + item.category).toLowerCase();
    return tokens.every((tk) => hay.includes(tk));
  }

  function renderGrid() {
    const grid = document.getElementById("ksh-grid");
    const empty = document.getElementById("ksh-empty");
    const countLbl = document.getElementById("ksh-count-label");
    const q = (document.getElementById("ksh-search")?.value || "").trim().toLowerCase();
    document.getElementById("ksh-search-clear")?.classList.toggle("hidden", !q);
    if (!grid) return;

    const favSet = new Set(loadArr(FAV_KEY).map((x) => (typeof x === "string" ? x : x.slug)));
    const items = catalog.services.filter((sv) => {
      if (activeCat === "Pinned" && !favSet.has(sv.slug)) return false;
      if (activeCat !== "All" && activeCat !== "Pinned" && sv.categoryId !== activeCat) return false;
      return matchFuzzy(sv, q);
    });

    if (countLbl) countLbl.textContent = "Showing " + items.length + " of " + catalog.total + " live services";
    grid.innerHTML = "";
    if (!items.length) { empty?.classList.remove("hidden"); return; }
    empty?.classList.add("hidden");

    const frag = document.createDocumentFragment();
    items.forEach((sv) => {
      const pinned = favSet.has(sv.slug);
      const ico = el("div", { class: "ksh-c-ico", "aria-hidden": "true" });
      ico.innerHTML = ICONS[sv.icon] || ICONS.layers;
      const card = el("article", { class: "ksh-card" }, [
        el("div", { class: "ksh-c-top" }, [
          ico,
          el("span", { class: "ksh-c-cat", text: sv.category })
        ]),
        el("h3", { class: "ksh-c-title", text: sv.name }),
        el("p", { class: "ksh-c-desc", text: sv.desc }),
        el("div", { class: "ksh-c-foot" }, [
          el("button", { type: "button", class: "ksh-btn-cyan", text: "Open", onclick: () => openService(sv.slug) }),
          el("button", { type: "button", class: "ksh-pin-btn" + (pinned ? " on" : ""), text: pinned ? "Pinned" : "Pin", onclick: () => togglePin(sv.slug) })
        ])
      ]);
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  async function openService(slug, fromHash) {
    const sv = catalog.services.find((s) => s.slug === slug);
    if (!sv) return toast("Service not found.");
    if (typeof activeCleanup === "function") {
      try { activeCleanup(); } catch (_) {}
      activeCleanup = null;
    }
    activeSlug = sv.slug;
    const modal = document.getElementById("ksh-modal");
    const body = document.getElementById("kshm-body");
    const title = document.getElementById("kshm-title");
    const cat = document.getElementById("kshm-cat");
    const ico = document.getElementById("kshm-ico");
    const back = document.getElementById("kshm-back");
    if (!modal || !body) return;

    if (title) title.textContent = sv.name;
    if (cat) cat.textContent = sv.category;
    if (ico) ico.innerHTML = ICONS[sv.icon] || ICONS.layers;
    if (back) back.textContent = "Back to All " + catalog.total + " Services";
    body.innerHTML = "";
    body.appendChild(el("p", { class: "ke-note", text: "Loading interactive engine..." }));
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    updatePinBtn();
    recordRecent(sv.slug);
    if (!fromHash && window.location.hash !== "#" + sv.slug) {
      history.replaceState(null, "", "#" + sv.slug);
    }

    try {
      const eng = await loadEngine(sv.engine);
      if (activeSlug !== sv.slug) return;
      body.innerHTML = "";
      const cleanup = eng.render(body, sv, window.KUHub);
      if (typeof cleanup === "function") activeCleanup = cleanup;
    } catch (err) {
      body.innerHTML = "";
      body.appendChild(el("div", { class: "ke-panel", text: "Could not load tool engine: " + (err && err.message || "error") }));
    }
  }

  function closeModal() {
    if (typeof activeCleanup === "function") {
      try { activeCleanup(); } catch (_) {}
      activeCleanup = null;
    }
    activeSlug = null;
    document.getElementById("ksh-modal")?.classList.add("hidden");
    document.body.style.overflow = "";
    if (window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function openPalette() {
    const pal = document.getElementById("ksh-palette");
    const inp = document.getElementById("ksh-pal-input");
    if (!pal || !inp) return;
    pal.classList.remove("hidden");
    inp.value = "";
    renderPaletteList("");
    setTimeout(() => inp.focus(), 30);
  }

  function closePalette() {
    document.getElementById("ksh-palette")?.classList.add("hidden");
  }

  function renderPaletteList(q) {
    const list = document.getElementById("ksh-pal-list");
    if (!list) return;
    list.innerHTML = "";
    const hits = catalog.services.filter((sv) => matchFuzzy(sv, q.trim().toLowerCase())).slice(0, 20);
    if (!hits.length) {
      list.appendChild(el("div", { class: "ke-note", style: "padding:10px;", text: "No matching services." }));
      return;
    }
    hits.forEach((sv) => {
      list.appendChild(el("button", {
        type: "button",
        class: "ksh-pal-item",
        onclick: () => { closePalette(); openService(sv.slug); }
      }, [
        el("strong", { text: sv.name }),
        el("span", { text: sv.category })
      ]));
    });
  }

  function animateLiveCount(target) {
    const badge = document.getElementById("ksh-live-badge");
    if (!badge) return;
    let cur = Math.max(0, target - 40);
    const step = () => {
      cur = Math.min(target, cur + 3);
      badge.textContent = cur + " LIVE SERVICES";
      if (cur < target) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  async function init() {
    try {
      const r = await fetch("/data/services-catalog.json?v=1");
      if (!r.ok) throw new Error("HTTP " + r.status);
      catalog = await r.json();
    } catch (_) {
      toast("Could not load services catalog.");
      return;
    }

    animateLiveCount(catalog.total || catalog.services.length);
    const back = document.getElementById("kshm-back");
    if (back) back.textContent = "Back to All " + catalog.total + " Services";
    renderPills();
    renderQuickBar();
    renderGrid();

    document.getElementById("ksh-search")?.addEventListener("input", renderGrid);
    document.getElementById("ksh-search-clear")?.addEventListener("click", () => {
      const s = document.getElementById("ksh-search");
      if (s) s.value = "";
      renderGrid();
    });
    document.getElementById("ksh-reset-btn")?.addEventListener("click", () => {
      const s = document.getElementById("ksh-search");
      if (s) s.value = "";
      activeCat = "All";
      renderPills();
      renderGrid();
    });
    document.getElementById("kshm-back")?.addEventListener("click", closeModal);
    document.getElementById("kshm-pin")?.addEventListener("click", () => { if (activeSlug) togglePin(activeSlug); });
    document.getElementById("kshm-share")?.addEventListener("click", () => {
      if (activeSlug) copy(window.location.origin + "/services/#" + activeSlug, "Service link copied!");
    });
    document.getElementById("ksh-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "ksh-modal") closeModal();
    });
    document.getElementById("ksh-cmd-btn")?.addEventListener("click", openPalette);
    document.getElementById("ksh-palette")?.addEventListener("click", (e) => {
      if (e.target.id === "ksh-palette") closePalette();
    });
    document.getElementById("ksh-pal-input")?.addEventListener("input", (e) => renderPaletteList(e.target.value));

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPalette();
      } else if (e.key === "Escape") {
        closePalette();
        if (activeSlug) closeModal();
      }
    });
    window.addEventListener("hashchange", () => {
      const h = (window.location.hash || "").slice(1);
      if (h) openService(h, true);
      else closeModal();
    });

    const initHash = (window.location.hash || "").slice(1);
    if (initHash && catalog.services.some((s) => s.slug === initHash)) {
      openService(initHash, true);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
