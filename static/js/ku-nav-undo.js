/* KHATU UNIVERSAL — Step-by-Step Universal Back & Undo Bar (v3 · All 6 Pages)
 * True LIFO step-by-step Back navigation:
 *   1. Closes top-most overlay/modal (using getComputedStyle, fixing position:fixed offsetParent=null bug!)
 *   2. Steps back through Studio / Flagship tabs inside the current page
 *   3. Steps back through SPA pages on / (hooking window.goToPage directly so history NEVER drifts)
 *   4. Steps back through same-origin page history (never throws user back to start or off-site unexpectedly)
 * Plus reliable Undo (Ctrl+Z) for form inputs, tabs, and page switches.
 */
(function () {
  "use strict";

  var navHistory = [];
  var tabHistory = [];
  var undoStack = [];
  var lastPage = "home";
  var isReplaying = false;
  var MAX_STACK = 40;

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
    t._tm = setTimeout(function () { t.style.opacity = "0"; }, 1400);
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

  function clickCloseIfVisible(sel) {
    var btn = document.querySelector(sel);
    if (btn && isVisible(btn)) { btn.click(); return true; }
    return false;
  }

  function closeTopOverlay() {
    // 1. Smallest floating dialogs first (info / QR / palette / search / chat)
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

  function stepBackSubTab() {
    if (!tabHistory.length) return false;
    var prev = tabHistory.pop();
    if (!prev) return false;
    isReplaying = true;
    try {
      if (prev.kind === "suite" && isVisible(document.getElementById("ksh-modal"))) {
        var btn = document.querySelector('.ku-suite-tab[data-suite-slug="' + prev.slug + '"]');
        if (btn) { btn.click(); toast("Back to " + (btn.textContent || prev.slug)); return true; }
      }
      if (prev.kind === "flagship" && document.getElementById("ku-flagship-suite")) {
        var fbtn = document.querySelector('[data-fs-tab="' + prev.slug + '"]');
        if (fbtn) { fbtn.click(); toast("Back to " + (prev.label || prev.slug)); return true; }
      }
    } finally {
      isReplaying = false;
    }
    return false;
  }

  function closeOpenToolModal() {
    // Active full-page / fixed modals (safe for position:fixed — NO offsetParent!)
    var qt = document.getElementById("ku-qt-modal");
    if (qt && isVisible(qt)) {
      if (typeof window.closeQuickTool === "function") window.closeQuickTool();
      else qt.classList.add("hidden");
      tabHistory = [];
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
    // Step 1: close floating overlays (info, QR, palette, search, AI chat)
    if (closeTopOverlay()) { toast("Closed overlay"); return; }

    // Step 2: step back through sub-tabs inside open Studio / Flagship Suite
    if (stepBackSubTab()) return;

    // Step 3: close open tool / software / universe modal back to directory grid
    if (closeOpenToolModal()) { toast("Back to list"); return; }

    // Step 4: step back through SPA pages on / (one exact step at a time!)
    if (navHistory.length > 1 && typeof window.goToPage === "function") {
      navHistory.pop();
      var prevPage = navHistory[navHistory.length - 1] || "home";
      lastPage = prevPage;
      isReplaying = true;
      try {
        window.goToPage(prevPage);
      } finally {
        isReplaying = false;
      }
      toast("Back to " + prevPage);
      syncBtns();
      return;
    }

    // Step 5: same-origin browser history (never jump blindly to start if already at root!)
    var ref = document.referrer || "";
    var sameOriginRef = ref && ref.indexOf(window.location.origin) === 0;
    if (sameOriginRef && window.history.length > 1) {
      window.history.back();
      return;
    }
    if (window.location.pathname !== "/" || window.location.hash) {
      if (window.location.hash && window.history.length > 1 && sameOriginRef) {
        window.history.back();
      } else if (window.location.pathname !== "/") {
        window.location.href = "/";
      } else {
        window.location.hash = "";
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }
    toast("You are on the Home page");
  }

  function performUndo() {
    if (!undoStack.length) {
      goBackSmart();
      return;
    }
    var item = undoStack.pop();
    isReplaying = true;
    try {
      if (item.type === "input" && item.el && item.el.isConnected) {
        item.el.value = item.prev;
        item.el.dispatchEvent(new Event("input", { bubbles: true }));
        item.el.dispatchEvent(new Event("change", { bubbles: true }));
        toast("Undid change");
      } else if (item.type === "tab" && item.selector) {
        var tb = document.querySelector(item.selector);
        if (tb) tb.click();
        toast("Returned to previous tab");
      } else if (item.type === "page" && typeof window.goToPage === "function") {
        if (navHistory.length > 1 && navHistory[navHistory.length - 1] !== item.prev) navHistory.pop();
        lastPage = item.prev;
        window.goToPage(item.prev);
        toast("Returned to " + item.prev);
      } else {
        toast("Undone");
      }
    } catch (_) {}
    isReplaying = false;
    syncBtns();
  }

  function syncBtns() {
    var uBtn = document.getElementById("ku-global-undo-btn");
    if (uBtn) uBtn.style.opacity = (undoStack.length || navHistory.length > 1 || tabHistory.length) ? "1" : "0.78";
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

    // Hook window.goToPage immediately if present, or shortly after deferred SPA scripts load
    if (!hookSpaRouter()) {
      var tries = 0;
      var iv = setInterval(function () {
        if (hookSpaRouter() || ++tries > 20) clearInterval(iv);
      }, 250);
    }

    // Track focus -> input previous values for Undo
    document.addEventListener("focusin", function (e) {
      var el = e.target;
      if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (el.type === "password" || el.type === "file") return;
      el._kuPrevVal = el.value;
    }, true);

    document.addEventListener("change", function (e) {
      var el = e.target;
      if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (el.type === "password" || el.type === "file") return;
      if (typeof el._kuPrevVal === "string" && el._kuPrevVal !== el.value) {
        pushUndo({ type: "input", el: el, prev: el._kuPrevVal });
        el._kuPrevVal = el.value;
      }
    }, true);

    // Track Super-Suite & Flagship Suite tab switches for step-by-step Back
    document.addEventListener("click", function (e) {
      if (isReplaying || !e.target || !e.target.closest) return;

      var sTab = e.target.closest(".ku-suite-tab");
      if (sTab) {
        var curActive = document.querySelector(".ku-suite-tab.active");
        var prevSlug = curActive ? curActive.getAttribute("data-suite-slug") : "";
        var nextSlug = sTab.getAttribute("data-suite-slug") || "";
        if (prevSlug && nextSlug && prevSlug !== nextSlug) {
          tabHistory.push({ kind: "suite", slug: prevSlug });
          if (tabHistory.length > MAX_STACK) tabHistory.shift();
          pushUndo({ type: "tab", selector: '.ku-suite-tab[data-suite-slug="' + prevSlug + '"]' });
        }
        return;
      }

      var fTab = e.target.closest("[data-fs-tab]");
      if (fTab) {
        var curF = document.querySelector("[data-fs-tab].active");
        var prevF = curF ? curF.getAttribute("data-fs-tab") : "";
        var nextF = fTab.getAttribute("data-fs-tab") || "";
        if (prevF && nextF && prevF !== nextF) {
          tabHistory.push({ kind: "flagship", slug: prevF, label: (curF && curF.querySelector("strong")?.textContent) || prevF });
          if (tabHistory.length > MAX_STACK) tabHistory.shift();
          pushUndo({ type: "tab", selector: '[data-fs-tab="' + prevF + '"]' });
        }
        return;
      }

      // Fallback SPA tracking if goToPage wasn't hooked yet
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

    // Clear suite tab history when user manually closes #ksh-modal
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("#kshm-x, #kshm-back")) {
        tabHistory = tabHistory.filter(function (x) { return x.kind !== "suite"; });
      }
    });

    // Global Ctrl+Z / Cmd+Z shortcut when not typing inside native inputs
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
