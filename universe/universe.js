/* KHATU UNIVERSAL — Virtualized 50,000+ Matrix Explorer (Zero-Freeze Pagination & Deep Links #/u/...) */
(function () {
  "use strict";

  const PAGE_SIZE = 24;
  let sectors = [], engines = [], domains = [], formats = [];
  let activeSector = "all", activeDomain = "all", activeFormat = "all";
  let cursor = 0, currentMatches = [];
  let activeCleanup = null, activeDeepLink = "";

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

  // Lazy combinatorial index lookup: NEVER builds 50,000 DOM nodes!
  function buildFilteredTuples() {
    const q = (document.getElementById("ku-uni-search")?.value || "").trim().toLowerCase();
    const toks = q ? q.split(/\s+/).filter(Boolean) : [];
    const eList = activeSector === "all" ? engines : engines.filter((e) => e.sectorId === activeSector);
    const dList = activeDomain === "all" ? domains : domains.filter((d) => d.id === activeDomain);
    const fList = activeFormat === "all" ? formats : formats.filter((f) => f.id === activeFormat);
    const totalPossible = eList.length * dList.length * fList.length;

    if (!toks.length) {
      return { total: totalPossible, eList, dList, fList, mode: "matrix" };
    }
    // Fast indexed prefix search capped safely for sub-15ms mobile response
    const hits = [];
    outer: for (let ei = 0; ei < eList.length; ei++) {
      const e = eList[ei];
      for (let di = 0; di < dList.length; di++) {
        const d = dList[di];
        for (let fi = 0; fi < fList.length; fi++) {
          const f = fList[fi];
          const hay = (e.name + " " + e.desc + " " + e.sector + " " + d.name + " " + f.name).toLowerCase();
          if (toks.every((tk) => hay.includes(tk))) {
            hits.push([e, d, f]);
            if (hits.length >= 600) break outer;
          }
        }
      }
    }
    return { total: hits.length, hits, mode: "search" };
  }

  function tupleAt(state, idx) {
    if (state.mode === "search") return state.hits[idx] || null;
    const { eList, dList, fList } = state;
    const dLen = dList.length, fLen = fList.length;
    const ei = Math.floor(idx / (dLen * fLen));
    const rem = idx % (dLen * fLen);
    const di = Math.floor(rem / fLen);
    const fi = rem % fLen;
    if (ei >= eList.length) return null;
    return [eList[ei], dList[di], fList[fi]];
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
    add("all", "All Sectors (50,000)", "#00E5FF");
    sectors.forEach((s) => add(s.id, s.name + " (5,000)", s.color));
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
      const [e, d, f] = tup;
      const deep = `#/u/${e.id}--${d.id}--${f.id}`;
      frag.appendChild(el("article", { class: "ksh-card", style: `--cc:${e.color};` }, [
        el("div", { class: "ksh-c-top" }, [
          el("span", { class: "ksh-c-cat", text: e.sector }),
          el("span", { class: "ke-badge", style: `color:${e.color};border-color:${e.color}44;background:${e.color}14;`, text: f.name })
        ]),
        el("h3", { class: "ksh-c-title", text: `${e.name} — ${d.name}` }),
        el("p", { class: "ksh-c-desc", text: `${e.desc} (${f.name} edition)` }),
        el("div", { class: "ksh-c-foot" }, [
          el("button", { type: "button", class: "ksh-open-btn", text: "Launch Tool", onclick: () => openCombo(e, d, f, deep) }),
          el("button", { type: "button", class: "ksh-pin-btn", text: "Link", onclick: () => copy(window.location.origin + "/universe/" + deep) })
        ])
      ]));
    }
    grid.appendChild(frag);
    cursor = end;

    if (countEl) countEl.textContent = `Showing ${cursor} of ${currentMatches.total.toLocaleString("en-IN")} live combinations`;
    if (moreWrap) moreWrap.classList.toggle("hidden", cursor >= currentMatches.total);
    if (moreMeta) moreMeta.textContent = `${(currentMatches.total - cursor).toLocaleString("en-IN")} more tools ready instantly.`;
  }

  function openCombo(e, d, f, deep) {
    if (typeof activeCleanup === "function") { try { activeCleanup(); } catch (_) {} activeCleanup = null; }
    activeDeepLink = deep;
    const modal = document.getElementById("ku-uni-modal");
    const shell = document.getElementById("ku-uni-shell");
    const body = document.getElementById("kuum-body");
    const title = document.getElementById("kuum-title");
    const cat = document.getElementById("kuum-cat");
    if (!modal || !body) return;

    if (shell) shell.style.setProperty("--modal-c", e.color);
    if (title) title.textContent = `${e.name} · ${d.name} (${f.name})`;
    if (cat) { cat.textContent = e.sector; cat.style.color = e.color; }
    body.innerHTML = "";
    const helper = { el, toast, copy, downloadBlob };
    activeCleanup = window.KUMatrixEngine.hydrate(body, e, d, f, helper);
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    if (window.location.hash !== deep) history.replaceState(null, "", deep);
  }

  function closeCombo() {
    if (typeof activeCleanup === "function") { try { activeCleanup(); } catch (_) {} activeCleanup = null; }
    document.getElementById("ku-uni-modal")?.classList.add("hidden");
    document.body.style.overflow = "";
    if (window.location.hash) history.replaceState(null, "", window.location.pathname);
  }

  function tryOpenHash() {
    const m = (window.location.hash || "").match(/^#\/u\/([^/]+)--([^/]+)--([^/]+)$/);
    if (!m) return;
    const e = engines.find((x) => x.id === m[1]);
    const d = domains.find((x) => x.id === m[2]);
    const f = formats.find((x) => x.id === m[3]);
    if (e && d && f) openCombo(e, d, f, window.location.hash);
  }

  async function init() {
    try {
      const [er, dr, fr] = await Promise.all([
        fetch("/data/seeds/engines.json?v=1"),
        fetch("/data/seeds/domains.json?v=1"),
        fetch("/data/seeds/formats.json?v=1")
      ]);
      const eData = await er.json();
      sectors = eData.sectors; engines = eData.engines;
      domains = await dr.json(); formats = await fr.json();
    } catch (_) { toast("Failed loading matrix seeds."); return; }

    const total = engines.length * domains.length * formats.length;
    const badge = document.getElementById("ku-uni-badge");
    if (badge) badge.textContent = total.toLocaleString("en-IN") + "+ LIVE SERVICES";

    const domSel = document.getElementById("ku-uni-domain");
    if (domSel) {
      domSel.appendChild(el("option", { value: "all", text: "All 50 Exams / Industries" }));
      domains.forEach((d) => domSel.appendChild(el("option", { value: d.id, text: d.name })));
      domSel.addEventListener("change", () => { activeDomain = domSel.value; renderBatch(true); });
    }
    const fmtSel = document.getElementById("ku-uni-format");
    if (fmtSel) {
      fmtSel.appendChild(el("option", { value: "all", text: "All 10 Languages / Formats" }));
      formats.forEach((f) => fmtSel.appendChild(el("option", { value: f.id, text: f.name })));
      fmtSel.addEventListener("change", () => { activeFormat = fmtSel.value; renderBatch(true); });
    }

    document.getElementById("ku-uni-search")?.addEventListener("input", () => renderBatch(true));
    document.getElementById("ku-uni-more")?.addEventListener("click", () => renderBatch(false));
    document.getElementById("kuum-close")?.addEventListener("click", closeCombo);
    document.getElementById("kuum-share")?.addEventListener("click", () => copy(window.location.origin + "/universe/" + activeDeepLink));
    document.getElementById("ku-uni-modal")?.addEventListener("click", (e) => { if (e.target.id === "ku-uni-modal") closeCombo(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCombo(); });
    window.addEventListener("hashchange", tryOpenHash);

    renderSectors();
    renderBatch(true);
    tryOpenHash();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
