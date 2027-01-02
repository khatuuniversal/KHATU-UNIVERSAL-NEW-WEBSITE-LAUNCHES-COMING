(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var SELECTORS = [
    "main section",
    "main .ab-quick-strip",
    "main .ab-snapshot",
    "main .ab-pillar",
    "main .ab-princ",
    "main .ab-cta-band",
    "main .ksh-card",
    "main .ku-eco-metric",
    "main .pv-card",
    "main .svc-card",
    "main .tool-card",
    "main .ks-card",
    "main .faq-item",
    "footer.ku-mega-footer"
  ].join(",");

  var seen = new WeakSet();
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting || entry.boundingClientRect.top < (window.innerHeight || 800) + 120) {
        entry.target.classList.add("ku-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.01,
    rootMargin: "0px 0px 120px 0px"
  });

  function hasAnimatedAncestor(el) {
    var p = el.parentElement;
    while (p && p !== document.body) {
      if (p.classList && p.classList.contains("ku-scroll-reveal")) return true;
      p = p.parentElement;
    }
    return false;
  }

  function register(root) {
    var nodes = (root || document).querySelectorAll(SELECTORS);
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var staggerCount = 0;

    nodes.forEach(function (el) {
      if (seen.has(el)) return;
      // Never hide SPA tab views or critical interactive/modal sections
      if (
        el.classList.contains("page-view") ||
        (el.id && el.id.indexOf("page-") === 0) ||
        el.id === "ku-quick-tools" ||
        el.closest("#ku-ny-overlay") ||
        el.closest("#ku-gg-modal") ||
        el.closest("#ku-android-hub-lock-modal") ||
        el.closest("#search-modal") ||
        el.closest("#ku-page-loader")
      ) {
        el.classList.remove("ku-scroll-reveal");
        el.classList.add("ku-revealed");
        seen.add(el);
        return;
      }
      // Avoid double-wrapping inside an already-animated container
      if (hasAnimatedAncestor(el)) {
        seen.add(el);
        return;
      }
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      seen.add(el);
      // Anything already above, inside, or just below viewport reveals immediately
      if (rect.top < vh * 1.12) {
        el.classList.add("ku-revealed");
        return;
      }

      var delay = (staggerCount % 3) * 25;
      staggerCount++;
      el.style.setProperty("--ku-reveal-delay", delay + "ms");
      el.classList.add("ku-scroll-reveal");
      observer.observe(el);
    });
  }

  // Sweep any element that entered or was scrolled past so nothing ever stays stuck invisible
  function sweepVisible() {
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    document.querySelectorAll(".ku-scroll-reveal:not(.ku-revealed)").forEach(function (el) {
      if (el.classList.contains("page-view") || el.id === "ku-quick-tools") {
        el.classList.add("ku-revealed");
        observer.unobserve(el);
        return;
      }
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;
      if (rect.top < vh + 140) {
        el.classList.add("ku-revealed");
        observer.unobserve(el);
      }
    });
  }

  function init() {
    register(document);
    sweepVisible();

    var moTimer = null;
    if ("MutationObserver" in window && document.body) {
      var mo = new MutationObserver(function () {
        clearTimeout(moTimer);
        moTimer = setTimeout(function () {
          register(document);
          sweepVisible();
        }, 60);
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }

    document.addEventListener("click", function (ev) {
      if (ev.target && ev.target.closest && ev.target.closest("[data-go]")) {
        setTimeout(sweepVisible, 20);
        setTimeout(sweepVisible, 160);
      }
    }, true);

    window.addEventListener("hashchange", function () {
      setTimeout(sweepVisible, 20);
      setTimeout(sweepVisible, 160);
    }, { passive: true });

    var sTimer = null;
    window.addEventListener("scroll", function () {
      if (sTimer) return;
      sTimer = setTimeout(function () {
        sTimer = null;
        sweepVisible();
      }, 45);
    }, { passive: true });

    window.addEventListener("resize", sweepVisible, { passive: true });
    window.addEventListener("load", function () {
      register(document);
      sweepVisible();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
