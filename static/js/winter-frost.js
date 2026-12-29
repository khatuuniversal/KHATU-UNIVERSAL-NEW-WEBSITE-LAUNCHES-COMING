/* KHATU UNIVERSAL — REAL Multi-Layer Winter Snowfall Canvas (Desktop & Mobile, 60fps, Reduced-Motion Safe) */
(function () {
  "use strict";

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
    if (p.startsWith("/services") || p.startsWith("/universe") || p.startsWith("/tools")) return true;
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
      // Small side branches for real snowflake crystal look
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
    };
    resize();
    window.addEventListener("resize", resize);

    const mobile = w <= 760;
    const count = mobile ? 44 : 92;

    const flakes = Array.from({ length: count }, (_, i) => {
      const layer = i % 3; // 0 = far powder, 1 = mid soft flake, 2 = near crystal
      const r = layer === 0 ? (1.4 + Math.random() * 1.4) : layer === 1 ? (2.4 + Math.random() * 1.8) : (4.2 + Math.random() * 3.0);
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r,
        layer,
        speedY: layer === 0 ? (0.45 + Math.random() * 0.45) : layer === 1 ? (0.85 + Math.random() * 0.7) : (1.15 + Math.random() * 0.9),
        driftAmp: 0.28 + Math.random() * 0.55,
        driftFreq: 0.008 + Math.random() * 0.014,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.018,
        crystal: layer === 2 && Math.random() < 0.65,
        alpha: layer === 0 ? (0.42 + Math.random() * 0.25) : layer === 1 ? (0.62 + Math.random() * 0.28) : (0.78 + Math.random() * 0.22)
      };
    });

    let windTarget = 0, wind = 0, tick = 0;

    function frame() {
      if (document.hidden) {
        requestAnimationFrame(frame);
        return;
      }
      tick++;
      if (tick % 240 === 0) windTarget = (Math.random() - 0.5) * 0.95;
      wind += (windTarget - wind) * 0.01;

      ctx.clearRect(0, 0, w, h);
      const dark = isDarkCanvas();

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += wind + Math.sin(tick * f.driftFreq + f.phase) * f.driftAmp;
        f.rot += f.rotSpeed;

        if (f.y > h + 16) {
          f.y = -14;
          f.x = Math.random() * w;
        }
        if (f.x > w + 16) f.x = -14;
        if (f.x < -16) f.x = w + 14;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.globalAlpha = f.alpha;

        if (f.crystal) {
          ctx.rotate(f.rot);
          ctx.strokeStyle = dark ? "#F0F9FF" : "#FFFFFF";
          ctx.shadowColor = dark ? "rgba(186,230,253,0.7)" : "rgba(14,165,233,0.5)";
          ctx.shadowBlur = 4;
          ctx.lineWidth = 1.25;
          drawCrystal(ctx, f.r);
        } else {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, f.r);
          if (dark) {
            grad.addColorStop(0, "rgba(255,255,255,0.98)");
            grad.addColorStop(0.55, "rgba(224,242,254,0.68)");
            grad.addColorStop(1, "rgba(186,230,253,0)");
          } else {
            grad.addColorStop(0, "rgba(255,255,255,0.98)");
            grad.addColorStop(0.5, "rgba(186,230,253,0.72)");
            grad.addColorStop(1, "rgba(14,165,233,0)");
          }
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRealSnow, { once: true });
  } else {
    initRealSnow();
  }
})();
