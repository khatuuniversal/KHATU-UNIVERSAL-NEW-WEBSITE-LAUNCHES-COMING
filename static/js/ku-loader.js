/* KHATU UNIVERSAL — Fast Branded Logo Loader (failsafe auto-hide, never loops/hangs) */
(function () {
  "use strict";

  let hideTimer = null;
  let el = null;

  function ensureLoader() {
    if (el && el.isConnected) return el;
    el = document.getElementById("ku-page-loader");
    if (!el) {
      el = document.createElement("div");
      el.id = "ku-page-loader";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.setAttribute("aria-label", "Loading KHATU UNIVERSAL");
      el.innerHTML =
        '<div class="ku-loader-inner">' +
        '<img src="/static/img/ku-asset-00e30b8d66.jpg" alt="KHATU UNIVERSAL Logo" class="ku-loader-logo" width="68" height="68">' +
        '<span class="ku-loader-title">KHATU UNIVERSAL</span>' +
        '<span class="ku-loader-sub">Loading...</span>' +
        '</div>';
      document.body.appendChild(el);
    }
    return el;
  }

  function showLoader(ms) {
    const node = ensureLoader();
    if (hideTimer) clearTimeout(hideTimer);
    node.classList.remove("ku-loader-hide");
    node.classList.add("ku-loader-show");
    hideTimer = setTimeout(hideLoader, typeof ms === "number" ? ms : 850);
  }

  function hideLoader() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (!el) el = document.getElementById("ku-page-loader");
    if (!el) return;
    el.classList.remove("ku-loader-show");
    el.classList.add("ku-loader-hide");
  }

  function hookNavigation() {
    // Quick branded reveal on initial open (never blocks > 300ms)
    showLoader(280);

    // Smooth quick flash on in-page route switches
    document.addEventListener("click", (ev) => {
      const a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
      if (a) {
        const href = a.getAttribute("href") || "";
        if (
          href.startsWith("/") &&
          !href.startsWith("//") &&
          !a.hasAttribute("download") &&
          a.target !== "_blank" &&
          !ev.ctrlKey && !ev.metaKey && !ev.shiftKey
        ) {
          showLoader(900);
        }
        return;
      }
      const goBtn = ev.target && ev.target.closest ? ev.target.closest("[data-go]") : null;
      if (goBtn) {
        showLoader(260);
      }
    }, true);

    window.addEventListener("pageshow", () => hideLoader());
    window.addEventListener("load", () => setTimeout(hideLoader, 120), { once: true });
  }

  window.kuShowLoader = showLoader;
  window.kuHideLoader = hideLoader;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hookNavigation, { once: true });
  } else {
    hookNavigation();
  }
})();
