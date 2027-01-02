/* KHATU UNIVERSAL — Logo-First Immediate Loader (v2)
 * Works together with inline #ku-page-loader placed at the top of <body>
 * so the company logo ALWAYS paints first before the rest of the website reveals.
 * Failsafe auto-hide guarantees zero stuck loops.
 */
(function () {
  "use strict";

  var LOGO_SRC = "/static/img/ku-asset-00e30b8d66.jpg";
  var hideTimer = null;
  var bootDone = false;
  var el = null;

  function ensureLoader() {
    if (el && el.isConnected) return el;
    el = document.getElementById("ku-page-loader");
    if (!el && document.body) {
      el = document.createElement("div");
      el.id = "ku-page-loader";
      el.className = "ku-loader-show";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      el.setAttribute("aria-label", "Loading KHATU UNIVERSAL");
      el.innerHTML =
        '<div class="ku-loader-inner">' +
        '<img src="' + LOGO_SRC + '" alt="KHATU UNIVERSAL Logo" class="ku-loader-logo" width="76" height="76" fetchpriority="high" decoding="sync" loading="eager">' +
        '<span class="ku-loader-title">KHATU UNIVERSAL</span>' +
        '<span class="ku-loader-sub">Loading...</span>' +
        "</div>";
      document.body.insertBefore(el, document.body.firstChild);
    }
    return el;
  }

  function hideLoader() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    var node = el || document.getElementById("ku-page-loader");
    if (!node) return;
    node.classList.remove("ku-loader-show");
    node.classList.add("ku-loader-hide");
    node.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("ku-booting");
  }

  function showLoader(ms) {
    var node = ensureLoader();
    if (!node) return;
    if (hideTimer) clearTimeout(hideTimer);
    node.removeAttribute("aria-hidden");
    node.classList.remove("ku-loader-hide");
    node.classList.add("ku-loader-show");
    hideTimer = setTimeout(hideLoader, typeof ms === "number" ? ms : 900);
  }

  function revealAfterLogoReady() {
    if (bootDone) return;
    bootDone = true;
    ensureLoader();
    // Hide loader promptly once DOM/logo is ready so pages feel instant
    var hardCap = setTimeout(hideLoader, 420);
    if (document.readyState === "complete") {
      clearTimeout(hardCap);
      hideLoader();
    } else {
      var finish = function () {
        clearTimeout(hardCap);
        hideLoader();
      };
      document.addEventListener("DOMContentLoaded", finish, { once: true });
      window.addEventListener("load", finish, { once: true });
    }
  }

  function hookNavigation() {
    revealAfterLogoReady();

    document.addEventListener(
      "click",
      function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!a) return;
        var href = a.getAttribute("href") || "";
        // Never flash loader for locked launch gates (/android-hub, /pro) or hash/external links
        if (
          a.hasAttribute("data-ah-lock") ||
          /^\/android-hub(\/|\?|#|$)/i.test(href) && (!window.KUAndroidHubLock || window.KUAndroidHubLock.isActive()) ||
          /^\/pro(\/|\?|#|$)/i.test(href) && (!window.KUProMaintenance || window.KUProMaintenance.isActive())
        ) {
          return;
        }
        if (
          href.charAt(0) === "/" &&
          href.indexOf("//") !== 0 &&
          href.indexOf("/#") !== 0 &&
          !a.hasAttribute("download") &&
          a.target !== "_blank" &&
          !ev.ctrlKey &&
          !ev.metaKey &&
          !ev.shiftKey
        ) {
          // Only show loader if navigation takes longer than 180ms
          if (hideTimer) clearTimeout(hideTimer);
          hideTimer = setTimeout(function () { showLoader(750); }, 180);
        }
      },
      true
    );

    window.addEventListener("pageshow", function () {
      hideLoader();
    });

    function syncScrolledHeader() {
      var scrolled = (window.scrollY || window.pageYOffset || 0) > 12;
      var headers = document.querySelectorAll("header.navbar, header.topbar, header.ksh-nav, header.ku-sw-topnav, header.pv-nav");
      for (var i = 0; i < headers.length; i++) {
        headers[i].classList.toggle("ku-scrolled", scrolled);
      }
    }
    window.addEventListener("scroll", syncScrolledHeader, { passive: true });
    syncScrolledHeader();
  }

  window.kuShowLoader = showLoader;
  window.kuHideLoader = hideLoader;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hookNavigation, { once: true });
  } else {
    hookNavigation();
  }
})();
