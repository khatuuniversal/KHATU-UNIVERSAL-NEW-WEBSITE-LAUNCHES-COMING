/* KHATU UNIVERSAL — Combinatorial Matrix Engine (Hydrates 50,000+ Unique Client-Side Tools from 23 KB Seeds) */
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

  function inr(x) { return "₹" + (isFinite(x) ? Number(x).toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "0"); }

  function drawAudioTone(hz, wave) {
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      const ctx = new C(), osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = wave || "sine"; osc.frequency.value = Math.max(40, Math.min(12000, Number(hz) || 440));
      g.gain.value = 0.08; osc.connect(g); g.connect(ctx.destination); osc.start();
      return () => { try { osc.stop(); ctx.close(); } catch (_) {} };
    } catch (_) { return null; }
  }

  function renderExam(root, eng, dom, fmt, H) {
    const qIn = el("input", { class: "ke-in", type: "number", value: 100 });
    const mIn = el("input", { class: "ke-in", type: "number", value: 90 });
    const corrIn = el("input", { class: "ke-in", type: "number", value: 72 });
    const wrongIn = el("input", { class: "ke-in", type: "number", value: 18 });
    const penIn = el("input", { class: "ke-in", type: "number", value: 0.25, step: "0.05" });
    const stats = el("div", { class: "ke-g4", style: "margin-top:10px;" });
    const barA = el("div", { class: "ke-bar-a" }), barB = el("div", { class: "ke-bar-b" });
    const calc = () => {
      const q = Math.max(1, Number(qIn.value) || 100), mins = Math.max(1, Number(mIn.value) || 90);
      const c = Math.max(0, Number(corrIn.value) || 0), w = Math.max(0, Number(wrongIn.value) || 0);
      const pen = Math.max(0, Number(penIn.value) || 0);
      const secQ = (mins * 60) / q, net = c - w * pen, acc = (c + w) > 0 ? (c / (c + w)) * 100 : 0;
      const pct = Math.max(0, Math.min(100, (c / Math.max(1, c + w)) * 100));
      barA.style.width = pct.toFixed(1) + "%"; barB.style.width = (100 - pct).toFixed(1) + "%";
      stats.innerHTML = "";
      stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: secQ.toFixed(1) + "s" }), el("span", { text: "Sec / Question" })]));
      stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: net.toFixed(2) }), el("span", { text: "Net Score" })]));
      stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: acc.toFixed(1) + "%" }), el("span", { text: "Accuracy" })]));
      stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: Math.max(0, q - c - w) }), el("span", { text: "Skipped" })]));
    };
    [qIn, mIn, corrIn, wrongIn, penIn].forEach((n) => n.addEventListener("input", calc));
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g3" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Total Questions" }), qIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Exam Minutes" }), mIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Negative Penalty" }), penIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Correct Answers" }), corrIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Wrong Answers" }), wrongIn])
      ]),
      el("div", { class: "ke-bar" }, [barA, barB]),
      stats,
      el("p", { class: "ke-note", text: `Adaptive simulator tuned for ${dom.name} (${fmt.name} mode).` })
    ]));
    calc();
  }

  function renderVisual(root, eng, dom, fmt) {
    const c = document.createElement("canvas"); c.width = 640; c.height = 290;
    let raf = null, t = 0;
    const param = el("input", { type: "range", min: 1, max: 12, value: 4, style: "width:100%;" });
    const modeLabel = el("span", { class: "ke-badge", text: eng.name + " · " + dom.name });
    const arr = Array.from({ length: 24 }, (_, i) => Math.floor(20 + ((i * 37) % 210)));
    let si = 0, sj = 0;
    const pts = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
    const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];

    const loop = () => {
      const ctx = c.getContext("2d"); ctx.fillStyle = "#05070E"; ctx.fillRect(0, 0, c.width, c.height);
      const p = Number(param.value);
      if (eng.id === "sort-viz") {
        if (si < arr.length) {
          if (arr[sj] > arr[sj + 1]) { const tmp = arr[sj]; arr[sj] = arr[sj + 1]; arr[sj + 1] = tmp; }
          sj++; if (sj >= arr.length - si - 1) { sj = 0; si++; }
        }
        arr.forEach((v, idx) => {
          ctx.fillStyle = idx === sj ? "#F59E0B" : eng.color;
          ctx.fillRect(28 + idx * 24, 260 - v, 18, v);
        });
      } else if (eng.id === "orbit-3d") {
        const proj = pts.map(([x,y,z]) => {
          const x1 = x*Math.cos(t)-z*Math.sin(t), z1 = x*Math.sin(t)+z*Math.cos(t);
          const y2 = y*Math.cos(t*0.7)-z1*Math.sin(t*0.7), z2 = y*Math.sin(t*0.7)+z1*Math.cos(t*0.7);
          const sc = (190 + p * 8) / (z2 + 4); return [320 + x1*sc, 145 + y2*sc];
        });
        ctx.strokeStyle = eng.color; ctx.lineWidth = 2.4;
        edges.forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(proj[i][0], proj[i][1]); ctx.lineTo(proj[j][0], proj[j][1]); ctx.stroke(); });
        t += 0.02;
      } else if (eng.id === "graph-2d") {
        ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.beginPath(); ctx.moveTo(0, 220); ctx.lineTo(640, 220); ctx.moveTo(320, 0); ctx.lineTo(320, 290); ctx.stroke();
        ctx.strokeStyle = eng.color; ctx.lineWidth = 2.6; ctx.beginPath();
        for (let px = 0; px < 640; px++) {
          const x = (px - 320) / 35, y = 220 - (p * 0.14 * x * x) * 28;
          if (px === 0) ctx.moveTo(px, y); else ctx.lineTo(px, y);
        }
        ctx.stroke();
      } else {
        ctx.strokeStyle = eng.color; ctx.lineWidth = 2.8; ctx.beginPath();
        for (let x = 0; x < 640; x++) {
          const y = 145 + Math.sin(x * 0.015 * p + t) * (65 + p * 3);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        t += 0.08;
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-row", style: "margin-bottom:8px;justify-content:space-between;" }, [modeLabel, el("span", { class: "ke-note", text: fmt.name })]),
      el("div", { class: "ke-preview" }, [c]),
      el("div", { class: "ke-field", style: "margin-top:10px;" }, [el("label", { text: "Simulation Speed / Amplitude / Scale" }), param])
    ]));
    return () => cancelAnimationFrame(raf);
  }

  function renderTutor(root, eng, dom, fmt, H) {
    const topicIn = el("input", { class: "ke-in", value: dom.name + " — Core Concepts" });
    const out = el("div", { class: "ke-out", style: "min-height:175px;margin-top:10px;" });
    const build = () => {
      const tp = topicIn.value.trim() || dom.name;
      const langNote = fmt.id === "hi" ? "Language: Simple Hindi (Devanagari/clear terms)" : fmt.id === "hing" ? "Language: Friendly Hinglish (Hindi + English mix)" : `Output Mode: ${fmt.name}`;
      out.textContent = [
        `${eng.name.toUpperCase()} — ${dom.name.toUpperCase()}`,
        langNote,
        "----------------------------------------------",
        `1. HOOK / CORE IDEA: Why "${tp}" matters right now.`,
        `2. BREAKDOWN (3 STEPS):`,
        `   - Concept Foundation: Define ${tp} in 1 clear sentence.`,
        `   - Practical Formula / Example: Walk through a real ${dom.name} case.`,
        `   - Common Mistake to Avoid: Watch edge cases & units/timing.`,
        `3. ACTION PROMPT: Turn this into a ready ${fmt.name} deliverable for ${dom.name}.`,
        `4. QUICK RECALL CHECK: Explain "${tp}" aloud in 20 seconds without notes.`
      ].join("\n");
    };
    topicIn.addEventListener("input", build); build();
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-field" }, [el("label", { text: "Custom Topic / Chapter / Paragraph" }), topicIn]),
      el("div", { class: "ke-row" }, [
        el("button", { type: "button", class: "ksh-btn-cyan", text: "AI Auto-Generate", onclick: () => { topicIn.value = dom.name + " — High-Yield Sprint #" + (Math.floor(Math.random()*90)+10); build(); H.toast("Fresh blueprint generated!"); } }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Output", onclick: () => H.copy(out.textContent) }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Download .txt", onclick: () => H.downloadBlob(new Blob([out.textContent], { type: "text/plain" }), `${eng.id}-${dom.id}.txt`) })
      ]),
      out
    ]));
  }

  function renderBizOrCalc(root, eng, dom, fmt, H) {
    const a = el("input", { class: "ke-in", type: "number", value: 10000 });
    const b = el("input", { class: "ke-in", type: "number", value: 18 });
    const c = el("input", { class: "ke-in", type: "number", value: 12 });
    const stats = el("div", { class: "ke-g3", style: "margin-top:10px;" });
    const barA = el("div", { class: "ke-bar-a" }), barB = el("div", { class: "ke-bar-b" });
    const calc = () => {
      const x = Math.max(0, Number(a.value) || 0), y = Number(b.value) || 0, z = Math.max(1, Number(c.value) || 1);
      stats.innerHTML = "";
      if (eng.id === "emi-sim") {
        const mr = y / 1200, emi = mr === 0 ? x / z : x * mr * Math.pow(1 + mr, z) / (Math.pow(1 + mr, z) - 1), tot = emi * z;
        barA.style.width = ((x / Math.max(1, tot)) * 100).toFixed(1) + "%"; barB.style.width = (100 - (x / Math.max(1, tot)) * 100).toFixed(1) + "%";
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(emi) }), el("span", { text: "Monthly EMI" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(tot - x) }), el("span", { text: "Total Interest" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(tot) }), el("span", { text: "Total Payable" })]));
      } else if (eng.id === "sip-sim") {
        const i = y / 1200, n = z * 12, fv = i === 0 ? x * n : x * ((Math.pow(1 + i, n) - 1) / i) * (1 + i), inv = x * n;
        barA.style.width = ((inv / Math.max(1, fv)) * 100).toFixed(1) + "%"; barB.style.width = (100 - (inv / Math.max(1, fv)) * 100).toFixed(1) + "%";
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(inv) }), el("span", { text: "Invested" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(fv - inv) }), el("span", { text: "Wealth Gain" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(fv) }), el("span", { text: "Future Value" })]));
      } else if (eng.id === "circuit-lab") {
        const r = y || 1, i = x / r;
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: i.toFixed(2) + " A" }), el("span", { text: "Current (I = V/R)" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: (x * i).toFixed(2) + " W" }), el("span", { text: "Power (P = VI)" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: r + " Ω" }), el("span", { text: "Resistance" })]));
      } else {
        const gst = (x * y) / 100, tot = x + gst;
        barA.style.width = ((x / Math.max(1, tot)) * 100).toFixed(1) + "%"; barB.style.width = (100 - (x / Math.max(1, tot)) * 100).toFixed(1) + "%";
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(x) }), el("span", { text: "Base / Cost" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(gst) }), el("span", { text: "Tax / Margin (" + y + "%)" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: inr(tot) }), el("span", { text: "Final Total" })]));
      }
    };
    [a, b, c].forEach((n) => n.addEventListener("input", calc)); calc();
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g3" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Base / Amount / Voltage" }), a]),
        el("div", { class: "ke-field" }, [el("label", { text: "Rate % / Margin % / Ohms" }), b]),
        el("div", { class: "ke-field" }, [el("label", { text: "Tenure / Units / Multiplier" }), c])
      ]),
      el("div", { class: "ke-bar" }, [barA, barB]),
      stats,
      el("p", { class: "ke-note", text: `Configured for ${dom.name} · Format: ${fmt.name}` })
    ]));
  }

  function renderConv(root, eng, dom) {
    const units = eng.id === "land-india"
      ? { sqft: 0.092903, sqm: 1, gaj: 0.836127, acre: 4046.856, hectare: 10000, bigha: 2529.285, biswa: 126.46, katha: 126.44 }
      : eng.id === "wt-conv" ? { g: 0.001, kg: 1, tola: 0.0116638, lb: 0.453592, oz: 0.0283495, tonne: 1000 }
      : eng.id === "vol-conv" ? { mL: 0.001, L: 1, cup: 0.236588, gal_us: 3.78541, m3: 1000 }
      : { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, mi: 1609.344 };
    const keys = Object.keys(units);
    const val = el("input", { class: "ke-in", type: "number", value: 1 });
    const from = el("select", { class: "ke-sel" }, keys.map((k) => el("option", { value: k, text: k })));
    const grid = el("div", { class: "ke-g4", style: "margin-top:10px;" });
    const calc = () => {
      const base = (Number(val.value) || 0) * units[from.value];
      grid.innerHTML = "";
      keys.forEach((k) => grid.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: Number((base / units[k]).toFixed(4)).toString() }), el("span", { text: k })])));
    };
    val.addEventListener("input", calc); from.addEventListener("change", calc); calc();
    root.appendChild(el("div", { class: "ke-panel" }, [
      el("div", { class: "ke-g2" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Input Value" }), val]),
        el("div", { class: "ke-field" }, [el("label", { text: "Unit" }), from])
      ]),
      grid,
      el("p", { class: "ke-note", text: `Live conversion matrix for ${dom.name}.` })
    ]));
  }

  function renderDevOrSec(root, eng, dom, fmt, H) {
    const ta = el("textarea", { class: "ke-ta ke-mono", value: eng.id === "json-lab" ? JSON.stringify({ engine: eng.id, domain: dom.name, format: fmt.name, live: true }, null, 2) : `Sample payload for ${dom.name} (${fmt.name})` });
    const out = el("div", { class: "ke-out", style: "margin-top:10px;" });
    const run = async () => {
      if (eng.id === "json-lab") { try { out.textContent = JSON.stringify(JSON.parse(ta.value), null, 2); } catch (e) { out.textContent = "JSON Error: " + e.message; } }
      else if (eng.id === "hash-lab" || eng.id === "sha-check") {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ta.value));
        out.textContent = "SHA-256:\n" + Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      } else if (eng.id === "base64-lab") { out.textContent = btoa(unescape(encodeURIComponent(ta.value))); }
      else if (eng.id === "pw-lab") {
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
        const r = new Uint32Array(18); crypto.getRandomValues(r);
        out.textContent = Array.from(r, (x) => chars[x % chars.length]).join("");
      } else if (eng.id === "scam-guard") {
        const t = ta.value.toLowerCase(), hits = [];
        if (/otp|pin|password|kyc/.test(t)) hits.push("Sensitive credential request");
        if (/urgent|blocked|prize|http:\/\//.test(t)) hits.push("Phishing pressure / insecure URL");
        out.textContent = `Risk Score: ${Math.min(100, hits.length * 40)}/100\n` + (hits.join("\n") || "Clean heuristic scan.");
      } else {
        out.textContent = `https://wa.me/919876543210?text=${encodeURIComponent(ta.value)}`;
      }
    };
    ta.addEventListener("input", run); run();
    root.appendChild(el("div", { class: "ke-panel" }, [ta, el("div", { class: "ke-row", style: "margin-top:8px;" }, [el("button", { type: "button", class: "ksh-btn-cyan", text: "Run / Regenerate", onclick: run }), el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Output", onclick: () => H.copy(out.textContent) })]), out]));
  }

  function renderAudioOrBrain(root, eng, dom, fmt, H) {
    if (eng.id === "react-test") {
      const box = el("button", { type: "button", class: "ksh-btn-cyan", style: "width:100%;height:120px;font-size:1.1rem;", text: "Tap Start — Wait for Green!" });
      let state = "idle", t0 = 0, tm = null;
      box.addEventListener("click", () => {
        if (state === "idle") {
          state = "wait"; box.style.background = "#F59E0B"; box.textContent = "Wait...";
          tm = setTimeout(() => { state = "go"; t0 = performance.now(); box.style.background = "#22C55E"; box.textContent = "TAP NOW!"; }, 900 + Math.random() * 1800);
        } else if (state === "go") {
          const ms = Math.round(performance.now() - t0); state = "idle"; box.style.background = ""; box.textContent = ms + " ms! Tap to retry.";
        } else { clearTimeout(tm); state = "idle"; box.style.background = ""; box.textContent = "Too soon! Tap to retry."; }
      });
      root.appendChild(el("div", { class: "ke-panel" }, [box]));
      return () => clearTimeout(tm);
    }
    if (eng.id === "tone-hz") {
      const hz = el("input", { class: "ke-in", type: "number", value: 440 });
      let stopFn = null;
      root.appendChild(el("div", { class: "ke-panel" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Frequency (Hz)" }), hz]),
        el("div", { class: "ke-row" }, [
          el("button", { type: "button", class: "ksh-btn-cyan", text: "Play Tone", onclick: () => { if (stopFn) stopFn(); stopFn = drawAudioTone(hz.value, "sine"); } }),
          el("button", { type: "button", class: "ksh-btn-danger", text: "Stop", onclick: () => { if (stopFn) stopFn(); stopFn = null; } })
        ])
      ]));
      return () => { if (stopFn) stopFn(); };
    }
    let sec = 1500, iv = null;
    const face = el("div", { class: "ke-timer", text: "25:00" });
    const draw = () => { face.textContent = String(Math.floor(sec/60)).padStart(2,"0") + ":" + String(sec%60).padStart(2,"0"); };
    const stop = () => { clearInterval(iv); iv = null; };
    root.appendChild(el("div", { class: "ke-panel" }, [
      face,
      el("div", { class: "ke-row", style: "justify-content:center;" }, [
        el("button", { type: "button", class: "ksh-btn-cyan", text: "Start", onclick: () => { if (!iv) iv = setInterval(() => { sec = Math.max(0, sec - 1); draw(); if (!sec) stop(); }, 1000); } }),
        el("button", { type: "button", class: "ksh-btn-ghost", text: "Pause", onclick: stop }),
        el("button", { type: "button", class: "ksh-btn-danger", text: "Reset", onclick: () => { stop(); sec = 1500; draw(); } })
      ]),
      el("p", { class: "ke-note", text: `Brain/focus drill tailored for ${dom.name} (${fmt.name}).` })
    ]));
    return stop;
  }

  window.KUMatrixEngine = {
    hydrate(root, eng, dom, fmt, H) {
      let cleanup = null;
      if (eng.kind === "exam") cleanup = renderExam(root, eng, dom, fmt, H);
      else if (eng.kind === "visual") cleanup = renderVisual(root, eng, dom, fmt, H);
      else if (eng.kind === "biz" || eng.kind === "calc") cleanup = renderBizOrCalc(root, eng, dom, fmt, H);
      else if (eng.kind === "conv") cleanup = renderConv(root, eng, dom, fmt, H);
      else if (eng.kind === "dev" || eng.kind === "sec") cleanup = renderDevOrSec(root, eng, dom, fmt, H);
      else if (eng.kind === "century" && window.KUCenturyLabs) cleanup = window.KUCenturyLabs.render(root, eng, dom, fmt, H);
      else if (eng.kind === "audio" || eng.kind === "brain") cleanup = renderAudioOrBrain(root, eng, dom, fmt, H);
      else cleanup = renderTutor(root, eng, dom, fmt, H);

      // Attach real free in-browser Video & Sound Studio (with AI Edit) inside Universe media/video/audio tools
      let vidCleanup = null;
      const toolBlob = `${eng.id || ""} ${eng.name || ""} ${dom.name || ""} ${fmt.name || ""}`;
      if (eng.kind === "audio" || /video|reel|short|storyboard|cartoon|animat|trailer|cinema|film|music|voice|podcast/i.test(toolBlob)) {
        const vSlot = document.createElement("div");
        vSlot.style.marginBottom = "14px";
        root.prepend(vSlot);
        const mountVid = () => {
          if (window.KUVideoStudio && typeof window.KUVideoStudio.mount === "function") {
            vidCleanup = window.KUVideoStudio.mount(vSlot, { title: `${eng.name} · ${dom.name}`, script: eng.desc || "" });
          }
        };
        if (window.KUVideoStudio && window.KUVideoStudio.applyAiEditCommand) mountVid();
        else {
          const vs = document.createElement("script");
          vs.src = "/core/videoStudioEngine.js?v=3";
          vs.onload = mountVid;
          document.head.appendChild(vs);
        }
      }

      // Attach universal AI Auto-Generate + Dedicated Per-Tool AI Agent!
      const accent = (H && H.accent) || eng.color;
      let agentCleanup = null;
      if (window.KUServiceAgent && typeof window.KUServiceAgent.attach === "function") {
        agentCleanup = window.KUServiceAgent.attach(root, {
          slug: `${eng.id}-${dom.id}-${fmt.id}`,
          engineId: eng.id,
          name: `${eng.name} · ${dom.name}`,
          desc: eng.desc,
          categoryId: eng.sectorId || "cat-10",
          category: eng.sector,
          engine: eng.kind
        }, H, accent);
      }
      return () => {
        if (typeof cleanup === "function") try { cleanup(); } catch (_) {}
        if (typeof vidCleanup === "function") try { vidCleanup(); } catch (_) {}
        if (typeof agentCleanup === "function") try { agentCleanup(); } catch (_) {}
      };
    }
  };
})();
