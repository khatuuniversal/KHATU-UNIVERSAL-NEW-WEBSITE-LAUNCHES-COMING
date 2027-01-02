/* =====================================================================
   KHATU ANDROID HUB — Companion Module (v74)
   1. Device Hover / Scroll Left-Side Live Preview Popover
   2. Full-Size Phone Showcase Overlay (moves live #ah-device cleanly)
   3. 6 Student Tools on Left Vertical Rail (below Gradle wrench icon):
      Learn Notes · Practice Challenges · Theme Colors · Study Timer ·
      Shortcuts · Android Quiz
   4. Sentinel Guard AI — Real-time background error monitor + polite
      Hinglish/Hindi chat box ("सर, गलती दिखी है — ठीक कर दूं या खुद करेंगे?")
      with 1-click Auto-Fix, Watch Mode, and optional background auto-heal
   5. Fun Builder Delights: XP & Level tracker, lightweight confetti,
      opt-in gentle Web Audio chime
   ===================================================================== */
(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const XP_KEY = "ku_ah_xp_v1";
  const CHAL_KEY = "ku_ah_stu_done_v1";
  const SND_KEY = "ku_ah_sound_v1";

  function hub() { return window.KUAndroidHub; }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // ------------------------------------------------------------------
  // 1. FUN DELIGHTS: XP, LEVEL, CONFETTI & OPTIONAL WEB AUDIO CHIME
  // ------------------------------------------------------------------
  function loadXp() {
    try {
      const o = JSON.parse(localStorage.getItem(XP_KEY) || "{}");
      return { xp: Number(o.xp) || 0, healed: Number(o.healed) || 0, quizzes: Number(o.quizzes) || 0 };
    } catch (_) { return { xp: 0, healed: 0, quizzes: 0 }; }
  }
  function saveXp(o) {
    try { localStorage.setItem(XP_KEY, JSON.stringify(o)); } catch (_) {}
  }
  function addXp(points, kind) {
    const o = loadXp();
    const prevLvl = Math.floor(o.xp / 100) + 1;
    o.xp += points;
    if (kind === "heal") o.healed += 1;
    if (kind === "quiz") o.quizzes += 1;
    saveXp(o);
    const nextLvl = Math.floor(o.xp / 100) + 1;
    if (nextLvl > prevLvl) {
      hub()?.showToast(`Level Up! Builder Level ${nextLvl}`);
      burstConfetti();
      playChime("win");
    }
    return o;
  }

  function soundOn() {
    try { return localStorage.getItem(SND_KEY) === "1"; } catch (_) { return false; }
  }
  function playChime(type) {
    if (!soundOn()) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = type === "win" ? [523, 659, 784] : [587, 880];
      notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.05, ctx.currentTime + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.09 + 0.18);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.09);
        osc.stop(ctx.currentTime + i * 0.09 + 0.2);
      });
    } catch (_) {}
  }

  function burstConfetti() {
    const cv = document.createElement("canvas");
    cv.className = "ah-confetti-cv";
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    const colors = ["#3ddc84", "#3574f0", "#f59e0b", "#38bdf8", "#ec4899", "#ffffff"];
    const parts = Array.from({ length: 42 }, () => ({
      x: cv.width * (0.25 + Math.random() * 0.5),
      y: cv.height * 0.25,
      vx: (Math.random() - 0.5) * 9,
      vy: Math.random() * -8 - 2,
      s: 4 + Math.random() * 5,
      c: colors[Math.floor(Math.random() * colors.length)],
      r: Math.random() * Math.PI
    }));
    let frame = 0;
    const tick = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      parts.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.r += 0.14;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7);
        ctx.restore();
      });
      if (++frame < 58) requestAnimationFrame(tick);
      else cv.remove();
    };
    requestAnimationFrame(tick);
  }

  function openXpModal() {
    const o = loadXp();
    const lvl = Math.floor(o.xp / 100) + 1;
    const pct = o.xp % 100;
    const done = loadChallenges();
    const titles = ["Starter", "Coder", "Builder", "App Creator", "Android Pro", "Master Architect"];
    const rank = titles[Math.min(titles.length - 1, lvl - 1)];

    hub().openModal(
      `Builder Profile — Level ${lvl} (${rank})`,
      `<div class="ah-stu-card">
         <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
           <strong style="font-size:0.95rem;">${o.xp} XP Total</strong>
           <span style="font-size:0.74rem;color:var(--ah-android);font-weight:700;">${100 - pct} XP to Level ${lvl + 1}</span>
         </div>
         <div class="ah-xp-bar"><span style="width:${pct}%;"></span></div>
         <p style="margin-top:6px;">Earn XP by applying themes, completing student challenges, fixing errors with Sentinel AI, and taking the Android quiz.</p>
       </div>
       <div class="ah-pro-grid" style="margin-bottom:10px;">
         <div class="ah-stu-card"><h4>Challenges Done</h4><strong style="font-size:1.25rem;">${done.length} / ${CHALLENGES.length}</strong></div>
         <div class="ah-stu-card"><h4>Issues Healed</h4><strong style="font-size:1.25rem;color:var(--ah-android);">${o.healed}</strong></div>
       </div>
       <label class="ah-ng-toggle" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:8px;border:1px solid var(--ah-border-soft);background:var(--ah-panel-2);cursor:pointer;">
         <div><strong style="font-size:0.78rem;">Gentle Sound Chimes</strong><div style="font-size:0.68rem;color:var(--ah-text-2);">Play subtle tone on build fixes &amp; level-up</div></div>
         <input type="checkbox" id="ah-snd-toggle" ${soundOn() ? "checked" : ""}>
       </label>`,
      [
        { label: "Celebrate", cls: "ah-ic-btn", fn: () => { burstConfetti(); playChime("win"); } },
        { label: "Close", cls: "ah-ic-btn primary", fn: () => hub().closeModal() }
      ]
    );
    $("ah-snd-toggle")?.addEventListener("change", e => {
      try { localStorage.setItem(SND_KEY, e.target.checked ? "1" : "0"); } catch (_) {}
      if (e.target.checked) playChime("ok");
    });
  }

  // ------------------------------------------------------------------
  // 2. TEST DEVICE HOVER / SCROLL LEFT-SIDE LIVE PREVIEW POPOVER
  // ------------------------------------------------------------------
  const DEVICE_META = {
    pixel9:   { name: "Test · Pixel 9 Pro",   spec: "1280×2856 · API 35 · 12 GB", cls: "" },
    galaxy25: { name: "Test · Galaxy S25",    spec: "1080×2340 · API 35 · 12 GB", cls: "" },
    medium:   { name: "Test · Medium Phone",  spec: "1080×2400 · API 34 · 4 GB",  cls: "" },
    tablet:   { name: "Test · Tablet 10.1\"", spec: "1600×2560 · API 35 · 8 GB",  cls: "tablet" },
    foldable: { name: "Test · Foldable 7.6\"",spec: "1812×2176 · API 35 · 6 GB",  cls: "foldable" },
    wear:     { name: "Test · Wear OS Round", spec: "454×454 · API 34 · 2 GB",    cls: "wear" }
  };

  function renderMiniPreview(devId) {
    const st = hub()?.getState();
    if (!st) return;
    const meta = DEVICE_META[devId] || { name: "Test Device", spec: "API 35 · Simulated", cls: "" };
    const phone = $("ah-mini-phone");
    const scr = $("ah-mini-screen");
    const bar = $("ah-mini-bar");
    const body = $("ah-mini-body");
    const cap = $("ah-dev-pop-cap");
    const metaEl = $("ah-dev-pop-meta");
    if (!phone || !scr || !bar || !body) return;

    phone.className = "ah-mini-phone" + (meta.cls ? " " + meta.cls : "");
    scr.style.background = st.appDark ? "#0f172a" : "#f8fafc";
    bar.style.background = st.primary || "#2563eb";
    bar.textContent = st.appName || "MyKhatuApp";
    if (cap) cap.textContent = meta.name;
    if (metaEl) metaEl.textContent = `${meta.spec} · Live Preview`;

    const widgets = (st.widgets || []).slice(0, meta.cls === "wear" ? 2 : 5);
    body.innerHTML = widgets.map(w => {
      if (w.type === "Button") return `<div class="ah-mini-w btn" style="background:${esc(w.bg || st.primary || "#2563eb")};">${esc(w.text || "Button")}</div>`;
      return `<div class="ah-mini-w" style="${st.appDark ? "background:#1e293b;color:#f1f5f9;border-color:#334155;" : ""}">${esc(w.text || w.type)}</div>`;
    }).join("") || `<div class="ah-mini-w">No widgets yet</div>`;
  }

  function setupDeviceHoverPreview() {
    const trig = $("ah-dev-preview-btn");
    const sel = $("ah-device-select");
    const pop = $("ah-dev-hover-pop");
    const list = $("ah-dev-pop-list");
    if (!trig || !sel || !pop || !list) return;

    let focusedIdx = 0;
    const populate = () => {
      const opts = Array.from(sel.options);
      list.innerHTML = opts.map((o, i) => {
        const m = DEVICE_META[o.value] || { name: o.textContent, spec: "Simulated Test Device" };
        return `<button type="button" class="ah-dev-opt ${o.value === sel.value ? "selected" : ""}" data-dev-id="${esc(o.value)}" data-dev-idx="${i}">
          <strong>${esc(o.textContent)}</strong>
          <span>${esc(m.spec)}</span>
        </button>`;
      }).join("");
      list.querySelectorAll(".ah-dev-opt").forEach(btn => {
        const preview = () => {
          list.querySelectorAll(".ah-dev-opt").forEach(b => b.classList.remove("focus"));
          btn.classList.add("focus");
          focusedIdx = Number(btn.dataset.devIdx);
          renderMiniPreview(btn.dataset.devId);
        };
        btn.addEventListener("mouseenter", preview);
        btn.addEventListener("focus", preview);
        btn.addEventListener("touchstart", preview, { passive: true });
        btn.addEventListener("click", () => {
          sel.value = btn.dataset.devId;
          sel.dispatchEvent(new Event("change"));
          closePop();
          hub()?.showToast(`Switched to ${btn.querySelector("strong").textContent}`);
        });
      });
      renderMiniPreview(sel.value);
    };

    const openPop = () => {
      populate();
      pop.classList.add("open");
      trig.classList.add("active");
    };
    const closePop = () => {
      pop.classList.remove("open");
      trig.classList.remove("active");
    };

    trig.addEventListener("click", e => {
      e.stopPropagation();
      if (pop.classList.contains("open")) closePop();
      else openPop();
    });
    // Also preview live when scrolling/arrow-keying native select!
    sel.addEventListener("change", () => {
      if (pop.classList.contains("open")) populate();
      renderMiniPreview(sel.value);
    });
    sel.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        setTimeout(() => {
          renderMiniPreview(sel.value);
          if (!pop.classList.contains("open")) openPop();
        }, 20);
      }
    });
    document.addEventListener("keydown", e => {
      if (!pop.classList.contains("open")) return;
      if (e.key === "Escape") return closePop();
      const btns = Array.from(list.querySelectorAll(".ah-dev-opt"));
      if (!btns.length) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        focusedIdx = (focusedIdx + 1) % btns.length;
        btns[focusedIdx].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        focusedIdx = (focusedIdx - 1 + btns.length) % btns.length;
        btns[focusedIdx].focus();
      }
    });
    document.addEventListener("click", e => {
      if (pop.classList.contains("open") && !pop.contains(e.target) && !trig.contains(e.target) && e.target !== sel) {
        closePop();
      }
    });
  }

  // ------------------------------------------------------------------
  // 3. FULL-SIZE PHONE SHOWCASE (Moves real live #ah-device cleanly)
  // ------------------------------------------------------------------
  function setupBigEmulator() {
    const expBtn = $("ah-emu-expand");
    const bg = $("ah-emu-big-bg");
    const closeBtn = $("ah-emu-big-close");
    const bigStage = $("ah-big-emu-stage");
    const titleEl = $("ah-big-emu-title");
    const homeStage = document.querySelector(".ah-emu-stage");
    const dev = $("ah-device");
    if (!expBtn || !bg || !bigStage || !homeStage || !dev) return;

    const restore = () => {
      if (!bg.classList.contains("open")) return;
      bg.classList.remove("open");
      homeStage.appendChild(dev);
    };

    expBtn.addEventListener("click", () => {
      if (titleEl) titleEl.textContent = `${$("ah-emu-title")?.textContent || "Test Device"} — Full View`;
      bigStage.appendChild(dev);
      bg.classList.add("open");
    });
    closeBtn?.addEventListener("click", restore);
    bg.addEventListener("click", e => { if (e.target === bg) restore(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") restore(); });
  }

  // ------------------------------------------------------------------
  // 4. STUDENT TOOLS BELOW WRENCH ICON ON LEFT VERTICAL RAIL
  // ------------------------------------------------------------------
  const CHEAT_NOTES = [
    ["Kotlin Variables (val vs var)", `val appName = "KhatuApp"   // Fixed (Immutable)\nvar score = 0              // Can change later`],
    ["Button Click Listener", `myButton.setOnClickListener {\n    Toast.makeText(this, "Clicked!", Toast.LENGTH_SHORT).show()\n}`],
    ["Open Another Screen (Intent)", `val intent = Intent(this, SecondActivity::class.java)\nstartActivity(intent)`],
    ["XML Material Button", `<Button\n    android:id="@+id/btnGo"\n    android:layout_width="match_parent"\n    android:layout_height="wrap_content"\n    android:text="Start Now" />`],
    ["XML CardView Block", `<com.google.android.material.card.MaterialCardView\n    android:layout_width="match_parent"\n    android:layout_height="wrap_content"\n    app:cardCornerRadius="12dp" />`]
  ];

  const CHALLENGES = [
    { id: "c1", title: "Change Your App Name", desc: "Rename your app from the top project pill or AI App Builder.", xp: 20 },
    { id: "c2", title: "Add a New Button Widget", desc: "Switch to Split/Design mode and add a Button from the Palette.", xp: 20 },
    { id: "c3", title: "Try a Material Color Theme", desc: "Pick any color theme from the left rail droplet icon.", xp: 15 },
    { id: "c4", title: "Run a Device Preview", desc: "Hover/scroll the Test Device picker or open Full-Size Phone.", xp: 15 },
    { id: "c5", title: "Pass the Android Quick Quiz", desc: "Score 3/5 or higher in the Student Quiz.", xp: 30 },
    { id: "c6", title: "Check Khatu Store Score", desc: "Open Studio+ → Khatu Store Check to verify API 35.", xp: 25 }
  ];

  function loadChallenges() {
    try { const a = JSON.parse(localStorage.getItem(CHAL_KEY) || "[]"); return Array.isArray(a) ? a : []; }
    catch (_) { return []; }
  }
  function saveChallenges(a) {
    try { localStorage.setItem(CHAL_KEY, JSON.stringify(a)); } catch (_) {}
  }

  const QUIZ_QS = [
    { q: "1. Which file declares your app's permissions & launcher Activity?", opts: ["strings.xml", "AndroidManifest.xml", "MainActivity.kt", "settings.gradle.kts"], ans: 1, exp: "AndroidManifest.xml declares permissions, icons, and the launcher Activity." },
    { q: "2. In Kotlin, which keyword creates a read-only (unchangeable) variable?", opts: ["var", "let", "val", "const"], ans: 2, exp: "`val` creates an immutable variable; `var` can be reassigned." },
    { q: "3. Which file stores your app's user-visible screen UI layout?", opts: ["activity_main.xml", "gradle.properties", "proguard-rules.pro", "build.gradle.kts"], ans: 0, exp: "XML layout files like `activity_main.xml` define your visual UI." },
    { q: "4. Which console tab shows live runtime logs and crashes from your app?", opts: ["Terminal", "TODO", "Logcat", "Palette"], ans: 2, exp: "Logcat displays Info, Debug, Warning, and Error messages live." },
    { q: "5. What is the minimum target SDK used in Khatu Android Hub projects?", opts: ["API 21", "API 28", "API 31", "API 35 (Android 15)"], ans: 3, exp: "Modern projects target API 35 (Android 15) for store compliance." }
  ];

  let timerSec = 25 * 60;
  let timerInt = null;
  let timerRunning = false;
  function fmtTime(s) {
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }
  function syncTimerUi() {
    const pipVal = $("ah-timer-pip-val");
    const modVal = $("ah-stu-timer-val");
    if (pipVal) pipVal.textContent = fmtTime(timerSec);
    if (modVal) modVal.textContent = fmtTime(timerSec);
  }
  function toggleTimer() {
    if (timerRunning) {
      clearInterval(timerInt);
      timerRunning = false;
    } else {
      timerRunning = true;
      $("ah-timer-pip")?.classList.add("open");
      timerInt = setInterval(() => {
        if (timerSec > 0) {
          timerSec--;
          syncTimerUi();
        } else {
          clearInterval(timerInt);
          timerRunning = false;
          addXp(25, "timer");
          burstConfetti();
          playChime("win");
          hub()?.showToast("Study session complete! +25 XP");
        }
      }, 1000);
    }
    syncTimerUi();
  }

  function openStudentTool(tool) {
    const st = hub().getState();
    if (tool === "learn") {
      hub().openModal(
        "Student Notes — Kotlin & XML Cheat Sheet",
        `<p style="font-size:0.78rem;color:var(--ah-text-2);margin:0 0 10px;">सीखने वाले छात्रों के लिए आसान कोड उदाहरण — एक क्लिक में कॉपी करें या सीधे एडिटर में डालें।</p>` +
        CHEAT_NOTES.map(([t, code], i) => `<div class="ah-stu-card"><h4>${esc(t)}</h4><div class="ah-snippet-box" style="margin:4px 0 6px;">${esc(code)}</div><div style="display:flex;gap:6px;"><button type="button" class="ah-ic-btn" data-sn-copy="${i}" style="border:1px solid var(--ah-border);">Copy</button><button type="button" class="ah-ic-btn primary" data-sn-ins="${i}">Insert into Active File</button></div></div>`).join("")
      );
      document.querySelectorAll("[data-sn-copy]").forEach(b => b.addEventListener("click", () => {
        navigator.clipboard?.writeText(CHEAT_NOTES[Number(b.dataset.snCopy)][1]);
        hub().showToast("Copied to clipboard!");
        addXp(5);
      }));
      document.querySelectorAll("[data-sn-ins]").forEach(b => b.addEventListener("click", () => {
        const ta = $("ah-textarea");
        const code = CHEAT_NOTES[Number(b.dataset.snIns)][1];
        if (ta) {
          ta.value += "\n\n" + code + "\n";
          st.files[st.activeFile] = ta.value;
          hub().save();
          hub().showToast("Inserted into editor! +5 XP");
          addXp(5);
        }
        hub().closeModal();
      }));
    } else if (tool === "practice") {
      const done = loadChallenges();
      hub().openModal(
        "Student Practice Challenges",
        `<p style="font-size:0.78rem;color:var(--ah-text-2);margin:0 0 10px;">हर पूरा किया गया टास्क आपको XP देगा — क्लिक करके पूरा मार्क करें:</p>` +
        CHALLENGES.map(c => {
          const isDone = done.includes(c.id);
          return `<label class="ah-stu-card" style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;">
            <input type="checkbox" data-ch-id="${c.id}" ${isDone ? "checked" : ""} style="margin-top:3px;">
            <div style="flex:1;"><h4>${esc(c.title)} <span style="color:var(--ah-android);font-size:0.7rem;">+${c.xp} XP</span></h4><p style="margin:0;">${esc(c.desc)}</p></div>
          </label>`;
        }).join("")
      );
      document.querySelectorAll("[data-ch-id]").forEach(chk => chk.addEventListener("change", () => {
        const cur = new Set(loadChallenges());
        const ch = CHALLENGES.find(x => x.id === chk.dataset.chId);
        if (chk.checked && !cur.has(chk.dataset.chId)) {
          cur.add(chk.dataset.chId);
          addXp(ch ? ch.xp : 15);
          playChime("ok");
          hub().showToast(`Completed "${ch.title}" (+${ch.xp} XP)!`);
          if (cur.size === CHALLENGES.length) burstConfetti();
        } else if (!chk.checked) {
          cur.delete(chk.dataset.chId);
        }
        saveChallenges([...cur]);
      }));
    } else if (tool === "colors") {
      const palettes = [
        ["Ocean Blue", "#2563eb"], ["Android Green", "#059669"], ["Khatu Saffron", "#d97706"],
        ["Royal Purple", "#7c3aed"], ["Crimson Red", "#dc2626"], ["Cyber Teal", "#0f766e"],
        ["Indigo Night", "#4338ca"], ["Rose Pink", "#db2777"]
      ];
      hub().openModal(
        "1-Click Material Theme Colors",
        `<p style="font-size:0.78rem;color:var(--ah-text-2);margin:0 0 10px;">किसी भी रंग पर क्लिक करें — आपके ऐप बार और लाइव मोबाइल स्क्रीन का थीम तुरंत बदल जाएगा।</p>
         <div class="ah-stu-swatches">${palettes.map(([n, hex]) => `<button type="button" class="ah-stu-theme" data-pal-hex="${hex}"><span class="ah-stu-dot" style="background:${hex};"></span><span>${n}</span></button>`).join("")}</div>`
      );
      document.querySelectorAll("[data-pal-hex]").forEach(b => b.addEventListener("click", () => {
        st.primary = b.dataset.palHex;
        st.widgets.forEach(w => { if (w.type === "Button" || w.type === "FAB") w.bg = st.primary; });
        st.files["app/res/layout/activity_main.xml"] = hub().generateLayoutXml(st.widgets, st.primary);
        hub().setState(st);
        addXp(5);
        hub().showToast(`Applied theme ${st.primary}!`);
        hub().closeModal();
      }));
    } else if (tool === "timer") {
      hub().openModal(
        "Student Study Focus Timer",
        `<div style="text-align:center;padding:12px 0;">
           <div id="ah-stu-timer-val" style="font-family:var(--ah-mono);font-size:2.6rem;font-weight:800;color:var(--ah-android);letter-spacing:0.06em;">${fmtTime(timerSec)}</div>
           <p style="font-size:0.76rem;color:var(--ah-text-2);margin:4px 0 14px;">Focus on coding without distractions — completes with +25 XP!</p>
           <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
             <button type="button" class="ah-ic-btn primary" id="ah-tm-go">${timerRunning ? "Pause" : "Start"}</button>
             <button type="button" class="ah-ic-btn" id="ah-tm-reset" style="border:1px solid var(--ah-border);">Reset</button>
           </div>
           <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">
             <button type="button" class="ah-ic-btn" data-tm-set="300" style="border:1px solid var(--ah-border);">5m</button>
             <button type="button" class="ah-ic-btn" data-tm-set="900" style="border:1px solid var(--ah-border);">15m</button>
             <button type="button" class="ah-ic-btn" data-tm-set="1500" style="border:1px solid var(--ah-border);">25m</button>
             <button type="button" class="ah-ic-btn" data-tm-set="2700" style="border:1px solid var(--ah-border);">45m</button>
           </div>
         </div>`
      );
      $("ah-tm-go").addEventListener("click", e => { toggleTimer(); e.target.textContent = timerRunning ? "Pause" : "Start"; });
      $("ah-tm-reset").addEventListener("click", () => { clearInterval(timerInt); timerRunning = false; timerSec = 25 * 60; syncTimerUi(); $("ah-tm-go").textContent = "Start"; });
      document.querySelectorAll("[data-tm-set]").forEach(b => b.addEventListener("click", () => {
        clearInterval(timerInt); timerRunning = false; timerSec = Number(b.dataset.tmSet); syncTimerUi(); $("ah-tm-go").textContent = "Start";
      }));
    } else if (tool === "keys") {
      const rows = [
        ["Ctrl + S", "Save All project files & run linter"],
        ["Ctrl + F", "Find text inside active editor file"],
        ["Esc", "Close active modal, drawer, or preview"],
        ["Arrow Up / Down", "Preview Test Devices inside picker"],
        ["Click Expand Icon", "Open Full-Size Phone Showcase"]
      ];
      hub().openModal(
        "IDE Shortcuts & Quick Tips",
        rows.map(([k, d]) => `<div class="ah-sdk-row"><strong style="font-family:var(--ah-mono);color:var(--ah-info);">${k}</strong><span style="font-size:0.75rem;color:var(--ah-text-2);">${d}</span></div>`).join("")
      );
    } else if (tool === "quiz") {
      let idx = 0, score = 0;
      const renderQ = () => {
        if (idx >= QUIZ_QS.length) {
          addXp(score * 10, "quiz");
          if (score >= 3) { burstConfetti(); playChime("win"); }
          hub().openModal(
            "Android Quiz Result",
            `<div style="text-align:center;padding:12px 0;">
               <div style="font-size:2.4rem;font-weight:800;color:${score >= 3 ? "var(--ah-android)" : "var(--ah-warn)"};">${score} / ${QUIZ_QS.length}</div>
               <p style="font-size:0.84rem;color:var(--ah-text-2);">${score >= 4 ? "Outstanding! You're ready to build real Android apps!" : score >= 3 ? "Great job! Keep practicing in Khatu Android Hub." : "Good try! Review Student Notes and retry."}</p>
               <p style="font-size:0.75rem;color:var(--ah-info);">+${score * 10} Builder XP earned</p>
             </div>`,
            [{ label: "Play Again", cls: "ah-ic-btn", fn: () => { idx = 0; score = 0; renderQ(); } }, { label: "Close", cls: "ah-ic-btn primary", fn: () => hub().closeModal() }]
          );
          return;
        }
        const q = QUIZ_QS[idx];
        hub().openModal(
          `Student Quick Quiz (${idx + 1}/${QUIZ_QS.length})`,
          `<div style="font-size:0.9rem;font-weight:700;margin-bottom:10px;">${esc(q.q)}</div>
           ${q.opts.map((opt, oi) => `<button type="button" class="ah-quiz-opt" data-qoi="${oi}">${esc(opt)}</button>`).join("")}
           <div id="ah-q-exp" style="font-size:0.74rem;color:var(--ah-text-2);margin-top:8px;min-height:20px;"></div>`,
          [{ label: "Close", cls: "ah-ic-btn", fn: () => hub().closeModal() }]
        );
        document.querySelectorAll("[data-qoi]").forEach(b => b.addEventListener("click", () => {
          const pick = Number(b.dataset.qoi);
          document.querySelectorAll("[data-qoi]").forEach(x => { x.disabled = true; });
          if (pick === q.ans) {
            score++;
            b.classList.add("right");
            $("ah-q-exp").innerHTML = `<strong style="color:var(--ah-android);">Correct!</strong> ${esc(q.exp)}`;
          } else {
            b.classList.add("wrong");
            document.querySelector(`[data-qoi="${q.ans}"]`)?.classList.add("right");
            $("ah-q-exp").innerHTML = `<strong style="color:var(--ah-err);">Oops!</strong> ${esc(q.exp)}`;
          }
          setTimeout(() => { idx++; renderQ(); }, 1100);
        }));
      };
      renderQ();
    }
  }

  function setupStudentRail() {
    document.querySelectorAll("[data-rail-tool]").forEach(btn => {
      btn.addEventListener("click", () => openStudentTool(btn.dataset.railTool));
    });
    $("ah-rail-xp")?.addEventListener("click", openXpModal);
    $("ah-timer-pip-toggle")?.addEventListener("click", toggleTimer);
    $("ah-timer-pip-close")?.addEventListener("click", () => $("ah-timer-pip")?.classList.remove("open"));
  }

  // ------------------------------------------------------------------
  // 5. SENTINEL GUARD AI — BACKGROUND MONITOR & POLITE HINGLISH CHAT
  // ------------------------------------------------------------------
  const notified = new Set();
  const watching = new Set(); // User said "मैं खुद करूंगा"
  const autoTimers = new Map();
  let lastActiveIssue = null;

  function scanIssues(st) {
    const issues = [];
    const files = st.files || {};
    const mfPath = "app/manifests/AndroidManifest.xml";
    const mf = files[mfPath] || "";
    const grPath = "Gradle Scripts/build.gradle.kts (Module :app)";
    const gr = files[grPath] || "";
    const strPath = "app/res/values/strings.xml";
    const str = files[strPath] || "";

    Object.entries(files).forEach(([k, content]) => {
      const text = String(content || "");
      if (k.endsWith(".kt")) {
        const o = (text.match(/\{/g) || []).length;
        const c = (text.match(/\}/g) || []).length;
        if (o > c) {
          issues.push({
            id: "brace:" + k, file: k,
            msg: `${o - c} closing brace '}' missing है`,
            fixLabel: "Missing '}' जोड़ना",
            fix: s => { s.files[k] = String(s.files[k] || "") + "\n" + "}".repeat(o - c) + "\n"; }
          });
        }
        if (/!!/.test(text)) {
          issues.push({
            id: "bang:" + k, file: k,
            msg: "Unsafe '!!' force-unwrap मिला (Null crash का खतरा)",
            fixLabel: "Safe call '?.' से बदलना",
            fix: s => { s.files[k] = String(s.files[k] || "").replace(/!!/g, "?.let { it }"); }
          });
        }
        if (/Thread\.sleep\s*\(/.test(text)) {
          issues.push({
            id: "sleep:" + k, file: k,
            msg: "Main UI thread पर Thread.sleep() मिला (app hang हो सकता है)",
            fixLabel: "Blocking Thread.sleep को comment/safe बनाना",
            fix: s => { s.files[k] = String(s.files[k] || "").replace(/Thread\.sleep\([^)]*\)/g, "// Removed blocking Thread.sleep"); }
          });
        }
      }
      if (k.endsWith(".xml") && text.trim()) {
        const opens = (text.match(/<[A-Za-z][^>/\s]*[^>]*>/g) || []).filter(t => !t.startsWith("<?") && !t.startsWith("<!") && !t.endsWith("/>")).length;
        const closes = (text.match(/<\/[A-Za-z][^>]*>/g) || []).length;
        if (opens > closes && k === "app/res/layout/activity_main.xml") {
          issues.push({
            id: "xml:" + k, file: k,
            msg: "XML layout में कोई tag सही से बंद नहीं हुआ है",
            fixLabel: "activity_main.xml को दोबारा साफ generate करना",
            fix: s => { s.files[k] = hub().generateLayoutXml(s.widgets, s.primary); }
          });
        }
      }
    });

    if (mf && !mf.includes("android:exported")) {
      issues.push({
        id: "exported", file: mfPath,
        msg: "Launcher Activity में android:exported=\"true\" गायब है",
        fixLabel: "AndroidManifest.xml में android:exported=\"true\" जोड़ना",
        fix: s => { s.files[mfPath] = String(s.files[mfPath] || "").replace(/<activity\s+android:name="\.MainActivity"/, `<activity android:name=".MainActivity" android:exported="true"`); }
      });
    }
    if (mf && !mf.includes("INTERNET")) {
      issues.push({
        id: "internet", file: mfPath,
        msg: "android.permission.INTERNET परमिशन नहीं लगी है",
        fixLabel: "INTERNET परमिशन जोड़ना",
        fix: s => { s.files[mfPath] = String(s.files[mfPath] || "").replace(/(<manifest[^>]*>)/, `$1\n    <uses-permission android:name="android.permission.INTERNET" />`); }
      });
    }
    if (mf && mf.includes('usesCleartextTraffic="true"')) {
      issues.push({
        id: "cleartext", file: mfPath,
        msg: "Insecure HTTP (usesCleartextTraffic=true) चालू है",
        fixLabel: "HTTPS enforce करना (false सेट करना)",
        fix: s => { s.files[mfPath] = String(s.files[mfPath] || "").replace(/usesCleartextTraffic="true"/g, 'usesCleartextTraffic="false"'); }
      });
    }
    if (!str.includes('name="app_name"')) {
      issues.push({
        id: "appname", file: strPath,
        msg: "strings.xml में app_name मौजूद नहीं है",
        fixLabel: "app_name restore करना",
        fix: s => { s.files[strPath] = `<resources>\n    <string name="app_name">${esc(s.appName)}</string>\n</resources>\n`; }
      });
    }
    if (gr && /targetSdk\s*=\s*(2\d|3[0-4])\b/.test(gr)) {
      issues.push({
        id: "sdk35", file: grPath,
        msg: "targetSdk Android 15 (API 35) से कम है",
        fixLabel: "targetSdk = 35 अपडेट करना",
        fix: s => { s.files[grPath] = String(s.files[grPath] || "").replace(/targetSdk\s*=\s*\d+/, "targetSdk = 35"); }
      });
    }
    return issues;
  }

  function pushAgentMsg(html, cls = "bot") {
    const box = $("ah-agent-msgs");
    if (!box) return;
    const d = document.createElement("div");
    d.className = `ah-ag-msg ${cls}`;
    d.innerHTML = html;
    box.appendChild(d);
    box.scrollTop = box.scrollHeight;
  }

  function setQuickBtns(btns) {
    const q = $("ah-agent-quick");
    if (!q) return;
    q.innerHTML = "";
    (btns || []).forEach(([label, cls, fn]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = `ah-ag-qbtn ${cls || ""}`;
      b.textContent = label;
      b.addEventListener("click", fn);
      q.appendChild(b);
    });
  }

  function updateAgentBadge(issueCount) {
    const fab = $("ah-agent-fab");
    const lbl = $("ah-agent-fab-lbl");
    const d1 = $("ah-agent-dot");
    const d2 = $("ah-agent-hd-dot");
    if (issueCount > 0) {
      fab?.classList.add("alert");
      d1?.classList.add("warn");
      d2?.classList.add("warn");
      if (lbl) lbl.textContent = `Sentinel AI · ${issueCount} Issue`;
    } else {
      fab?.classList.remove("alert");
      d1?.classList.remove("warn");
      d2?.classList.remove("warn");
      if (lbl) lbl.textContent = "Sentinel AI · OK";
    }
  }

  function applyAgentFix(issue, autoTriggered) {
    if (!issue || !hub()) return;
    const st = hub().getState();
    issue.fix(st);
    hub().setState(st);
    hub().runLinter();
    addXp(10, "heal");
    playChime("ok");
    if (autoTimers.has(issue.id)) {
      clearTimeout(autoTimers.get(issue.id));
      autoTimers.delete(issue.id);
    }
    notified.delete(issue.id);
    watching.delete(issue.id);
    if (lastActiveIssue && lastActiveIssue.id === issue.id) lastActiveIssue = null;

    const remaining = scanIssues(st);
    updateAgentBadge(remaining.length);
    setQuickBtns([]);
    pushAgentMsg(
      autoTriggered
        ? `सर, आपने अभी तक <strong>${esc(issue.file)}</strong> की गलती ठीक नहीं की थी — इसलिए मैंने बैकग्राउंड में अपने-आप सही कर दिया (<em>${esc(issue.fixLabel)}</em>)। +10 XP`
        : `हो गया सर! मैंने <strong>${esc(issue.file)}</strong> में <em>${esc(issue.fixLabel)}</em> कर दिया है। प्रोजेक्ट अब साफ है! +10 XP`,
      "bot ok"
    );
    hub().addLog("I", "SentinelAI", `Auto-fixed '${issue.id}' in ${issue.file}`);
  }

  function runSentinelScan(manual) {
    if (!hub()) return;
    const st = hub().getState();
    const issues = scanIssues(st);
    updateAgentBadge(issues.length);

    if (!issues.length) {
      lastActiveIssue = null;
      notified.clear();
      watching.clear();
      autoTimers.forEach(t => clearTimeout(t));
      autoTimers.clear();
      setQuickBtns([["Scan Again", "", () => runSentinelScan(true)], ["Status", "", () => pushAgentMsg("सर, सब कुछ एकदम सही चल रहा है! बैकग्राउंड में Kotlin, XML, Manifest, Gradle और Security चेक चालू हैं।", "bot ok")]]);
      if (manual) {
        pushAgentMsg("सर, पूरा प्रोजेक्ट स्कैन कर लिया — <strong>कोई गलती नहीं मिली!</strong> मैं बैकग्राउंड में नजर रख रहा हूँ।", "bot ok");
      }
      return;
    }

    const first = issues[0];
    lastActiveIssue = first;
    const shouldPrompt = manual || (!notified.has(first.id) && !watching.has(first.id));
    if (shouldPrompt) {
      notified.add(first.id);
      pushAgentMsg(
        `सर, आपकी फाइल <strong>${esc(first.file)}</strong> में मुझे एक गलती दिखी है:<br><strong>${esc(first.msg)}</strong>.<br>अगर आप खुद सही कर रहे हैं तो ठीक है — नहीं तो बताइए, क्या मैं इसे अभी ठीक कर दूं?`,
        "bot warn"
      );
      setQuickBtns([
        ["हाँ, ठीक कर दो (Fix)", "fix", () => applyAgentFix(first, false)],
        ["नहीं, मैं खुद करूंगा", "", () => {
          watching.add(first.id);
          if (autoTimers.has(first.id)) { clearTimeout(autoTimers.get(first.id)); autoTimers.delete(first.id); }
          pushAgentMsg("नहीं, मैं खुद करूंगा", "user");
          pushAgentMsg("ओके सर, आप खुद सही कीजिए — मैं बैकग्राउंड में चुपचाप देख रहा हूँ। अगर जरूरत हो तो बता देना!", "bot ok");
          setQuickBtns([["अब ठीक कर दो", "fix", () => applyAgentFix(first, false)]]);
        }]
      ]);

      // Gentle background auto-heal ONLY when user leaves the toggle ON & hasn't chosen "खुद करूंगा"
      const autoOn = $("ah-agent-autofix")?.checked;
      if (autoOn && !watching.has(first.id) && !autoTimers.has(first.id)) {
        autoTimers.set(first.id, setTimeout(() => {
          autoTimers.delete(first.id);
          if (!$("ah-agent-autofix")?.checked || watching.has(first.id)) return;
          const stillThere = scanIssues(hub().getState()).find(x => x.id === first.id);
          if (stillThere) applyAgentFix(stillThere, true);
        }, 18000));
      }
    }
  }

  function setupSentinelAgent() {
    const fab = $("ah-agent-fab");
    const box = $("ah-agent-box");
    const minBtn = $("ah-agent-min");
    const scanBtn = $("ah-agent-scan");
    const form = $("ah-agent-form");
    const inp = $("ah-agent-in");
    if (!fab || !box) return;

    pushAgentMsg(
      "नमस्ते सर! मैं <strong>Sentinel Guard AI</strong> हूँ। मैं बैकग्राउंड में आपके कोड (Kotlin, XML, Manifest, Gradle, Security &amp; Low-RAM checks) पर लगातार नज़र रख रहा हूँ। कोई भी गलती दिखेगी तो मैं पहले आपसे पूछूंगा — या Auto-Fix ऑन रहने पर खुद संभाल लूंगा।",
      "bot ok"
    );

    fab.addEventListener("click", () => {
      box.classList.toggle("open");
      if (box.classList.contains("open")) runSentinelScan(false);
    });
    minBtn?.addEventListener("click", () => box.classList.remove("open"));
    scanBtn?.addEventListener("click", () => runSentinelScan(true));

    form?.addEventListener("submit", e => {
      e.preventDefault();
      const txt = (inp.value || "").trim();
      if (!txt) return;
      inp.value = "";
      pushAgentMsg(esc(txt), "user");
      const low = txt.toLowerCase();

      if (/^(haan|han|ha|yes|fix|kar do|thik|theek|ok fix|do it|हाँ|ठीक|कर दो)/i.test(low)) {
        if (lastActiveIssue) applyAgentFix(lastActiveIssue, false);
        else {
          const hit = scanIssues(hub().getState())[0];
          if (hit) applyAgentFix(hit, false);
          else pushAgentMsg("सर, अभी कोई गलती नहीं दिख रही — सब कुछ ठीक है!", "bot ok");
        }
      } else if (/nahi|nahin|no|khud|self|manual|नहीं|खुद|मैं करूँगा/i.test(low)) {
        if (lastActiveIssue) {
          watching.add(lastActiveIssue.id);
          if (autoTimers.has(lastActiveIssue.id)) { clearTimeout(autoTimers.get(lastActiveIssue.id)); autoTimers.delete(lastActiveIssue.id); }
        }
        pushAgentMsg("ओके सर, आप खुद कीजिए — मैं बैकग्राउंड में देख रहा हूँ। जरूरत हो तो 'fix' लिख देना!", "bot ok");
      } else if (/scan|check|error|bug|glit/i.test(low)) {
        runSentinelScan(true);
      } else if (/timer|study|focus/i.test(low)) {
        openStudentTool("timer");
      } else if (/quiz|test|learn/i.test(low)) {
        openStudentTool("quiz");
      } else {
        pushAgentMsg("सर, मैं लाइव एरर चेक करता हूँ। आप लिख सकते हैं: <code>fix</code>, <code>खुद करूंगा</code>, <code>scan</code>, <code>timer</code> या <code>quiz</code>।", "bot");
      }
    });

    // Debounced scan whenever user types in code editor
    $("ah-textarea")?.addEventListener("input", () => {
      clearTimeout(setupSentinelAgent._deb);
      setupSentinelAgent._deb = setTimeout(() => runSentinelScan(false), 1800);
    });

    // Gentle periodic background guard tick
    setInterval(() => runSentinelScan(false), 6000);
    setTimeout(() => runSentinelScan(false), 1400);
  }

  function init() {
    if (!hub()) return setTimeout(init, 80);
    setupDeviceHoverPreview();
    setupBigEmulator();
    setupStudentRail();
    setupSentinelAgent();
  }

  window.KUAndroidHubCompanion = {
    openStudentTool,
    openXpModal,
    runSentinelScan,
    renderMiniPreview,
    burstConfetti,
    addXp
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
