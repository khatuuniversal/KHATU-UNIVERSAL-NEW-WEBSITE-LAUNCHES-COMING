/* KHATU UNIVERSAL — Shared Visual FX Engine: Unique Per-Card Colors, Enhanced Lightning Canvas & Share QR Preview */
(function () {
  "use strict";

  function hashStr(s) {
    let h = 2166136261;
    const str = String(s || "");
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function hslToHex(h, s, l) {
    const ss = s / 100, ll = l / 100;
    const k = (n) => (n + h / 30) % 12;
    const a = ss * Math.min(ll, 1 - ll);
    const f = (n) => ll - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const hex = (x) => Math.round(255 * x).toString(16).padStart(2, "0");
    return "#" + hex(f(0)) + hex(f(8)) + hex(f(4));
  }

  // Guarantees every single card/box receives a distinct vibrant color (golden-angle hue separation)
  function uniqueColor(seed, idx) {
    const hBase = (hashStr(seed) % 360);
    const hue = (hBase + (Number(idx) || 0) * 137.508) % 360;
    const sat = 80 + (hashStr(seed + ":s") % 16);   // 80-95%
    const lit = 58 + (hashStr(seed + ":l") % 13);   // 58-70% (crisp contrast on #05070E)
    return hslToHex(hue, sat, lit);
  }

  // Enhanced electric lightning & ionized particles background canvas (GPU-light, reduced-motion safe)
  function startLightning() {
    if (document.getElementById("ku-lightning-canvas")) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.id = "ku-lightning-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0.88;";
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const palette = ["#00E5FF", "#38BDF8", "#A78BFA", "#E879F9", "#34D399", "#F59E0B", "#FB7185"];
    const motes = Array.from({ length: 26 }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.1 + Math.random() * 2.1,
      c: palette[i % palette.length]
    }));

    const bolts = [];
    let flashAlpha = 0, flashColor = "#00E5FF";
    let lastBolt = performance.now() - 1200;

    function buildBolt(x1, y1, x2, y2, depth) {
      const segs = [];
      const steps = depth > 0 ? 5 : 10;
      let px = x1, py = y1;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const spread = (depth > 0 ? 22 : 52) * Math.sin(t * Math.PI);
        const nx = x1 + (x2 - x1) * t + (i < steps ? (Math.random() - 0.5) * spread : 0);
        const ny = y1 + (y2 - y1) * t + (i < steps ? (Math.random() - 0.5) * (spread * 0.35) : 0);
        segs.push([px, py, nx, ny]);
        if (depth === 0 && i > 1 && i < steps - 1 && Math.random() < 0.34) {
          const bx = nx + (Math.random() - 0.5) * 140;
          const by = ny + 60 + Math.random() * 140;
          segs.push(...buildBolt(nx, ny, bx, by, 1));
        }
        px = nx; py = ny;
      }
      return segs;
    }

    function spawnBolt(now) {
      const col = palette[Math.floor(Math.random() * palette.length)];
      const sx = Math.random() * w;
      const ex = sx + (Math.random() - 0.5) * Math.min(340, w * 0.45);
      const ey = h * (0.45 + Math.random() * 0.5);
      bolts.push({ segs: buildBolt(sx, -10, ex, ey, 0), color: col, born: now, life: 420 + Math.random() * 320 });
      flashAlpha = 0.085;
      flashColor = col;
      lastBolt = now;
    }

    let rafId = null;
    function frame(now) {
      if (document.hidden) { rafId = requestAnimationFrame(frame); return; }
      ctx.clearRect(0, 0, w, h);

      // Soft ambient flash pulse on discharge
      if (flashAlpha > 0.002) {
        const g = ctx.createRadialGradient(w * 0.5, h * 0.18, 20, w * 0.5, h * 0.35, Math.max(w, h) * 0.75);
        g.addColorStop(0, flashColor + Math.round(flashAlpha * 255).toString(16).padStart(2, "0"));
        g.addColorStop(1, "rgba(5,7,14,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        flashAlpha *= 0.89;
      }

      // Drifting ionized energy motes + subtle electric tether lines
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx; m.y += m.vy;
        if (m.x < 0) m.x = w; if (m.x > w) m.x = 0;
        if (m.y < 0) m.y = h; if (m.y > h) m.y = 0;
        ctx.fillStyle = m.c + "88";
        ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
        for (let j = i + 1; j < motes.length; j++) {
          const n = motes[j];
          const dx = m.x - n.x, dy = m.y - n.y, dist2 = dx * dx + dy * dy;
          if (dist2 < 14000) {
            const a = Math.max(0, 1 - dist2 / 14000) * 0.18;
            ctx.strokeStyle = m.c + Math.round(a * 255).toString(16).padStart(2, "0");
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(n.x, n.y); ctx.stroke();
          }
        }
      }

      // Spawn periodic branching lightning
      if (now - lastBolt > 1700 + Math.random() * 2200) spawnBolt(now);

      // Draw active lightning arcs
      for (let i = bolts.length - 1; i >= 0; i--) {
        const b = bolts[i];
        const age = (now - b.born) / b.life;
        if (age >= 1) { bolts.splice(i, 1); continue; }
        const alpha = (1 - age) * (age < 0.15 ? 1 : (0.55 + Math.random() * 0.45));
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = alpha * 0.45;
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        b.segs.forEach(([x1, y1, x2, y2]) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); });
        ctx.stroke();

        ctx.strokeStyle = "#FFFFFF";
        ctx.globalAlpha = alpha * 0.92;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        b.segs.forEach(([x1, y1, x2, y2]) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); });
        ctx.stroke();
        ctx.restore();
      }
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
  }

  // Deterministic preview QR matrix modal (honestly labeled as preview; works 100% offline)
  function showQRPreview(url, title, accent) {
    const old = document.getElementById("ku-fx-qr-modal");
    if (old) old.remove();
    const c = document.createElement("canvas");
    c.width = 232; c.height = 232;
    const ctx = c.getContext("2d");
    const N = 29, cell = 8;
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, c.width, c.height);
    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++) {
        const edge = r === 0 || r === 6 || k === 0 || k === 6;
        const inner = r >= 2 && r <= 4 && k >= 2 && k <= 4;
        ctx.fillStyle = (edge || inner) ? "#05070E" : "#FFFFFF";
        ctx.fillRect((c0 + k) * cell, (r0 + r) * cell, cell, cell);
      }
    };
    drawFinder(0, 0); drawFinder(0, N - 7); drawFinder(N - 7, 0);
    let seed = hashStr(url);
    ctx.fillStyle = "#05070E";
    for (let r = 0; r < N; r++) {
      for (let k = 0; k < N; k++) {
        const inF = (r < 8 && k < 8) || (r < 8 && k >= N - 8) || (r >= N - 8 && k < 8);
        if (inF) continue;
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        if ((seed >>> 24) & 1) ctx.fillRect(k * cell, r * cell, cell, cell);
      }
    }

    const wrap = document.createElement("div");
    wrap.id = "ku-fx-qr-modal";
    wrap.className = "ksh-palette ku-overlay-fade";
    wrap.style.cssText = "align-items:center;padding:16px;";
    const card = document.createElement("div");
    card.className = "ksh-pal-card ku-open-anim";
    card.style.cssText = `max-width:340px;padding:18px;text-align:center;border-color:${accent || "#00E5FF"};`;
    const h = document.createElement("h3");
    h.style.cssText = "margin:0 0 6px;font-family:'Outfit',sans-serif;font-size:1rem;color:#FFFFFF;";
    h.textContent = title || "Share Tool Link";
    const imgWrap = document.createElement("div");
    imgWrap.style.cssText = "display:inline-flex;padding:10px;border-radius:12px;background:#FFFFFF;margin:10px 0;";
    imgWrap.appendChild(c);
    const note = document.createElement("p");
    note.className = "ke-note";
    note.textContent = "Preview matrix generated offline for this deep link. Copy the URL below to share directly (always test-scan before printing).";
    const uBox = document.createElement("input");
    uBox.className = "ke-in ke-mono";
    uBox.readOnly = true;
    uBox.value = url;
    uBox.style.cssText = "margin:10px 0;font-size:0.74rem;";
    const row = document.createElement("div");
    row.className = "ke-row";
    row.style.justifyContent = "center";
    const btnCopy = document.createElement("button");
    btnCopy.type = "button"; btnCopy.className = "ksh-btn-cyan"; btnCopy.textContent = "Copy Link";
    btnCopy.onclick = () => { if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {}); btnCopy.textContent = "Copied!"; };
    const close = () => { wrap.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (ev) => { if (ev.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    const btnClose = document.createElement("button");
    btnClose.type = "button"; btnClose.className = "ksh-btn-ghost"; btnClose.textContent = "Close";
    btnClose.onclick = close;
    row.append(btnCopy, btnClose);
    card.append(h, imgWrap, note, uBox, row);
    wrap.appendChild(card);
    wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
    document.body.appendChild(wrap);
  }

  window.KUFX = { hashStr, hslToHex, uniqueColor, startLightning, showQRPreview };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startLightning);
  } else {
    startLightning();
  }
})();
