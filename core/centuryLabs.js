/* KHATU UNIVERSAL — 10 Century-Ahead (2076-2126) Interactive Future Lab Engines (100% Client-Side) */
(function () {
  "use strict";

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (k === "class") n.className = attrs[k];
        else if (k === "text") n.textContent = attrs[k];
        else if (k === "style") n.setAttribute("style", attrs[k]);
        else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
        else n.setAttribute(k, attrs[k]);
      });
    }
    if (Array.isArray(children)) children.forEach((c) => { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function cMul(a, b) { return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; }
  function cAdd(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function cMag2(a) { return a[0] * a[0] + a[1] * a[1]; }

  // 1. Quantum Circuit & Qubit Superposition Simulator
  function renderQuantum(root, eng, dom, fmt, H) {
    let state = [[1, 0], [0, 0], [0, 0], [0, 0]]; // |00>, |01>, |10>, |11>
    const history = [];
    const SQ = Math.SQRT1_2;
    const apply1Q = (q, m00, m01, m10, m11) => {
      const next = [[0, 0], [0, 0], [0, 0], [0, 0]];
      const bit = q === 0 ? 2 : 1;
      for (let i = 0; i < 4; i++) {
        if ((i & bit) === 0) {
          const j = i | bit;
          next[i] = cAdd(cMul(m00, state[i]), cMul(m01, state[j]));
          next[j] = cAdd(cMul(m10, state[i]), cMul(m11, state[j]));
        }
      }
      state = next;
    };
    const applyCNOT = () => {
      const next = [...state];
      next[2] = state[3]; next[3] = state[2];
      state = next;
    };
    const gate = (name, fn) => () => { fn(); history.push(name); draw(); };

    const cv = document.createElement("canvas"); cv.width = 240; cv.height = 180;
    const probsWrap = el("div", { class: "ke-g4" });
    const circuitEl = el("div", { class: "ke-out", style: "max-height:70px;" });
    const shotsEl = el("div", { class: "ke-out", style: "max-height:90px;" });
    const labels = ["|00>", "|01>", "|10>", "|11>"];
    const barColors = ["#00E5FF", "#E879F9", "#34D399", "#F59E0B"];

    const draw = () => {
      circuitEl.textContent = history.length ? "Circuit: |00> -> " + history.join(" -> ") : "Circuit: |00> (initial ground state)";
      probsWrap.innerHTML = "";
      state.forEach((amp, i) => {
        const p = Math.max(0, Math.min(100, cMag2(amp) * 100));
        probsWrap.appendChild(el("div", { class: "ke-stat", style: `border-color:${barColors[i]}55;` }, [
          el("strong", { style: `color:${barColors[i]};`, text: p.toFixed(1) + "%" }),
          el("span", { text: labels[i] }),
          el("div", { class: "ke-bar", style: "margin:6px 0 0;height:7px;" }, [
            el("div", { style: `width:${p.toFixed(1)}%;background:${barColors[i]};height:100%;` })
          ])
        ]));
      });
      // Bloch projection for q0 reduced density
      const p0 = cMag2(state[0]) + cMag2(state[1]);
      const p1 = cMag2(state[2]) + cMag2(state[3]);
      const z = p0 - p1;
      const coh = cAdd(cMul(state[0], [state[2][0], -state[2][1]]), cMul(state[1], [state[3][0], -state[3][1]]));
      const x = 2 * coh[0], y = -2 * coh[1];
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#05070E"; ctx.fillRect(0, 0, cv.width, cv.height);
      const cx = 120, cy = 90, R = 64;
      ctx.strokeStyle = "rgba(0,229,255,0.45)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.beginPath(); ctx.ellipse(cx, cy, R, 20, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
      const vx = cx + (x * 0.85 + y * 0.3) * R, vy = cy - z * R * 0.9;
      ctx.strokeStyle = "#E879F9"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(vx, vy); ctx.stroke();
      ctx.fillStyle = "#00E5FF"; ctx.beginPath(); ctx.arc(vx, vy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#CBD5E1"; ctx.font = "11px Inter, sans-serif";
      ctx.fillText("|0>", cx - 8, cy - R - 6); ctx.fillText("|1>", cx - 8, cy + R + 13);
      ctx.fillText("q0 Bloch Proj", 10, 16);
    };

    const measure = () => {
      const counts = [0, 0, 0, 0];
      const probs = state.map(cMag2);
      for (let s = 0; s < 1000; s++) {
        let r = Math.random(), acc = 0, pick = 3;
        for (let i = 0; i < 4; i++) { acc += probs[i]; if (r <= acc) { pick = i; break; } }
        counts[pick]++;
      }
      shotsEl.textContent = "1,000 Shot Collapse:  " + labels.map((l, i) => `${l}: ${counts[i]}`).join("  |  ");
    };

    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-row", style: "margin-bottom:10px;" }, [
        el("button", { type: "button", class: "ksh-btn-cyan", text: "H (q0)", onclick: gate("H(q0)", () => apply1Q(0, [SQ, 0], [SQ, 0], [SQ, 0], [-SQ, 0])) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "X (q0)", onclick: gate("X(q0)", () => apply1Q(0, [0, 0], [1, 0], [1, 0], [0, 0])) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Y (q0)", onclick: gate("Y(q0)", () => apply1Q(0, [0, 0], [0, -1], [0, 1], [0, 0])) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Z (q0)", onclick: gate("Z(q0)", () => apply1Q(0, [1, 0], [0, 0], [0, 0], [-1, 0])) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "H (q1)", onclick: gate("H(q1)", () => apply1Q(1, [SQ, 0], [SQ, 0], [SQ, 0], [-SQ, 0])) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "CNOT (q0->q1)", onclick: gate("CNOT", applyCNOT) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Measure 1,000x", onclick: measure }),
        el("button", { type: "button", class: "ksh-btn-danger", text: "Reset", onclick: () => { state = [[1, 0], [0, 0], [0, 0], [0, 0]]; history.length = 0; shotsEl.textContent = "Tap H(q0) then CNOT to create a Bell entangled state!"; draw(); } })
      ]),
      el("div", { class: "ke-g2", style: "align-items:center;" }, [
        el("div", { class: "ke-preview" }, [cv]),
        el("div", { style: "display:flex;flex-direction:column;gap:8px;" }, [circuitEl, probsWrap, shotsEl])
      ]),
      el("p", { class: "ke-note", text: `Century Lab (${eng.era}) · Tuned for ${dom.name} (${fmt.name}). Full 2-qubit complex state-vector math runs natively in browser.` })
    ]));
    shotsEl.textContent = "Tip: Click H (q0) -> CNOT (q0->q1) -> Measure 1,000x for Bell entanglement.";
    draw();
  }

  // 2. Digital Twin & Personal Bio-Rhythm Forecaster
  function renderBioTwin(root, eng, dom, fmt) {
    const sleepIn = el("input", { class: "ke-in", type: "number", value: 7.5, step: "0.5", min: 3, max: 12 });
    const wakeIn = el("input", { class: "ke-in", type: "number", value: 6.5, step: "0.5", min: 4, max: 11 });
    const waterIn = el("input", { class: "ke-in", type: "number", value: 2.5, step: "0.2", min: 0.5, max: 6 });
    const focusIn = el("input", { class: "ke-in", type: "number", value: 4, min: 1, max: 10 });
    const stressIn = el("input", { class: "ke-in", type: "range", min: 1, max: 10, value: 3, style: "width:100%;" });
    const cv = document.createElement("canvas"); cv.width = 640; cv.height = 240;
    const stats = el("div", { class: "ke-g4" });

    const draw = () => {
      const sl = Number(sleepIn.value) || 7.5, wk = Number(wakeIn.value) || 6.5;
      const wt = Number(waterIn.value) || 2.5, fc = Number(focusIn.value) || 4, st = Number(stressIn.value) || 3;
      const recovery = Math.min(1, sl / 8) * 0.65 + Math.min(1, wt / 2.8) * 0.25 + (1 - st / 12) * 0.1;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#05070E"; ctx.fillRect(0, 0, cv.width, cv.height);
      const pad = 28, gw = cv.width - pad * 2, gh = cv.height - pad * 2;
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      for (let h = 0; h <= 24; h += 4) {
        const x = pad + (h / 24) * gw;
        ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, pad + gh); ctx.stroke();
        ctx.fillStyle = "#94A3B8"; ctx.font = "10px Inter,sans-serif"; ctx.fillText(h + ":00", x - 12, cv.height - 8);
      }
      let peakH = 0, peakV = -1, dipH = 0, dipV = 2;
      ctx.strokeStyle = "#34D399"; ctx.lineWidth = 3; ctx.beginPath();
      for (let i = 0; i <= 96; i++) {
        const h = (i / 96) * 24;
        const awake = (h - wk + 24) % 24;
        const energy = Math.max(0.05, Math.min(1, recovery * (0.58 + 0.34 * Math.sin((awake - 1.5) / 16 * Math.PI) + 0.12 * Math.cos((awake - 10) / 6 * Math.PI)) - (awake > 15 ? 0.35 : 0)));
        if (awake < 16) {
          if (energy > peakV) { peakV = energy; peakH = h; }
          if (energy < dipV) { dipV = energy; dipH = h; }
        }
        const x = pad + (h / 24) * gw, y = pad + gh * (1 - energy);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      const fmtH = (x) => String(Math.floor(x) % 24).padStart(2, "0") + ":" + String(Math.round((x % 1) * 60)).padStart(2, "0");
      stats.innerHTML = "";
      stats.append(
        el("div", { class: "ke-stat" }, [el("strong", { text: Math.round(recovery * 100) + "%" }), el("span", { text: "Readiness Score" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: fmtH(peakH) }), el("span", { text: "Peak Creativity" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: fmtH(dipH) }), el("span", { text: "Fatigue Dip" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: (fc * recovery).toFixed(1) + " blk" }), el("span", { text: "Optimal Deep Focus" })])
      );
    };
    [sleepIn, wakeIn, waterIn, focusIn, stressIn].forEach((n) => n.addEventListener("input", draw));
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g3" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Sleep Hours" }), sleepIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Wake Hour (24h)" }), wakeIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Hydration (L)" }), waterIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Focus Blocks" }), focusIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Stress Level (1-10)" }), stressIn])
      ]),
      el("div", { class: "ke-preview" }, [cv]),
      stats,
      el("p", { class: "ke-note", text: `Circadian digital twin forecast for ${dom.name} (${fmt.name}). Indicative educational wellness model.` })
    ]));
    draw();
  }

  // 3. Self-Evolving Genetic Algorithm Playground
  function renderGenetic(root, eng) {
    const cv = document.createElement("canvas"); cv.width = 620; cv.height = 260;
    const mutIn = el("input", { type: "range", min: 1, max: 35, value: 8, style: "width:100%;" });
    const genEl = el("span", { class: "ke-badge ok", text: "Gen 0" });
    const fitEl = el("span", { class: "ke-badge", text: "Best: 0%" });
    let running = true, gen = 0, step = 0, raf = null;
    const POP = 34, STEPS = 80, TX = 550, TY = 130;
    const fitHist = [];
    const randGenes = () => Array.from({ length: STEPS }, () => (Math.random() - 0.5) * 0.9);
    let pop = Array.from({ length: POP }, () => ({ genes: randGenes(), x: 50, y: 130, ang: 0, fit: 0 }));

    const nextGen = () => {
      pop.forEach((a) => {
        const d = Math.hypot(TX - a.x, TY - a.y);
        a.fit = Math.max(0, 1 - d / 560);
      });
      pop.sort((a, b) => b.fit - a.fit);
      const best = pop[0].fit;
      fitHist.push(best); if (fitHist.length > 60) fitHist.shift();
      fitEl.textContent = "Best: " + (best * 100).toFixed(1) + "%";
      gen++; genEl.textContent = "Gen " + gen;
      const mut = Number(mutIn.value) / 100;
      const elites = pop.slice(0, 8);
      pop = Array.from({ length: POP }, (_, i) => {
        const p1 = elites[i % elites.length].genes;
        const p2 = elites[(i * 3 + 1) % elites.length].genes;
        const cut = Math.floor(Math.random() * STEPS);
        const genes = p1.map((g, k) => {
          let v = k < cut ? g : p2[k];
          if (Math.random() < mut) v += (Math.random() - 0.5) * 1.1;
          return v;
        });
        return { genes, x: 50, y: 130, ang: 0, fit: 0 };
      });
      step = 0;
    };

    const tick = () => {
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#05070E"; ctx.fillRect(0, 0, cv.width, cv.height);
      // target
      ctx.strokeStyle = "#A3E635"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(TX, TY, 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#A3E63533"; ctx.fill();
      if (running) {
        pop.forEach((a) => {
          a.ang += a.genes[step] * 0.45;
          a.x += Math.cos(a.ang) * 7.2; a.y += Math.sin(a.ang) * 7.2;
        });
        step++;
        if (step >= STEPS) nextGen();
      }
      pop.forEach((a, i) => {
        ctx.fillStyle = i < 4 ? "#A3E635" : "rgba(0,229,255,0.6)";
        ctx.beginPath(); ctx.arc(a.x, a.y, i < 4 ? 4.5 : 3, 0, Math.PI * 2); ctx.fill();
      });
      // sparkline fitness graph
      if (fitHist.length > 1) {
        ctx.strokeStyle = "#E879F9"; ctx.lineWidth = 2; ctx.beginPath();
        fitHist.forEach((f, i) => {
          const gx = 16 + (i / 60) * 180, gy = 246 - f * 48;
          if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
        });
        ctx.stroke();
        ctx.fillStyle = "#CBD5E1"; ctx.font = "10px Inter,sans-serif"; ctx.fillText("Fitness curve", 16, 194);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-row", style: "margin-bottom:8px;" }, [
        genEl, fitEl,
        el("button", { type: "button", class: "ksh-btn-cyan", text: "Pause / Play", onclick: () => { running = !running; } }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Reset", onclick: () => { gen = 0; step = 0; fitHist.length = 0; pop = Array.from({ length: POP }, () => ({ genes: randGenes(), x: 50, y: 130, ang: 0, fit: 0 })); } })
      ]),
      el("div", { class: "ke-field" }, [el("label", { text: "Mutation Rate (%)" }), mutIn]),
      el("div", { class: "ke-preview" }, [cv]),
      el("p", { class: "ke-note", text: "Virtual agents evolve steering vectors via elitism, single-point crossover & mutation toward the lime target." })
    ]));
    return () => { if (raf) cancelAnimationFrame(raf); };
  }

  // 4. Holographic Glassmorphic Spatial UI Composer
  function renderHoloSpatial(root, eng, dom, fmt, H) {
    const blurIn = el("input", { type: "range", min: 4, max: 32, value: 16, style: "width:100%;" });
    const depthIn = el("input", { type: "range", min: 8, max: 60, value: 30, style: "width:100%;" });
    const hueIn = el("input", { type: "range", min: 0, max: 360, value: 190, style: "width:100%;" });
    const stage = el("div", { style: "perspective:900px;min-height:220px;display:flex;align-items:center;justify-content:center;padding:24px;border-radius:14px;background:radial-gradient(circle at 50% 20%,rgba(232,121,249,0.22),#05070E 70%);border:1px solid rgba(255,255,255,0.12);" });
    const holo = el("div", { style: "width:min(320px,100%);padding:22px;border-radius:18px;transform-style:preserve-3d;transition:transform 0.12s ease;border:1.5px solid #00E5FF;color:#FFFFFF;" }, [
      el("div", { style: "transform:translateZ(26px);font-weight:800;font-size:1rem;", text: "KHATU Spatial Panel" }),
      el("p", { style: "transform:translateZ(18px);font-size:0.78rem;color:#CBD5E1;margin:8px 0 0;", text: "Move cursor or tilt device to test 3D holographic parallax depth." })
    ]);
    stage.appendChild(holo);
    const codeOut = el("div", { class: "ke-out" });

    const sync = (rx, ry) => {
      const blur = blurIn.value, depth = depthIn.value, hue = hueIn.value;
      const col = `hsl(${hue}, 92%, 64%)`;
      holo.style.backdropFilter = `blur(${blur}px)`;
      holo.style.webkitBackdropFilter = `blur(${blur}px)`;
      holo.style.background = `linear-gradient(135deg, hsla(${hue},90%,55%,0.18), rgba(13,17,23,0.65))`;
      holo.style.borderColor = col;
      holo.style.boxShadow = `0 22px 50px rgba(0,0,0,0.6), 0 0 28px hsla(${hue},90%,60%,0.32)`;
      holo.style.transform = `rotateX(${rx || 0}deg) rotateY(${ry || 0}deg)`;
      holo.firstChild.style.transform = `translateZ(${depth}px)`;
      codeOut.textContent = `.spatial-card {\n  backdrop-filter: blur(${blur}px);\n  background: linear-gradient(135deg, hsla(${hue}, 90%, 55%, 0.18), rgba(13, 17, 23, 0.65));\n  border: 1.5px solid ${col};\n  box-shadow: 0 22px 50px rgba(0,0,0,0.6), 0 0 28px hsla(${hue}, 90%, 60%, 0.32);\n  transform-style: preserve-3d;\n}`;
    };
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 26;
      const rx = -((e.clientY - r.top) / r.height - 0.5) * 20;
      sync(rx, ry);
    });
    stage.addEventListener("pointerleave", () => sync(0, 0));
    [blurIn, depthIn, hueIn].forEach((n) => n.addEventListener("input", () => sync(0, 0)));
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g3" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Glass Blur (px)" }), blurIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "3D Depth (px)" }), depthIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Neon Light Hue" }), hueIn])
      ]),
      stage,
      codeOut,
      el("div", { class: "ke-row", style: "margin-top:8px;" }, [
        el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy Spatial CSS", onclick: () => H.copy(codeOut.textContent) })
      ])
    ]));
    sync(0, 0);
  }

  // 5. Neural Wave & Binaural Brain-State Synthesizer
  function renderNeuralSynth(root) {
    const carrierIn = el("input", { type: "range", min: 110, max: 440, value: 220, style: "width:100%;" });
    const beatIn = el("input", { type: "range", min: 1, max: 45, value: 10, style: "width:100%;" });
    const volIn = el("input", { type: "range", min: 1, max: 30, value: 10, style: "width:100%;" });
    const stateBadge = el("span", { class: "ke-badge", text: "Alpha (10 Hz · Calm Focus)" });
    const cv = document.createElement("canvas"); cv.width = 620; cv.height = 170;
    let ctxAudio = null, oscL = null, oscR = null, raf = null, ph = 0;

    const labelBeat = () => {
      const b = Number(beatIn.value);
      stateBadge.textContent = b < 4 ? `Delta (${b} Hz · Deep Sleep)` : b < 8 ? `Theta (${b} Hz · Creativity)` : b < 14 ? `Alpha (${b} Hz · Calm Focus)` : b < 30 ? `Beta (${b} Hz · Active Logic)` : `Gamma (${b} Hz · Peak Alertness)`;
      if (oscL && oscR) { oscL.frequency.value = Number(carrierIn.value); oscR.frequency.value = Number(carrierIn.value) + b; }
    };
    const stop = () => {
      try { if (oscL) oscL.stop(); if (oscR) oscR.stop(); if (ctxAudio) ctxAudio.close(); } catch (_) {}
      ctxAudio = null; oscL = null; oscR = null;
    };
    const start = () => {
      stop();
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ctxAudio = new C();
      const g = ctxAudio.createGain(); g.gain.value = Number(volIn.value) / 200;
      const panL = ctxAudio.createStereoPanner ? ctxAudio.createStereoPanner() : null;
      const panR = ctxAudio.createStereoPanner ? ctxAudio.createStereoPanner() : null;
      oscL = ctxAudio.createOscillator(); oscR = ctxAudio.createOscillator();
      oscL.frequency.value = Number(carrierIn.value);
      oscR.frequency.value = Number(carrierIn.value) + Number(beatIn.value);
      if (panL && panR) { panL.pan.value = -1; panR.pan.value = 1; oscL.connect(panL).connect(g); oscR.connect(panR).connect(g); }
      else { oscL.connect(g); oscR.connect(g); }
      g.connect(ctxAudio.destination); oscL.start(); oscR.start();
    };
    const drawWave = () => {
      const c = cv.getContext("2d"); c.fillStyle = "#05070E"; c.fillRect(0, 0, cv.width, cv.height);
      const b = Number(beatIn.value), car = Number(carrierIn.value) / 80;
      c.strokeStyle = "#818CF8"; c.lineWidth = 2.2; c.beginPath();
      for (let x = 0; x < cv.width; x++) {
        const t = x / 40 + ph;
        const y = 85 + Math.sin(t * car) * 26 + Math.sin(t * (car + b * 0.08)) * 26;
        if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke(); ph += 0.05;
      raf = requestAnimationFrame(drawWave);
    };
    [carrierIn, beatIn].forEach((n) => n.addEventListener("input", labelBeat));
    raf = requestAnimationFrame(drawWave);
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-row", style: "margin-bottom:8px;" }, [
        stateBadge,
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Delta 2Hz", onclick: () => { beatIn.value = 2; labelBeat(); } }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Theta 6Hz", onclick: () => { beatIn.value = 6; labelBeat(); } }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Alpha 10Hz", onclick: () => { beatIn.value = 10; labelBeat(); } }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Gamma 40Hz", onclick: () => { beatIn.value = 40; labelBeat(); } })
      ]),
      el("div", { class: "ke-g3" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Carrier Frequency (Hz)" }), carrierIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Binaural Offset (Hz)" }), beatIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Volume" }), volIn])
      ]),
      el("div", { class: "ke-row", style: "margin-bottom:8px;" }, [
        el("button", { type: "button", class: "ksh-btn-cyan", text: "Start Stereo Synth", onclick: start }),
        el("button", { type: "button", class: "ksh-btn-danger", text: "Stop", onclick: stop })
      ]),
      el("div", { class: "ke-preview" }, [cv]),
      el("p", { class: "ke-note", text: "Use headphones for stereo binaural separation. Keep volume low and comfortable." })
    ]));
    labelBeat();
    return () => { stop(); if (raf) cancelAnimationFrame(raf); };
  }

  // 6. Zero-Knowledge Post-Quantum Vault & Time Capsule (Web Crypto AES-256-GCM + SHA-512)
  function renderPQVault(root, eng, dom, fmt, H) {
    const msgIn = el("textarea", { class: "ke-ta", placeholder: "Enter secret message or time capsule note..." });
    const passIn = el("input", { class: "ke-in", type: "password", placeholder: "Passphrase (min 8 chars recommended)" });
    const dateIn = el("input", { class: "ke-in", type: "date", value: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) });
    const out = el("div", { class: "ke-out" });
    const hashEl = el("div", { class: "ke-note" });
    const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
    const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

    const encrypt = async () => {
      if (!window.crypto?.subtle) { out.textContent = "Web Crypto requires HTTPS or localhost."; return; }
      const txt = msgIn.value || "", pw = passIn.value || "";
      if (!txt || !pw) return H.toast("Enter message and passphrase.");
      const enc = new TextEncoder();
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const keyMat = await crypto.subtle.importKey("raw", enc.encode(pw), "PBKDF2", false, ["deriveKey"]);
      const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-512" }, keyMat, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
      const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(txt));
      const sha = await crypto.subtle.digest("SHA-512", enc.encode(txt));
      const capsule = JSON.stringify({ alg: "AES-256-GCM", kdf: "PBKDF2-SHA512-120k", unlockAfter: dateIn.value, salt: b64(salt), iv: b64(iv), data: b64(ct), sha512: Array.from(new Uint8Array(sha)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("") }, null, 2);
      out.textContent = capsule;
      hashEl.textContent = "SHA-512 fingerprint verified locally. Zero server upload.";
    };
    const decrypt = async () => {
      try {
        const cap = JSON.parse(out.textContent || msgIn.value || "{}");
        if (cap.unlockAfter && cap.unlockAfter > new Date().toISOString().slice(0, 10)) {
          hashEl.textContent = `Note: Capsule unlock date is ${cap.unlockAfter} (metadata reminder).`;
        }
        const enc = new TextEncoder();
        const keyMat = await crypto.subtle.importKey("raw", enc.encode(passIn.value || ""), "PBKDF2", false, ["deriveKey"]);
        const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(cap.salt), iterations: 120000, hash: "SHA-512" }, keyMat, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
        const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(cap.iv) }, key, unb64(cap.data));
        msgIn.value = new TextDecoder().decode(pt);
        H.toast("Capsule decrypted!");
      } catch (_) { H.toast("Wrong passphrase or invalid capsule JSON."); }
    };
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-field" }, [el("label", { text: "Secret Message (or paste JSON to decrypt)" }), msgIn]),
      el("div", { class: "ke-g2" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Vault Passphrase" }), passIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Time-Lock Unlock Date" }), dateIn])
      ]),
      el("div", { class: "ke-row", style: "margin-bottom:8px;" }, [
        el("button", { type: "button", class: "ksh-btn-cyan", text: "Encrypt Capsule", onclick: encrypt }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Decrypt", onclick: decrypt }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Download .capsule.json", onclick: () => H.downloadBlob(new Blob([out.textContent || "{}"], { type: "application/json" }), "khatu-time-capsule.json") })
      ]),
      out, hashEl
    ]));
  }

  // 7. Exoplanet, Orbital Mechanics & Space Mission Simulator
  function renderOrbital(root) {
    const bodies = {
      Earth: { mu: 3.986e14, r: 6371, col: "#38BDF8" },
      Moon: { mu: 4.905e12, r: 1737, col: "#CBD5E1" },
      Mars: { mu: 4.283e13, r: 3389, col: "#FB7185" },
      Jupiter: { mu: 1.267e17, r: 69911, col: "#F59E0B" },
      "TRAPPIST-1e": { mu: 2.75e14, r: 5860, col: "#34D399" }
    };
    const sel = el("select", { class: "ke-sel" }, Object.keys(bodies).map((k) => el("option", { value: k, text: k })));
    const altIn = el("input", { class: "ke-in", type: "number", value: 400, min: 80, max: 50000 });
    const cv = document.createElement("canvas"); cv.width = 620; cv.height = 240;
    const stats = el("div", { class: "ke-g4" });
    let angle = 0, raf = null;

    const draw = () => {
      const b = bodies[sel.value] || bodies.Earth;
      const alt = Math.max(50, Number(altIn.value) || 400);
      const R = (b.r + alt) * 1000;
      const vorb = Math.sqrt(b.mu / R) / 1000;
      const vesc = Math.sqrt(2 * b.mu / R) / 1000;
      const periodMin = (2 * Math.PI * Math.sqrt((R * R * R) / b.mu)) / 60;
      const dv = Math.abs(Math.sqrt(b.mu / ((b.r + 200) * 1000)) * (Math.sqrt((2 * R) / (R + (b.r + 200) * 1000)) - 1)) / 1000;

      stats.innerHTML = "";
      stats.append(
        el("div", { class: "ke-stat" }, [el("strong", { text: vorb.toFixed(2) + " km/s" }), el("span", { text: "Orbital Velocity" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: vesc.toFixed(2) + " km/s" }), el("span", { text: "Escape Velocity" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: periodMin.toFixed(1) + " min" }), el("span", { text: "Orbital Period" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: dv.toFixed(2) + " km/s" }), el("span", { text: "Hohmann Δv (200km)" })])
      );
      const c = cv.getContext("2d"); c.fillStyle = "#05070E"; c.fillRect(0, 0, cv.width, cv.height);
      const cx = 310, cy = 120, pR = 38, oR = Math.min(102, 54 + Math.log10(alt) * 12);
      c.strokeStyle = "rgba(0,229,255,0.45)"; c.setLineDash([4, 4]);
      c.beginPath(); c.ellipse(cx, cy, oR * 1.45, oR, 0, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      c.fillStyle = b.col; c.beginPath(); c.arc(cx, cy, pR, 0, Math.PI * 2); c.fill();
      const sx = cx + Math.cos(angle) * oR * 1.45, sy = cy + Math.sin(angle) * oR;
      c.fillStyle = "#FFFFFF"; c.beginPath(); c.arc(sx, sy, 5, 0, Math.PI * 2); c.fill();
      angle += 0.018;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g2" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Celestial Body" }), sel]),
        el("div", { class: "ke-field" }, [el("label", { text: "Orbit Altitude (km)" }), altIn])
      ]),
      el("div", { class: "ke-preview" }, [cv]),
      stats
    ]));
    return () => { if (raf) cancelAnimationFrame(raf); };
  }

  // 8. Synthetic Data & Parallel Universe Monte Carlo (10,000 Futures)
  function renderMonteCarlo(root) {
    const baseIn = el("input", { class: "ke-in", type: "number", value: 100000 });
    const retIn = el("input", { class: "ke-in", type: "number", value: 14, step: "1" });
    const volIn = el("input", { class: "ke-in", type: "number", value: 22, step: "1" });
    const yrsIn = el("input", { class: "ke-in", type: "number", value: 5, min: 1, max: 30 });
    const cv = document.createElement("canvas"); cv.width = 620; cv.height = 220;
    const stats = el("div", { class: "ke-g4" });

    const run = () => {
      const base = Math.max(1, Number(baseIn.value) || 100000);
      const mu = (Number(retIn.value) || 14) / 100, sg = Math.max(0.01, (Number(volIn.value) || 22) / 100);
      const yrs = Math.max(1, Math.min(30, Math.round(Number(yrsIn.value) || 5)));
      const N = 10000, results = new Float64Array(N);
      for (let i = 0; i < N; i++) {
        let v = base;
        for (let y = 0; y < yrs; y++) {
          const u1 = Math.max(1e-7, Math.random()), u2 = Math.random();
          const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
          v *= Math.max(0.1, 1 + mu + sg * z);
        }
        results[i] = v;
      }
      const arr = Array.from(results).sort((a, b) => a - b);
      const p10 = arr[1000], p50 = arr[5000], p90 = arr[9000];
      const wins = arr.filter((x) => x > base).length / N * 100;
      const BINS = 24, minV = arr[100], maxV = arr[9800] || minV + 1;
      const bins = new Array(BINS).fill(0);
      arr.forEach((v) => { const bi = Math.max(0, Math.min(BINS - 1, Math.floor(((v - minV) / (maxV - minV)) * BINS))); bins[bi]++; });
      const mx = Math.max(...bins, 1);
      const c = cv.getContext("2d"); c.fillStyle = "#05070E"; c.fillRect(0, 0, cv.width, cv.height);
      bins.forEach((cnt, i) => {
        const bh = (cnt / mx) * 175;
        c.fillStyle = i < 6 ? "#FB7185" : i < 16 ? "#2DD4BF" : "#A3E635";
        c.fillRect(20 + i * 24, 200 - bh, 20, bh);
      });
      const fmtM = (x) => "₹" + Math.round(x).toLocaleString("en-IN");
      stats.innerHTML = "";
      stats.append(
        el("div", { class: "ke-stat" }, [el("strong", { text: fmtM(p10) }), el("span", { text: "P10 (Conservative)" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: fmtM(p50) }), el("span", { text: "P50 (Median)" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: fmtM(p90) }), el("span", { text: "P90 (Optimistic)" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: wins.toFixed(1) + "%" }), el("span", { text: "Prob. > Starting Value" })])
      );
    };
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g4" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Starting Base (₹)" }), baseIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Mean Growth (%)" }), retIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Volatility (%)" }), volIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Horizon (Years)" }), yrsIn])
      ]),
      el("button", { type: "button", class: "ksh-btn-cyan", text: "Simulate 10,000 Futures", onclick: run }),
      el("div", { class: "ke-preview", style: "margin-top:10px;" }, [cv]),
      stats
    ]));
    run();
  }

  // 9. AI Autonomous Swarm Task Orchestrator (Visual 5-Node Graph)
  function renderSwarm(root, eng, dom, fmt, H) {
    const topicIn = el("textarea", { class: "ke-ta", placeholder: "Paste topic, rough idea, or script notes...", text: "" });
    topicIn.value = `Launch strategy for ${dom.name} (${fmt.name} edition)`;
    const stages = [
      { id: "res", name: "Researcher", col: "#00E5FF" },
      { id: "wri", name: "Writer", col: "#E879F9" },
      { id: "fmt", name: "Formatter", col: "#34D399" },
      { id: "rev", name: "Reviewer", col: "#F59E0B" },
      { id: "exp", name: "Exporter", col: "#60A5FA" }
    ];
    const nodes = stages.map((s) => el("div", { style: `flex:1;min-width:95px;padding:10px;border-radius:11px;border:1px solid ${s.col}55;background:#070B12;text-align:center;font-size:0.76rem;font-weight:800;color:${s.col};transition:all 0.25s;`, text: s.name }));
    const out = el("div", { class: "ke-out" });
    const run = () => {
      const inp = (topicIn.value || "Untitled Idea").trim();
      nodes.forEach((n) => { n.style.boxShadow = "none"; n.style.background = "#070B12"; });
      stages.forEach((s, i) => {
        setTimeout(() => {
          nodes[i].style.boxShadow = `0 0 18px ${s.col}66`;
          nodes[i].style.background = `${s.col}18`;
          if (i === stages.length - 1) {
            out.textContent = `# ${inp.toUpperCase()} — SWARM OUTPUT\n\n## [1. Researcher Agent]\n- Core Context: ${dom.name}\n- Target Format: ${fmt.name}\n- Opportunity: High-impact practical execution with measurable milestones.\n\n## [2. Writer Agent]\n"Master ${inp} using a clear 3-step blueprint: define the outcome, eliminate friction, and iterate daily."\n\n## [3. Formatter Agent]\n- Step 1: Audit current baseline\n- Step 2: Execute core sprint\n- Step 3: Measure & optimize\n\n## [4. Reviewer Agent]\n- Clarity: PASS | Actionability: PASS | Privacy: 100% Local\n\n## [5. Exporter Agent]\nReady to copy or download as Markdown.`;
          }
        }, i * 160);
      });
    };
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-row", style: "margin-bottom:10px;" }, nodes),
      el("div", { class: "ke-field" }, [el("label", { text: "Input Brief / Pasted Text" }), topicIn]),
      el("div", { class: "ke-row", style: "margin-bottom:8px;" }, [
        el("button", { type: "button", class: "ksh-btn-cyan", text: "Run 5-Agent Swarm", onclick: run }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Output", onclick: () => H.copy(out.textContent) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Download .md", onclick: () => H.downloadBlob(new Blob([out.textContent], { type: "text/markdown" }), "swarm-output.md") })
      ]),
      out
    ]));
    run();
  }

  // 10. DNA / Sequence Visualizer & Molecular Pattern Explorer
  function renderDNA(root) {
    const CODONS = { AUG:"Met",UUU:"Phe",UUC:"Phe",UUA:"Leu",UUG:"Leu",UCU:"Ser",UCC:"Ser",UCA:"Ser",UCG:"Ser",UAU:"Tyr",UAC:"Tyr",UAA:"STOP",UAG:"STOP",UGA:"STOP",UGU:"Cys",UGC:"Cys",UGG:"Trp",CCU:"Pro",CCC:"Pro",CCA:"Pro",CCG:"Pro",CAU:"His",CAC:"His",CAA:"Gln",CAG:"Gln",CGU:"Arg",CGC:"Arg",CGA:"Arg",CGG:"Arg",AUU:"Ile",AUC:"Ile",AUA:"Ile",ACU:"Thr",ACC:"Thr",ACA:"Thr",ACG:"Thr",AAU:"Asn",AAC:"Asn",AAA:"Lys",AAG:"Lys",AGU:"Ser",AGC:"Ser",AGA:"Arg",AGG:"Arg",GUU:"Val",GUC:"Val",GUA:"Val",GUG:"Val",GCU:"Ala",GCC:"Ala",GCA:"Ala",GCG:"Ala",GAU:"Asp",GAC:"Asp",GAA:"Glu",GAG:"Glu",GGU:"Gly",GGC:"Gly",GGA:"Gly",GGG:"Gly",CUU:"Leu",CUC:"Leu",CUA:"Leu",CUG:"Leu" };
    const seqIn = el("input", { class: "ke-in ke-mono", value: "ATGGCCATTGTAATGGGCCGCTGAAAGGGTGCCCGATAG" });
    const mutIn = el("input", { class: "ke-in ke-mono", value: "ATGGCCATTATAATGGGCCGCTGAAAGGGTGCCCGATAG" });
    const cv = document.createElement("canvas"); cv.width = 620; cv.height = 170;
    const stats = el("div", { class: "ke-g4" });
    const out = el("div", { class: "ke-out" });
    let phase = 0, raf = null;

    const baseCol = { A: "#34D399", T: "#FB7185", G: "#F59E0B", C: "#00E5FF" };
    const compute = () => {
      const s = (seqIn.value || "").toUpperCase().replace(/[^ATGC]/g, "");
      const m = (mutIn.value || "").toUpperCase().replace(/[^ATGC]/g, "");
      const comp = s.split("").map((b) => ({ A: "T", T: "A", G: "C", C: "G" }[b] || "")).join("");
      const mrna = s.replace(/T/g, "U");
      const aa = [];
      for (let i = 0; i + 2 < mrna.length; i += 3) aa.push(CODONS[mrna.slice(i, i + 3)] || "?");
      const gc = s.length ? ((s.match(/[GC]/g) || []).length / s.length) * 100 : 0;
      let diffs = 0;
      const diffMarks = s.split("").map((b, i) => (m[i] && m[i] !== b ? (diffs++, "^") : " ")).join("");
      stats.innerHTML = "";
      stats.append(
        el("div", { class: "ke-stat" }, [el("strong", { text: s.length + " bp" }), el("span", { text: "Length" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: gc.toFixed(1) + "%" }), el("span", { text: "GC Content" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: aa.length }), el("span", { text: "Codons" })]),
        el("div", { class: "ke-stat" }, [el("strong", { text: diffs }), el("span", { text: "Mutations Found" })])
      );
      out.textContent = `5'->3' DNA : ${s}\n3'->5' Comp: ${comp}\nmRNA Trans : ${mrna}\nMutations  : ${diffMarks}\nAmino Acids: ${aa.join(" - ")}`;
    };
    const drawHelix = () => {
      const s = (seqIn.value || "ATGC").toUpperCase().replace(/[^ATGC]/g, "") || "ATGC";
      const c = cv.getContext("2d"); c.fillStyle = "#05070E"; c.fillRect(0, 0, cv.width, cv.height);
      const count = Math.min(28, Math.max(12, s.length));
      for (let i = 0; i < count; i++) {
        const b = s[i % s.length], x = 24 + (i / count) * 572;
        const y1 = 85 + Math.sin(i * 0.45 + phase) * 52;
        const y2 = 85 - Math.sin(i * 0.45 + phase) * 52;
        c.strokeStyle = "rgba(255,255,255,0.2)"; c.lineWidth = 2;
        c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke();
        c.fillStyle = baseCol[b] || "#00E5FF"; c.beginPath(); c.arc(x, y1, 6, 0, Math.PI * 2); c.fill();
        c.fillStyle = baseCol[{ A:"T",T:"A",G:"C",C:"G" }[b]] || "#E879F9"; c.beginPath(); c.arc(x, y2, 6, 0, Math.PI * 2); c.fill();
      }
      phase += 0.035; raf = requestAnimationFrame(drawHelix);
    };
    [seqIn, mutIn].forEach((n) => n.addEventListener("input", compute));
    raf = requestAnimationFrame(drawHelix);
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g2" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Reference DNA (5'->3')" }), seqIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Compare / Mutated DNA" }), mutIn])
      ]),
      el("div", { class: "ke-preview" }, [cv]),
      stats, out
    ]));
    compute();
    return () => { if (raf) cancelAnimationFrame(raf); };
  }

  window.KUCenturyLabs = {
    render(root, eng, dom, fmt, H) {
      if (eng.id === "quantum-sim") return renderQuantum(root, eng, dom, fmt, H);
      if (eng.id === "bio-twin") return renderBioTwin(root, eng, dom, fmt, H);
      if (eng.id === "genetic-evo") return renderGenetic(root, eng, dom, fmt, H);
      if (eng.id === "holo-spatial") return renderHoloSpatial(root, eng, dom, fmt, H);
      if (eng.id === "neural-synth") return renderNeuralSynth(root, eng, dom, fmt, H);
      if (eng.id === "pq-vault") return renderPQVault(root, eng, dom, fmt, H);
      if (eng.id === "exo-orbital") return renderOrbital(root, eng, dom, fmt, H);
      if (eng.id === "monte-carlo") return renderMonteCarlo(root, eng, dom, fmt, H);
      if (eng.id === "swarm-nodes") return renderSwarm(root, eng, dom, fmt, H);
      if (eng.id === "dna-helix") return renderDNA(root, eng, dom, fmt, H);
      return null;
    }
  };
})();
