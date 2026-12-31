/* KHATU UNIVERSAL — 13,200,000+ (1.3 Crore+) 4D Procedural Virtual Matrix Explorer */
(function () {
  "use strict";

  const PAGE_SIZE = 24;
  const PIN_KEY = "ku_uni_pins_v1";
  let sectors = [], engines = [], domains = [], niches = [], modes = [];
  let activeSector = "all", activeDomain = "all", activeNiche = "all", activeMode = "all";
  let cursor = 0, currentMatches = null;
  let activeCleanup = null, activeDeepLink = "", activeComboColor = "#00E5FF", activeTitle = "";
  let savedScrollY = 0, searchTimer = null;

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k === "style") n.setAttribute("style", attrs[k]);
      else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    if (Array.isArray(children)) children.forEach((c) => { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function toast(msg) {
    const t = document.getElementById("ksh-toast"); if (!t) return;
    t.textContent = String(msg || ""); t.classList.remove("hidden");
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.add("hidden"), 2300);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(String(text)).then(() => toast("Copied!")).catch(() => toast("Copy failed."));
  }
  function downloadBlob(blob, fn) {
    const u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = fn;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1500);
  }

  function loadPins() {
    try { const a = JSON.parse(localStorage.getItem(PIN_KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (_) { return []; }
  }
  function savePins(list) { try { localStorage.setItem(PIN_KEY, JSON.stringify(list.slice(0, 120))); } catch (_) {} }
  function isPinned(deep) { return loadPins().some((p) => p.deep === deep); }
  function togglePin(deep, label) {
    const pins = loadPins();
    const idx = pins.findIndex((p) => p.deep === deep);
    if (idx >= 0) { pins.splice(idx, 1); toast("Unpinned."); }
    else { pins.unshift({ deep, label: label || deep }); toast("Pinned!"); }
    savePins(pins);
    updateModalPinBtn();
    if (activeSector === "pinned") renderBatch(true);
  }
  function updateModalPinBtn() {
    const b = document.getElementById("kuum-pin");
    if (b) b.textContent = isPinned(activeDeepLink) ? "Pinned" : "Pin";
  }

  function cardColor(deep, idx) {
    return (window.KUFX && window.KUFX.uniqueColor) ? window.KUFX.uniqueColor(deep, idx) : "#00E5FF";
  }

  function renderSectors() {
    const wrap = document.getElementById("ku-uni-sectors"); if (!wrap) return;
    wrap.innerHTML = "";
    const add = (id, label, color) => {
      wrap.appendChild(el("button", {
        type: "button",
        class: "ksh-pill" + (activeSector === id ? " active" : ""),
        style: "--pill-c:" + color + ";",
        text: label,
        onclick: () => { activeSector = id; renderSectors(); renderBatch(true); }
      }));
    };
    const total = window.KUProceduralMatrix.totalCombinations(engines, domains, niches, modes);
    add("all", `All (${(total / 1e7).toFixed(1)} Cr+)`, "#00E5FF");
    sectors.forEach((s) => {
      const cnt = engines.filter((e) => e.sectorId === s.id).length * domains.length * niches.length * modes.length;
      add(s.id, `${s.name} (${(cnt / 1e5).toFixed(0)}L)`, s.color);
    });
    add("pinned", `Pinned (${loadPins().length})`, "#F43F5E");
    wrap.appendChild(el("a", {
      href: "/pro",
      class: "ksh-pill",
      style: "--pill-c:#FFD700;border-color:#FFD700;color:#FFD700;background:rgba(255,215,0,0.1);text-decoration:none;",
      text: "Pro Vault (10L+)"
    }));
  }

  function launchCardWithAnim(cardEl, fn) {
    if (!cardEl) return fn();
    cardEl.classList.add("ku-launching");
    setTimeout(() => { cardEl.classList.remove("ku-launching"); fn(); }, 85);
  }

  function renderBatch(reset) {
    const grid = document.getElementById("ku-uni-grid");
    const countEl = document.getElementById("ku-uni-count");
    const moreWrap = document.getElementById("ku-uni-more-wrap");
    const moreMeta = document.getElementById("ku-uni-more-meta");
    if (!grid) return;

    const PM = window.KUProceduralMatrix;
    if (reset) {
      currentMatches = PM.filterMatrix({
        engines, domains, niches, modes,
        activeSector, activeDomain, activeNiche, activeMode,
        query: document.getElementById("ku-uni-search")?.value || "",
        pinnedDeepList: loadPins().map((p) => p.deep),
        cap: 600
      });
      cursor = 0;
      grid.innerHTML = "";
    }
    const end = Math.min(currentMatches.total, cursor + PAGE_SIZE);
    const frag = document.createDocumentFragment();
    for (let i = cursor; i < end; i++) {
      const tup = PM.tupleAt(currentMatches, i);
      if (!tup) break;
      const [e, d, n, m] = tup;
      const deep = PM.buildSlug(e, d, n, m);
      const col = cardColor(deep, i);
      const pinned = isPinned(deep);
      const titleTxt = `${e.name} — ${d.name}`;

      const infoBtn = el("button", {
        type: "button",
        class: "ksh-card-i",
        title: "Tool info & quick guide",
        "aria-label": "Info for " + titleTxt,
        onclick: (ev) => {
          ev.stopPropagation();
          PM.showInfoPopover({
            title: titleTxt, desc: e.desc,
            domainName: d.name, nicheName: n.name, modeName: m.name, accent: col,
            onOpen: () => openCombo(e, d, n, m, deep, col, false)
          });
        }
      }, [PM.svgIcon('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>', 14)]);

      const pinBtn = el("button", {
        type: "button",
        class: "ksh-pin-btn" + (pinned ? " on" : ""),
        text: pinned ? "Pinned" : "Pin",
        onclick: (ev) => {
          ev.stopPropagation();
          togglePin(deep, titleTxt);
          const nowP = isPinned(deep);
          pinBtn.textContent = nowP ? "Pinned" : "Pin";
          pinBtn.classList.toggle("on", nowP);
        }
      });

      const cardEl = el("article", {
        class: "ksh-card",
        style: `--cc:${col};animation-delay:${Math.min((i % 24) * 16, 240)}ms;cursor:pointer;`
      }, [
        el("div", { class: "ksh-c-top" }, [
          el("span", { class: "ksh-c-cat", text: e.era ? `ERA ${e.era} · ${e.sector}` : e.sector }),
          el("div", { class: "ksh-c-top-right" }, [
            el("span", { class: "ke-badge", style: `color:${col};border-color:${col}55;background:${col}18;`, text: m.name }),
            infoBtn
          ])
        ]),
        el("h3", { class: "ksh-c-title", text: titleTxt }),
        el("p", { class: "ksh-c-desc", text: `${e.desc} · ${n.name} (${m.name})` }),
        el("div", { class: "ksh-c-foot" }, [
          el("button", { type: "button", class: "ksh-open-btn", text: "Open Page", onclick: (ev) => {
            ev.stopPropagation();
            launchCardWithAnim(cardEl, () => openCombo(e, d, n, m, deep, col, false));
          } }),
          el("div", { class: "ke-row", style: "gap:5px;" }, [
            pinBtn,
            el("button", { type: "button", class: "ksh-pin-btn", text: "QR", onclick: (ev) => {
              ev.stopPropagation();
              if (window.KUFX) window.KUFX.showQRPreview(window.location.origin + "/universe/" + deep, titleTxt, col);
            } })
          ])
        ])
      ]);
      cardEl.addEventListener("click", () => launchCardWithAnim(cardEl, () => openCombo(e, d, n, m, deep, col, false)));
      frag.appendChild(cardEl);
    }
    grid.appendChild(frag);
    cursor = end;

    if (countEl) {
      const suf = currentMatches.capped ? " (top matches)" : "";
      countEl.textContent = `Showing ${cursor} of ${currentMatches.total.toLocaleString("en-IN")} live combinations${suf}`;
    }
    if (moreWrap) moreWrap.classList.toggle("hidden", cursor >= currentMatches.total);
    if (moreMeta) moreMeta.textContent = `${(currentMatches.total - cursor).toLocaleString("en-IN")} more tools ready instantly.`;
  }

  function openCombo(e, d, n, m, deep, col, fromHash) {
    if (typeof activeCleanup === "function") { try { activeCleanup(); } catch (_) {} activeCleanup = null; }
    const hub = document.getElementById("ku-uni-hub");
    const pageView = document.getElementById("ku-uni-modal");
    const shell = document.getElementById("ku-uni-shell");
    const body = document.getElementById("kuum-body");
    const title = document.getElementById("kuum-title");
    const cat = document.getElementById("kuum-cat");
    if (!pageView || !body) return;

    if (hub && !hub.classList.contains("hidden")) savedScrollY = window.scrollY || 0;
    activeDeepLink = deep;
    activeComboColor = col || cardColor(deep, 0);
    activeTitle = `${e.name} · ${d.name} (${n.name} · ${m.name})`;

    if (shell) {
      shell.style.setProperty("--modal-c", activeComboColor);
      shell.classList.remove("ku-open-anim");
      void shell.offsetWidth;
      shell.classList.add("ku-open-anim");
    }
    if (title) title.textContent = activeTitle;
    if (cat) { cat.textContent = (e.era ? `Century Lab ${e.era} · ` : "") + e.sector; cat.style.color = activeComboColor; }
    body.innerHTML = "";
    const helper = { el, toast, copy, downloadBlob, accent: activeComboColor };
    activeCleanup = window.KUMatrixEngine.hydrate(body, e, d, m, helper);

    hub?.classList.add("hidden");
    pageView.classList.remove("hidden");
    updateModalPinBtn();
    window.scrollTo({ top: 0, behavior: "instant" });
    document.title = `${e.name} · ${d.name} | KHATU UNIVERSAL`;
    if (!fromHash && window.location.hash !== deep) history.pushState({ deep }, "", deep);
  }

  function closeCombo(fromPop) {
    if (typeof activeCleanup === "function") { try { activeCleanup(); } catch (_) {} activeCleanup = null; }
    document.getElementById("ku-uni-modal")?.classList.add("hidden");
    document.getElementById("ku-uni-hub")?.classList.remove("hidden");
    document.title = "13,200,000+ (1.3 Crore+) Hindi & English Tools | KHATU UNIVERSAL";
    if (!fromPop && window.location.hash) history.pushState(null, "", window.location.pathname);
    window.scrollTo({ top: savedScrollY || 0, behavior: "instant" });
  }

  function tryOpenHash() {
    const h = window.location.hash || "";
    const parsed = window.KUProceduralMatrix.parseHash(h, engines, domains, niches, modes);
    if (parsed) return openCombo(parsed.e, parsed.d, parsed.n, parsed.m, parsed.deep, cardColor(parsed.deep, 0), true);
    if (!h) closeCombo(true);
  }

  async function init() {
    try {
      const [er, cr, dr, nr, mr] = await Promise.all([
        fetch("/data/seeds/engines.json?v=1"),
        fetch("/data/seeds/centuryEngines.json?v=1"),
        fetch("/data/seeds/domains.json?v=2"),
        fetch("/data/seeds/niches.json?v=3"),
        fetch("/data/seeds/modes.json?v=3")
      ]);
      const eData = await er.json();
      const cData = await cr.json();
      sectors = [cData.sector, ...eData.sectors];
      engines = [...cData.engines, ...eData.engines];
      domains = await dr.json();
      niches = await nr.json();
      modes = await mr.json();
    } catch (_) { toast("Failed loading 4D matrix seeds."); return; }

    const total = window.KUProceduralMatrix.totalCombinations(engines, domains, niches, modes);
    const badge = document.getElementById("ku-uni-badge");
    if (badge) badge.textContent = "13,200,000+ (1.3 CRORE+) HINDI & ENGLISH TOOLS";
    const backBtn = document.getElementById("kuum-close");
    if (backBtn) backBtn.textContent = `Back to ${(total / 1e7).toFixed(1)} Cr+ Universe`;

    const domSel = document.getElementById("ku-uni-domain");
    if (domSel) {
      domSel.appendChild(el("option", { value: "all", text: `All ${domains.length} Domains` }));
      domains.forEach((d) => domSel.appendChild(el("option", { value: d.id, text: d.name })));
      domSel.addEventListener("change", () => { activeDomain = domSel.value; renderBatch(true); });
    }
    const niSel = document.getElementById("ku-uni-niche");
    if (niSel) {
      niSel.appendChild(el("option", { value: "all", text: `All ${niches.length} Sub-Niches` }));
      niches.forEach((n) => niSel.appendChild(el("option", { value: n.id, text: n.name })));
      niSel.addEventListener("change", () => { activeNiche = niSel.value; renderBatch(true); });
    }
    const modeSel = document.getElementById("ku-uni-mode");
    if (modeSel) {
      modeSel.appendChild(el("option", { value: "all", text: `All ${modes.length} Modes / Languages` }));
      modes.forEach((m) => modeSel.appendChild(el("option", { value: m.id, text: m.name })));
      modeSel.addEventListener("change", () => { activeMode = modeSel.value; renderBatch(true); });
    }

    document.getElementById("ku-uni-search")?.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => renderBatch(true), 110);
    });
    document.getElementById("ku-uni-more")?.addEventListener("click", () => renderBatch(false));
    document.getElementById("kuum-close")?.addEventListener("click", () => closeCombo(false));
    document.getElementById("kuum-x")?.addEventListener("click", () => closeCombo(false));
    document.getElementById("kuum-pin")?.addEventListener("click", () => togglePin(activeDeepLink, activeTitle));
    document.getElementById("kuum-share")?.addEventListener("click", () => copy(window.location.origin + "/universe/" + activeDeepLink));
    document.getElementById("kuum-qr")?.addEventListener("click", () => {
      if (window.KUFX) window.KUFX.showQRPreview(window.location.origin + "/universe/" + activeDeepLink, activeTitle, activeComboColor);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !document.getElementById("ku-card-info-modal") && !document.getElementById("ku-fx-qr-modal")) {
        if (!document.getElementById("ku-uni-modal")?.classList.contains("hidden")) closeCombo(false);
      }
    });
    window.addEventListener("hashchange", tryOpenHash);
    window.addEventListener("popstate", tryOpenHash);

    renderSectors();
    renderBatch(true);
    tryOpenHash();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
