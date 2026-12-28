/* KHATU UNIVERSAL — Ultra-Light Nordic Frost Drift (Desktop only, compositor-only) */
(function () {
  "use strict";
  function isLowPowerOrMobile() {
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
      if (window.innerWidth <= 900) return true;
      if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "")) return true;
      if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
    } catch {}
    return false;
  }

  function initFrost() {
    if (isLowPowerOrMobile()) return;
    let layer = document.getElementById("ku-frost-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "ku-frost-layer";
      layer.className = "ku-frost-layer";
      layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    if (layer.childElementCount > 0) return;

    const frag = document.createDocumentFragment();
    const count = 12;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "ku-frost-dot";
      const size = 4 + (i % 4) * 2;
      const left = ((i * 8.7 + (i % 3) * 4) % 96) + 2;
      const dur = 11 + (i % 5) * 3.2;
      const delay = -(i * 1.9);
      dot.style.width = size + "px";
      dot.style.height = size + "px";
      dot.style.left = left + "%";
      dot.style.animationDuration = dur + "s";
      dot.style.animationDelay = delay + "s";
      frag.appendChild(dot);
    }
    layer.appendChild(frag);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFrost, { once: true });
  } else {
    initFrost();
  }
})();
