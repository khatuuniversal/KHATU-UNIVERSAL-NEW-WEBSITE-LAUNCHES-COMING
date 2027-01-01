(function(){
  // Exact IST (+05:30) celebration window
  const START_MS       = Date.parse("2026-12-31T00:00:00+05:30"); // 30 Dec night 12:00 AM (31 Dec begins)
  const NY_MIDNIGHT_MS = Date.parse("2027-01-01T00:00:00+05:30"); // 31 Dec night 12:00 AM (1 Jan 2027 begins)
  const END_MS         = Date.parse("2027-01-05T00:00:00+05:30"); // 4 Jan night 12:00 AM (5 Jan begins -> auto off)

  let forcePreview = false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("preview") === "newyear2027" || params.get("ny2027") === "1") {
      forcePreview = true;
    }
  } catch (e) {}

  let active = false;
  let userDismissedOverlay = true;
  let rafId = null;
  let launchTimer = null;
  let tickTimer = null;

  const canvas = document.getElementById("ku-ny-canvas");
  const ctx = canvas ? canvas.getContext("2d") : null;
  const overlay = document.getElementById("ku-ny-overlay");
  const reopenBtn = document.getElementById("ku-ny-reopen");
  const closeX = document.getElementById("ku-ny-close-x");
  const enterBtn = document.getElementById("ku-ny-enter-btn");
  const fireBtn = document.getElementById("ku-ny-fire-btn");

  const elLabel = document.getElementById("ku-ny-timer-label");
  const elKicker = document.getElementById("ku-ny-kicker");
  const elTitle = document.getElementById("ku-ny-title");
  const elD = document.getElementById("ku-ny-d");
  const elH = document.getElementById("ku-ny-h");
  const elM = document.getElementById("ku-ny-m");
  const elS = document.getElementById("ku-ny-s");

  const PALETTES = [
    ["#fff8dc", "#fde047", "#f59e0b", "#d97706"], // Champagne Gold
    ["#ffffff", "#fecaca", "#ef4444", "#fb7185"], // Ruby Rose
    ["#f0f9ff", "#7dd3fc", "#38bdf8", "#818cf8"], // Royal Sapphire
    ["#ecfdf5", "#6ee7b7", "#10b981", "#fde047"], // Emerald Gold
    ["#fdf4ff", "#f0abfc", "#e879f9", "#fef08a"], // Violet Spark
    ["#fff7ed", "#fdba74", "#fb923c", "#ffffff"]  // Warm Amber
  ];

  const BURST_TEXTS = ["2027", "Happy New Year 2027", "Happy New Year", "2027"];

  let W = 0, H = 0, DPR = 1;
  const rockets = [];
  const particles = [];
  const bokeh = [];
  const textBursts = [];
  let burstTextIdx = 0;

  function resize(){
    if(!canvas) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    if(ctx) ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function initBokeh(){
    bokeh.length = 0;
    const count = Math.min(34, Math.max(16, Math.floor(W / 42)));
    for(let i=0;i<count;i++){
      bokeh.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 1.2 + Math.random() * 2.8,
        vy: -0.12 - Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025
      });
    }
  }

  function rand(a, b){ return a + Math.random() * (b - a); }

  function spawnRocket(targetX, targetY){
    const x = typeof targetX === "number" ? targetX : rand(W * 0.1, W * 0.9);
    const tx = typeof targetX === "number" ? targetX + rand(-35, 35) : x + rand(-80, 80);
    const ty = typeof targetY === "number" ? targetY : rand(H * 0.12, H * 0.44);
    const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
    const styles = ["chrysanthemum", "willow", "ring", "palm"];
    const style = styles[Math.floor(Math.random() * styles.length)];
    const distY = H - ty;
    const vy = -Math.sqrt(2 * 0.14 * distY) * rand(0.96, 1.05);
    const flightFrames = Math.max(24, Math.abs(vy) / 0.14);
    rockets.push({
      x, y: H + 8,
      vx: (tx - x) / flightFrames,
      vy,
      targetY: ty,
      palette,
      style,
      trail: [],
      alive: true
    });
  }

  function explode(r){
    const pal = r.palette;
    const isMobile = W < 640;
    const baseCount = r.style === "willow" ? (isMobile ? 54 : 88)
                    : r.style === "ring"   ? (isMobile ? 48 : 72)
                    : r.style === "palm"   ? (isMobile ? 36 : 56)
                    : (isMobile ? 60 : 96);

    // Inner bright core flash spark
    particles.push({
      x: r.x, y: r.y, vx: 0, vy: 0,
      alpha: 0.95, decay: 0.08, size: rand(26, 42),
      color: pal[0], gravity: 0, drag: 1, flash: true, trail: []
    });

    for(let i=0;i<baseCount;i++){
      const angle = r.style === "ring"
        ? (i / baseCount) * Math.PI * 2
        : Math.random() * Math.PI * 2;
      let speed = r.style === "willow" ? rand(1.4, 4.6)
                : r.style === "ring"   ? rand(3.5, 3.9)
                : r.style === "palm"   ? rand(2.6, 5.8)
                : rand(1.2, 5.5);
      const color = pal[i % pal.length];
      particles.push({
        x: r.x, y: r.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: r.style === "willow" ? rand(0.006, 0.011) : rand(0.010, 0.019),
        size: r.style === "palm" ? rand(2.2, 3.3) : rand(1.4, 2.6),
        color,
        gravity: r.style === "willow" ? 0.055 : 0.042,
        drag: r.style === "willow" ? 0.965 : 0.972,
        twinkle: Math.random() > 0.35,
        trail: [],
        flash: false
      });
    }

    // Secondary inner gold ring for ring/chrysanthemum
    if(r.style === "ring" || Math.random() > 0.55){
      const ringN = isMobile ? 20 : 32;
      for(let i=0;i<ringN;i++){
        const a = (i / ringN) * Math.PI * 2;
        const sp = rand(1.6, 2.1);
        particles.push({
          x: r.x, y: r.y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          alpha: 1,
          decay: rand(0.015, 0.024),
          size: rand(1.3, 2.1),
          color: "#fffbeb",
          gravity: 0.032,
          drag: 0.974,
          twinkle: true,
          trail: [],
          flash: false
        });
      }
    }

    // Spawn celebratory floating text ("2027", "Happy New Year 2027", "Happy New Year", "2027")
    if(textBursts.length < 5 && (textBursts.length === 0 || Math.random() < 0.62)){
      const label = BURST_TEXTS[burstTextIdx % BURST_TEXTS.length];
      burstTextIdx++;
      const padX = isMobile ? 96 : 135;
      const bx = Math.max(padX, Math.min(Math.max(padX, W - padX), r.x));
      const by = Math.max(66, Math.min(Math.max(66, H - 96), r.y));
      textBursts.push({
        text: label,
        x: bx,
        y: by,
        vy: -0.52 - Math.random() * 0.25,
        age: 0,
        maxAge: label.length > 8 ? 115 : 95,
        baseSize: label === "2027"
          ? (isMobile ? 28 : 40)
          : (isMobile ? 16 : 24),
        color: pal[1] || "#fde047",
        glow: pal[2] || "#f59e0b"
      });
    }
  }

  function launchSalvo(n){
    const count = n || 5;
    for(let i=0;i<count;i++){
      setTimeout(()=>{ if(active) spawnRocket(); }, i * 210);
    }
  }

  function frame(){
    if(!active || !ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";

    // Ambient golden bokeh stardust
    for(let i=0;i<bokeh.length;i++){
      const b = bokeh[i];
      b.y += b.vy;
      b.phase += b.speed;
      if(b.y < -10){ b.y = H + 10; b.x = Math.random() * W; }
      const a = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(b.phase));
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 224, 71, ${a.toFixed(3)})`;
      ctx.fill();
    }

    // Rockets
    for(let i=rockets.length-1;i>=0;i--){
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if(r.trail.length > 10) r.trail.shift();

      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.14;

      // Glowing tail
      for(let t=0;t<r.trail.length;t++){
        const p = r.trail[t];
        const ratio = (t + 1) / r.trail.length;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8 * ratio, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 240, 180, ${(ratio * 0.65).toFixed(3)})`;
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      if(r.vy >= 0 || r.y <= r.targetY){
        explode(r);
        rockets.splice(i, 1);
      }
    }

    // Explosion particles
    for(let i=particles.length-1;i>=0;i--){
      const p = particles[i];
      if(p.flash){
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, `rgba(255,255,240,${(p.alpha * 0.7).toFixed(3)})`);
        grad.addColorStop(1, "rgba(255,215,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        p.alpha -= p.decay;
        if(p.alpha <= 0) particles.splice(i, 1);
        continue;
      }

      p.trail.push({ x: p.x, y: p.y });
      if(p.trail.length > 6) p.trail.shift();

      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if(p.alpha <= 0.01){
        particles.splice(i, 1);
        continue;
      }

      const flicker = (p.twinkle && Math.random() > 0.72) ? 0.35 : 1;
      const a = Math.max(0, Math.min(1, p.alpha * flicker));

      if(p.trail.length > 1){
        ctx.beginPath();
        ctx.moveTo(p.trail[0].x, p.trail[0].y);
        for(let t=1;t<p.trail.length;t++) ctx.lineTo(p.trail[t].x, p.trail[t].y);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = a * 0.55;
        ctx.lineWidth = p.size * 0.8;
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

    // Celebratory floating text bursts ("2027", "Happy New Year 2027", "Happy New Year")
    if(textBursts.length){
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for(let i=textBursts.length-1;i>=0;i--){
        const tb = textBursts[i];
        tb.age++;
        tb.y += tb.vy;
        if(tb.age >= tb.maxAge){
          textBursts.splice(i, 1);
          continue;
        }
        const t = tb.age / tb.maxAge;
        const fadeIn = Math.min(1, tb.age / 12);
        const fadeOut = t > 0.65 ? Math.max(0, 1 - (t - 0.65) / 0.35) : 1;
        const alpha = fadeIn * fadeOut;
        const popScale = t < 0.14 ? (0.62 + (t / 0.14) * 0.48) : (t < 0.24 ? (1.10 - ((t - 0.14) / 0.10) * 0.10) : 1.0);
        const px = Math.round(tb.baseSize * popScale);

        ctx.globalAlpha = alpha;
        ctx.font = `900 ${px}px "Outfit", "Inter", system-ui, sans-serif`;
        ctx.lineJoin = "round";
        ctx.lineWidth = Math.max(3, Math.round(px * 0.16));
        ctx.strokeStyle = "rgba(15, 23, 42, 0.78)";
        ctx.shadowColor = tb.glow;
        ctx.shadowBlur = 14;
        ctx.strokeText(tb.text, tb.x, tb.y);
        ctx.fillStyle = "#ffffff";
        ctx.fillText(tb.text, tb.x, tb.y);
        ctx.shadowBlur = 0;
        ctx.fillStyle = tb.color;
        ctx.globalAlpha = alpha * 0.65;
        ctx.fillText(tb.text, tb.x, tb.y);
      }
      ctx.restore();
    }

    rafId = requestAnimationFrame(frame);
  }

  function pad(n){ return String(Math.max(0, Math.floor(n))).padStart(2, "0"); }

  function updateTimer(){
    const now = Date.now();
    let targetMs, labelText, kickerText, titleText;

    if(now < NY_MIDNIGHT_MS){
      targetMs = NY_MIDNIGHT_MS;
      labelText = "Countdown to 2027 Midnight (1 Jan, 12:00 AM IST)";
      kickerText = "NEW YEAR'S EVE CELEBRATION";
      titleText = "COUNTDOWN TO";
    } else if(now < END_MS){
      targetMs = END_MS;
      labelText = "New Year 2027 Celebration Ends In (4 Jan Midnight)";
      kickerText = "WELCOME 2027 · CELEBRATION LIVE";
      titleText = "HAPPY NEW YEAR";
    } else {
      // Preview mode after Jan 5
      targetMs = now + 86400000;
      labelText = "Preview Mode · Celebration Schedule: 31 Dec – 4 Jan Midnight";
      kickerText = "PREVIEW · HAPPY NEW YEAR 2027";
      titleText = "HAPPY NEW YEAR";
    }

    const diff = Math.max(0, targetMs - now);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    if(elLabel) elLabel.textContent = labelText;
    if(elKicker) elKicker.textContent = kickerText;
    if(elTitle) elTitle.textContent = titleText;
    if(elD) elD.textContent = pad(d);
    if(elH) elH.textContent = pad(h);
    if(elM) elM.textContent = pad(m);
    if(elS) elS.textContent = pad(s);
  }

  function startCelebration(){
    if(active) return;
    active = true;
    document.documentElement.classList.add("ku-ny2027-active");
    resize();
    initBokeh();
    updateTimer();

    if(!userDismissedOverlay && overlay){
      overlay.classList.add("open");
    } else if(reopenBtn){
      reopenBtn.classList.add("show");
    }

    // Start live fireworks immediately during celebration window (31 Dec – 4 Jan IST)
    launchSalvo(4);
    if(!rafId) rafId = requestAnimationFrame(frame);

    launchTimer = setInterval(()=>{
      if(!active) return;
      const isOverlayOpen = overlay && overlay.classList.contains("open");
      const burstCount = isOverlayOpen ? (Math.random() > 0.45 ? 2 : 1) : 1;
      for(let i=0;i<burstCount;i++) spawnRocket();
    }, 1200);
  }

  function stopCelebration(){
    if(!active) return;
    active = false;
    document.documentElement.classList.remove("ku-ny2027-active");
    if(overlay) overlay.classList.remove("open");
    if(reopenBtn) reopenBtn.classList.remove("show");
    if(rafId){ cancelAnimationFrame(rafId); rafId = null; }
    if(launchTimer){ clearInterval(launchTimer); launchTimer = null; }
    rockets.length = 0;
    particles.length = 0;
    textBursts.length = 0;
    if(ctx) ctx.clearRect(0, 0, W, H);
  }

  function checkSchedule(){
    const now = Date.now();
    const shouldBeActive = forcePreview || (now >= START_MS && now < END_MS);
    if(shouldBeActive){
      if(!active) startCelebration();
      updateTimer();
    } else {
      if(active) stopCelebration();
    }
  }

  function closeOverlay(){
    userDismissedOverlay = true;
    if(overlay) overlay.classList.remove("open");
    if(reopenBtn && active) reopenBtn.classList.add("show");
    if(active && !rafId) rafId = requestAnimationFrame(frame);
  }

  function openOverlay(){
    userDismissedOverlay = false;
    if(overlay && active) overlay.classList.add("open");
    if(reopenBtn) reopenBtn.classList.remove("show");
    launchSalvo(3);
    if(!rafId) rafId = requestAnimationFrame(frame);
  }

  // Public helper for instant preview without waiting for Dec 31
  window.kuPreviewNewYear2027 = function(enable){
    forcePreview = Boolean(enable);
    userDismissedOverlay = false;
    checkSchedule();
    return forcePreview ? "New Year 2027 Preview ON" : "Returned to real schedule (31 Dec – 4 Jan midnight IST)";
  };

  let __kuNyResT=null;window.addEventListener("resize", ()=>{ if(!active) return; clearTimeout(__kuNyResT); __kuNyResT=setTimeout(resize, 180); }, {passive:true});
  if(closeX) closeX.addEventListener("click", closeOverlay);
  if(enterBtn) enterBtn.addEventListener("click", closeOverlay);
  if(reopenBtn) reopenBtn.addEventListener("click", openOverlay);
  if(fireBtn) fireBtn.addEventListener("click", ()=>launchSalvo(6));
  document.addEventListener("keydown", e=>{
    if(e.key === "Escape" && overlay && overlay.classList.contains("open")) closeOverlay();
  });

  // Boot & check every second so midnight triggers live without page refresh
  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", ()=>{
      checkSchedule();
      tickTimer = setInterval(checkSchedule, 1000);
    });
  } else {
    checkSchedule();
    tickTimer = setInterval(checkSchedule, 1000);
  }
})();
