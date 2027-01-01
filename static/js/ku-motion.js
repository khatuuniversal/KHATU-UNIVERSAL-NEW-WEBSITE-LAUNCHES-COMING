(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  var SELECTORS = [
    "main section",
    "main article",
    "main .ab-quick-strip",
    "main .ab-snapshot",
    "main .ab-cta-band",
    "main .ab-princ",
    "main .ksh-card",
    "main .ku-eco-metric",
    "main .pv-card",
    "main .svc-card",
    "main .tool-card",
    "main .ks-card",
    "main .faq-item",
    "main details",
    "footer.ku-mega-footer"
  ].join(",");

  var seen = new WeakSet();
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        var el = entry.target;
        el.classList.add("ku-revealed");
        observer.unobserve(el);
      }
    });
  }, {
    threshold: 0.06,
    rootMargin: "0px 0px -28px 0px"
  });

  function isAboveFold(el) {
    var rect = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    return rect.top < vh * 0.94 && rect.bottom > 0;
  }

  function register(root) {
    var nodes = (root || document).querySelectorAll(SELECTORS);
    var staggerCount = 0;
    nodes.forEach(function (el) {
      if (seen.has(el)) return;
      // Skip already-custom-animated elements or hidden SPA containers
      if (el.classList.contains("ab-reveal") || el.classList.contains("ku-scroll-reveal")) {
        seen.add(el);
        return;
      }
      if (el.closest("#ku-ny-overlay") || el.closest("#ku-gg-modal") || el.closest("#search-modal")) {
        seen.add(el);
        return;
      }
      // Keep zero-height / display:none items clean until visible
      var rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      seen.add(el);
      if (isAboveFold(el)) return;

      var delay = (staggerCount % 4) * 55;
      staggerCount++;
      el.style.setProperty("--ku-reveal-delay", delay + "ms");
      el.classList.add("ku-scroll-reveal");
      observer.observe(el);
    });
  }

  function revealSafetySweep() {
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    document.querySelectorAll(".ku-scroll-reveal:not(.ku-revealed)").forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh + 40) {
        el.classList.add("ku-revealed");
        observer.unobserve(el);
      }
    });
  }

  function init() {
    register(document);

    // Watch dynamic SPA tab switches & lazy-loaded cards
    var timer = null;
    if ("MutationObserver" in window && document.body) {
      var mo = new MutationObserver(function () {
        clearTimeout(timer);
        timer = setTimeout(function () { register(document); }, 140);
      });
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    }

    // Fail-open safety sweep on scroll so nothing ever stays stuck hidden
    var sTimer = null;
    window.addEventListener("scroll", function () {
      if (sTimer) return;
      sTimer = setTimeout(function () {
        sTimer = null;
        revealSafetySweep();
      }, 120);
    }, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
