/* KHATU UNIVERSAL — Real Multi-Layer Winter Snowfall + Live Landing/Settling on Buttons & Cards (60fps, Reduced-Motion Safe) */
(function () {
  "use strict";

  const SNOW_TARGET_SELECTOR = [
    ".btn-accent",
    ".ku-pro-action-btn.red",
    ".ku-3cr-btn",
    ".ku-3cr-open",
    ".ku-hub-card",
    "#page-services .svc-card",
    "#ku-3cr-showcase",
    ".nav-icon-btn",
    ".scroll-top-btn",
    ".ku-wa-float"
  ].join(",");

  function isReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch (_) {
      return false;
    }
  }

  function isDarkCanvas() {
    const html = document.documentElement;
    if (html.classList.contains("ku-dark-mode")) return true;
    const p = window.location.pathname || "";
    if (p.startsWith("/services") || p.startsWith("/universe") || p.startsWith("/tools") || p.startsWith("/pro")) return true;
    return false;
  }

  function drawCrystal(ctx, r) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      ctx.moveTo(0, 0);
      ctx.lineTo(x, y);
      const bx = Math.cos(a) * r * 0.62;
      const by = Math.sin(a) * r * 0.62;
      const bl = r * 0.34;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a + 0.55) * bl, by + Math.sin(a + 0.55) * bl);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - 0.55) * bl, by + Math.sin(a - 0.55) * bl);
    }
    ctx.stroke();
  }

  function initRealSnow() {
    if (isReducedMotion()) return;
    if (document.getElementById("ku-real-snow-canvas")) return;

    const canvas = document.createElement("canvas");
    canvas.id = "ku-real-snow-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8800;";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirtyRects = true;
    };
    let dirtyRects = true;
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", () => { dirtyRects = true; }, { passive: true });
    document.addEventListener("click", () => { setTimeout(() => { dirtyRects = true; }, 120); }, { passive: true });

    const mobile = w <= 760;
    const count = mobile ? 28 : 54;

    // Pre-render tiny flake sprites once so frame loop avoids per-flake gradients & shadowBlur
    const makeDotSprite = (isDark) => {
      const c = document.createElement("canvas");
      c.width = 24; c.height = 24;
      const gctx = c.getContext("2d");
      const g = gctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      g.addColorStop(0, "rgba(255,255,255,0.98)");
      g.addColorStop(isDark ? 0.55 : 0.5, isDark ? "rgba(224,242,254,0.68)" : "rgba(186,230,253,0.72)");
      g.addColorStop(1, isDark ? "rgba(186,230,253,0)" : "rgba(14,165,233,0)");
      gctx.fillStyle = g;
      gctx.beginPath(); gctx.arc(12, 12, 12, 0, Math.PI * 2); gctx.fill();
      return c;
    };
    const makeCrystalSprite = (isDark) => {
      const c = document.createElement("canvas");
      c.width = 32; c.height = 32;
      const gctx = c.getContext("2d");
      gctx.translate(16, 16);
      gctx.strokeStyle = isDark ? "#F0F9FF" : "#FFFFFF";
      gctx.shadowColor = isDark ? "rgba(186,230,253,0.65)" : "rgba(14,165,233,0.45)";
      gctx.shadowBlur = 3;
      gctx.lineWidth = 1.4;
      drawCrystal(gctx, 9);
      return c;
    };
    const dotLight = makeDotSprite(false);
    const dotDark = makeDotSprite(true);
    const crysLight = makeCrystalSprite(false);
    const crysDark = makeCrystalSprite(true);

    // Track visible button & card top edges so falling snow lands & settles cleanly on them
    let surfaces = [];
    const refreshSurfaces = () => {
      dirtyRects = false;
      const nodes = document.querySelectorAll(SNOW_TARGET_SELECTOR);
      const next = [];
      for (let i = 0; i < nodes.length && next.length < 32; i++) {
        const el = nodes[i];
        const r = el.getBoundingClientRect();
        if (r.width < 18 || r.height < 18 || r.bottom < 0 || r.top > h) continue;
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity || "1") < 0.1) continue;
        const rad = parseFloat(style.borderTopLeftRadius || "0") || 0;
        const isCircle = rad >= Math.min(r.width, r.height) * 0.42;
        const padX = isCircle ? r.width * 0.2 : Math.min(rad * 0.45, r.width * 0.12);
        next.push({
          el,
          left: r.left + padX,
          right: r.right - padX,
          top: r.top,
          width: r.width,
          isCircle,
          amt: parseFloat(el.style.getPropertyValue("--ku-snow-amt") || "0") || 0
        });
      }
      surfaces = next;
    };
    refreshSurfaces();

    const makeFlake = (i, randomY) => {
      const layer = i % 3;
      const r = layer === 0 ? (1.6 + Math.random() * 1.4) : layer === 1 ? (2.5 + Math.random() * 1.8) : (4.2 + Math.random() * 2.8);
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -14 - Math.random() * 40,
        r,
        layer,
        speedY: layer === 0 ? (0.9 + Math.random() * 0.65) : layer === 1 ? (1.5 + Math.random() * 0.9) : (2.1 + Math.random() * 1.2),
        driftAmp: 0.35 + Math.random() * 0.65,
        driftFreq: 0.015 + Math.random() * 0.022,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.03,
        crystal: layer === 2 && Math.random() < 0.6,
        alpha: layer === 0 ? (0.44 + Math.random() * 0.24) : layer === 1 ? (0.64 + Math.random() * 0.26) : (0.8 + Math.random() * 0.2),
        settledLife: 0
      };
    };

    const flakes = Array.from({ length: count }, (_, i) => makeFlake(i, true));
    let windTarget = 0, wind = 0, tick = 0, lastFrame = 0;

    function frame(ts) {
      if (document.hidden) {
        setTimeout(() => requestAnimationFrame(frame), 500);
        return;
      }
      if (ts && ts - lastFrame < 33) {
        requestAnimationFrame(frame);
        return;
      }
      lastFrame = ts || 0;
      tick++;
      if (dirtyRects && tick % 6 === 0) refreshSurfaces();
      if (tick % 180 === 0) windTarget = (Math.random() - 0.5) * 0.95;
      wind += (windTarget - wind) * 0.02;

      ctx.clearRect(0, 0, w, h);
      const dark = isDarkCanvas();
      const dotSp = dark ? dotDark : dotLight;
      const crysSp = dark ? crysDark : crysLight;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        if (f.settledLife > 0) {
          f.settledLife--;
          const fade = Math.min(1, f.settledLife / 24);
          ctx.globalAlpha = f.alpha * fade;
          const sz = f.r * 2.3;
          ctx.drawImage(dotSp, f.x - sz * 0.5, f.y - sz * 0.5, sz, sz);
          if (f.settledLife === 0) flakes[i] = makeFlake(i, false);
          continue;
        }

        const prevY = f.y;
        f.y += f.speedY;
        f.x += wind + Math.sin(tick * f.driftFreq + f.phase) * f.driftAmp;
        f.rot += f.rotSpeed;

        if (f.layer >= 1 && surfaces.length && Math.random() < 0.22) {
          for (let s = 0; s < surfaces.length; s++) {
            const sf = surfaces[s];
            if (f.x >= sf.left && f.x <= sf.right && prevY <= sf.top + 3 && f.y >= sf.top - 1) {
              let landY = sf.top + 1.5;
              if (sf.isCircle) {
                const cx = (sf.left + sf.right) * 0.5;
                const half = Math.max(1, (sf.right - sf.left) * 0.6);
                const dx = Math.min(1, Math.abs(f.x - cx) / half);
                landY = sf.top + 2 + dx * dx * 4.5;
              }
              f.y = landY;
              f.settledLife = 45 + Math.floor(Math.random() * 55);
              if (sf.amt < 1) {
                sf.amt = Math.min(1, sf.amt + (sf.width < 80 ? 0.22 : 0.16));
                sf.el.style.setProperty("--ku-snow-amt", sf.amt.toFixed(2));
              }
              break;
            }
          }
        }

        if (f.y > h + 16) { flakes[i] = makeFlake(i, false); continue; }
        if (f.x > w + 16) f.x = -14;
        if (f.x < -16) f.x = w + 14;

        ctx.globalAlpha = f.alpha;
        if (f.crystal) {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          const sz = f.r * 3.1;
          ctx.drawImage(crysSp, -sz * 0.5, -sz * 0.5, sz, sz);
          ctx.restore();
        } else {
          const sz = f.r * 2.1;
          ctx.drawImage(dotSp, f.x - sz * 0.5, f.y - sz * 0.5, sz, sz);
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function initPhotoZoom() {
    if (window.__kuPhotoZoomInit) return;
    window.__kuPhotoZoomInit = true;
    document.addEventListener("click", (ev) => {
      const img = ev.target && ev.target.closest ? ev.target.closest("img") : null;
      if (!img) return;
      if (img.closest("a, button, .ku-sw-brand, #ku-img-zoom-overlay")) return;
      if (img.classList.contains("profile-avatar")) return;
      const r = img.getBoundingClientRect();
      if (r.width < 48 || r.height < 48 || !img.currentSrc) return;
      ev.preventDefault();
      const prev = document.getElementById("ku-img-zoom-overlay");
      if (prev) prev.remove();
      const ov = document.createElement("div");
      ov.id = "ku-img-zoom-overlay";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-label", img.alt || "Zoomed image preview");
      const big = document.createElement("img");
      big.src = img.currentSrc;
      big.alt = img.alt || "";
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "ku-zoom-close";
      closeBtn.setAttribute("aria-label", "Close zoomed image");
      closeBtn.textContent = "×";
      const close = () => {
        ov.classList.remove("open");
        document.removeEventListener("keydown", onKey);
        setTimeout(() => ov.remove(), 260);
      };
      const onKey = (e) => { if (e.key === "Escape") close(); };
      ov.addEventListener("click", close);
      closeBtn.addEventListener("click", (e) => { e.stopPropagation(); close(); });
      document.addEventListener("keydown", onKey);
      ov.appendChild(big);
      ov.appendChild(closeBtn);
      document.body.appendChild(ov);
      requestAnimationFrame(() => ov.classList.add("open"));
    });
  }

  function boot() {
    initRealSnow();
    initPhotoZoom();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
