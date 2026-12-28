/* KHATU UNIVERSAL — Virtualized 220,000+ Matrix Explorer (Unique Colors, Dedicated Full-Page Routes, Pin, QR, 10 Century Labs) */
(function () {
  "use strict";

  const PAGE_SIZE = 24;
  const PIN_KEY = "ku_uni_pins_v1";
  let sectors = [], engines = [], domains = [], niches = [], formats = [];
  let activeSector = "all", activeDomain = "all", activeNiche = "all", activeFormat = "all";
  let cursor = 0, currentMatches = null;
  let activeCleanup = null, activeDeepLink = "", activeComboColor = "#00E5FF", activeTitle = "";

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
    if (window.KUFX && typeof window.KUFX.uniqueColor === "function") {
      return window.KUFX.uniqueColor(deep, idx);
    }
    return "#00E5FF";
  }

  function buildFilteredTuples() {
    const q = (document.getElementById("ku-uni-search")?.value || "").trim().toLowerCase();
    const toks = q ? q.split(/\s+/).filter(Boolean) : [];

    if (activeSector === "pinned") {
      const pins = loadPins();
      const hits = [];
      pins.forEach((p) => {
        const m = String(p.deep || "").match(/^#\/u\/([^/]+)--([^/]+)--([^/]+)--([^/]+)$/);
        if (!m) return;
        const e = engines.find((x) => x.id === m[1]), d = domains.find((x) => x.id === m[2]);
        const n = niches.find((x) => x.id === m[3]), f = formats.find((x) => x.id === m[4]);
        if (e && d && n && f) hits.push([e, d, n, f]);
      });
      return { total: hits.length, hits, mode: "search" };
    }

    const eList = activeSector === "all" ? engines : engines.filter((e) => e.sectorId === activeSector);
    const dList = activeDomain === "all" ? domains : domains.filter((d) => d.id === activeDomain);
    const nList = activeNiche === "all" ? niches : niches.filter((n) => n.id === activeNiche);
    const fList = activeFormat === "all" ? formats : formats.filter((f) => f.id === activeFormat);
    const totalPossible = eList.length * dList.length * nList.length * fList.length;

    if (!toks.length) {
      return { total: totalPossible, eList, dList, nList, fList, mode: "matrix" };
    }
    const hits = [];
    outer: for (let ei = 0; ei < eList.length; ei++) {
      const e = eList[ei];
      for (let di = 0; di < dList.length; di++) {
        const d = dList[di];
        for (let ni = 0; ni < nList.length; ni++) {
          const n = nList[ni];
          for (let fi = 0; fi < fList.length; fi++) {
            const f = fList[fi];
            const hay = (e.name + " " + e.desc + " " + e.sector + " " + (e.era || "") + " " + d.name + " " + n.name + " " + f.name).toLowerCase();
            if (toks.every((tk) => hay.includes(tk))) {
              hits.push([e, d, n, f]);
              if (hits.length >= 600) break outer;
            }
          }
        }
      }
    }
    return { total: hits.length, hits, mode: "search" };
  }

  function tupleAt(state, idx) {
    if (state.mode === "search") return state.hits[idx] || null;
    const { eList, dList, nList, fList } = state;
    const fLen = fList.length, nLen = nList.length, dLen = dList.length;
    const perE = dLen * nLen * fLen, perD = nLen * fLen;
    const ei = Math.floor(idx / perE);
    const r1 = idx % perE;
    const di = Math.floor(r1 / perD);
    const r2 = r1 % perD;
    const ni = Math.floor(r2 / fLen);
    const fi = r2 % fLen;
    if (ei >= eList.length) return null;
    return [eList[ei], dList[di], nList[ni], fList[fi]];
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
    const total = engines.length * domains.length * niches.length * formats.length;
    add("all", `All (${total.toLocaleString("en-IN")})`, "#00E5FF");
    sectors.forEach((s) => {
      const cnt = engines.filter((e) => e.sectorId === s.id).length * domains.length * niches.length * formats.length;
      add(s.id, `${s.name} (${cnt.toLocaleString("en-IN")})`, s.color);
    });
    add("pinned", `Pinned (${loadPins().length})`, "#F43F5E");
  }

  function renderBatch(reset) {
    const grid = document.getElementById("ku-uni-grid");
    const countEl = document.getElementById("ku-uni-count");
    const moreWrap = document.getElementById("ku-uni-more-wrap");
    const moreMeta = document.getElementById("ku-uni-more-meta");
    if (!grid) return;

    if (reset) {
      currentMatches = buildFilteredTuples();
      cursor = 0;
      grid.innerHTML = "";
    }
    const end = Math.min(currentMatches.total, cursor + PAGE_SIZE);
    const frag = document.createDocumentFragment();
    for (let i = cursor; i < end; i++) {
      const tup = tupleAt(currentMatches, i);
      if (!tup) break;
      const [e, d, n, f] = tup;
      const deep = `#/u/${e.id}--${d.id}--${n.id}--${f.id}`;
      const col = cardColor(deep, i);
      const pinned = isPinned(deep);
      const titleTxt = `${e.name} — ${d.name}`;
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
      frag.appendChild(el("article", {
        class: "ksh-card",
        style: `--cc:${col};animation-delay:${Math.min((i % 24) * 20, 320)}ms;cursor:pointer;`,
        onclick: () => openCombo(e, d, n, f, deep, col, false)
      }, [
        el("div", { class: "ksh-c-top" }, [
          el("span", { class: "ksh-c-cat", text: e.era ? `ERA ${e.era} · ${e.sector}` : e.sector }),
          el("span", { class: "ke-badge", style: `color:${col};border-color:${col}55;background:${col}18;`, text: f.name })
        ]),
        el("h3", { class: "ksh-c-title", text: titleTxt }),
        el("p", { class: "ksh-c-desc", text: `${e.desc} · ${n.name} (${f.name})` }),
        el("div", { class: "ksh-c-foot" }, [
          el("button", { type: "button", class: "ksh-open-btn", text: "Open Page", onclick: (ev) => { ev.stopPropagation(); openCombo(e, d, n, f, deep, col, false); } }),
          el("div", { class: "ke-row", style: "gap:5px;" }, [
            pinBtn,
            el("button", { type: "button", class: "ksh-pin-btn", text: "QR", onclick: (ev) => {
              ev.stopPropagation();
              if (window.KUFX) window.KUFX.showQRPreview(window.location.origin + "/universe/" + deep, titleTxt, col);
            } })
          ])
        ])
      ]));
    }
    grid.appendChild(frag);
    cursor = end;

    if (countEl) countEl.textContent = `Showing ${cursor} of ${currentMatches.total.toLocaleString("en-IN")} live combinations`;
    if (moreWrap) moreWrap.classList.toggle("hidden", cursor >= currentMatches.total);
    if (moreMeta) moreMeta.textContent = `${(currentMatches.total - cursor).toLocaleString("en-IN")} more tools ready instantly.`;
  }

  // Opens as a DEDICATED FULL-PAGE VIEW (hides directory, pushes browser history)
  function openCombo(e, d, n, f, deep, col, fromHash) {
    if (typeof activeCleanup === "function") { try { activeCleanup(); } catch (_) {} activeCleanup = null; }
    activeDeepLink = deep;
    activeComboColor = col || cardColor(deep, 0);
    activeTitle = `${e.name} · ${d.name} (${n.name} · ${f.name})`;

    const hub = document.getElementById("ku-uni-hub");
    const pageView = document.getElementById("ku-uni-modal");
    const shell = document.getElementById("ku-uni-shell");
    const body = document.getElementById("kuum-body");
    const title = document.getElementById("kuum-title");
    const cat = document.getElementById("kuum-cat");
    if (!pageView || !body) return;

    if (shell) shell.style.setProperty("--modal-c", activeComboColor);
    if (title) title.textContent = activeTitle;
    if (cat) { cat.textContent = (e.era ? `Century Lab ${e.era} · ` : "") + e.sector; cat.style.color = activeComboColor; }
    body.innerHTML = "";
    const helper = { el, toast, copy, downloadBlob, accent: activeComboColor };
    activeCleanup = window.KUMatrixEngine.hydrate(body, e, d, f, helper);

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
    document.title = "220,000+ Future Universe & Century Labs | KHATU UNIVERSAL";
    if (!fromPop && window.location.hash) history.pushState(null, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function tryOpenHash() {
    const h = window.location.hash || "";
    const m4 = h.match(/^#\/u\/([^/]+)--([^/]+)--([^/]+)--([^/]+)$/);
    const m3 = !m4 ? h.match(/^#\/u\/([^/]+)--([^/]+)--([^/]+)$/) : null;
    if (m4) {
      const e = engines.find((x) => x.id === m4[1]);
      const d = domains.find((x) => x.id === m4[2]);
      const n = niches.find((x) => x.id === m4[3]) || niches[0];
      const f = formats.find((x) => x.id === m4[4]);
      if (e && d && n && f) return openCombo(e, d, n, f, h, cardColor(h, 0), true);
    } else if (m3) {
      const e = engines.find((x) => x.id === m3[1]);
      const d = domains.find((x) => x.id === m3[2]);
      const f = formats.find((x) => x.id === m3[3]);
      if (e && d && f) return openCombo(e, d, niches[0], f, h, cardColor(h, 0), true);
    } else if (!h) {
      closeCombo(true);
    }
  }

  async function init() {
    try {
      const [er, cr, dr, nr, fr] = await Promise.all([
        fetch("/data/seeds/engines.json?v=1"),
        fetch("/data/seeds/centuryEngines.json?v=1"),
        fetch("/data/seeds/domains.json?v=1"),
        fetch("/data/seeds/niches.json?v=1"),
        fetch("/data/seeds/formats.json?v=1")
      ]);
      const eData = await er.json();
      const cData = await cr.json();
      // Put the 10 Century-Ahead Future Labs first so visitors discover them immediately!
      sectors = [cData.sector, ...eData.sectors];
      engines = [...cData.engines, ...eData.engines];
      domains = await dr.json();
      niches = await nr.json();
      formats = await fr.json();
    } catch (_) { toast("Failed loading matrix seeds."); return; }

    const total = engines.length * domains.length * niches.length * formats.length;
    const badge = document.getElementById("ku-uni-badge");
    if (badge) badge.textContent = total.toLocaleString("en-IN") + "+ LIVE SERVICES • FUTURE LAB READY";

    const domSel = document.getElementById("ku-uni-domain");
    if (domSel) {
      domSel.appendChild(el("option", { value: "all", text: `All ${domains.length} Domains` }));
      domains.forEach((d) => domSel.appendChild(el("option", { value: d.id, text: d.name })));
      domSel.addEventListener("change", () => { activeDomain = domSel.value; renderBatch(true); });
    }
    const niSel = document.getElementById("ku-uni-niche");
    if (niSel) {
      niSel.appendChild(el("option", { value: "all", text: `All ${niches.length} Niches` }));
      niches.forEach((n) => niSel.appendChild(el("option", { value: n.id, text: n.name })));
      niSel.addEventListener("change", () => { activeNiche = niSel.value; renderBatch(true); });
    }
    const fmtSel = document.getElementById("ku-uni-format");
    if (fmtSel) {
      fmtSel.appendChild(el("option", { value: "all", text: `All ${formats.length} Languages / Formats` }));
      formats.forEach((f) => fmtSel.appendChild(el("option", { value: f.id, text: f.name })));
      fmtSel.addEventListener("change", () => { activeFormat = fmtSel.value; renderBatch(true); });
    }

    document.getElementById("ku-uni-search")?.addEventListener("input", () => renderBatch(true));
    document.getElementById("ku-uni-more")?.addEventListener("click", () => renderBatch(false));
    document.getElementById("kuum-close")?.addEventListener("click", () => closeCombo(false));
    document.getElementById("kuum-x")?.addEventListener("click", () => closeCombo(false));
    document.getElementById("kuum-pin")?.addEventListener("click", () => togglePin(activeDeepLink, activeTitle));
    document.getElementById("kuum-share")?.addEventListener("click", () => copy(window.location.origin + "/universe/" + activeDeepLink));
    document.getElementById("kuum-qr")?.addEventListener("click", () => {
      if (window.KUFX) window.KUFX.showQRPreview(window.location.origin + "/universe/" + activeDeepLink, activeTitle, activeComboColor);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCombo(false); });
    window.addEventListener("hashchange", tryOpenHash);
    window.addEventListener("popstate", tryOpenHash);

    renderSectors();
    renderBatch(true);
    tryOpenHash();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
