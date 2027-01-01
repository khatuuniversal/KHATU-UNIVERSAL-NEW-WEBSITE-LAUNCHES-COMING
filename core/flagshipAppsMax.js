/* KHATU UNIVERSAL — Flagship Top 6 Softwares MAX Studio Suite
 * Lazy-loaded inside unlocked /software/<slug> workspaces.
 * Upgrades every single one of the Top 6 Softwares to match its exact name at MAX capability.
 * Zero external API keys required · 100% client-side safe execution.
 */
(function () {
  "use strict";

  const el = (tag, attrs, kids) => {
    const n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (k === "class") n.className = attrs[k];
        else if (k === "text") n.textContent = attrs[k];
        else if (k === "style") n.setAttribute("style", attrs[k]);
        else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== false && attrs[k] !== undefined) n.setAttribute(k, String(attrs[k]));
      });
    }
    if (Array.isArray(kids)) {
      const appendKid = (c) => {
        if (c === null || c === undefined || c === false || c === true) return;
        if (Array.isArray(c)) { c.forEach(appendKid); return; }
        n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      };
      kids.forEach(appendKid);
    }
    return n;
  };

  function copy(txt, toastFn) {
    const s = String(txt || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(() => toastFn && toastFn("Copied!")).catch(() => toastFn && toastFn("Copy failed."));
    } else {
      const ta = document.createElement("textarea");
      ta.value = s;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toastFn && toastFn("Copied!"); } catch (_) {}
      ta.remove();
    }
  }

  function saveFile(name, content, mime) {
    const blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1600);
  }

  function readLS(k, fb) {
    try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? fb : v; } catch (_) { return fb; }
  }
  const _lsTimers = Object.create(null);
  function writeLS(k, v) {
    clearTimeout(_lsTimers[k]);
    _lsTimers[k] = setTimeout(() => {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
    }, 240);
  }

  function injectMaxCss() {
    if (document.getElementById("ku-sw-max-css")) return;
    const st = document.createElement("style");
    st.id = "ku-sw-max-css";
    st.textContent = `
      .ku-max-wrap{display:flex;flex-direction:column;gap:14px;color:#0F172A;}
      .ku-max-tabs{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:8px;border-bottom:1.5px solid #CBD5E1;}
      .ku-max-tab{background:#F1F5F9;color:#1E293B;border:1px solid #CBD5E1;border-radius:9px;padding:7px 13px;font-size:0.79rem;font-weight:700;cursor:pointer;}
      .ku-max-tab:hover{background:#E0F2FE;border-color:#0284C7;color:#0369A1;}
      .ku-max-tab.active{background:#0284C7;color:#FFFFFF;border-color:#0284C7;}
      .ku-max-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;}
      .ku-max-card{background:#F8FAFC;border:1.5px solid #CBD5E1;border-radius:12px;padding:12px;color:#1E293B;font-size:0.81rem;}
      .ku-max-card strong{display:block;font-size:1.05rem;color:#0F172A;margin-top:2px;}
      .ku-max-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
      .ku-max-in,.ku-max-ta,.ku-max-sel{background:#FFFFFF;color:#0F172A;border:1.5px solid #94A3B8;border-radius:9px;padding:8px 10px;font-size:0.83rem;font-family:inherit;}
      .ku-max-ta{width:100%;box-sizing:border-box;resize:vertical;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;}
      .ku-max-out{background:#F8FAFC;color:#0F172A;border:1.5px solid #CBD5E1;border-radius:10px;padding:12px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:0.79rem;white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto;}
      .ku-max-paper{background:#FFFFFF;color:#0F172A;border-radius:10px;padding:24px;border:1.5px solid #CBD5E1;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;font-size:0.84rem;box-shadow:0 4px 16px rgba(15,23,42,0.08);}
      .ku-max-paper table{width:100%;border-collapse:collapse;margin:10px 0;}
      .ku-max-paper th,.ku-max-paper td{border:1px solid #CBD5E1;padding:6px 8px;text-align:left;font-size:0.8rem;}
      .ku-max-paper th{background:#F1F5F9;}
      .ku-max-bar{height:10px;background:#E2E8F0;border-radius:999px;overflow:hidden;}
      .ku-max-bar>i{display:block;height:100%;background:linear-gradient(90deg,#16A34A,#0284C7);transition:width .2s ease;}
      .ku-max-shot{display:grid;grid-template-columns:1fr;gap:6px;background:#F8FAFC;border:1.5px solid #CBD5E1;border-radius:12px;padding:11px;}
      .ku-max-tele{background:#FFFFFF;color:#0F172A;border:2px solid #0284C7;border-radius:12px;padding:18px;height:220px;overflow:hidden;position:relative;font-size:1.35rem;line-height:1.65;text-align:center;}
      .ku-max-diff-add{color:#166534;background:#DCFCE7;padding:1px 4px;display:block;}
      .ku-max-diff-rem{color:#991B1B;background:#FEE2E2;padding:1px 4px;display:block;}
      .ku-max-diff-eq{color:#475569;padding:1px 4px;display:block;}
      .ku-max-safe{position:relative;width:190px;height:338px;border-radius:18px;background:linear-gradient(160deg,#E0F2FE,#F8FAFC);border:3px solid #0F172A;overflow:hidden;flex-shrink:0;}
      .ku-max-safe-ui{position:absolute;inset:0;pointer-events:none;border-top:46px solid rgba(239,68,68,0.18);border-bottom:78px solid rgba(239,68,68,0.18);border-right:42px solid rgba(239,68,68,0.18);}
      @media print{
        body *{visibility:hidden !important;}
        #ku-max-print-area,#ku-max-print-area *{visibility:visible !important;}
        #ku-max-print-area{position:fixed !important;left:0;top:0;width:100%;background:#FFFFFF !important;color:#000000 !important;box-shadow:none !important;border:0 !important;padding:20px !important;}
      }
    `;
    document.head.appendChild(st);
  }

  function makeTabs(items, extraCleanup) {
    const wrap = el("div", { class: "ku-max-wrap" });
    const bar = el("div", { class: "ku-max-tabs" });
    const body = el("div", {});
    const btns = [];
    const runCleanup = () => {
      if (typeof extraCleanup === "function") {
        try { extraCleanup(); } catch (_) {}
      }
    };
    const show = (id) => {
      runCleanup();
      btns.forEach((b) => b.btn.classList.toggle("active", b.id === id));
      body.innerHTML = "";
      const hit = items.find((x) => x.id === id);
      if (hit) body.appendChild(hit.render());
    };
    items.forEach((it) => {
      const btn = el("button", { type: "button", class: "ku-max-tab", text: it.label, onclick: () => show(it.id) });
      btns.push({ id: it.id, btn });
      bar.appendChild(btn);
    });
    wrap.append(bar, body);
    wrap._kuCleanup = runCleanup;
    if (items.length) show(items[0].id);
    return wrap;
  }

  // Indian number-to-words helper (Invoice studio)
  function numToWordsINR(num) {
    const n = Math.round(Math.max(0, Number(num) || 0));
    if (n === 0) return "Zero Rupees Only";
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const two = (x) => (x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? " " + ones[x % 10] : ""));
    const three = (x) => (x >= 100 ? ones[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " + two(x % 100) : "") : two(x));
    const parts = [];
    const cr = Math.floor(n / 10000000);
    const lk = Math.floor((n % 10000000) / 100000);
    const th = Math.floor((n % 100000) / 1000);
    const rem = n % 1000;
    if (cr) parts.push(two(cr) + " Crore");
    if (lk) parts.push(two(lk) + " Lakh");
    if (th) parts.push(two(th) + " Thousand");
    if (rem) parts.push(three(rem));
    return parts.join(" ") + " Rupees Only";
  }

  function fmtSrtTime(sec) {
    const s = Math.max(0, Number(sec) || 0);
    const hh = String(Math.floor(s / 3600)).padStart(2, "0");
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const ss = String(Math.floor(s % 60)).padStart(2, "0");
    const ms = String(Math.round((s - Math.floor(s)) * 1000)).padStart(3, "0");
    return `${hh}:${mm}:${ss},${ms}`;
  }

  /* ================= 1. AI VIDEO STUDIO LITE (MAX) ================= */
  function buildVideoStudioMax(toast) {
    const SKEY = "ku_max_video_shots_v1";
    let shots = readLS(SKEY, [
      { dur: 3, type: "Hook Close-Up", line: "Stop scrolling — ye ek trick aapka kaam 5x fast karegi!", cam: "Fast Zoom-In + Bold Caption" },
      { dur: 6, type: "Demo Shot", line: "Step 1: Apna idea enter karo aur instant blueprint banao.", cam: "Over-Shoulder B-Roll" },
      { dur: 5, type: "Proof / Before-After", line: "Dekho pehle aur ab mein kitna fark aaya.", cam: "Split-Screen Wipe" },
      { dur: 4, type: "CTA End-Card", line: "Save karo aur apne creator dost ko bhejo!", cam: "Static + Pulse Arrow" }
    ]);

    return makeTabs([
      {
        id: "shots",
        label: "Shot-List & SRT Exporter",
        render: () => {
          const box = el("div", { class: "ku-max-wrap" });
          const list = el("div", { class: "ku-max-wrap" });
          const stat = el("div", { style: "font-size:0.8rem;color:#0369A1;font-weight:700;" });
          const draw = () => {
            writeLS(SKEY, shots);
            list.innerHTML = "";
            const total = shots.reduce((a, x) => a + (Number(x.dur) || 0), 0);
            stat.textContent = `Total Shots: ${shots.length} · Total Duration: ${total}s · Pacing: ${total && total / shots.length <= 4 ? "High Retention" : "Balanced"}`;
            shots.forEach((sh, i) => {
              const durIn = el("input", { type: "number", class: "ku-max-in", style: "width:70px;", value: String(sh.dur), min: "1", max: "120", oninput: () => { sh.dur = Math.max(1, Number(durIn.value) || 1); writeLS(SKEY, shots); updateStat(); } });
              const typeIn = el("input", { type: "text", class: "ku-max-in", style: "flex:1;min-width:130px;", value: sh.type, placeholder: "Shot type", oninput: () => { sh.type = typeIn.value; writeLS(SKEY, shots); } });
              const camIn = el("input", { type: "text", class: "ku-max-in", style: "flex:1;min-width:150px;", value: sh.cam, placeholder: "Camera / Transition", oninput: () => { sh.cam = camIn.value; writeLS(SKEY, shots); } });
              const lineIn = el("input", { type: "text", class: "ku-max-in", style: "width:100%;box-sizing:border-box;", value: sh.line, placeholder: "Voiceover / caption line", oninput: () => { sh.line = lineIn.value; writeLS(SKEY, shots); } });
              list.appendChild(el("div", { class: "ku-max-shot" }, [
                el("div", { class: "ku-max-row" }, [
                  el("span", { style: "font-weight:800;color:#0369A1;min-width:54px;", text: `#${i + 1}` }),
                  durIn, el("span", { style: "font-size:0.75rem;color:#475569;", text: "sec" }),
                  typeIn, camIn,
                  el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Delete", onclick: () => { shots.splice(i, 1); draw(); } })
                ]),
                lineIn
              ]));
            });
          };
          const updateStat = () => {
            const total = shots.reduce((a, x) => a + (Number(x.dur) || 0), 0);
            stat.textContent = `Total Shots: ${shots.length} · Total Duration: ${total}s · Pacing: ${total && total / shots.length <= 4 ? "High Retention" : "Balanced"}`;
          };
          const exportSrt = () => {
            let t = 0;
            const out = shots.map((sh, i) => {
              const s = t;
              t += Math.max(1, Number(sh.dur) || 3);
              return `${i + 1}\n${fmtSrtTime(s)} --> ${fmtSrtTime(t)}\n${sh.line || sh.type}`;
            }).join("\n\n");
            saveFile("khatu-captions.srt", out, "text/plain;charset=utf-8");
            toast("Downloaded khatu-captions.srt!");
          };
          box.append(
            el("div", { class: "ku-max-row", style: "justify-content:space-between;" }, [
              stat,
              el("div", { class: "ku-max-row" }, [
                el("button", { type: "button", class: "ku-sw-btn", text: "+ Add Shot", onclick: () => { shots.push({ dur: 4, type: "B-Roll", line: "New scene voiceover line...", cam: "Slow Pan" }); draw(); } }),
                el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Export .SRT Subtitles", onclick: exportSrt })
              ])
            ]),
            list
          );
          draw();
          return box;
        }
      },
      {
        id: "hook",
        label: "Hook & Retention Score",
        render: () => {
          const inp = el("textarea", { class: "ku-max-ta", rows: "3", placeholder: "Paste your first 3-second video hook (Hindi, Hinglish, or English)..." });
          const out = el("div", { class: "ku-max-out", text: "Enter a hook above to score curiosity, urgency, clarity & viral retention." });
          const analyze = () => {
            const txt = inp.value.trim();
            if (!txt) { out.textContent = "Please write a hook first."; return; }
            const words = txt.split(/\s+/).length;
            let score = 45;
            const tips = [];
            if (words <= 14) { score += 16; tips.push("Good punchy length (" + words + " words — fits in 3 seconds)."); }
            else tips.push("Shorten hook below 14 words (currently " + words + ").");
            if (/[0-9%]/.test(txt)) { score += 12; tips.push("Contains concrete number/stat — boosts click & watch rate."); }
            else tips.push("Add a number (e.g. '3 mistakes', '5x faster', '90% log').");
            if (/\?|kyu|kaise|how|why|secret|stop|ruko|mistake|galti|free|hack/i.test(txt)) { score += 15; tips.push("Strong curiosity/pattern-interrupt trigger detected."); }
            else tips.push("Open a curiosity gap (use 'Stop', 'Secret', 'Kyu', 'How', or a question).");
            if (/!|—|\.\.\./.test(txt)) { score += 6; }
            if (/\b(you|your|aap|aapka|tum)\b/i.test(txt)) { score += 6; tips.push("Direct viewer address ('you'/'aap') strengthens retention."); }
            score = Math.min(99, score);
            out.textContent = `HOOK RETENTION SCORE: ${score}/100 (${score >= 82 ? "VIRAL GRADE" : score >= 65 ? "STRONG" : "NEEDS PUNCH"})\n\n${tips.map((x) => "• " + x).join("\n")}\n\n3 Upgraded Hook Variations:\n1. "Stop! ${txt.replace(/[.!?]+$/, "")} — 90% log ye galti karte hain!"\n2. "Sirf 30 seconds mein samjho: ${txt}"\n3. "Maine try kiya ${txt.slice(0, 48)}... result shocked me!"`;
          };
          return el("div", { class: "ku-max-wrap" }, [
            inp,
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn", text: "Analyze Hook Score", onclick: analyze }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Report", onclick: () => copy(out.textContent, toast) })
            ]),
            out
          ]);
        }
      },
      {
        id: "thumb",
        label: "Thumbnail & Export Specs",
        render: () => {
          const topic = el("input", { type: "text", class: "ku-max-in", style: "flex:1;min-width:200px;", placeholder: "Enter video topic..." });
          const out = el("div", { class: "ku-max-out", text: "Enter your topic to generate 5 high-CTR thumbnail ideas + platform export presets." });
          const gen = () => {
            const t = topic.value.trim() || "AI Tools 2027";
            out.textContent = `THUMBNAIL TEXT IDEAS (Max 3-4 words each):\n1. "DON'T MISS ${t.toUpperCase().slice(0, 14)}"\n2. "5X FASTER?"\n3. "FREE PRO HACK"\n4. "BEFORE vs AFTER"\n5. "${t.slice(0, 16).toUpperCase()} TRUTH"\n\nEXPORT PRESETS:\n• Instagram Reels / YT Shorts: 1080×1920 (9:16), 30/60 fps, H.264, 10–14 Mbps, -14 LUFS\n• YouTube Full Video: 1920×1080 or 3840×2160 (16:9), 24/30/60 fps, AAC 320 kbps\n• LinkedIn / Feed: 1080×1080 (1:1) or 1080×1350 (4:5), bold burned-in captions`;
          };
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [topic, el("button", { type: "button", class: "ku-sw-btn", text: "Generate Ideas", onclick: gen })]),
            out
          ]);
        }
      },
      {
        id: "safezone",
        label: "Reels Safe-Zone & Beat Calc",
        render: () => {
          const capIn = el("input", { type: "text", class: "ku-max-in", style: "flex:1;min-width:190px;", value: "3 AI Hacks Nobody Tells You!", placeholder: "Overlay caption text..." });
          const bpmIn = el("input", { type: "number", class: "ku-max-in", style: "width:92px;", value: "120", min: "60", max: "200" });
          const barsIn = el("select", { class: "ku-max-sel" }, [
            el("option", { value: "1", text: "Cut every 1 Beat" }),
            el("option", { value: "2", text: "Cut every 2 Beats" }),
            el("option", { value: "4", text: "Cut every 4 Beats (1 Bar)" })
          ]);
          const durIn = el("input", { type: "number", class: "ku-max-in", style: "width:84px;", value: "30", min: "5", max: "180" });
          const capPrev = el("div", { style: "position:absolute;left:12px;right:46px;bottom:92px;padding:7px 9px;border-radius:8px;background:rgba(15,23,42,0.88);color:#FFFFFF;font-size:0.78rem;font-weight:800;text-align:center;", text: capIn.value });
          const phone = el("div", { class: "ku-max-safe" }, [
            el("div", { style: "position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:0.72rem;color:#0369A1;font-weight:700;padding:12px;text-align:center;", text: "SAFE AREA\n(Keep face & captions inside)" }),
            capPrev,
            el("div", { class: "ku-max-safe-ui" })
          ]);
          const out = el("div", { class: "ku-max-out", style: "flex:1;min-width:240px;" });
          const calc = () => {
            const bpm = Math.max(60, Math.min(200, Number(bpmIn.value) || 120));
            const beats = Number(barsIn.value) || 2;
            const total = Math.max(5, Math.min(180, Number(durIn.value) || 30));
            const step = (60 / bpm) * beats;
            const marks = [];
            for (let t = 0; t <= total + 0.01 && marks.length < 40; t += step) marks.push(t.toFixed(2) + "s");
            out.textContent = `BPM: ${bpm} · Cut Interval: ${step.toFixed(2)}s (${beats} beat${beats > 1 ? "s" : ""})\nTotal Clips for ${total}s: ${Math.ceil(total / step)}\n\nBEAT-SYNCED CUT MARKERS:\n${marks.join("  |  ")}`;
          };
          capIn.addEventListener("input", () => { capPrev.textContent = capIn.value || "Your caption here"; });
          bpmIn.addEventListener("input", calc);
          barsIn.addEventListener("change", calc);
          durIn.addEventListener("input", calc);
          calc();
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [capIn, el("span", { style: "font-size:0.76rem;color:#334155;font-weight:700;", text: "BPM:" }), bpmIn, barsIn, el("span", { style: "font-size:0.76rem;color:#334155;font-weight:700;", text: "Sec:" }), durIn]),
            el("div", { class: "ku-max-row", style: "align-items:flex-start;gap:16px;" }, [phone, el("div", { style: "flex:1;min-width:240px;display:flex;flex-direction:column;gap:8px;" }, [out, el("button", { type: "button", class: "ku-sw-btn-ghost", style: "align-self:flex-start;", text: "Export Markers (.txt)", onclick: () => { saveFile("khatu-beat-markers.txt", out.textContent, "text/plain;charset=utf-8"); toast("Exported beat markers!"); } })])])
          ]);
        }
      }
    ]);
  }

  /* ================= 2. SCRIPT & STORYBOARD GENERATOR (MAX) ================= */
  function buildStoryboardMax(toast) {
    const SKEY = "ku_max_storyboard_v1";
    let scenes = readLS(SKEY, [
      { title: "Opening Hook", type: "Wide -> Push In", dur: 5, dialogue: "Namaste doston! Aaj hum 3 minute mein ek zabardast setup banana sikhenge.", visual: "Bright desk shot, subject smiling at camera" },
      { title: "Problem Framing", type: "Medium Shot", dur: 12, dialogue: "Zyadatar log mehenge tools par paise barbad kar dete hain jabki free options better hain.", visual: "B-roll montage of cluttered desk & price tags" },
      { title: "Core Step & Payoff", type: "Screen / Close-Up", dur: 20, dialogue: "Bas ye 3 simple rules follow karo aur apna workflow turant double speed pe le jao.", visual: "Clean numbered graphics overlay" }
    ]);
    let tpTimer = null;

    return makeTabs([
      {
        id: "board",
        label: "Visual Storyboard Board",
        render: () => {
          const wrap = el("div", { class: "ku-max-wrap" });
          const grid = el("div", { class: "ku-max-grid" });
          const info = el("div", { style: "font-size:0.8rem;color:#7E22CE;font-weight:700;" });
          const draw = () => {
            writeLS(SKEY, scenes);
            grid.innerHTML = "";
            const totalDur = scenes.reduce((a, x) => a + (Number(x.dur) || 0), 0);
            const totalWords = scenes.map((x) => x.dialogue || "").join(" ").trim().split(/\s+/).filter(Boolean).length;
            info.textContent = `${scenes.length} Scenes · ${totalDur}s Planned · ${totalWords} Dialogue Words (~${Math.max(1, Math.round(totalWords / 2.4))}s VO)`;
            scenes.forEach((sc, i) => {
              const titleIn = el("input", { type: "text", class: "ku-max-in", value: sc.title, style: "width:100%;box-sizing:border-box;font-weight:700;", oninput: () => { sc.title = titleIn.value; writeLS(SKEY, scenes); } });
              const typeIn = el("input", { type: "text", class: "ku-max-in", value: sc.type, style: "flex:1;", placeholder: "Shot framing", oninput: () => { sc.type = typeIn.value; writeLS(SKEY, scenes); } });
              const durIn = el("input", { type: "number", class: "ku-max-in", value: String(sc.dur), style: "width:62px;", min: "1", oninput: () => { sc.dur = Math.max(1, Number(durIn.value) || 1); writeLS(SKEY, scenes); } });
              const diaIn = el("textarea", { class: "ku-max-ta", rows: "3", placeholder: "Spoken dialogue...", oninput: () => { sc.dialogue = diaIn.value; writeLS(SKEY, scenes); } });
              diaIn.value = sc.dialogue;
              const visIn = el("input", { type: "text", class: "ku-max-in", value: sc.visual, style: "width:100%;box-sizing:border-box;", placeholder: "Visual / B-roll frame", oninput: () => { sc.visual = visIn.value; writeLS(SKEY, scenes); } });
              grid.appendChild(el("div", { class: "ku-max-shot" }, [
                el("div", { class: "ku-max-row", style: "justify-content:space-between;" }, [
                  el("span", { style: "color:#7E22CE;font-weight:800;font-size:0.75rem;", text: `SCENE ${String(i + 1).padStart(2, "0")}` }),
                  el("div", { class: "ku-max-row" }, [
                    i > 0 ? el("button", { type: "button", class: "ku-sw-btn-ghost", style: "padding:3px 7px;font-size:0.7rem;", text: "↑", onclick: () => { const t = scenes[i - 1]; scenes[i - 1] = scenes[i]; scenes[i] = t; draw(); } }) : null,
                    i < scenes.length - 1 ? el("button", { type: "button", class: "ku-sw-btn-ghost", style: "padding:3px 7px;font-size:0.7rem;", text: "↓", onclick: () => { const t = scenes[i + 1]; scenes[i + 1] = scenes[i]; scenes[i] = t; draw(); } }) : null,
                    el("button", { type: "button", class: "ku-sw-btn-ghost", style: "padding:3px 7px;font-size:0.7rem;", text: "×", onclick: () => { scenes.splice(i, 1); draw(); } })
                  ])
                ]),
                titleIn,
                el("div", { class: "ku-max-row" }, [typeIn, durIn, el("span", { style: "font-size:0.72rem;color:#475569;", text: "s" })]),
                diaIn, visIn
              ]));
            });
          };
          const exportScript = () => {
            let t = 0;
            const txt = scenes.map((sc, i) => {
              const s = t; t += Number(sc.dur) || 5;
              return `=== SCENE ${i + 1}: ${sc.title} (${s}s-${t}s | ${sc.type}) ===\nVISUAL: ${sc.visual}\nDIALOGUE: ${sc.dialogue}`;
            }).join("\n\n");
            saveFile("khatu-storyboard-script.txt", txt, "text/plain;charset=utf-8");
            toast("Exported khatu-storyboard-script.txt!");
          };
          wrap.append(
            el("div", { class: "ku-max-row", style: "justify-content:space-between;" }, [
              info,
              el("div", { class: "ku-max-row" }, [
                el("button", { type: "button", class: "ku-sw-btn", text: "+ Add Scene", onclick: () => { scenes.push({ title: "New Scene", type: "Close-Up", dur: 8, dialogue: "", visual: "" }); draw(); } }),
                el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Export Script (.txt)", onclick: exportScript })
              ])
            ]),
            grid
          );
          draw();
          return wrap;
        }
      },
      {
        id: "tele",
        label: "Live Teleprompter",
        render: () => {
          const speed = el("input", { type: "range", min: "10", max: "90", value: "30" });
          let mirrored = false;
          const screen = el("div", { class: "ku-max-tele" });
          const inner = el("div", { style: "padding:90px 10px 220px;", text: scenes.map((s) => s.dialogue).filter(Boolean).join("\n\n") || "Add dialogue scenes in Storyboard Board tab first." });
          screen.appendChild(inner);
          const stop = () => { if (tpTimer) { clearInterval(tpTimer); tpTimer = null; } };
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn", text: "Start Prompter", onclick: () => { stop(); tpTimer = setInterval(() => { screen.scrollTop += (Number(speed.value) || 30) / 18; }, 35); } }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Pause", onclick: stop }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Reset Top", onclick: () => { stop(); screen.scrollTop = 0; } }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Mirror Flip", onclick: () => { mirrored = !mirrored; inner.style.transform = mirrored ? "scaleX(-1)" : "none"; } }),
              el("span", { style: "font-size:0.76rem;color:#475569;", text: "Speed:" }),
              speed
            ]),
            screen
          ]);
        }
      },
      {
        id: "hooks",
        label: "Cast Sheet & Viral Hooks",
        render: () => {
          const HOOKS = [
            ["Curiosity (Hinglish)", "Ruko! 90% creators ye ek galti roz karte hain — aur unhe pata bhi nahi chalta."],
            ["Result First (Hindi)", "सिर्फ 3 मिनट में मैंने पूरा काम फ्री में कर लिया — देखें कैसे।"],
            ["Myth Buster (English)", "Stop paying for expensive software — this free method is actually faster."],
            ["Countdown (Hinglish)", "Ye 3 secret shortcuts aapke daily 2 ghante bacha sakte hain."],
            ["POV Story (English)", "POV: You finally automated your boring editing workflow in 60 seconds."]
          ];
          const castIn = el("input", { type: "text", class: "ku-max-in", style: "flex:1;min-width:170px;", placeholder: "Character / Speaker name (e.g. Host, Narrator)..." });
          const roleIn = el("input", { type: "text", class: "ku-max-in", style: "flex:1;min-width:170px;", placeholder: "Tone / Costume / Camera angle..." });
          const castList = el("div", { class: "ku-max-grid" });
          const CKEY = "ku_max_cast_v1";
          const cast = readLS(CKEY, [{ name: "Host / Creator", role: "Energetic, eye-level close-up, bright light" }]);
          const drawCast = () => {
            writeLS(CKEY, cast);
            castList.innerHTML = "";
            cast.forEach((c, i) => castList.appendChild(el("div", { class: "ku-max-card" }, [
              el("strong", { text: c.name }),
              el("div", { style: "color:#334155;margin-top:4px;font-size:0.78rem;", text: c.role }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", style: "margin-top:8px;padding:3px 8px;font-size:0.7rem;", text: "Remove", onclick: () => { cast.splice(i, 1); drawCast(); } })
            ])));
          };
          drawCast();
          return el("div", { class: "ku-max-wrap" }, [
            el("strong", { style: "color:#0369A1;font-size:0.86rem;", text: "One-Click Viral Hook Templates (Adds directly to Storyboard)" }),
            el("div", { class: "ku-max-grid" }, HOOKS.map(([lbl, line]) => el("div", { class: "ku-max-card" }, [
              el("span", { style: "font-size:0.7rem;font-weight:800;color:#7E22CE;", text: lbl }),
              el("div", { style: "margin:6px 0;color:#0F172A;font-size:0.8rem;", text: line }),
              el("button", { type: "button", class: "ku-sw-btn", style: "padding:5px 10px;font-size:0.72rem;", text: "+ Add as Scene 1", onclick: () => { scenes.unshift({ title: lbl, type: "Tight Close-Up", dur: 4, dialogue: line, visual: "Bold hook caption + fast zoom" }); writeLS(SKEY, scenes); toast("Added hook to Storyboard!"); } })
            ]))),
            el("strong", { style: "color:#0369A1;font-size:0.86rem;margin-top:6px;", text: "Cast / Speaker Sheet" }),
            el("div", { class: "ku-max-row" }, [castIn, roleIn, el("button", { type: "button", class: "ku-sw-btn", text: "+ Add Cast", onclick: () => { if (!castIn.value.trim()) return; cast.push({ name: castIn.value.trim(), role: roleIn.value.trim() || "Standard framing" }); castIn.value = ""; roleIn.value = ""; drawCast(); } })]),
            castList
          ]);
        }
      }
    ], () => {
      if (tpTimer) { clearInterval(tpTimer); tpTimer = null; }
    });
  }

  /* ================= 3. LEGACY PC BOOSTER (MAX) ================= */
  function buildPcBoosterMax(toast) {
    const CKEY = "ku_max_pc_checks_v1";
    const TASKS = [
      { id: "startup", label: "Disable unnecessary Startup apps (Task Manager -> Startup)", mb: 450 },
      { id: "temp", label: "Clear Temp & Prefetch cache safely", mb: 300 },
      { id: "tabs", label: "Close idle Chrome/Edge tabs & enable Memory Saver", mb: 800 },
      { id: "visual", label: "Turn off heavy transparency / animations", mb: 220 },
      { id: "disk", label: "Check SSD/HDD free space (keep 15%+ free)", mb: 350 },
      { id: "scan", label: "Run SFC / DISM integrity check on Windows", mb: 180 },
      { id: "power", label: "Switch Power Plan to Balanced / High Performance", mb: 120 },
      { id: "ext", label: "Remove unused browser extensions", mb: 260 }
    ];
    const done = readLS(CKEY, {});

    return makeTabs([
      {
        id: "diag",
        label: "Live PC Diagnostics",
        render: () => {
          const grid = el("div", { class: "ku-max-grid" });
          const add = (k, v) => grid.appendChild(el("div", { class: "ku-max-card" }, [el("span", { style: "color:#475569;font-size:0.72rem;text-transform:uppercase;", text: k }), el("strong", { text: v })]));
          add("CPU Logical Cores", String(navigator.hardwareConcurrency || "Unknown"));
          add("Estimated RAM", navigator.deviceMemory ? `${navigator.deviceMemory} GB+` : "Browser Protected");
          add("Screen Resolution", `${window.screen.width}×${window.screen.height} (@${window.devicePixelRatio || 1}x)`);
          const conn = navigator.connection || {};
          add("Network", conn.effectiveType ? `${conn.effectiveType.toUpperCase()} (${conn.downlink || "?"} Mbps)` : "Online");
          let gpu = "Standard Graphics";
          try {
            const c = document.createElement("canvas");
            const gl = c.getContext("webgl");
            const ext = gl && gl.getExtension("WEBGL_debug_renderer_info");
            if (gl && ext) gpu = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)).slice(0, 42);
          } catch (_) {}
          add("GPU Renderer", gpu);
          const quotaEl = el("strong", { text: "Checking..." });
          grid.appendChild(el("div", { class: "ku-max-card" }, [el("span", { style: "color:#475569;font-size:0.72rem;text-transform:uppercase;", text: "Browser Storage Free" }), quotaEl]));
          if (navigator.storage && navigator.storage.estimate) {
            navigator.storage.estimate().then((e) => {
              const freeMb = Math.round(((e.quota || 0) - (e.usage || 0)) / (1024 * 1024));
              quotaEl.textContent = freeMb > 1024 ? `${(freeMb / 1024).toFixed(1)} GB` : `${freeMb} MB`;
            }).catch(() => { quotaEl.textContent = "N/A"; });
          } else quotaEl.textContent = "N/A";

          const benchOut = el("div", { class: "ku-max-out", text: "Click Run Speed Benchmark to test JS math latency + real-time frame responsiveness." });
          const runBench = () => {
            const t0 = performance.now();
            let s = 0;
            for (let i = 1; i <= 500000; i++) s += Math.sqrt(i);
            const ms = (performance.now() - t0).toFixed(1);
            const rating = ms < 25 ? "FAST" : ms < 60 ? "GOOD" : "LEGACY / OPTIMIZE";
            benchOut.textContent = `CPU/JS Benchmark: ${ms} ms (Rating: ${rating})\nChecksum: ${s.toFixed(0)}\nTip: ${ms > 45 ? "Your device benefits from disabling animations, closing extra tabs, and clearing startup bloat." : "Your system responds smoothly! Run the Cleanup Checklist to keep it snappy."}`;
          };
          return el("div", { class: "ku-max-wrap" }, [
            grid,
            el("div", { class: "ku-max-row" }, [el("button", { type: "button", class: "ku-sw-btn", text: "Run Speed Benchmark", onclick: runBench })]),
            benchOut
          ]);
        }
      },
      {
        id: "cmd",
        label: "OS Cleanup Commands",
        render: () => {
          const osSel = el("select", { class: "ku-max-sel" }, [
            el("option", { value: "win10", text: "Windows 10 / 11 (PowerShell)" }),
            el("option", { value: "linux", text: "Ubuntu / Debian Linux (Terminal)" }),
            el("option", { value: "chrome", text: "Slow Browser / ChromeOS" })
          ]);
          const ramSel = el("select", { class: "ku-max-sel" }, [
            el("option", { value: "4", text: "2–4 GB RAM (Legacy)" }),
            el("option", { value: "8", text: "8 GB RAM (Standard)" }),
            el("option", { value: "16", text: "16 GB+ RAM (Workstation)" })
          ]);
          const out = el("div", { class: "ku-max-out" });
          const draw = () => {
            const os = osSel.value;
            const ram = ramSel.value;
            if (os === "win10") {
              out.textContent = `# SAFE WINDOWS CLEANUP (${ram} GB RAM profile)\n# 1. Clear user temp files\nRemove-Item "$env:TEMP\\*" -Recurse -Force -ErrorAction SilentlyContinue\n\n# 2. Repair corrupted system files\nsfc /scannow\nDISM /Online /Cleanup-Image /RestoreHealth\n\n# 3. Flush DNS cache\nipconfig /flushdns\n\n# 4. Optimize drive (SSD = TRIM / HDD = Defrag)\nOptimize-Volume -DriveLetter C -Verbose` + (ram === "4" ? `\n\n# Legacy 4GB Tip: Set Virtual Memory (Pagefile) to 4096-8192 MB & disable Startup apps.` : "");
            } else if (os === "linux") {
              out.textContent = `# SAFE UBUNTU / DEBIAN CLEANUP (${ram} GB RAM profile)\nsudo apt-get autoremove -y && sudo apt-get autoclean\nsudo journalctl --vacuum-time=7d\nrm -rf ~/.cache/thumbnails/*\nfree -h && df -h /`;
            } else {
              out.textContent = `BROWSER SPEED-UP CHECKLIST (${ram} GB RAM profile):\n1. Open chrome://settings/performance -> Enable Memory Saver\n2. Open chrome://extensions -> Disable unused extensions\n3. Clear cached images/files (keep passwords & logins)\n4. Use lightweight dark/bright mode tabs (< 8 open tabs on 4 GB RAM).`;
            }
          };
          osSel.addEventListener("change", draw);
          ramSel.addEventListener("change", draw);
          draw();
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [osSel, ramSel, el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Commands", onclick: () => copy(out.textContent, toast) })]),
            out
          ]);
        }
      },
      {
        id: "check",
        label: "RAM Audit Checklist",
        render: () => {
          const wrap = el("div", { class: "ku-max-wrap" });
          const bar = el("i", { style: "width:0%;" });
          const summary = el("div", { style: "font-size:0.82rem;color:#15803D;font-weight:700;" });
          const update = () => {
            writeLS(CKEY, done);
            let cnt = 0, mb = 0;
            TASKS.forEach((t) => { if (done[t.id]) { cnt++; mb += t.mb; } });
            bar.style.width = `${Math.round((cnt / TASKS.length) * 100)}%`;
            summary.textContent = `Completed ${cnt}/${TASKS.length} · Est. RAM / overhead freed: ~${mb} MB`;
          };
          const itemsEl = el("div", { class: "ku-max-wrap" }, TASKS.map((t) => {
            const cb = el("input", { type: "checkbox", checked: done[t.id] ? "checked" : null, onchange: () => { done[t.id] = cb.checked; update(); } });
            return el("label", { class: "ku-max-card ku-max-row", style: "cursor:pointer;" }, [
              cb,
              el("span", { style: "flex:1;", text: t.label }),
              el("span", { style: "color:#0369A1;font-weight:700;font-size:0.75rem;", text: `~${t.mb} MB` })
            ]);
          }));
          update();
          wrap.append(summary, el("div", { class: "ku-max-bar" }, [bar]), itemsEl);
          return wrap;
        }
      },
      {
        id: "safety",
        label: "Security & Antivirus Check",
        render: () => {
          const out = el("div", { class: "ku-max-out", text: `# SAFE WINDOWS SECURITY & HASH VERIFICATION (PowerShell)\n# 1. Verify SHA-256 checksum of any downloaded app\nGet-FileHash "$env:USERPROFILE\\Downloads\\code-assistant.exe" -Algorithm SHA256\n\n# 2. Check Windows Defender status\nGet-MpComputerStatus | Select-Object AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated\n\n# 3. Quick official scan of Downloads folder\nStart-MpScan -ScanType CustomScan -ScanPath "$env:USERPROFILE\\Downloads"\n\n# Why can Avast/SmartScreen flag new unsigned apps?\n# • New unsigned Go/desktop apps have low download reputation until signed with an OV/EV Code Signing Certificate.\n# • Check the file's SHA-256 against khatuuniversal.in/downloads/checksums.sha256.\n# • Prefer zero-warning Web App Mode ('Install App') if your antivirus blocks unsigned .exe files.\n# • Report confirmed clean false positives to Avast: https://www.avast.com/false-positive-file-form.php` });
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-card", style: "background:#F0FDF4;border-color:#86EFAC;" }, [
              el("strong", { style: "color:#166534;", text: "KHATU UNIVERSAL — File Integrity & Safety Checks" }),
              el("div", { style: "color:#14532D;margin-top:4px;line-height:1.5;", text: "All desktop apps run locally on 127.0.0.1 with standard Win32 ShellExecuteW (no hidden cmd.exe/PowerShell/rundll32 scripts, no admin privileges required). Verify SHA-256 checksums anytime before running." })
            ]),
            out,
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Commands", onclick: () => copy(out.textContent, toast) }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Open checksums.sha256", onclick: () => window.open("https://www.khatuuniversal.in/downloads/checksums.sha256", "_blank", "noopener") })
            ])
          ]);
        }
      }
    ]);
  }

  /* ================= 4. DOCUMENT & PDF MASTER (MAX) ================= */
  function buildPdfMasterMax(toast) {
    const DKEY = "ku_max_doc_v1";
    const state = readLS(DKEY, {
      mode: "invoice",
      org: "KHATU UNIVERSAL",
      client: "Client Name / Business",
      docNo: "KU-2027-001",
      gstRate: 18,
      gstType: "cgst_sgst",
      notes: "Thank you for your business. Payment due within 15 days.",
      watermark: "",
      fontSize: 13,
      accent: "#0284C7",
      showSignature: false,
      scanDataUrl: "",
      scanFilter: "color",
      scanBrightness: 100,
      scanContrast: 100,
      scanRotate: 0,
      items: [
        { desc: "Website & Web App Development", qty: 1, rate: 15000 },
        { desc: "SEO & Performance Optimization", qty: 1, rate: 5000 }
      ]
    });

    // Full Undo / Redo snapshot stack (covers BOTH manual edits & background Agent changes!)
    const undoStack = [];
    const redoStack = [];
    const cloneState = () => JSON.parse(JSON.stringify(state));
    const pushSnapshot = () => {
      undoStack.push(cloneState());
      if (undoStack.length > 40) undoStack.shift();
      redoStack.length = 0;
      syncHistoryBtns();
    };
    const restoreSnapshot = (snap) => {
      Object.keys(state).forEach((k) => { delete state[k]; });
      Object.assign(state, JSON.parse(JSON.stringify(snap)));
      modeSel.value = state.mode || "invoice";
      orgIn.value = state.org || "";
      clientIn.value = state.client || "";
      docNoIn.value = state.docNo || "";
      gstSel.value = String(state.gstRate || 0);
      notesIn.value = state.notes || "";
      drawItems();
      renderPreview(false);
      syncHistoryBtns();
    };

    const wrap = el("div", { class: "ku-max-wrap" });
    const modeSel = el("select", { class: "ku-max-sel" }, [
      el("option", { value: "invoice", text: "Template: GST Tax Invoice (India)" }),
      el("option", { value: "quote", text: "Template: Project Quotation" }),
      el("option", { value: "letter", text: "Template: Business Letter" }),
      el("option", { value: "notes", text: "Template: Study Notes / Report" }),
      el("option", { value: "resume", text: "Template: Resume / CV" }),
      el("option", { value: "scan", text: "Template: Scanned Document Editor" })
    ]);
    modeSel.value = state.mode || "invoice";
    const orgIn = el("input", { type: "text", class: "ku-max-in", value: state.org || "", placeholder: "Your Name / Company", style: "flex:1;min-width:160px;" });
    const clientIn = el("input", { type: "text", class: "ku-max-in", value: state.client || "", placeholder: "Recipient / Client / Title", style: "flex:1;min-width:160px;" });
    const docNoIn = el("input", { type: "text", class: "ku-max-in", value: state.docNo || "", placeholder: "Doc # / Date", style: "width:140px;" });
    const gstSel = el("select", { class: "ku-max-sel" }, [
      el("option", { value: "0", text: "GST 0%" }),
      el("option", { value: "5", text: "GST 5%" }),
      el("option", { value: "12", text: "GST 12%" }),
      el("option", { value: "18", text: "GST 18%" }),
      el("option", { value: "28", text: "GST 28%" })
    ]);
    gstSel.value = String(state.gstRate || 0);
    const notesIn = el("textarea", { class: "ku-max-ta", rows: "3", placeholder: "Document body / terms / summary..." });
    notesIn.value = state.notes || "";
    const itemsWrap = el("div", { class: "ku-max-wrap" });
    const preview = el("div", { class: "ku-max-paper", id: "ku-max-print-area", style: "position:relative;overflow:hidden;" });

    // Background Agent Bar (compact single-line — stays silently in the background, NOT a bulky chat below!)
    const agentIn = el("input", {
      type: "text",
      id: "ku-doc-agent-input",
      class: "ku-max-in",
      style: "flex:1;min-width:210px;border-color:#0369A1;",
      placeholder: "Background Agent: e.g. 'black and white crisp karo', 'rotate 90', 'gst 12%', 'watermark PAID', 'add item Hosting 1 2500'"
    });
    const agentStatus = el("div", {
      id: "ku-doc-agent-status",
      style: "font-size:0.75rem;color:#0369A1;min-height:1.1em;font-weight:600;",
      text: "Background Agent ready — likhein aur Enter dabayein. Koi galti ho to Undo (Ctrl+Z) dabayein."
    });
    const undoBtn = el("button", { type: "button", class: "ku-sw-btn-ghost", id: "ku-doc-undo", text: "Undo (0)", disabled: "disabled" });
    const redoBtn = el("button", { type: "button", class: "ku-sw-btn-ghost", id: "ku-doc-redo", text: "Redo (0)", disabled: "disabled" });
    const resetBtn = el("button", { type: "button", class: "ku-sw-btn-ghost", id: "ku-doc-reset", text: "Reset" });

    const syncHistoryBtns = () => {
      undoBtn.textContent = `Undo (${undoStack.length})`;
      undoBtn.disabled = undoStack.length === 0;
      redoBtn.textContent = `Redo (${redoStack.length})`;
      redoBtn.disabled = redoStack.length === 0;
    };

    undoBtn.addEventListener("click", () => {
      if (!undoStack.length) return;
      redoStack.push(cloneState());
      const prev = undoStack.pop();
      restoreSnapshot(prev);
      agentStatus.textContent = "Undone! Pichla state restore ho gaya.";
      toast("Undo applied!");
    });
    redoBtn.addEventListener("click", () => {
      if (!redoStack.length) return;
      undoStack.push(cloneState());
      const next = redoStack.pop();
      restoreSnapshot(next);
      agentStatus.textContent = "Redone!";
      toast("Redo applied!");
    });
    resetBtn.addEventListener("click", () => {
      pushSnapshot();
      state.watermark = "";
      state.fontSize = 13;
      state.accent = "#0284C7";
      state.showSignature = false;
      state.scanFilter = "color";
      state.scanBrightness = 100;
      state.scanContrast = 100;
      state.scanRotate = 0;
      renderPreview(true);
      agentStatus.textContent = "Formatting & scan filters reset (Undo dabakar wapas la sakte hain).";
    });

    // Printer-scan / image / text file upload
    const fileIn = el("input", {
      type: "file",
      id: "ku-doc-scan-input",
      accept: "image/png,image/jpeg,image/webp,text/plain",
      style: "display:none;"
    });
    fileIn.addEventListener("change", () => {
      const f = fileIn.files && fileIn.files[0];
      if (!f) return;
      if (f.type === "text/plain") {
        const rd = new FileReader();
        rd.onload = () => {
          pushSnapshot();
          state.notes = String(rd.result || "").slice(0, 18000);
          notesIn.value = state.notes;
          renderPreview(true);
          agentStatus.textContent = `Text file "${f.name}" loaded. Agent se edit karwayein!`;
          toast("Document loaded!");
        };
        rd.readAsText(f);
      } else if (/^image\//.test(f.type)) {
        const rd = new FileReader();
        rd.onload = () => {
          const dataUrl = String(rd.result || "");
          if (dataUrl.length > 4_000_000) {
            toast("Image too large (>3MB). Please use a smaller scan.");
            return;
          }
          pushSnapshot();
          state.scanDataUrl = dataUrl;
          state.mode = "scan";
          modeSel.value = "scan";
          renderPreview(true);
          agentStatus.textContent = `Scanned doc "${f.name}" uploaded! Likhein: 'black and white crisp', 'rotate 90', 'bright karo', 'watermark PAID'...`;
          toast("Scan uploaded! Background Agent ready.");
        };
        rd.readAsDataURL(f);
      }
      fileIn.value = "";
    });

    const renderPreview = (persist) => {
      state.mode = modeSel.value;
      state.org = orgIn.value;
      state.client = clientIn.value;
      state.docNo = docNoIn.value;
      state.gstRate = Number(gstSel.value) || 0;
      state.notes = notesIn.value;
      if (persist !== false) {
        // Avoid blowing localStorage quota with giant base64 scans
        const saveCopy = Object.assign({}, state);
        if (saveCopy.scanDataUrl && saveCopy.scanDataUrl.length > 150000) saveCopy.scanDataUrl = "";
        writeLS(DKEY, saveCopy);
      }

      const sub = (state.items || []).reduce((a, x) => a + (Number(x.qty) || 0) * (Number(x.rate) || 0), 0);
      const gst = (sub * (state.gstRate || 0)) / 100;
      const grand = sub + gst;
      const accent = state.accent || "#0284C7";
      const fsPx = Math.min(22, Math.max(10, Number(state.fontSize) || 13));
      const titleMap = {
        invoice: "TAX INVOICE",
        quote: "PROJECT QUOTATION",
        letter: "OFFICIAL LETTER",
        notes: "STRUCTURED REPORT / NOTES",
        resume: "CURRICULUM VITAE",
        scan: "SCANNED DOCUMENT"
      };
      preview.style.fontSize = fsPx + "px";
      preview.innerHTML = "";

      if (state.watermark) {
        preview.appendChild(el("div", {
          style: `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;font-size:3.2rem;font-weight:900;letter-spacing:0.16em;color:${accent};opacity:0.13;transform:rotate(-26deg);z-index:2;`,
          text: String(state.watermark).toUpperCase().slice(0, 22)
        }));
      }

      preview.append(
        el("div", { style: `display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid ${accent};padding-bottom:10px;margin-bottom:12px;position:relative;z-index:1;` }, [
          el("div", {}, [
            el("h3", { style: "margin:0;font-size:1.25em;color:#0F172A;", text: state.org || "KHATU UNIVERSAL" }),
            el("div", { style: "font-size:0.85em;color:#475569;", text: `To: ${state.client || "-"}` })
          ]),
          el("div", { style: "text-align:right;" }, [
            el("strong", { style: `font-size:1em;color:${accent};`, text: titleMap[state.mode] || "DOCUMENT" }),
            el("div", { style: "font-size:0.82em;color:#475569;", text: `Ref: ${state.docNo} · ${new Date().toLocaleDateString("en-IN")}` })
          ])
        ])
      );

      if (state.scanDataUrl) {
        const b = Number(state.scanBrightness) || 100;
        const c = Number(state.scanContrast) || 100;
        const rot = Number(state.scanRotate) || 0;
        let flt = `brightness(${b}%) contrast(${c}%)`;
        if (state.scanFilter === "bw") flt = `grayscale(100%) brightness(${Math.min(180, b + 8)}%) contrast(${Math.min(240, c + 65)}%)`;
        else if (state.scanFilter === "gray") flt = `grayscale(100%) brightness(${b}%) contrast(${Math.min(200, c + 15)}%)`;
        preview.appendChild(el("div", { style: "text-align:center;margin:10px 0;padding:8px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;" }, [
          el("img", {
            src: state.scanDataUrl,
            alt: "Uploaded Scanned Document",
            style: `max-width:100%;max-height:560px;object-fit:contain;filter:${flt};transform:rotate(${rot}deg);transition:transform .2s ease;`
          })
        ]));
      }

      if (state.mode === "invoice" || state.mode === "quote") {
        const tbl = el("table", { style: "position:relative;z-index:1;" }, [
          el("thead", {}, [el("tr", {}, [el("th", { text: "Item / Description" }), el("th", { text: "Qty" }), el("th", { text: "Rate (₹)" }), el("th", { text: "Amount (₹)" })])]),
          el("tbody", {}, (state.items || []).map((it) => el("tr", {}, [
            el("td", { text: it.desc }),
            el("td", { text: String(it.qty) }),
            el("td", { text: Number(it.rate).toLocaleString("en-IN") }),
            el("td", { text: ((Number(it.qty) || 0) * (Number(it.rate) || 0)).toLocaleString("en-IN") })
          ])))
        ]);
        preview.appendChild(tbl);
        preview.appendChild(el("div", { style: "text-align:right;font-size:0.9em;margin-top:8px;position:relative;z-index:1;" }, [
          el("div", { text: `Subtotal: ₹${sub.toLocaleString("en-IN")}` }),
          state.gstRate > 0 ? el("div", { text: `CGST (${state.gstRate / 2}%): ₹${(gst / 2).toLocaleString("en-IN")} · SGST (${state.gstRate / 2}%): ₹${(gst / 2).toLocaleString("en-IN")}` }) : null,
          el("div", { style: `font-size:1.15em;font-weight:800;margin-top:4px;color:${accent};`, text: `Grand Total: ₹${grand.toLocaleString("en-IN")}` }),
          el("div", { style: "font-size:0.8em;color:#475569;margin-top:2px;", text: numToWordsINR(grand) })
        ]));
      }
      if (state.notes) {
        preview.appendChild(el("p", { style: "white-space:pre-wrap;margin:14px 0 0;padding-top:10px;border-top:1px solid #E2E8F0;font-size:0.9em;color:#334155;position:relative;z-index:1;", text: state.notes }));
      }
      if (state.showSignature) {
        preview.appendChild(el("div", { style: "margin-top:26px;text-align:right;position:relative;z-index:1;" }, [
          el("div", { style: "display:inline-block;border-top:1.5px solid #0F172A;padding-top:5px;min-width:170px;font-size:0.8em;font-weight:700;color:#0F172A;", text: `Authorized Signatory · ${state.org || "KHATU UNIVERSAL"}` })
        ]));
      }
    };

    const drawItems = () => {
      itemsWrap.innerHTML = "";
      (state.items || []).forEach((it, i) => {
        const dIn = el("input", { type: "text", class: "ku-max-in", value: it.desc, style: "flex:2;min-width:160px;", oninput: () => { it.desc = dIn.value; renderPreview(true); } });
        const qIn = el("input", { type: "number", class: "ku-max-in", value: String(it.qty), style: "width:66px;", min: "1", oninput: () => { it.qty = Math.max(0, Number(qIn.value) || 0); renderPreview(true); } });
        const rIn = el("input", { type: "number", class: "ku-max-in", value: String(it.rate), style: "width:105px;", min: "0", oninput: () => { it.rate = Math.max(0, Number(rIn.value) || 0); renderPreview(true); } });
        itemsWrap.appendChild(el("div", { class: "ku-max-row" }, [
          dIn, qIn, rIn,
          el("button", { type: "button", class: "ku-sw-btn-ghost", text: "×", onclick: () => { pushSnapshot(); state.items.splice(i, 1); drawItems(); renderPreview(true); } })
        ]));
      });
    };

    // Silent Background Document Agent — runs edits instantaneously right in the background!
    function runBackgroundAgent(rawCmd) {
      const cmd = String(rawCmd || "").trim();
      if (!cmd) return;
      const low = cmd.toLowerCase();
      const changes = [];
      pushSnapshot();

      // 1. Scan enhancement commands
      if (/\b(b&w|bw|black\s*and\s*white|black\s*white|crisp|saaf|scanner|kala\s*safed)\b/i.test(low)) {
        state.scanFilter = "bw"; changes.push("Scan: B&W Crisp");
      } else if (/\b(gray|grey|grayscale)\b/i.test(low)) {
        state.scanFilter = "gray"; changes.push("Scan: Grayscale");
      } else if (/\b(color|colour|original|normal scan|reset scan)\b/i.test(low)) {
        state.scanFilter = "color"; state.scanBrightness = 100; state.scanContrast = 100; state.scanRotate = 0; changes.push("Scan: Original Color");
      }
      if (/\b(bright|brightness|light|roshni|ujala)\b/i.test(low)) {
        state.scanBrightness = Math.min(180, (Number(state.scanBrightness) || 100) + 18); changes.push(`Brightness ${state.scanBrightness}%`);
      }
      if (/\b(dark|darker|dim|andhera)\b/i.test(low)) {
        state.scanBrightness = Math.max(50, (Number(state.scanBrightness) || 100) - 18); changes.push(`Brightness ${state.scanBrightness}%`);
      }
      if (/\b(contrast|sharp|tez|clear)\b/i.test(low)) {
        state.scanContrast = Math.min(220, (Number(state.scanContrast) || 100) + 25); changes.push(`Contrast ${state.scanContrast}%`);
      }
      if (/\b(rotate|ghuma|seedha|turn)\b/i.test(low)) {
        const rm = low.match(/(\d{2,3})/);
        const step = rm ? Number(rm[1]) : 90;
        state.scanRotate = ((Number(state.scanRotate) || 0) + step) % 360;
        changes.push(`Rotated ${state.scanRotate}°`);
      }
      if (/\b(remove scan|delete scan|scan hatao)\b/i.test(low)) {
        state.scanDataUrl = ""; changes.push("Scan removed");
      }

      // 2. Template switch
      if (/\b(quote|quotation)\b/i.test(low)) { state.mode = "quote"; modeSel.value = "quote"; changes.push("Template: Quotation"); }
      else if (/\binvoice\b/i.test(low)) { state.mode = "invoice"; modeSel.value = "invoice"; changes.push("Template: GST Invoice"); }
      else if (/\bletter\b/i.test(low)) { state.mode = "letter"; modeSel.value = "letter"; changes.push("Template: Letter"); }
      else if (/\b(resume|cv)\b/i.test(low)) { state.mode = "resume"; modeSel.value = "resume"; changes.push("Template: Resume"); }
      else if (/\b(notes|report)\b/i.test(low)) { state.mode = "notes"; modeSel.value = "notes"; changes.push("Template: Report/Notes"); }

      // 3. GST commands
      const gstM = low.match(/\bgst\s*(\d{1,2})\s*%?/i);
      if (gstM) {
        const allowed = [0, 5, 12, 18, 28];
        const req = Number(gstM[1]);
        const pick = allowed.reduce((a, b) => Math.abs(b - req) < Math.abs(a - req) ? b : a, 18);
        state.gstRate = pick; gstSel.value = String(pick); changes.push(`GST ${pick}%`);
      } else if (/\bgst\s*(hatao|remove|off|zero)\b/i.test(low)) {
        state.gstRate = 0; gstSel.value = "0"; changes.push("GST 0%");
      }

      // 4. Watermark / stamp
      const wmM = cmd.match(/(?:watermark|stamp)\s+(.+)/i);
      if (/\b(remove watermark|watermark hatao|stamp hatao)\b/i.test(low)) {
        state.watermark = ""; changes.push("Watermark removed");
      } else if (wmM && wmM[1]) {
        state.watermark = wmM[1].trim().slice(0, 22); changes.push(`Watermark: ${state.watermark}`);
      }

      // 5. Company / Client / Notes
      const orgM = cmd.match(/\b(?:company|org|business|naam)\s*[:=-]?\s+(.+)/i);
      if (orgM && orgM[1] && !/add item/i.test(cmd)) { state.org = orgM[1].trim(); orgIn.value = state.org; changes.push(`Org: ${state.org}`); }
      const cliM = cmd.match(/(?:\b(?:client|recipient|customer)\s*[:=-]?\s+|^to\s*[:=-]\s*)(.+)/i);
      if (cliM && cliM[1] && !/^(pdf|print|quote|invoice|letter|resume|cv|notes|report)\b/i.test(cliM[1].trim())) { state.client = cliM[1].trim(); clientIn.value = state.client; changes.push(`Client: ${state.client}`); }
      const noteM = cmd.match(/\b(?:note|notes|disclaimer|terms)\s*[:=-]\s+(.+)/i);
      if (noteM && noteM[1]) { state.notes = noteM[1].trim(); notesIn.value = state.notes; changes.push("Notes updated"); }

      // 6. Add / remove line item
      const addM = cmd.match(/(?:add item|item jodo)\s+(.+?)\s+(\d+)\s+(\d+)/i);
      const addSimpleM = cmd.match(/(?:add item|item jodo)\s+(.+?)\s+(\d+)$/i);
      if (addM) {
        state.items.push({ desc: addM[1].trim(), qty: Math.max(1, Number(addM[2])), rate: Math.max(0, Number(addM[3])) });
        drawItems(); changes.push(`Added item: ${addM[1].trim()}`);
      } else if (addSimpleM) {
        state.items.push({ desc: addSimpleM[1].trim(), qty: 1, rate: Math.max(0, Number(addSimpleM[2])) });
        drawItems(); changes.push(`Added item: ${addSimpleM[1].trim()}`);
      } else if (/\b(remove last item|last item hatao|delete item)\b/i.test(low) && state.items.length) {
        state.items.pop(); drawItems(); changes.push("Removed last item");
      }

      // 7. Font size & theme color & signature
      if (/\b(font\s*(bada|bigger|large|big)|bada\s*likho)\b/i.test(low)) {
        state.fontSize = Math.min(22, (Number(state.fontSize) || 13) + 2); changes.push(`Font ${state.fontSize}px`);
      } else if (/\b(font\s*(chhota|smaller|small)|chhota\s*likho)\b/i.test(low)) {
        state.fontSize = Math.max(10, (Number(state.fontSize) || 13) - 2); changes.push(`Font ${state.fontSize}px`);
      }
      const colors = { blue: "#0284C7", green: "#16A34A", red: "#DC2626", black: "#0F172A", dark: "#0F172A", purple: "#7C3AED", amber: "#D97706" };
      Object.keys(colors).forEach((cn) => {
        if (new RegExp(`\\b(theme|color|colour|rang)\\s+${cn}\\b`, "i").test(low)) {
          state.accent = colors[cn]; changes.push(`Theme: ${cn}`);
        }
      });
      if (/\b(signature hatao|remove signature|no signature)\b/i.test(low)) { state.showSignature = false; changes.push("Signature hidden"); }
      else if (/\b(signature|sign|hastakshar)\b/i.test(low)) { state.showSignature = true; changes.push("Signature added"); }

      if (/\b(print|pdf save|save pdf)\b/i.test(low)) {
        undoStack.pop(); syncHistoryBtns();
        window.print();
        agentStatus.textContent = "Opened Print / Save as PDF.";
        return;
      }

      if (!changes.length) {
        // Fallback: append requested instruction cleanly into Notes so nothing is silently lost
        undoStack.pop(); syncHistoryBtns();
        agentStatus.textContent = "Try: 'black and white crisp', 'rotate 90', 'bright karo', 'gst 12%', 'watermark PAID', 'add item Service 1 1500', 'signature on', 'theme green', 'font bada'.";
        return;
      }
      agentIn.value = "";
      renderPreview(true);
      syncHistoryBtns();
      agentStatus.textContent = `Agent applied: ${changes.join(" · ")} (Undo se wapas la sakte hain)`;
      toast("Background Agent applied changes!");
    }

    const agentBtn = el("button", { type: "button", class: "ku-sw-btn", id: "ku-doc-agent-run", text: "Apply", onclick: () => runBackgroundAgent(agentIn.value) });
    agentIn.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") runBackgroundAgent(agentIn.value);
    });
    // Keyboard shortcuts Ctrl+Z / Ctrl+Y inside Document Master
    wrap.addEventListener("keydown", (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z" && !ev.shiftKey) {
        if (undoStack.length && ev.target === agentIn) { ev.preventDefault(); undoBtn.click(); }
      } else if ((ev.ctrlKey || ev.metaKey) && (ev.key.toLowerCase() === "y" || (ev.key.toLowerCase() === "z" && ev.shiftKey))) {
        if (redoStack.length && ev.target === agentIn) { ev.preventDefault(); redoBtn.click(); }
      }
    });

    // Save snapshot before manual edits when focus enters input
    [modeSel, gstSel].forEach((n) => n.addEventListener("change", () => { pushSnapshot(); renderPreview(true); }));
    [orgIn, clientIn, docNoIn, notesIn].forEach((n) => {
      n.addEventListener("focus", () => { n._kuPreEdit = cloneState(); });
      n.addEventListener("change", () => {
        if (n._kuPreEdit) { undoStack.push(n._kuPreEdit); if (undoStack.length > 40) undoStack.shift(); redoStack.length = 0; syncHistoryBtns(); n._kuPreEdit = null; }
      });
      n.addEventListener("input", () => renderPreview(true));
    });

    drawItems();
    renderPreview(false);
    syncHistoryBtns();

    wrap.append(
      // Compact Silent Background Agent Bar + Undo / Redo / Reset right on top!
      el("div", { style: "background:#F0F9FF;border:1.5px solid #38BDF8;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:7px;" }, [
        el("div", { class: "ku-max-row" }, [
          el("span", { style: "font-size:0.74rem;font-weight:800;color:#0369A1;letter-spacing:0.05em;", text: "BACKGROUND AGENT" }),
          agentIn, agentBtn, undoBtn, redoBtn, resetBtn
        ]),
        agentStatus
      ]),
      el("div", { class: "ku-max-row" }, [
        fileIn,
        el("button", { type: "button", class: "ku-sw-btn", id: "ku-doc-upload-scan", text: "Upload Scanned Doc / Photo", onclick: () => fileIn.click() }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "B&W Crisp", onclick: () => runBackgroundAgent("black and white crisp") }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Rotate 90°", onclick: () => runBackgroundAgent("rotate 90") }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Bright+", onclick: () => runBackgroundAgent("bright karo") }),
        el("button", { type: "button", class: "ku-sw-btn", text: "Save as PDF / Print A4", onclick: () => window.print() })
      ]),
      el("div", { class: "ku-max-row" }, [
        el("span", { style: "font-size:0.74rem;font-weight:700;color:#334155;", text: "Quick Stamp:" }),
        ...["PAID", "DRAFT", "VERIFIED", "URGENT"].map((st) => el("button", { type: "button", class: "ku-sw-pill", text: st, onclick: () => runBackgroundAgent("watermark " + st) })),
        el("button", { type: "button", class: "ku-sw-pill", text: "Clear Stamp", onclick: () => runBackgroundAgent("remove watermark") }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "SHA-256 Integrity Hash", onclick: async () => {
          try {
            const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(preview.innerText || ""));
            const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
            agentStatus.textContent = "Doc SHA-256: " + hex.slice(0, 32) + "… (copied!)";
            copy(hex, toast);
          } catch (_) { toast("Hash unavailable."); }
        } })
      ]),
      el("div", { class: "ku-max-row" }, [modeSel, gstSel, docNoIn]),
      el("div", { class: "ku-max-row" }, [orgIn, clientIn]),
      itemsWrap,
      el("div", { class: "ku-max-row" }, [
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "+ Add Line Item", onclick: () => { pushSnapshot(); state.items.push({ desc: "Service / Item", qty: 1, rate: 1000 }); drawItems(); renderPreview(true); } }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Export .txt", onclick: () => { saveFile(`khatu-${state.mode}.txt`, preview.innerText, "text/plain;charset=utf-8"); toast("Exported text copy!"); } })
      ]),
      notesIn,
      preview
    );
    return wrap;
  }

  /* ================= 5. AUDIO & VOICE STUDIO (MAX) ================= */
  function buildAudioStudioMax(toast) {
    let audioCtx = null, osc = null, noiseNode = null, panNode = null, micStream = null, micRaf = null, recorder = null, recChunks = [];
    const getCtx = () => {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    };
    const stopTone = () => {
      try { if (osc) { osc.stop(); osc.disconnect(); osc = null; } } catch (_) {}
      try { if (noiseNode) { noiseNode.stop(); noiseNode.disconnect(); noiseNode = null; } } catch (_) {}
    };

    return makeTabs([
      {
        id: "tone",
        label: "Tone, Hz & Stereo Test",
        render: () => {
          const freq = el("input", { type: "range", min: "20", max: "16000", value: "440", style: "flex:1;" });
          const freqLbl = el("strong", { style: "color:#0369A1;min-width:72px;", text: "440 Hz" });
          const wave = el("select", { class: "ku-max-sel" }, [
            el("option", { value: "sine", text: "Sine (Pure)" }),
            el("option", { value: "square", text: "Square" }),
            el("option", { value: "triangle", text: "Triangle" }),
            el("option", { value: "sawtooth", text: "Sawtooth" })
          ]);
          const play = (panVal) => {
            stopTone();
            const ctx = getCtx();
            osc = ctx.createOscillator();
            const gain = ctx.createGain();
            gain.gain.value = 0.14;
            osc.type = wave.value;
            osc.frequency.value = Number(freq.value) || 440;
            if (ctx.createStereoPanner) {
              panNode = ctx.createStereoPanner();
              panNode.pan.value = panVal;
              osc.connect(gain).connect(panNode).connect(ctx.destination);
            } else {
              osc.connect(gain).connect(ctx.destination);
            }
            osc.start();
          };
          const playNoise = () => {
            stopTone();
            const ctx = getCtx();
            const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.12;
            noiseNode = ctx.createBufferSource();
            noiseNode.buffer = buf;
            noiseNode.loop = true;
            noiseNode.connect(ctx.destination);
            noiseNode.start();
          };
          freq.addEventListener("input", () => {
            freqLbl.textContent = `${freq.value} Hz`;
            if (osc) osc.frequency.value = Number(freq.value);
          });
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [freqLbl, freq, wave]),
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn", text: "Play Both (Stereo)", onclick: () => play(0) }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Test Left Speaker", onclick: () => play(-1) }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Test Right Speaker", onclick: () => play(1) }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Focus White Noise", onclick: playNoise }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Stop Audio", onclick: stopTone })
            ]),
            el("div", { class: "ku-max-row" }, [40, 174, 432, 440, 528, 1000].map((hz) =>
              el("button", { type: "button", class: "ku-sw-pill", text: `${hz} Hz`, onclick: () => { freq.value = String(hz); freqLbl.textContent = `${hz} Hz`; play(0); } })
            ))
          ]);
        }
      },
      {
        id: "mic",
        label: "Mic Meter & Voice Recorder",
        render: () => {
          const canvas = el("canvas", { width: "600", height: "110", style: "width:100%;height:110px;background:#F8FAFC;border-radius:10px;border:1.5px solid #94A3B8;" });
          const status = el("div", { style: "font-size:0.8rem;color:#334155;", text: "Press Start Mic Test to see live waveform & record voiceover." });
          const audioSlot = el("div", {});
          const stopMic = () => {
            if (micRaf) { cancelAnimationFrame(micRaf); micRaf = null; }
            if (recorder && recorder.state !== "inactive") try { recorder.stop(); } catch (_) {}
            if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
          };
          const startMic = async () => {
            try {
              stopMic();
              micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
              const ctx = getCtx();
              const src = ctx.createMediaStreamSource(micStream);
              const an = ctx.createAnalyser();
              an.fftSize = 512;
              src.connect(an);
              const data = new Uint8Array(an.frequencyBinCount);
              const g = canvas.getContext("2d");
              status.textContent = "Microphone LIVE — speak to check waveform levels.";
              const loop = () => {
                micRaf = requestAnimationFrame(loop);
                an.getByteTimeDomainData(data);
                g.fillStyle = "#F8FAFC";
                g.fillRect(0, 0, canvas.width, canvas.height);
                g.strokeStyle = "#0284C7";
                g.lineWidth = 2;
                g.beginPath();
                for (let i = 0; i < data.length; i++) {
                  const x = (i / data.length) * canvas.width;
                  const y = (data[i] / 255) * canvas.height;
                  if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
                }
                g.stroke();
              };
              loop();
              recChunks = [];
              recorder = new MediaRecorder(micStream);
              recorder.ondataavailable = (ev) => { if (ev.data.size > 0) recChunks.push(ev.data); };
              recorder.onstop = () => {
                if (!recChunks.length) return;
                const blob = new Blob(recChunks, { type: "audio/webm" });
                const url = URL.createObjectURL(blob);
                audioSlot.innerHTML = "";
                const player = el("audio", { controls: "controls", src: url, style: "width:100%;" });
                const dl = el("a", { href: url, download: "khatu-voice-recording.webm", class: "ku-sw-btn", style: "margin-top:8px;display:inline-flex;", text: "Download Voice Clip (.webm)" });
                audioSlot.append(player, dl);
                toast("Voice clip ready to play & download!");
              };
              recorder.start();
            } catch (err) {
              status.textContent = "Microphone access denied or unavailable: " + (err && err.message ? err.message : "check permissions");
            }
          };
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn", text: "Start Mic & Record", onclick: startMic }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Stop & Save Clip", onclick: () => { stopMic(); status.textContent = "Recording stopped."; } })
            ]),
            status, canvas, audioSlot
          ]);
        }
      },
      {
        id: "tts",
        label: "WPM Pacing & Voice Preview",
        render: () => {
          const ta = el("textarea", { class: "ku-max-ta", rows: "4", placeholder: "Paste narration script in Hindi or English to calculate speaking time & preview voiceover..." });
          const info = el("div", { style: "font-size:0.82rem;color:#0369A1;font-weight:700;", text: "Words: 0 · Speaking time @145 WPM: 0s" });
          const langSel = el("select", { class: "ku-max-sel" }, [
            el("option", { value: "en-IN", text: "Voice: English (India)" }),
            el("option", { value: "hi-IN", text: "Voice: Hindi (India)" })
          ]);
          ta.addEventListener("input", () => {
            const w = ta.value.trim().split(/\s+/).filter(Boolean).length;
            info.textContent = `Words: ${w} · Slow (120 WPM): ${Math.round((w / 120) * 60)}s · Normal (145 WPM): ${Math.round((w / 145) * 60)}s · Fast (175 WPM): ${Math.round((w / 175) * 60)}s`;
          });
          const speak = () => {
            if (!("speechSynthesis" in window)) { toast("Speech preview not supported."); return; }
            window.speechSynthesis.cancel();
            const u = new SpeechSynthesisUtterance(ta.value.trim() || "Welcome to Khatu Universal Audio and Voice Studio.");
            u.lang = langSel.value;
            window.speechSynthesis.speak(u);
          };
          return el("div", { class: "ku-max-wrap" }, [
            ta, info,
            el("div", { class: "ku-max-row" }, [
              langSel,
              el("button", { type: "button", class: "ku-sw-btn", text: "Speak Script Preview", onclick: speak }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Stop Speech", onclick: () => window.speechSynthesis && window.speechSynthesis.cancel() })
            ])
          ]);
        }
      },
      {
        id: "chapters",
        label: "Chapters & Loudness Guide",
        render: () => {
          const chKey = "ku_max_audio_ch_v1";
          const chs = readLS(chKey, [
            { t: "00:00", title: "Intro & Hook" },
            { t: "01:15", title: "Main Topic Breakdown" },
            { t: "04:40", title: "Tips & Outro CTA" }
          ]);
          const list = el("div", { class: "ku-max-wrap" });
          const out = el("div", { class: "ku-max-out" });
          const draw = () => {
            writeLS(chKey, chs);
            list.innerHTML = "";
            chs.forEach((c, i) => {
              const tIn = el("input", { type: "text", class: "ku-max-in", value: c.t, style: "width:78px;", oninput: () => { c.t = tIn.value; renderOut(); } });
              const nIn = el("input", { type: "text", class: "ku-max-in", value: c.title, style: "flex:1;min-width:160px;", oninput: () => { c.title = nIn.value; renderOut(); } });
              list.appendChild(el("div", { class: "ku-max-row" }, [tIn, nIn, el("button", { type: "button", class: "ku-sw-btn-ghost", text: "×", onclick: () => { chs.splice(i, 1); draw(); } })]));
            });
            renderOut();
          };
          const renderOut = () => {
            writeLS(chKey, chs);
            out.textContent = `YOUTUBE / SPOTIFY CHAPTERS:\n${chs.map((c) => `${c.t} ${c.title}`).join("\n")}\n\nMASTERING LOUDNESS TARGETS:\n• YouTube / Reels / Shorts: -14 LUFS (True Peak -1.0 dBTP)\n• Spotify / Apple Podcasts: -16 LUFS stereo / -19 LUFS mono\n• Voiceover Raw Noise Floor: below -55 dB (apply High-Pass filter @80 Hz)`;
          };
          draw();
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn", text: "+ Add Chapter", onclick: () => { chs.push({ t: "06:00", title: "New Section" }); draw(); } }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Chapters", onclick: () => copy(out.textContent, toast) })
            ]),
            list, out
          ]);
        }
      }
    ], () => {
      stopTone();
      if (micRaf) { cancelAnimationFrame(micRaf); micRaf = null; }
      if (recorder && recorder.state !== "inactive") { try { recorder.stop(); } catch (_) {} }
      if (micStream) { micStream.getTracks().forEach((t) => t.stop()); micStream = null; }
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
      try { if (audioCtx && audioCtx.state !== "closed") { audioCtx.close(); audioCtx = null; } } catch (_) {}
    });
  }

  /* ================= 6. CODE ASSISTANT (MAX WORKBENCH) ================= */
  function buildCodeAssistantMax(toast) {
    return makeTabs([
      {
        id: "json",
        label: "JSON Formatter",
        render: () => {
          const ta = el("textarea", { class: "ku-max-ta", rows: "6", placeholder: 'Paste raw JSON e.g. {"name":"Khatu","apps":6}' });
          const out = el("div", { class: "ku-max-out", text: "Formatted JSON output appears here." });
          const fmt = (spaces) => {
            try {
              const obj = JSON.parse(ta.value);
              const res = JSON.stringify(obj, null, spaces);
              out.textContent = res;
              toast(spaces ? "JSON formatted & valid!" : "JSON minified!");
            } catch (e) {
              out.textContent = "INVALID JSON: " + e.message;
            }
          };
          return el("div", { class: "ku-max-wrap" }, [
            ta,
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn", text: "Beautify (2 spaces)", onclick: () => fmt(2) }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Minify", onclick: () => fmt(0) }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Output", onclick: () => copy(out.textContent, toast) })
            ]),
            out
          ]);
        }
      },
      {
        id: "regex",
        label: "Regex Tester",
        render: () => {
          const pat = el("input", { type: "text", class: "ku-max-in", value: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", style: "flex:1;min-width:200px;" });
          const flags = el("input", { type: "text", class: "ku-max-in", value: "gi", style: "width:60px;" });
          const sample = el("textarea", { class: "ku-max-ta", rows: "4", placeholder: "Test string..." });
          sample.value = "Contact info@khatuuniversal.in or support@example.com for help.";
          const out = el("div", { class: "ku-max-out" });
          const run = () => {
            try {
              const re = new RegExp(pat.value, flags.value || "g");
              const m = Array.from(sample.value.matchAll(re)).map((x, i) => `#${i + 1} [idx ${x.index}]: ${x[0]}`);
              out.textContent = m.length ? `MATCHES FOUND (${m.length}):\n${m.join("\n")}` : "No matches found.";
            } catch (e) { out.textContent = "Regex Error: " + e.message; }
          };
          const PRESETS = [
            ["Email", "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}"],
            ["Phone (IN)", "\\b[6-9]\\d{9}\\b"],
            ["GSTIN", "\\b\\d{2}[A-Z]{5}\\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]\\b"],
            ["UPI ID", "[a-zA-Z0-9.\\-_]{2,256}@[a-zA-Z]{2,64}"],
            ["URL", "https?://[^\\s]+"]
          ];
          run();
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-row" }, [pat, flags, el("button", { type: "button", class: "ku-sw-btn", text: "Test Regex", onclick: run })]),
            el("div", { class: "ku-max-row" }, PRESETS.map(([lbl, r]) => el("button", { type: "button", class: "ku-sw-pill", text: lbl, onclick: () => { pat.value = r; run(); } }))),
            sample, out
          ]);
        }
      },
      {
        id: "crypto",
        label: "Base64 / URL / SHA-256",
        render: () => {
          const ta = el("textarea", { class: "ku-max-ta", rows: "3", placeholder: "Enter text to encode, decode, or hash..." });
          const out = el("div", { class: "ku-max-out", text: "Result appears here." });
          const b64Enc = () => { try { out.textContent = btoa(unescape(encodeURIComponent(ta.value))); } catch (e) { out.textContent = e.message; } };
          const b64Dec = () => { try { out.textContent = decodeURIComponent(escape(atob(ta.value.trim()))); } catch (e) { out.textContent = "Invalid Base64: " + e.message; } };
          const sha256 = async () => {
            const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ta.value));
            out.textContent = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
          };
          return el("div", { class: "ku-max-wrap" }, [
            ta,
            el("div", { class: "ku-max-row" }, [
              el("button", { type: "button", class: "ku-sw-btn", text: "Base64 Encode", onclick: b64Enc }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Base64 Decode", onclick: b64Dec }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "URL Encode", onclick: () => { out.textContent = encodeURIComponent(ta.value); } }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "SHA-256 Hash", onclick: sha256 }),
              el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy", onclick: () => copy(out.textContent, toast) })
            ]),
            out
          ]);
        }
      },
      {
        id: "diff",
        label: "Code Diff Checker",
        render: () => {
          const a = el("textarea", { class: "ku-max-ta", rows: "4", placeholder: "Original code..." });
          const b = el("textarea", { class: "ku-max-ta", rows: "4", placeholder: "Modified code..." });
          const out = el("div", { class: "ku-max-out" });
          const compare = () => {
            const la = a.value.split("\n"), lb = b.value.split("\n");
            const max = Math.max(la.length, lb.length);
            out.innerHTML = "";
            for (let i = 0; i < max; i++) {
              const x = la[i], y = lb[i];
              if (x === y) out.appendChild(el("span", { class: "ku-max-diff-eq", text: `  ${i + 1}: ${x == null ? "" : x}` }));
              else {
                if (x !== undefined) out.appendChild(el("span", { class: "ku-max-diff-rem", text: `- ${i + 1}: ${x}` }));
                if (y !== undefined) out.appendChild(el("span", { class: "ku-max-diff-add", text: `+ ${i + 1}: ${y}` }));
              }
            }
          };
          return el("div", { class: "ku-max-wrap" }, [
            el("div", { class: "ku-max-grid" }, [a, b]),
            el("button", { type: "button", class: "ku-sw-btn", style: "align-self:flex-start;", text: "Compare Diff", onclick: compare }),
            out
          ]);
        }
      },
      {
        id: "audit",
        label: "Safety & Contrast Checker",
        render: () => {
          const codeIn = el("textarea", { class: "ku-max-ta", rows: "4", placeholder: "Paste JS / HTML / config snippet to check basic security hygiene (XSS, hardcoded keys, HTTP links, eval)..." });
          const out = el("div", { class: "ku-max-out", text: "Click Run Safety Check to inspect your snippet locally (nothing leaves your device)." });
          const scan = () => {
            const s = codeIn.value || "";
            const warns = [];
            if (/\.innerHTML\s*=/.test(s)) warns.push("• Found .innerHTML assignment — prefer textContent for untrusted input (XSS safety).");
            if (/\beval\s*\(|new\s+Function\s*\(/.test(s)) warns.push("• Found eval()/new Function() — avoid dynamic code execution.");
            if (/(api[_-]?key|secret|password|token)\s*[:=]\s*["'][^"']{8,}["']/i.test(s)) warns.push("• Possible hardcoded credential/API key detected — move to environment variables.");
            if (/http:\/\/(?!localhost|127\.0\.0\.1)/i.test(s)) warns.push("• Plain http:// URL found — prefer https://.");
            if (/rundll32|powershell\s+-enc|cmd\.exe\s+\/c/i.test(s)) warns.push("• Shell launcher command found — may trigger antivirus heuristics on desktop builds.");
            out.textContent = warns.length ? `ISSUES FOUND (${warns.length}):\n${warns.join("\n")}` : "CLEAN: No basic security hygiene warnings detected in this snippet.";
          };
          const fg = el("input", { type: "color", value: "#0F172A" });
          const bg = el("input", { type: "color", value: "#FFFFFF" });
          const crOut = el("strong", { style: "color:#0369A1;", text: "Contrast: 17.85:1 (AAA Pass)" });
          const lum = (hex) => {
            const c = hex.replace("#", "");
            const ch = [0, 2, 4].map((i) => {
              const v = parseInt(c.slice(i, i + 2), 16) / 255;
              return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
            });
            return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
          };
          const calcC = () => {
            const l1 = lum(fg.value), l2 = lum(bg.value);
            const r = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
            const grade = r >= 7 ? "AAA Pass" : r >= 4.5 ? "AA Pass" : r >= 3 ? "AA Large Only" : "Fail (Too Faint)";
            crOut.textContent = `Contrast: ${r.toFixed(2)}:1 (${grade})`;
          };
          fg.addEventListener("input", calcC);
          bg.addEventListener("input", calcC);
          return el("div", { class: "ku-max-wrap" }, [
            codeIn,
            el("button", { type: "button", class: "ku-sw-btn", style: "align-self:flex-start;", text: "Run Safety Check", onclick: scan }),
            out,
            el("div", { class: "ku-max-card ku-max-row" }, [
              el("span", { style: "font-weight:700;", text: "WCAG Text:" }), fg,
              el("span", { style: "font-weight:700;", text: "Background:" }), bg,
              crOut
            ])
          ]);
        }
      }
    ]);
  }

  function mount(container, slug, opts) {
    if (!container) return () => {};
    injectMaxCss();
    if (typeof container._kuMaxCleanup === "function") {
      try { container._kuMaxCleanup(); } catch (_) {}
      container._kuMaxCleanup = null;
    }
    const toast = (opts && typeof opts.toast === "function") ? opts.toast : () => {};
    container.innerHTML = "";

    const map = {
      "ai-video-studio-lite": ["MAX VIDEO PRODUCTION SUITE", buildVideoStudioMax],
      "script-storyboard-generator": ["MAX STORYBOARD & TELEPROMPTER", buildStoryboardMax],
      "legacy-pc-booster": ["MAX SYSTEM DIAGNOSTICS & OPTIMIZER", buildPcBoosterMax],
      "document-pdf-master": ["MAX GST INVOICE, SCAN & A4 PDF COMPOSER", buildPdfMasterMax],
      "audio-voice-studio": ["MAX AUDIO, MIC & FREQUENCY LAB", buildAudioStudioMax],
      "code-assistant": ["MAX DEVELOPER WORKBENCH", buildCodeAssistantMax]
    };
    const hit = map[slug];
    if (!hit) return () => {};
    const node = hit[1](toast);
    container.append(
      el("div", { style: "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;" }, [
        el("strong", { style: "color:#0369A1;font-size:0.9rem;letter-spacing:0.04em;", text: hit[0] }),
        el("span", { class: "ku-sw-free-chip", text: "MAX EDITION · BUILT-IN" })
      ]),
      node
    );
    const cleanup = () => {
      if (node && typeof node._kuCleanup === "function") {
        try { node._kuCleanup(); } catch (_) {}
      }
    };
    container._kuMaxCleanup = cleanup;
    return cleanup;
  }

  window.KUFlagshipMax = { mount };
})();
