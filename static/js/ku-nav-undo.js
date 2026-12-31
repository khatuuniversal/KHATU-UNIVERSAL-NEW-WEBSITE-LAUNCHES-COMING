/* KHATU UNIVERSAL — Rock-Solid Step-by-Step Back & Undo Bar (v4 · All 6 Pages)
 * Fixes every edge case:
 *   1. Uses getComputedStyle visibility (works on position:fixed modals)
 *   2. Exact tab index + parent modal tracking (fixes duplicate data-suite-slug presets!)
 *   3. Syncs tabHistory <-> undoStack cleanly (Undo never fights Back!)
 *   4. Skips stale/hidden Undo entries instead of faking "Undone"
 *   5. Captures typing edits on input (not just blur/change) for reliable Ctrl+Z / Undo
 *   6. Hooks window.goToPage directly so SPA page history never drifts
 */
(function () {
  "use strict";

  var navHistory = [];
  var tabHistory = [];
  var undoStack = [];
  var lastPage = "home";
  var isReplaying = false;
  var MAX_STACK = 50;

  function toast(msg) {
    if (typeof window.showToast === "function") { window.showToast(msg); return; }
    var t = document.getElementById("ku-nu-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "ku-nu-toast";
      t.style.cssText = "position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#0F172A;color:#F8FAFC;padding:8px 16px;border-radius:999px;font:700 0.8rem system-ui,sans-serif;z-index:2147483000;box-shadow:0 10px 26px rgba(15,23,42,.24);opacity:0;transition:opacity .18s ease;pointer-events:none;";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = "1";
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.opacity = "0"; }, 1350);
  }

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.classList && el.classList.contains("hidden")) return false;
    var cs = null;
    try { cs = window.getComputedStyle(el); } catch (_) { return false; }
    return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity || "1") > 0.01;
  }

  function pushUndo(action) {
    if (isReplaying || !action) return;
    undoStack.push(action);
    if (undoStack.length > MAX_STACK) undoStack.shift();
    syncBtns();
  }

  function currentSpaPage() {
    var active = document.querySelector(".page-view.active[id^='page-']");
    if (active && active.id) return active.id.replace(/^page-/, "");
    return lastPage || "home";
  }

  function activeStudioKey() {
    return (window.location.hash || "").slice(1) || document.getElementById("kshm-title")?.textContent || "";
  }

  function findSuiteTabByRef(ref) {
    var all = document.querySelectorAll(".ku-suite-tab");
    if (!all.length) return null;
    if (typeof ref.idx === "number" && all[ref.idx]) return all[ref.idx];
    if (ref.label) {
      for (var i = 0; i < all.length; i++) {
        if ((all[i].getAttribute("data-suite-label") || "") === ref.label) return all[i];
      }
    }
    if (ref.slug) return document.querySelector('.ku-suite-tab[data-suite-slug="' + ref.slug + '"]');
    return null;
  }

  function clickCloseIfVisible(sel) {
    var btn = document.querySelector(sel);
    if (btn && isVisible(btn)) { btn.click(); return true; }
    return false;
  }

  function closeTopOverlay() {
    if (isVisible(document.getElementById("ku-card-info-modal"))) {
      if (!clickCloseIfVisible("#ku-card-info-modal .ksh-x-btn")) document.getElementById("ku-card-info-modal").remove();
      return true;
    }
    if (isVisible(document.getElementById("ku-fx-qr-modal"))) {
      document.getElementById("ku-fx-qr-modal").remove();
      return true;
    }
    if (isVisible(document.getElementById("ksh-palette"))) {
      document.getElementById("ksh-palette").classList.add("hidden");
      return true;
    }
    if (isVisible(document.getElementById("search-modal"))) {
      if (!clickCloseIfVisible("#search-modal [aria-label*='Close'], #search-modal .close-btn")) {
        document.getElementById("search-modal").classList.add("hidden");
      }
      return true;
    }
    if (isVisible(document.getElementById("ai-panel"))) {
      document.getElementById("ai-panel").classList.add("hidden");
      document.body.classList.remove("ku-ai-open");
      return true;
    }
    return false;
  }

  function dropMatchingUndoTab(ref) {
    for (var i = undoStack.length - 1; i >= 0; i--) {
      var u = undoStack[i];
      if (u.type === "tab" && u.kind === ref.kind && (u.idx === ref.idx && u.studio === ref.studio)) {
        undoStack.splice(i, 1);
        break;
      }
    }
  }

  function stepBackSubTab() {
    while (tabHistory.length) {
      var prev = tabHistory.pop();
      if (!prev) continue;
      if (prev.kind === "suite") {
        if (!isVisible(document.getElementById("ksh-modal"))) continue;
        if (prev.studio && prev.studio !== activeStudioKey()) continue;
        var sbtn = findSuiteTabByRef(prev);
        if (sbtn && isVisible(sbtn)) {
          isReplaying = true;
          try {
            sbtn.click();
            dropMatchingUndoTab(prev);
          } finally { isReplaying = false; }
          toast("Back to " + (sbtn.textContent || "previous tool"));
          syncBtns();
          return true;
        }
      } else if (prev.kind === "flagship") {
        var fbtn = document.querySelector('[data-fs-tab="' + prev.slug + '"]');
        if (fbtn && isVisible(fbtn)) {
          isReplaying = true;
          try {
            fbtn.click();
            dropMatchingUndoTab(prev);
          } finally { isReplaying = false; }
          toast("Back to " + (prev.label || prev.slug));
          syncBtns();
          return true;
        }
      }
    }
    return false;
  }

  function closeOpenToolModal() {
    var qt = document.getElementById("ku-qt-modal");
    if (qt && isVisible(qt)) {
      if (typeof window.closeQuickTool === "function") window.closeQuickTool();
      else qt.classList.add("hidden");
      tabHistory = tabHistory.filter(function (x) { return x.kind !== "suite"; });
      return true;
    }
    var sw = document.getElementById("ku-sw-active-app");
    if (sw && isVisible(sw)) {
      var sx = sw.querySelector(".ku-sw-x");
      if (sx) sx.click(); else sw.remove();
      return true;
    }
    var ksh = document.getElementById("ksh-modal");
    if (ksh && isVisible(ksh)) {
      if (!clickCloseIfVisible("#kshm-x")) {
        if (!clickCloseIfVisible("#kshm-back")) ksh.classList.add("hidden");
      }
      tabHistory = tabHistory.filter(function (x) { return x.kind !== "suite"; });
      return true;
    }
    var uni = document.getElementById("ku-uni-modal");
    if (uni && isVisible(uni)) {
      if (!clickCloseIfVisible("#kuum-x")) {
        if (!clickCloseIfVisible("#kuum-close")) uni.classList.add("hidden");
      }
      return true;
    }
    return false;
  }

  function goBackSmart() {
    if (closeTopOverlay()) { toast("Closed overlay"); return; }
    if (stepBackSubTab()) return;
    if (closeOpenToolModal()) { toast("Back to list"); return; }

    if (navHistory.length > 1 && typeof window.goToPage === "function") {
      navHistory.pop();
      var prevPage = navHistory[navHistory.length - 1] || "home";
      lastPage = prevPage;
      isReplaying = true;
      try { window.goToPage(prevPage); } finally { isReplaying = false; }
      toast("Back to " + prevPage);
      syncBtns();
      return;
    }

    var ref = document.referrer || "";
    var sameOriginRef = ref && ref.indexOf(window.location.origin) === 0;
    if (sameOriginRef && window.history.length > 1) {
      window.history.back();
      return;
    }
    if (window.location.pathname !== "/") {
      window.location.href = "/";
      return;
    }
    if (window.location.hash) {
      window.location.hash = "";
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    toast("You are on the Home page");
  }

  function performUndo() {
    // Flush any live unsaved typing in currently focused input before popping stack
    var ae = document.activeElement;
    if (ae && /^(INPUT|TEXTAREA)$/.test(ae.tagName) && ae.type !== "password" && ae.type !== "file") {
      if (typeof ae._kuStartVal === "string" && ae._kuStartVal !== ae.value) {
        isReplaying = true;
        try {
          ae.value = ae._kuStartVal;
          ae.dispatchEvent(new Event("input", { bubbles: true }));
          ae.dispatchEvent(new Event("change", { bubbles: true }));
        } finally { isReplaying = false; }
        ae._kuPrevVal = ae.value;
        toast("Undid typing");
        return;
      }
    }

    while (undoStack.length) {
      var item = undoStack.pop();
      if (!item) continue;
      if (item.type === "input") {
        if (!item.el || !item.el.isConnected || !isVisible(item.el)) continue;
        isReplaying = true;
        try {
          item.el.value = item.prev;
          item.el._kuPrevVal = item.prev;
          item.el._kuStartVal = item.prev;
          item.el.dispatchEvent(new Event("input", { bubbles: true }));
          item.el.dispatchEvent(new Event("change", { bubbles: true }));
        } finally { isReplaying = false; }
        toast("Undid change");
        syncBtns();
        return;
      }
      if (item.type === "tab") {
        var btn = null;
        if (item.kind === "suite") {
          if (!isVisible(document.getElementById("ksh-modal")) || (item.studio && item.studio !== activeStudioKey())) continue;
          btn = findSuiteTabByRef(item);
        } else if (item.kind === "flagship") {
          btn = document.querySelector('[data-fs-tab="' + item.slug + '"]');
        }
        if (!btn || !isVisible(btn)) continue;
        isReplaying = true;
        try {
          btn.click();
          // Keep tabHistory synced so Back doesn't bounce back to the undone tab!
          if (tabHistory.length) {
            var top = tabHistory[tabHistory.length - 1];
            if (top && top.kind === item.kind && top.idx === item.idx && top.studio === item.studio) tabHistory.pop();
          }
        } finally { isReplaying = false; }
        toast("Returned to " + (btn.textContent || "previous tab").trim().slice(0, 26));
        syncBtns();
        return;
      }
      if (item.type === "page" && typeof window.goToPage === "function") {
        isReplaying = true;
        try {
          if (navHistory.length > 1 && navHistory[navHistory.length - 1] !== item.prev) navHistory.pop();
          lastPage = item.prev;
          window.goToPage(item.prev);
        } finally { isReplaying = false; }
        toast("Returned to " + item.prev);
        syncBtns();
        return;
      }
    }

    toast("Nothing left to undo");
    syncBtns();
  }

  function syncBtns() {
    var uBtn = document.getElementById("ku-global-undo-btn");
    if (uBtn) uBtn.style.opacity = undoStack.length ? "1" : "0.72";
  }

  function hookSpaRouter() {
    if (typeof window.goToPage !== "function" || window.goToPage.__kuNavHooked) return false;
    var origGo = window.goToPage;
    var wrapped = function (pageName) {
      var res = origGo.apply(this, arguments);
      var target = String(pageName || currentSpaPage() || "home").trim();
      if (!isReplaying && target && target !== lastPage) {
        pushUndo({ type: "page", prev: lastPage });
        if (navHistory[navHistory.length - 1] !== target) {
          navHistory.push(target);
          if (navHistory.length > MAX_STACK) navHistory.shift();
        }
        lastPage = target;
        syncBtns();
      }
      return res;
    };
    wrapped.__kuNavHooked = true;
    window.goToPage = wrapped;
    return true;
  }

  function mountBar() {
    if (document.getElementById("ku-global-nav-bar")) return;
    var bar = document.createElement("div");
    bar.id = "ku-global-nav-bar";
    bar.className = "ku-global-nav-bar";
    bar.setAttribute("role", "navigation");
    bar.setAttribute("aria-label", "Quick Back and Undo");
    bar.innerHTML =
      '<button type="button" id="ku-global-back-btn" class="ku-gnu-btn" title="Step Back" aria-label="Go Back one step">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>' +
        '<span>Back</span>' +
      '</button>' +
      '<button type="button" id="ku-global-undo-btn" class="ku-gnu-btn" title="Undo (Ctrl+Z)" aria-label="Undo last action">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>' +
        '<span>Undo</span>' +
      '</button>';

    var brand = document.querySelector("header a.brand, header .ksh-brand, header .ku-sw-brand, header .pv-brand");
    if (brand && brand.parentElement) brand.parentElement.insertBefore(bar, brand.nextSibling);
    else document.body.appendChild(bar);

    document.getElementById("ku-global-back-btn").addEventListener("click", goBackSmart);
    document.getElementById("ku-global-undo-btn").addEventListener("click", performUndo);
    syncBtns();
  }

  function trackEvents() {
    lastPage = currentSpaPage();
    navHistory = [lastPage];

    if (!hookSpaRouter()) {
      var tries = 0;
      var iv = setInterval(function () {
        if (hookSpaRouter() || ++tries > 24) clearInterval(iv);
      }, 250);
    }

    document.addEventListener("focusin", function (e) {
      var el = e.target;
      if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (el.type === "password" || el.type === "file") return;
      el._kuStartVal = el.value;
      el._kuPrevVal = el.value;
    }, true);

    document.addEventListener("change", function (e) {
      var el = e.target;
      if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (el.type === "password" || el.type === "file") return;
      if (typeof el._kuPrevVal === "string" && el._kuPrevVal !== el.value) {
        pushUndo({ type: "input", el: el, prev: el._kuPrevVal });
        el._kuPrevVal = el.value;
        el._kuStartVal = el.value;
      }
    }, true);

    // Track exact tab INDEX + studio key (fixes preset tabs sharing data-suite-slug!)
    document.addEventListener("click", function (e) {
      if (isReplaying || !e.target || !e.target.closest) return;

      var sTab = e.target.closest(".ku-suite-tab");
      if (sTab) {
        var allTabs = Array.prototype.slice.call(document.querySelectorAll(".ku-suite-tab"));
        var curActive = document.querySelector(".ku-suite-tab.active");
        var prevIdx = curActive ? allTabs.indexOf(curActive) : -1;
        var nextIdx = allTabs.indexOf(sTab);
        if (prevIdx >= 0 && nextIdx >= 0 && prevIdx !== nextIdx) {
          var ref = {
            kind: "suite",
            studio: activeStudioKey(),
            idx: prevIdx,
            slug: curActive.getAttribute("data-suite-slug") || "",
            label: curActive.getAttribute("data-suite-label") || ""
          };
          tabHistory.push(ref);
          if (tabHistory.length > MAX_STACK) tabHistory.shift();
          pushUndo({ type: "tab", kind: "suite", studio: ref.studio, idx: ref.idx, slug: ref.slug, label: ref.label });
        }
        return;
      }

      var fTab = e.target.closest("[data-fs-tab]");
      if (fTab) {
        var curF = document.querySelector("[data-fs-tab].active");
        var prevF = curF ? curF.getAttribute("data-fs-tab") : "";
        var nextF = fTab.getAttribute("data-fs-tab") || "";
        if (prevF && nextF && prevF !== nextF) {
          var fref = { kind: "flagship", studio: "fs", idx: 0, slug: prevF, label: (curF && curF.querySelector("strong")?.textContent) || prevF };
          tabHistory.push(fref);
          if (tabHistory.length > MAX_STACK) tabHistory.shift();
          pushUndo({ type: "tab", kind: "flagship", studio: "fs", idx: 0, slug: prevF, label: fref.label });
        }
        return;
      }

      if (e.target.closest("#kshm-x, #kshm-back")) {
        tabHistory = tabHistory.filter(function (x) { return x.kind !== "suite"; });
        return;
      }

      var go = e.target.closest("[data-go]");
      if (go && !(typeof window.goToPage === "function" && window.goToPage.__kuNavHooked)) {
        var next = go.getAttribute("data-go");
        if (next && next !== lastPage) {
          pushUndo({ type: "page", prev: lastPage });
          navHistory.push(next);
          lastPage = next;
          syncBtns();
        }
      }
    }, true);

    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        var tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        if (undoStack.length) { e.preventDefault(); performUndo(); }
      }
    });
  }

  window.kuGoBack = goBackSmart;
  window.kuUndo = performUndo;
  window.kuNavState = function () { return { lastPage: lastPage, navHistory: navHistory.slice(), tabHistory: tabHistory.slice(), undoCount: undoStack.length }; };

  function boot() {
    mountBar();
    trackEvents();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
