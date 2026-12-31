/* KHATU UNIVERSAL — Universal Back & Undo Bar (All 6 Pages)
 * Ensures every page and opened tool modal has working Back (←) and Undo (↶) buttons
 * with real page-history + form-input undo stack + Ctrl+Z support.
 */
(function () {
  "use strict";

  var navHistory = [];
  var undoStack = [];
  var isUndoing = false;
  var MAX_UNDO = 40;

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

  function pushUndo(action) {
    if (isUndoing || !action) return;
    undoStack.push(action);
    if (undoStack.length > MAX_UNDO) undoStack.shift();
    syncBtns();
  }

  function closeAnyModal() {
    var closed = false;
    var checks = [
      { id: "ku-qt-modal", fn: function () { if (typeof window.closeQuickTool === "function") window.closeQuickTool(); else document.getElementById("ku-qt-modal").classList.add("hidden"); } },
      { id: "ksh-modal", fn: function () { var x = document.getElementById("kshm-x") || document.getElementById("kshm-back"); if (x) x.click(); } },
      { id: "ku-sw-active-app", fn: function () { var x = document.querySelector("#ku-sw-active-app .ku-sw-x"); if (x) x.click(); } },
      { id: "ai-panel", fn: function () { var p = document.getElementById("ai-panel"); if (p && !p.classList.contains("hidden")) { p.classList.add("hidden"); document.body.classList.remove("ku-ai-open"); } else return false; return true; } },
      { id: "search-modal", fn: function () { var m = document.getElementById("search-modal"); if (m && !m.classList.contains("hidden")) { m.classList.add("hidden"); } else return false; return true; } }
    ];
    for (var i = 0; i < checks.length; i++) {
      var el = document.getElementById(checks[i].id);
      if (el && !el.classList.contains("hidden") && el.offsetParent !== null) {
        var res = checks[i].fn();
        if (res !== false) { closed = true; break; }
      }
    }
    return closed;
  }

  function goBackSmart() {
    if (closeAnyModal()) { toast("Closed view"); return; }
    if (navHistory.length > 1 && typeof window.goToPage === "function") {
      navHistory.pop();
      var prev = navHistory[navHistory.length - 1] || "home";
      isUndoing = true;
      window.goToPage(prev);
      isUndoing = false;
      toast("Back to " + prev);
      return;
    }
    if (window.history.length > 1) {
      window.history.back();
      return;
    }
    if (window.location.pathname !== "/") {
      window.location.href = "/";
    }
  }

  function performUndo() {
    if (!undoStack.length) {
      if (navHistory.length > 1) { goBackSmart(); return; }
      toast("Nothing to undo yet");
      return;
    }
    var item = undoStack.pop();
    isUndoing = true;
    try {
      if (item.type === "input" && item.el && item.el.isConnected) {
        item.el.value = item.prev;
        item.el.dispatchEvent(new Event("input", { bubbles: true }));
        item.el.dispatchEvent(new Event("change", { bubbles: true }));
        toast("Undid change");
      } else if (item.type === "page" && typeof window.goToPage === "function") {
        window.goToPage(item.prev);
        toast("Returned to " + item.prev);
      } else {
        toast("Undone");
      }
    } catch (_) {}
    isUndoing = false;
    syncBtns();
  }

  function syncBtns() {
    var uBtn = document.getElementById("ku-global-undo-btn");
    if (uBtn) uBtn.style.opacity = undoStack.length ? "1" : "0.72";
  }

  function mountBar() {
    if (document.getElementById("ku-global-nav-bar")) return;
    var bar = document.createElement("div");
    bar.id = "ku-global-nav-bar";
    bar.className = "ku-global-nav-bar";
    bar.setAttribute("role", "navigation");
    bar.setAttribute("aria-label", "Quick Back and Undo");
    bar.innerHTML =
      '<button type="button" id="ku-global-back-btn" class="ku-gnu-btn" title="Go Back" aria-label="Go Back">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>' +
        '<span>Back</span>' +
      '</button>' +
      '<button type="button" id="ku-global-undo-btn" class="ku-gnu-btn" title="Undo (Ctrl+Z)" aria-label="Undo last action">' +
        '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>' +
        '<span>Undo</span>' +
      '</button>';

    // Place inline in the empty space right after the logo (between logo and Home nav link)
    var brand = document.querySelector("header a.brand, header .ksh-brand, header .ku-sw-brand, header .pv-brand");
    if (brand && brand.parentElement) {
      brand.parentElement.insertBefore(bar, brand.nextSibling);
    } else {
      document.body.appendChild(bar);
    }

    document.getElementById("ku-global-back-btn").addEventListener("click", goBackSmart);
    document.getElementById("ku-global-undo-btn").addEventListener("click", performUndo);
    syncBtns();
  }

  function trackEvents() {
    // Track focus -> input previous values for cross-page Undo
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

    // Track SPA page switches if goToPage exists
    var lastPage = "home";
    navHistory.push(lastPage);
    document.addEventListener("click", function (e) {
      var go = e.target && e.target.closest ? e.target.closest("[data-go]") : null;
      if (!go) return;
      var next = go.getAttribute("data-go");
      if (next && next !== lastPage) {
        pushUndo({ type: "page", prev: lastPage });
        navHistory.push(next);
        lastPage = next;
      }
    }, true);

    // Global Ctrl+Z / Cmd+Z shortcut when not focused inside a native text box
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        var tag = (document.activeElement && document.activeElement.tagName) || "";
        if (tag === "INPUT" || tag === "TEXTAREA") return;
        if (undoStack.length) {
          e.preventDefault();
          performUndo();
        }
      }
    });
  }

  window.kuGoBack = goBackSmart;
  window.kuUndo = performUndo;

  function boot() {
    mountBar();
    trackEvents();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
