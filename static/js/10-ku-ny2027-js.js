(function () {
  // Exact IST (+05:30) celebration window
  const START_MS       = Date.parse("2026-12-31T00:00:00+05:30"); // 31 Dec 2026, 12:00 AM IST
  const NY_MIDNIGHT_MS = Date.parse("2027-01-01T00:00:00+05:30"); // 1 Jan 2027, 12:00 AM IST
  const END_MS         = Date.parse("2027-01-05T00:00:00+05:30"); // 5 Jan 2027, 12:00 AM IST (auto off)
  const SESSION_KEY     = "ku_ny2027_popup_dismissed_v2";
  const AUTO_OPEN_POPUP = false;

  const reducedMotion = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  let forcePreview = false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "newyear2027" || params.get("ny2027") === "1") {
      forcePreview = true;
    }
  } catch (e) {}

  let hasDismissedInSession = false;
  try {
    hasDismissedInSession = sessionStorage.getItem(SESSION_KEY) === "1";
  } catch (e) {}

  let active = false;
  let userDismissedOverlay = forcePreview ? false : (!AUTO_OPEN_POPUP || hasDismissedInSession);
  let isTabHidden = document.hidden === true;
  let rafId = null;
  let launchTimer = null;
  let tickTimer = null;
  let lastSecondStr = "";

  // DOM references
  const canvas    = document.getElementById("ku-ny-canvas");
  const ctx       = canvas ? canvas.getContext("2d") : null;
  const fgCanvas  = document.getElementById("ku-ny-fg-canvas");
  const fgCtx     = fgCanvas ? fgCanvas.getContext("2d") : null;
  const overlay   = document.getElementById("ku-ny-overlay");
  const reopenBtn = document.getElementById("ku-ny-reopen");
  const closeX    = document.getElementById("ku-ny-close-x");
  const enterBtn  = document.getElementById("ku-ny-enter-btn");
  const fireBtn   = document.getElementById("ku-ny-fire-btn");
  const ggBtn     = document.getElementById("ku-ny-gg-btn");
  const soundBtn  = document.getElementById("ku-ny-sound-btn");
  const soundOnI  = document.getElementById("ku-ny-sound-on");
  const soundOffI = document.getElementById("ku-ny-sound-off");

  const elLabel   = document.getElementById("ku-ny-timer-label");
  const elKicker  = document.getElementById("ku-ny-kicker-text") || document.getElementById("ku-ny-kicker");
  const elTitle   = document.getElementById("ku-ny-title");
  const elD       = document.getElementById("ku-ny-d");
  const elH       = document.getElementById("ku-ny-h");
  const elM       = document.getElementById("ku-ny-m");
  const elS       = document.getElementById("ku-ny-s");

  // Curated pyrotechnic color palettes
  const PALETTES = [
    ["#fffef2", "#fde047", "#f59e0b", "#d97706"], // Champagne Gold
    ["#fff5f5", "#fda4af", "#f43f5e", "#fbbf24"], // Crimson Rose Gold
    ["#f0f9ff", "#7dd3fc", "#38bdf8", "#fef08a"], // Sapphire & Gold
    ["#ecfdf5", "#6ee7b7", "#10b981", "#fde047"], // Emerald Starlight
    ["#fff7ed", "#fdba74", "#fb923c", "#fde047"], // Warm Marigold
    ["#ffffff", "#e2e8f0", "#fef08a", "#fb923c"], // Silver Diamond
    ["#fdf2f8", "#f9a8d4", "#ec4899", "#fffbeb"]  // Magenta Spark
  ];

  const CONFETTI_COLORS = ["#fde047", "#f59e0b", "#fffbeb", "#fb7185", "#38bdf8", "#34d399"];
  const BURST_TEXTS = ["2027", "Happy New Year 2027", "Happy New Year", "2027"];

  let W = 0, H = 0, DPR = 1;
  let skyFlashAlpha = 0;
  let skyFlashColor = "#fde68a";

  const rockets     = [];
  const particles   = [];
  const shockwaves  = [];
  const stars       = [];
  const bokeh       = [];
  const confetti    = [];
  const textBursts  = [];
  let burstTextIdx  = 0;

  // =========================================================================
  // Optional Web Audio API Firework Sound Synthesizer (muted by default)
  // =========================================================================
  let soundEnabled = false;
  let audioCtx = null;
  let noiseBuffer = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      const len = audioCtx.sampleRate * 1.4;
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playLaunchSound() {
    if (!soundEnabled || isTabHidden) return;
    const ac = ensureAudio();
    if (!ac || !noiseBuffer) return;
    const now = ac.currentTime;
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ac.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.36);
    filter.Q.value = 3.2;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + 0.45);
  }

  function playBurstSound(isBig) {
    if (!soundEnabled || isTabHidden) return;
    const ac = ensureAudio();
    if (!ac || !noiseBuffer) return;
    const now = ac.currentTime;

    // Deep resonant boom
    const osc = ac.createOscillator();
    const oscGain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(isBig ? 120 : 145, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + (isBig ? 0.42 : 0.28));
    oscGain.gain.setValueAtTime(isBig ? 0.14 : 0.09, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + (isBig ? 0.46 : 0.32));
    osc.connect(oscGain);
    oscGain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.5);

    // Filtered explosion roar
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer;
    const lpf = ac.createBiquadFilter();
    lpf.type = "lowpass";
    lpf.frequency.setValueAtTime(isBig ? 1900 : 1400, now);
    lpf.frequency.exponentialRampToValueAtTime(220, now + 0.65);
    const nGain = ac.createGain();
    nGain.gain.setValueAtTime(isBig ? 0.11 : 0.075, now);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    src.connect(lpf);
    lpf.connect(nGain);
    nGain.connect(ac.destination);
    src.start(now);
    src.stop(now + 0.76);

    // Crisp crackle sparkles (पटाखे pop-pop-pop)
    const crackles = isBig ? 4 : 2;
    for (let i = 0; i < crackles; i++) {
      const delay = 0.08 + Math.random() * 0.38;
      const cSrc = ac.createBufferSource();
      cSrc.buffer = noiseBuffer;
      const hp = ac.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 2600 + Math.random() * 1400;
      const cGain = ac.createGain();
      cGain.gain.setValueAtTime(0.0001, now + delay);
      cGain.gain.linearRampToValueAtTime(0.035, now + delay + 0.008);
      cGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.055);
      cSrc.connect(hp);
      hp.connect(cGain);
      cGain.connect(ac.destination);
      cSrc.start(now + delay);
      cSrc.stop(now + delay + 0.065);
    }
  }

  function updateSoundUI() {
    if (soundBtn) {
      soundBtn.classList.toggle("active", soundEnabled);
      soundBtn.setAttribute("aria-pressed", String(soundEnabled));
      soundBtn.title = soundEnabled ? "Mute firework sound" : "Unmute firework sound";
    }
    if (soundOnI) soundOnI.style.display = soundEnabled ? "block" : "none";
    if (soundOffI) soundOffI.style.display = soundEnabled ? "none" : "block";
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      ensureAudio();
      playBurstSound(false);
    }
    updateSoundUI();
  }

  // =========================================================================
  // Geometry & Helpers
  // =========================================================================
  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    if (canvas) {
      canvas.width = Math.floor(W * DPR);
      canvas.height = Math.floor(H * DPR);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      if (ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    if (fgCanvas) {
      fgCanvas.width = Math.floor(W * DPR);
      fgCanvas.height = Math.floor(H * DPR);
      fgCanvas.style.width = W + "px";
      fgCanvas.style.height = H + "px";
      if (fgCtx) fgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
  }

  function initAmbient() {
    stars.length = 0;
    const starCount = Math.min(68, Math.max(28, Math.floor((W * H) / 22000)));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * W,
        y: Math.random() * (H * 0.78),
        r: rand(0.5, 1.5),
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.015, 0.045)
      });
    }
    bokeh.length = 0;
    const bokehCount = Math.min(36, Math.max(16, Math.floor(W / 40)));
    for (let i = 0; i < bokehCount; i++) {
      bokeh.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: rand(1.1, 3.0),
        vy: rand(-0.34, -0.10),
        vx: rand(-0.08, 0.08),
        phase: Math.random() * Math.PI * 2,
        speed: rand(0.014, 0.032)
      });
    }
  }

  // Pick a sky coordinate around the popup card so bursts frame the celebration
  function pickFrameTarget() {
    const isModalOpen = overlay && overlay.classList.contains("open");
    if (!isModalOpen || W < 760) {
      return {
        x: rand(W * 0.08, W * 0.92),
        y: rand(H * 0.08, H * (isModalOpen ? 0.32 : 0.44))
      };
    }
    const zone = Math.random();
    if (zone < 0.40) {
      return { x: rand(W * 0.06, W * 0.25), y: rand(H * 0.12, H * 0.56) };
    } else if (zone < 0.80) {
      return { x: rand(W * 0.75, W * 0.94), y: rand(H * 0.12, H * 0.56) };
    }
    return { x: rand(W * 0.28, W * 0.72), y: rand(H * 0.06, H * 0.19) };
  }

  function spawnConfettiBurst(originX, originY, count) {
    if (reducedMotion || !fgCtx) return;
    const maxCap = W < 640 ? 60 : 120;
    const space = Math.max(0, maxCap - confetti.length);
    const n = Math.min(count, space);
    for (let i = 0; i < n; i++) {
      const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
      const speed = rand(3.2, 8.8);
      confetti.push({
        x: originX + rand(-18, 18),
        y: originY + rand(-10, 10),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(1.0, 2.8),
        w: rand(5, 9),
        h: rand(3, 5.5),
        rot: rand(0, Math.PI * 2),
        vRot: rand(-0.22, 0.22),
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        alpha: 1,
        decay: rand(0.0055, 0.011),
        wobble: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnRocket(targetX, targetY, forcedStyle) {
    if (!active || isTabHidden) return;
    if (rockets.length > 10) return;
    const auto = typeof targetX !== "number" || typeof targetY !== "number";
    const pt = auto ? pickFrameTarget() : { x: targetX, y: targetY };
    const startX = auto ? Math.max(24, Math.min(W - 24, pt.x + rand(-90, 90))) : Math.max(24, Math.min(W - 24, pt.x + rand(-40, 40)));
    const ty = Math.max(46, Math.min(H * 0.68, pt.y));
    const tx = Math.max(30, Math.min(W - 30, pt.x));
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const styles = ["chrysanthemum", "willow", "brocade", "ring", "crossette", "palm", "heart"];
    const weights = [0.22, 0.18, 0.16, 0.14, 0.15, 0.09, 0.06];
    let style = forcedStyle;
    if (!style) {
      let r = Math.random();
      style = "chrysanthemum";
      for (let i = 0; i < styles.length; i++) {
        r -= weights[i];
        if (r <= 0) { style = styles[i]; break; }
      }
    }

    const grav = 0.145;
    const distY = Math.max(120, H + 10 - ty);
    const vy = -Math.sqrt(2 * grav * distY) * rand(0.98, 1.04);
    const flightFrames = Math.max(24, Math.abs(vy) / grav);
    rockets.push({
      x: startX,
      y: H + 8,
      vx: (tx - startX) / flightFrames,
      vy,
      targetY: ty,
      palette,
      style,
      grav,
      wobble: rand(0, Math.PI * 2),
      trail: []
    });
    playLaunchSound();
  }

  function spawnSecondaryCrackles(x, y, color, isMobile) {
    const subCount = isMobile ? 8 : 12;
    for (let i = 0; i < subCount; i++) {
      const a = (i / subCount) * Math.PI * 2 + rand(-0.2, 0.2);
      const sp = rand(1.1, 2.7);
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        alpha: 1,
        decay: rand(0.022, 0.036),
        size: rand(1.2, 2.0),
        color: i % 2 === 0 ? "#ffffff" : color,
        gravity: 0.055,
        drag: 0.94,
        twinkle: true,
        strobe: true,
        splitAt: 0,
        trail: [],
        flash: false
      });
    }
  }

  function explode(r) {
    const pal = r.palette;
    const isMobile = W < 640;
    const isBig = r.style === "brocade" || r.style === "willow" || r.style === "crossette";

    // Soft sky illumination pulse
    skyFlashAlpha = Math.max(skyFlashAlpha, isBig ? 0.13 : 0.075);
    skyFlashColor = pal[1] || "#fde047";

    playBurstSound(isBig);

    // Hard particle ceiling to guarantee 60fps on every device
    if (particles.length > (isMobile ? 420 : 880)) {
      particles.splice(0, isMobile ? 120 : 220);
    }

    // Core white-gold flash
    particles.push({
      x: r.x, y: r.y, vx: 0, vy: 0,
      alpha: 1, decay: 0.068, size: rand(34, 58),
      color: pal[0], gravity: 0, drag: 1, flash: true, trail: []
    });

    // Expanding shockwave ring
    shockwaves.push({
      x: r.x, y: r.y, r: 8,
      maxR: isBig ? (isMobile ? 64 : 112) : (isMobile ? 48 : 82),
      alpha: 0.52,
      color: pal[1] || "#fde047"
    });

    if (r.style === "heart") {
      const n = isMobile ? 46 : 72;
      const scale = isMobile ? 0.22 : 0.30;
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        particles.push({
          x: r.x, y: r.y,
          vx: hx * scale * rand(0.95, 1.05),
          vy: hy * scale * rand(0.95, 1.05),
          alpha: 1,
          decay: rand(0.009, 0.014),
          size: rand(1.9, 2.9),
          color: i % 3 === 0 ? "#fffbeb" : "#fb7185",
          gravity: 0.022,
          drag: 0.968,
          twinkle: true,
          trail: [],
          flash: false
        });
      }
    } else if (r.style === "ring") {
      // Tilted Saturn ring + bright inner core
      const tilt = rand(-0.45, 0.45);
      const ringN = isMobile ? 44 : 68;
      for (let i = 0; i < ringN; i++) {
        const a = (i / ringN) * Math.PI * 2;
        const rx = Math.cos(a) * rand(4.0, 4.4);
        const ry = Math.sin(a) * rand(1.4, 1.6);
        const vx = rx * Math.cos(tilt) - ry * Math.sin(tilt);
        const vy = rx * Math.sin(tilt) + ry * Math.cos(tilt);
        particles.push({
          x: r.x, y: r.y, vx, vy,
          alpha: 1,
          decay: rand(0.011, 0.016),
          size: rand(1.8, 2.8),
          color: pal[i % pal.length],
          gravity: 0.032,
          drag: 0.972,
          twinkle: Math.random() > 0.3,
          trail: [],
          flash: false
        });
      }
      const coreN = isMobile ? 22 : 36;
      for (let i = 0; i < coreN; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = rand(0.8, 2.4);
        particles.push({
          x: r.x, y: r.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 1,
          decay: rand(0.012, 0.020),
          size: rand(1.5, 2.4),
          color: "#fffbeb",
          gravity: 0.036,
          drag: 0.968,
          twinkle: true,
          trail: [],
          flash: false
        });
      }
    } else if (r.style === "crossette") {
      // Primary heavy stars that split mid-air into crackling mini-bursts!
      const arms = isMobile ? 10 : 16;
      for (let i = 0; i < arms; i++) {
        const a = (i / arms) * Math.PI * 2 + rand(-0.12, 0.12);
        const sp = rand(3.2, 5.4);
        particles.push({
          x: r.x, y: r.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 1,
          decay: 0.014,
          size: rand(2.6, 3.6),
          color: pal[i % pal.length],
          gravity: 0.042,
          drag: 0.972,
          twinkle: false,
          strobe: true,
          splitAt: 0.56 + Math.random() * 0.12,
          hasSplit: false,
          trail: [],
          flash: false
        });
      }
    } else {
      const baseCount = r.style === "willow" ? (isMobile ? 54 : 92)
                      : r.style === "brocade" ? (isMobile ? 64 : 110)
                      : r.style === "palm"    ? (isMobile ? 38 : 62)
                      : (isMobile ? 58 : 96);

      for (let i = 0; i < baseCount; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = r.style === "willow"  ? rand(1.2, 4.9)
                    : r.style === "brocade" ? rand(1.6, 6.2)
                    : r.style === "palm"    ? rand(2.8, 6.4)
                    : rand(1.3, 5.8);
        const color = r.style === "brocade"
          ? (i % 4 === 0 ? "#ffffff" : (i % 2 === 0 ? "#fde047" : "#f59e0b"))
          : pal[i % pal.length];
        particles.push({
          x: r.x, y: r.y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          alpha: 1,
          decay: r.style === "willow"  ? rand(0.0055, 0.010)
               : r.style === "brocade" ? rand(0.0075, 0.013)
               : rand(0.010, 0.018),
          size: r.style === "palm"    ? rand(2.4, 3.6)
              : r.style === "brocade" ? rand(1.7, 2.9)
              : rand(1.4, 2.6),
          color,
          gravity: r.style === "willow" ? 0.064 : (r.style === "brocade" ? 0.052 : 0.044),
          drag: r.style === "willow" ? 0.962 : 0.970,
          twinkle: Math.random() > 0.30,
          strobe: r.style === "brocade" && Math.random() > 0.72,
          trail: [],
          flash: false
        });
      }

      // Secondary luminous inner crown
      const innerN = isMobile ? 18 : 30;
      for (let i = 0; i < innerN; i++) {
        const a = (i / innerN) * Math.PI * 2;
        const sp = rand(1.4, 2.3);
        particles.push({
          x: r.x, y: r.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 1,
          decay: rand(0.014, 0.022),
          size: rand(1.3, 2.2),
          color: "#fffbeb",
          gravity: 0.032,
          drag: 0.972,
          twinkle: true,
          trail: [],
          flash: false
        });
      }
    }

    // Celebratory floating sky-text bursts ("2027", "Happy New Year 2027", "Happy New Year")
    if (textBursts.length < 4 && (textBursts.length === 0 || Math.random() < 0.58)) {
      const label = BURST_TEXTS[burstTextIdx % BURST_TEXTS.length];
      burstTextIdx++;
      const padX = isMobile ? 86 : 130;
      let bx = Math.max(padX, Math.min(Math.max(padX, W - padX), r.x));
      let by = Math.max(58, Math.min(Math.max(58, H - 90), r.y));
      // Keep sky-text readable outside center card when modal is open
      if (overlay && overlay.classList.contains("open") && W >= 760) {
        if (bx > W * 0.27 && bx < W * 0.73 && by > H * 0.16 && by < H * 0.84) {
          bx = Math.random() < 0.5 ? rand(W * 0.11, W * 0.22) : rand(W * 0.78, W * 0.89);
          by = rand(H * 0.18, H * 0.55);
        }
      } else if (overlay && overlay.classList.contains("open") && W < 760) {
        by = rand(46, Math.max(70, H * 0.12));
      }
      textBursts.push({
        text: label,
        x: bx,
        y: by,
        vy: -0.42 - Math.random() * 0.22,
        age: 0,
        maxAge: label.length > 8 ? 118 : 96,
        baseSize: label === "2027"
          ? (isMobile ? 26 : 38)
          : (isMobile ? 15 : 22),
        color: pal[1] || "#fde047",
        glow: pal[2] || "#f59e0b"
      });
    }
  }

  function launchSalvo(n, withConfetti) {
    const count = n || 5;
    const isFinale = count >= 6;
    const styles = ["brocade", "willow", "crossette", "ring", "chrysanthemum", "palm", "heart"];
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (!active || isTabHidden) return;
        const st = isFinale ? styles[i % styles.length] : undefined;
        spawnRocket(undefined, undefined, st);
      }, i * (isFinale ? 185 : 220));
    }
    if (withConfetti && overlay && overlay.classList.contains("open")) {
      spawnConfettiBurst(W * 0.18, H * 0.55, W < 640 ? 22 : 38);
      spawnConfettiBurst(W * 0.82, H * 0.55, W < 640 ? 22 : 38);
    }
  }

  // =========================================================================
  // Animation Loop (Dual Canvas)
  // =========================================================================
  function frame() {
    if (!active || !ctx) return;
    if (isTabHidden) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, W, H);
    const isModalOpen = overlay && overlay.classList.contains("open");

    // 1. Subtle sky illumination flash when a big shell bursts
    if (skyFlashAlpha > 0.004) {
      ctx.save();
      ctx.globalAlpha = skyFlashAlpha;
      const g = ctx.createRadialGradient(W * 0.5, H * 0.35, 10, W * 0.5, H * 0.35, Math.max(W, H) * 0.75);
      g.addColorStop(0, skyFlashColor);
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      skyFlashAlpha *= 0.90;
    }

    ctx.globalCompositeOperation = "lighter";

    // 2. Twinkling night stars when modal is open
    if (isModalOpen) {
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed;
        const a = 0.20 + 0.52 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 230, ${a.toFixed(3)})`;
        ctx.fill();
      }
    }

    // 3. Ambient golden bokeh stardust
    for (let i = 0; i < bokeh.length; i++) {
      const b = bokeh[i];
      b.y += b.vy;
      b.x += b.vx;
      b.phase += b.speed;
      if (b.y < -12) { b.y = H + 12; b.x = Math.random() * W; }
      if (b.x < -12) b.x = W + 12;
      if (b.x > W + 12) b.x = -12;
      const a = 0.14 + 0.22 * (0.5 + 0.5 * Math.sin(b.phase));
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 224, 71, ${a.toFixed(3)})`;
      ctx.fill();
    }

    // 4. Expanding shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.r += (sw.maxR - sw.r) * 0.14 + 1.2;
      sw.alpha *= 0.88;
      if (sw.alpha < 0.015 || sw.r >= sw.maxR) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // 5. Ascending firework rockets
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 14) r.trail.shift();

      r.wobble += 0.25;
      r.x += r.vx + Math.sin(r.wobble) * 0.22;
      r.y += r.vy;
      r.vy += r.grav;

      // Shed tiny amber sparks while climbing
      if (Math.random() < 0.55) {
        particles.push({
          x: r.x, y: r.y + 4,
          vx: rand(-0.45, 0.45),
          vy: rand(0.4, 1.3),
          alpha: 0.72,
          decay: rand(0.035, 0.065),
          size: rand(0.9, 1.5),
          color: "#fde68a",
          gravity: 0.04,
          drag: 0.96,
          twinkle: false,
          trail: [],
          flash: false
        });
      }

      for (let t = 0; t < r.trail.length; t++) {
        const p = r.trail[t];
        const ratio = (t + 1) / r.trail.length;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2 * ratio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 236, 170, ${(ratio * 0.72).toFixed(3)})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      if (r.vy >= 0 || r.y <= r.targetY) {
        explode(r);
        rockets.splice(i, 1);
      }
    }

    // 6. Explosion particles
    const isMobile = W < 640;
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.flash) {
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, `rgba(255, 255, 245, ${(p.alpha * 0.85).toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(253, 224, 71, ${(p.alpha * 0.42).toFixed(3)})`);
        grad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        p.alpha -= p.decay;
        if (p.alpha <= 0) particles.splice(i, 1);
        continue;
      }

      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 7) p.trail.shift();

      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      // Crossette secondary crackle split!
      if (p.splitAt && !p.hasSplit && p.alpha <= p.splitAt) {
        p.hasSplit = true;
        spawnSecondaryCrackles(p.x, p.y, p.color, isMobile);
        particles.splice(i, 1);
        continue;
      }

      if (p.alpha <= 0.015) {
        particles.splice(i, 1);
        continue;
      }

      let flicker = 1;
      if (p.strobe && Math.random() > 0.55) flicker = 1.35;
      else if (p.twinkle && Math.random() > 0.72) flicker = 0.30;
      const a = Math.max(0, Math.min(1, p.alpha * flicker));

      if (p.trail.length > 1) {
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for (let t = 1; t < p.trail.length; t++) ctx.lineTo(p.trail[t].x, p.trail[t].y);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = a * 0.58;
        ctx.lineWidth = Math.max(0.8, p.size * 0.85);
        ctx.stroke();
      }

      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";

    // 7. Celebratory floating sky-text bursts
    if (textBursts.length) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = textBursts.length - 1; i >= 0; i--) {
        const tb = textBursts[i];
        tb.age++;
        tb.y += tb.vy;
        if (tb.age >= tb.maxAge) {
          textBursts.splice(i, 1);
          continue;
        }
        const t = tb.age / tb.maxAge;
        const fadeIn = Math.min(1, tb.age / 14);
        const fadeOut = t > 0.64 ? Math.max(0, 1 - (t - 0.64) / 0.36) : 1;
        const alpha = fadeIn * fadeOut;
        const popScale = t < 0.14
          ? (0.60 + (t / 0.14) * 0.50)
          : (t < 0.24 ? (1.10 - ((t - 0.14) / 0.10) * 0.10) : 1.0);
        const px = Math.round(tb.baseSize * popScale);

        ctx.globalAlpha = alpha;
        ctx.font = `900 ${px}px "Outfit", "Plus Jakarta Sans", system-ui, sans-serif`;
        ctx.lineJoin = "round";
        ctx.lineWidth = Math.max(3, Math.round(px * 0.16));
        ctx.strokeStyle = "rgba(8, 13, 30, 0.85)";
        ctx.shadowColor = tb.glow;
        ctx.shadowBlur = 16;
        ctx.strokeText(tb.text, tb.x, tb.y);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(tb.text, tb.x, tb.y);
        ctx.shadowBlur = 0;
        ctx.fillStyle = tb.color;
        ctx.globalAlpha = alpha * 0.68;
        ctx.fillText(tb.text, tb.x, tb.y);
      }
      ctx.restore();
    }

    // 8. Foreground metallic confetti ribbons
    if (fgCtx) {
      fgCtx.clearRect(0, 0, W, H);
      if (isModalOpen && confetti.length) {
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          c.wobble += 0.10;
          c.vx *= 0.985;
          c.vy += 0.11;
          c.x += c.vx + Math.sin(c.wobble) * 0.7;
          c.y += c.vy;
          c.rot += c.vRot;
          c.alpha -= c.decay;
          if (c.alpha <= 0.02 || c.y > H + 20) {
            confetti.splice(i, 1);
            continue;
          }
          fgCtx.save();
          fgCtx.translate(c.x, c.y);
          fgCtx.rotate(c.rot);
          fgCtx.globalAlpha = c.alpha;
          fgCtx.fillStyle = c.color;
          fgCtx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h * Math.abs(Math.cos(c.wobble * 1.4)));
          fgCtx.restore();
        }
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  // =========================================================================
  // Countdown / Celebration Timer
  // =========================================================================
  function pad(n) { return String(Math.max(0, Math.floor(n))).padStart(2, "0"); }

  function updateTimer() {
    const now = Date.now();
    let targetMs, labelText, kickerText, titleText;

    if (now < NY_MIDNIGHT_MS) {
      targetMs = NY_MIDNIGHT_MS;
      labelText = "Countdown to 2027 Midnight (1 Jan, 12:00 AM IST)";
      kickerText = "NEW YEAR'S EVE · CELEBRATION";
      titleText = "COUNTDOWN TO";
    } else if (now < END_MS) {
      targetMs = END_MS;
      labelText = "New Year 2027 Celebration Live For";
      kickerText = "WELCOME 2027 · CELEBRATION LIVE";
      titleText = "HAPPY NEW YEAR";
    } else {
      targetMs = now + 86400000;
      labelText = "Preview Mode · Active 31 Dec – 4 Jan IST";
      kickerText = "PREVIEW · HAPPY NEW YEAR 2027";
      titleText = "HAPPY NEW YEAR";
    }

    const diff = Math.max(0, targetMs - now);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const sStr = pad(s);

    if (elLabel) elLabel.textContent = labelText;
    if (elKicker) elKicker.textContent = kickerText;
    if (elTitle) elTitle.textContent = titleText;
    if (elD) elD.textContent = pad(d);
    if (elH) elH.textContent = pad(h);
    if (elM) elM.textContent = pad(m);
    if (elS) {
      elS.textContent = sStr;
      if (lastSecondStr && lastSecondStr !== sStr && overlay && overlay.classList.contains("open")) {
        elS.classList.remove("ku-ny-tick");
        void elS.offsetWidth;
        elS.classList.add("ku-ny-tick");
      }
      lastSecondStr = sStr;
    }
  }

  // =========================================================================
  // Lifecycle Control
  // =========================================================================
  function syncModalBodyState() {
    const isOpen = Boolean(overlay && overlay.classList.contains("open"));
    document.body.classList.toggle("ku-ny-modal-open", isOpen);
  }

  function startCelebration() {
    if (active) return;
    active = true;
    document.documentElement.classList.add("ku-ny2027-active");
    updateTimer();
    updateSoundUI();

    if (!userDismissedOverlay && overlay) {
      resize();
      initAmbient();
      overlay.classList.add("open");
      if (reopenBtn) reopenBtn.classList.remove("show");
      syncModalBodyState();
      if (!reducedMotion) {
        launchSalvo(6, true);
        if (!rafId && !isTabHidden) rafId = requestAnimationFrame(frame);
        launchTimer = setInterval(() => {
          if (!active || isTabHidden || !overlay || !overlay.classList.contains("open")) return;
          const burstCount = Math.random() > 0.40 ? 2 : 1;
          for (let i = 0; i < burstCount; i++) spawnRocket();
        }, 1150);
      }
    } else {
      // Keep popup suppressed and canvas idle/hidden so main website stays 100% fast
      if (reopenBtn) reopenBtn.classList.add("show");
      syncModalBodyState();
    }
  }

  function stopFireworksLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (launchTimer) { clearInterval(launchTimer); launchTimer = null; }
    rockets.length = 0;
    particles.length = 0;
    shockwaves.length = 0;
    confetti.length = 0;
    textBursts.length = 0;
    if (ctx) ctx.clearRect(0, 0, W, H);
    if (fgCtx) fgCtx.clearRect(0, 0, W, H);
  }

  function stopCelebration() {
    if (!active) return;
    active = false;
    document.documentElement.classList.remove("ku-ny2027-active");
    document.body.classList.remove("ku-ny-modal-open");
    if (overlay) overlay.classList.remove("open");
    if (reopenBtn) reopenBtn.classList.remove("show");
    stopFireworksLoop();
  }

  function checkSchedule() {
    const now = Date.now();
    const shouldBeActive = forcePreview || (now >= START_MS && now < END_MS);
    if (shouldBeActive) {
      if (!active) startCelebration();
      if (overlay && overlay.classList.contains("open")) updateTimer();
    } else {
      if (active) stopCelebration();
    }
  }

  function closeOverlay() {
    userDismissedOverlay = true;
    try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (e) {}
    if (overlay) overlay.classList.remove("open");
    syncModalBodyState();
    if (reopenBtn && active) reopenBtn.classList.add("show");
    stopFireworksLoop();
  }

  function openOverlay() {
    userDismissedOverlay = false;
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
    if (overlay && active) {
      resize();
      initAmbient();
      updateTimer();
      overlay.classList.add("open");
    }
    syncModalBodyState();
    if (reopenBtn) reopenBtn.classList.remove("show");
    if (!reducedMotion && overlay && overlay.classList.contains("open")) {
      launchSalvo(6, true);
      if (!rafId && !isTabHidden) rafId = requestAnimationFrame(frame);
      if (!launchTimer) {
        launchTimer = setInterval(() => {
          if (!active || isTabHidden || !overlay || !overlay.classList.contains("open")) return;
          const burstCount = Math.random() > 0.40 ? 2 : 1;
          for (let i = 0; i < burstCount; i++) spawnRocket();
        }, 1150);
      }
    }
  }

  // Public helper for instant preview anytime
  window.kuPreviewNewYear2027 = function (enable) {
    forcePreview = Boolean(enable);
    if (forcePreview) {
      userDismissedOverlay = false;
      try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
    }
    checkSchedule();
    if (forcePreview && active && overlay && !overlay.classList.contains("open")) {
      openOverlay();
    }
    return forcePreview
      ? "New Year 2027 Preview ON"
      : "Returned to real schedule (31 Dec – 4 Jan midnight IST)";
  };

  // =========================================================================
  // Event Listeners
  // =========================================================================
  let __kuNyResT = null;
  window.addEventListener("resize", () => {
    if (!active) return;
    clearTimeout(__kuNyResT);
    __kuNyResT = setTimeout(() => { resize(); initAmbient(); }, 180);
  }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    isTabHidden = document.hidden === true;
    if (!isTabHidden && active && !reducedMotion && !rafId) {
      rafId = requestAnimationFrame(frame);
    }
  });

  // Click/tap anywhere on backdrop sky (outside card) to launch a rocket there!
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target !== overlay) return;
      if (!active || reducedMotion) return;
      spawnRocket(e.clientX, Math.max(50, Math.min(H * 0.62, e.clientY)));
      if (Math.random() < 0.65) {
        setTimeout(() => {
          spawnRocket(
            e.clientX + rand(-80, 80),
            Math.max(50, Math.min(H * 0.62, e.clientY + rand(-45, 45)))
          );
        }, 120);
      }
      spawnConfettiBurst(e.clientX, e.clientY, 16);
    });
  }

  if (closeX) closeX.addEventListener("click", closeOverlay);
  if (enterBtn) enterBtn.addEventListener("click", closeOverlay);
  if (reopenBtn) reopenBtn.addEventListener("click", openOverlay);
  if (soundBtn) soundBtn.addEventListener("click", toggleSound);
  if (fireBtn) {
    fireBtn.addEventListener("click", () => {
      if (reducedMotion) return;
      launchSalvo(8, true);
    });
  }
  if (ggBtn) {
    ggBtn.addEventListener("click", () => {
      closeOverlay();
      if (typeof window.openGoldenGuard === "function") {
        window.openGoldenGuard();
      }
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay && overlay.classList.contains("open")) {
      closeOverlay();
    }
  });

  // Boot & check every second so midnight transitions live without page refresh
  function boot() {
    checkSchedule();
    tickTimer = setInterval(checkSchedule, 1000);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
