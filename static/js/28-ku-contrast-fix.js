/* Lightweight on-demand contrast check (no load-time MutationObserver thrashing or flicker). */
(function () {
  function rgb(c) {
    var m = (c.match(/[\d.]+/g) || [0, 0, 0, 0]).map(Number);
    return c.indexOf("color(") === 0 ? null : [m[0], m[1], m[2], m.length > 3 ? m[3] : 1];
  }
  function lum(c) {
    function f(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  }
  function ratio(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function background(e) {
    var layers = [];
    for (var p = e; p; p = p.parentElement) {
      var s = getComputedStyle(p);
      if (s.backgroundImage !== "none" && p !== document.body && p !== document.documentElement) return null;
      var c = rgb(s.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    var dark = document.documentElement.classList.contains("ku-dark-mode");
    var out = dark ? [5, 14, 28] : [241, 247, 252];
    for (var i = layers.length - 1; i >= 0; i--) {
      var l = layers[i];
      out = [0, 1, 2].map(function (k) { return l[k] * l[3] + out[k] * (1 - l[3]); });
    }
    return out;
  }
  function run() {
    var list = [];
    var els = document.querySelectorAll("#app-shell .page-view.active :is(h1,h2,h3,h4,p,span,label,button,a)");
    var cap = Math.min(els.length, 160);
    for (var i = 0; i < cap; i++) {
      var e = els[i];
      if (!e.offsetWidth || e.disabled || e.closest(".hidden")) continue;
      if (!Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); })) continue;
      var fg = rgb(getComputedStyle(e).color);
      if (!fg || fg[3] === 0) continue;
      var bg = background(e);
      if (!bg || ratio(fg, bg) >= 2.3) continue;
      list.push([e, lum(bg) > 0.3 ? "#0f172a" : "#f1f5f9"]);
    }
    list.forEach(function (x) {
      x[0].style.setProperty("color", x[1], "important");
      x[0].setAttribute("data-ku-cfix", "1");
    });
    return list.length;
  }
  window.kuRunContrastPass = run;
})();
