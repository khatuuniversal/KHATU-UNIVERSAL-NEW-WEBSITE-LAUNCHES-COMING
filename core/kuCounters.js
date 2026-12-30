/* KHATU UNIVERSAL — Universal Recounting Number Animation Engine (v1)
 * Smoothly recounts visible numeric stats, badges, totals & KPI numbers using Indian/Western grouping.
 * Respects prefers-reduced-motion, avoids mutating inputs/UTRs/UPI IDs/years, and never loops.
 */
(function () {
  "use strict";

  const REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SELECTORS = [
    "[data-ku-count]",
    ".ku-eco-metric strong",
    ".ku-sw-stat strong",
    ".ksh-stat strong",
    ".ku-3cr-stat strong",
    ".pv-plan-price",
    ".pv-ws-stat strong",
    ".ksh-meta-row > span:first-child",
    ".pv-meta > span:first-child",
    "#ku-uni-count",
    "#ksh-count-label",
    "#ku-svc-count",
    ".stat-num",
    ".metric-val",
    ".ku-metric-num",
    ".ku-count-num",
    ".ku-stat-val",
    ".kpi-val",
    ".hero-stat strong"
  ].join(",");

  // Avoid animating identifiers, phone/UPI IDs, years, timestamps, or versions
  const SKIP_RE = /@|:\d\d|202[0-9]|207[0-9]|212[0-9]|7839363405|7348298038|AES-|SHA-|\d{10,12}/i;
  const NUM_RE = /(?:\d{1,3}(?:,\d{2,3})+|\d+)(?:\.\d+)?/;

  function parseTargetText(raw) {
    const text = String(raw || "").trim();
    if (!text || text.length > 90 || SKIP_RE.test(text)) return null;
    const m = text.match(NUM_RE);
    if (!m) return null;
    const numStr = m[0];
    const target = Number(numStr.replace(/,/g, ""));
    if (!Number.isFinite(target) || target <= 0 || target > 1e11) return null;
    // Detect Indian vs standard grouping from original string
    const isIndian = /^\d{1,2},\d{2},/.test(numStr);
    const hasCommas = numStr.includes(",");
    const decPart = numStr.split(".")[1] || "";
    const decimals = decPart.length;
    return {
      full: text,
      prefix: text.slice(0, m.index),
      suffix: text.slice(m.index + numStr.length),
      target,
      decimals,
      hasCommas,
      isIndian
    };
  }

  function formatNum(val, spec) {
    const fixed = spec.decimals > 0 ? val.toFixed(spec.decimals) : String(Math.round(val));
    if (!spec.hasCommas) return fixed;
    const parts = fixed.split(".");
    const n = Number(parts[0]);
    const formatted = n.toLocaleString(spec.isIndian ? "en-IN" : "en-US");
    return parts.length > 1 ? formatted + "." + parts[1] : formatted;
  }

  function animateTextNode(el, duration) {
    if (!el || !el.isConnected) return;
    if (el.closest("input, textarea, select, [contenteditable='true'], .pv-receipt, .pv-qr-wrap, .ku-info-drawer")) return;

    // Only animate elements whose first direct text or full text holds a single clean number
    const isSimple = el.children.length === 0;
    const node = isSimple ? el : Array.from(el.childNodes).find((n) => n.nodeType === 3 && NUM_RE.test(n.textContent || ""));
    if (!node) return;

    const currentRaw = isSimple ? el.textContent : node.textContent;
    if (el.dataset.kuCountFinal === currentRaw && el.dataset.kuCountDone === "1") return;
    if (el.dataset.kuCountRunning === "1") return;

    const spec = parseTargetText(currentRaw);
    if (!spec) return;

    el.dataset.kuCountFinal = spec.full;
    if (REDUCED) {
      el.dataset.kuCountDone = "1";
      return;
    }

    const dur = duration || (spec.target >= 100000 ? 1150 : 880);
    const startVal = spec.target >= 100 ? Math.max(1, Math.floor(spec.target * 0.08)) : 0;
    const t0 = performance.now();
    el.dataset.kuCountRunning = "1";
    el.classList.add("ku-recount-active");

    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      const val = p >= 1 ? spec.target : startVal + (spec.target - startVal) * eased;
      const out = spec.prefix + formatNum(val, spec) + spec.suffix;
      if (isSimple) el.textContent = out;
      else node.textContent = out;

      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        if (isSimple) el.textContent = spec.full;
        else node.textContent = spec.full;
        el.dataset.kuCountRunning = "0";
        el.dataset.kuCountDone = "1";
        el.classList.remove("ku-recount-active");
        el.classList.add("ku-recount-pop");
        setTimeout(() => el.classList.remove("ku-recount-pop"), 420);
      }
    };
    requestAnimationFrame(tick);
  }

  function injectStyle() {
    if (document.getElementById("ku-counter-style")) return;
    const st = document.createElement("style");
    st.id = "ku-counter-style";
    st.textContent = `
      .ku-recount-active { font-variant-numeric: tabular-nums; display: inline-block; transition: transform 0.16s ease, filter 0.16s ease; }
      .ku-recount-pop { animation: kuRecountPop 0.42s cubic-bezier(0.22, 1, 0.36, 1) both; }
      @keyframes kuRecountPop {
        0% { transform: scale(1); filter: brightness(1); }
        45% { transform: scale(1.07); filter: brightness(1.22); }
        100% { transform: scale(1); filter: brightness(1); }
      }
      @media (prefers-reduced-motion: reduce) {
        .ku-recount-pop { animation: none !important; }
      }
    `;
    document.head.appendChild(st);
  }

  let io = null;
  function observeTargets(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const list = Array.from(scope.querySelectorAll(SELECTORS));
    list.forEach((el) => {
      if (el.dataset.kuCountObserved === "1") return;
      el.dataset.kuCountObserved = "1";
      if (io) io.observe(el);
      else animateTextNode(el);
    });
  }

  function animateAll(root, forceReplay) {
    const scope = root && root.querySelectorAll ? root : document;
    scope.querySelectorAll(SELECTORS).forEach((el) => {
      if (forceReplay) {
        delete el.dataset.kuCountDone;
        delete el.dataset.kuCountFinal;
      }
      animateTextNode(el);
    });
  }

  function boot() {
    injectStyle();
    if ("IntersectionObserver" in window && !REDUCED) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            // Replay recount when re-entering view for a live kinetic feel
            const el = en.target;
            const last = Number(el.dataset.kuCountAt || 0);
            if (Date.now() - last > 3500) {
              el.dataset.kuCountAt = String(Date.now());
              delete el.dataset.kuCountDone;
              animateTextNode(el);
            }
          }
        });
      }, { threshold: 0.25 });
    }

    observeTargets(document);
    // Run immediately on visible above-the-fold counters
    animateAll(document, false);

    // Watch dynamic counter updates (e.g. showcase stats loading, filter counts)
    if ("MutationObserver" in window) {
      let pending = false;
      const mo = new MutationObserver((muts) => {
        if (pending) return;
        let relevant = false;
        for (let i = 0; i < muts.length; i++) {
          const t = muts[i].target;
          if (t && t.nodeType === 1 && !t.dataset?.kuCountRunning) {
            relevant = true;
            break;
          }
        }
        if (!relevant) return;
        pending = true;
        setTimeout(() => {
          pending = false;
          observeTargets(document);
        }, 120);
      });
      mo.observe(document.body, { childList: true, subtree: true });
    }
  }

  window.KUCounters = { animateAll, animateEl: animateTextNode, observeTargets };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
