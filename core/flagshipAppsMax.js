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
      kids.forEach((c) => {
        if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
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
  function writeLS(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  }

  function injectMaxCss() {
    if (document.getElementById("ku-sw-max-css")) return;
    const st = document.createElement("style");
    st.id = "ku-sw-max-css";
    st.textContent = `
      .ku-max-wrap{display:flex;flex-direction:column;gap:14px;}
      .ku-max-tabs{display:flex;flex-wrap:wrap;gap:6px;padding-bottom:8px;border-bottom:1px solid rgba(148,163,184,0.22);}
      .ku-max-tab{background:rgba(15,23,42,0.75);color:#CBD5E1;border:1px solid rgba(148,163,184,0.28);border-radius:9px;padding:7px 12px;font-size:0.78rem;font-weight:700;cursor:pointer;}
      .ku-max-tab.active{background:var(--swc,#00E5FF);color:#05070E;border-color:transparent;}
      .ku-max-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;}
      .ku-max-card{background:rgba(15,23,42,0.68);border:1px solid rgba(148,163,184,0.24);border-radius:12px;padding:12px;color:#E2E8F0;font-size:0.8rem;}
      .ku-max-card strong{display:block;font-size:1.05rem;color:#F8FAFC;margin-top:2px;}
      .ku-max-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
      .ku-max-in,.ku-max-ta,.ku-max-sel{background:#0B1120;color:#F8FAFC;border:1px solid rgba(148,163,184,0.34);border-radius:9px;padding:8px 10px;font-size:0.82rem;font-family:inherit;}
      .ku-max-ta{width:100%;box-sizing:border-box;resize:vertical;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;}
      .ku-max-out{background:#050812;color:#E2E8F0;border:1px solid rgba(56,189,248,0.26);border-radius:10px;padding:12px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:0.78rem;white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto;}
      .ku-max-paper{background:#FFFFFF;color:#0F172A;border-radius:10px;padding:24px;border:1px solid #CBD5E1;font-family:system-ui,-apple-system,sans-serif;line-height:1.45;font-size:0.84rem;box-shadow:0 8px 24px rgba(0,0,0,0.2);}
      .ku-max-paper table{width:100%;border-collapse:collapse;margin:10px 0;}
      .ku-max-paper th,.ku-max-paper td{border:1px solid #CBD5E1;padding:6px 8px;text-align:left;font-size:0.8rem;}
      .ku-max-paper th{background:#F1F5F9;}
      .ku-max-bar{height:10px;background:#1E293B;border-radius:999px;overflow:hidden;}
      .ku-max-bar>i{display:block;height:100%;background:linear-gradient(90deg,#22C55E,#00E5FF);transition:width .2s ease;}
      .ku-max-shot{display:grid;grid-template-columns:1fr;gap:6px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.26);border-radius:12px;padding:11px;}
      .ku-max-tele{background:#020617;color:#F8FAFC;border:2px solid var(--swc,#A855F7);border-radius:12px;padding:18px;height:220px;overflow:hidden;position:relative;font-size:1.35rem;line-height:1.65;text-align:center;}
      .ku-max-diff-add{color:#4ADE80;background:rgba(34,197,94,0.12);padding:1px 4px;display:block;}
      .ku-max-diff-rem{color:#FB7185;background:rgba(244,63,94,0.12);padding:1px 4px;display:block;}
      .ku-max-diff-eq{color:#94A3B8;padding:1px 4px;display:block;}
      @media print{
        body *{visibility:hidden !important;}
        #ku-max-print-area,#ku-max-print-area *{visibility:visible !important;}
        #ku-max-print-area{position:fixed !important;left:0;top:0;width:100%;background:#FFFFFF !important;color:#000000 !important;box-shadow:none !important;border:0 !important;padding:20px !important;}
      }
    `;
    document.head.appendChild(st);
  }

  function makeTabs(items) {
    const wrap = el("div", { class: "ku-max-wrap" });
    const bar = el("div", { class: "ku-max-tabs" });
    const body = el("div", {});
    const btns = [];
    const show = (id) => {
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
          const stat = el("div", { style: "font-size:0.8rem;color:#38BDF8;font-weight:700;" });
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
                  el("span", { style: "font-weight:800;color:#00E5FF;min-width:54px;", text: `#${i + 1}` }),
                  durIn, el("span", { style: "font-size:0.75rem;color:#94A3B8;", text: "sec" }),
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
          const info = el("div", { style: "font-size:0.8rem;color:#C084FC;font-weight:700;" });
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
                  el("span", { style: "color:#C084FC;font-weight:800;font-size:0.75rem;", text: `SCENE ${String(i + 1).padStart(2, "0")}` }),
                  el("div", { class: "ku-max-row" }, [
                    i > 0 ? el("button", { type: "button", class: "ku-sw-btn-ghost", style: "padding:3px 7px;font-size:0.7rem;", text: "↑", onclick: () => { const t = scenes[i - 1]; scenes[i - 1] = scenes[i]; scenes[i] = t; draw(); } }) : null,
                    i < scenes.length - 1 ? el("button", { type: "button", class: "ku-sw-btn-ghost", style: "padding:3px 7px;font-size:0.7rem;", text: "↓", onclick: () => { const t = scenes[i + 1]; scenes[i + 1] = scenes[i]; scenes[i] = t; draw(); } }) : null,
                    el("button", { type: "button", class: "ku-sw-btn-ghost", style: "padding:3px 7px;font-size:0.7rem;", text: "×", onclick: () => { scenes.splice(i, 1); draw(); } })
                  ])
                ]),
                titleIn,
                el("div", { class: "ku-max-row" }, [typeIn, durIn, el("span", { style: "font-size:0.72rem;color:#94A3B8;", text: "s" })]),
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
              el("span", { style: "font-size:0.76rem;color:#94A3B8;", text: "Speed:" }),
              speed
            ]),
            screen
          ]);
        }
      }
    ]);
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
          const add = (k, v) => grid.appendChild(el("div", { class: "ku-max-card" }, [el("span", { style: "color:#94A3B8;font-size:0.72rem;text-transform:uppercase;", text: k }), el("strong", { text: v })]));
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
          grid.appendChild(el("div", { class: "ku-max-card" }, [el("span", { style: "color:#94A3B8;font-size:0.72rem;text-transform:uppercase;", text: "Browser Storage Free" }), quotaEl]));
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
          const summary = el("div", { style: "font-size:0.82rem;color:#4ADE80;font-weight:700;" });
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
              el("span", { style: "color:#38BDF8;font-weight:700;font-size:0.75rem;", text: `~${t.mb} MB` })
            ]);
          }));
          update();
          wrap.append(summary, el("div", { class: "ku-max-bar" }, [bar]), itemsEl);
          return wrap;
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
      items: [
        { desc: "Website & Web App Development", qty: 1, rate: 15000 },
        { desc: "SEO & Performance Optimization", qty: 1, rate: 5000 }
      ]
    });

    const wrap = el("div", { class: "ku-max-wrap" });
    const modeSel = el("select", { class: "ku-max-sel" }, [
      el("option", { value: "invoice", text: "Template: GST Tax Invoice (India)" }),
      el("option", { value: "quote", text: "Template: Project Quotation" }),
      el("option", { value: "letter", text: "Template: Business Letter" }),
      el("option", { value: "notes", text: "Template: Study Notes / Report" }),
      el("option", { value: "resume", text: "Template: Resume / CV" })
    ]);
    modeSel.value = state.mode;
    const orgIn = el("input", { type: "text", class: "ku-max-in", value: state.org, placeholder: "Your Name / Company", style: "flex:1;min-width:160px;" });
    const clientIn = el("input", { type: "text", class: "ku-max-in", value: state.client, placeholder: "Recipient / Client / Title", style: "flex:1;min-width:160px;" });
    const docNoIn = el("input", { type: "text", class: "ku-max-in", value: state.docNo, placeholder: "Doc # / Date", style: "width:140px;" });
    const gstSel = el("select", { class: "ku-max-sel" }, [
      el("option", { value: "0", text: "GST 0%" }),
      el("option", { value: "5", text: "GST 5%" }),
      el("option", { value: "12", text: "GST 12%" }),
      el("option", { value: "18", text: "GST 18%" }),
      el("option", { value: "28", text: "GST 28%" })
    ]);
    gstSel.value = String(state.gstRate);
    const notesIn = el("textarea", { class: "ku-max-ta", rows: "3", placeholder: "Document body / terms / summary..." });
    notesIn.value = state.notes;
    const itemsWrap = el("div", { class: "ku-max-wrap" });
    const preview = el("div", { class: "ku-max-paper", id: "ku-max-print-area" });

    const renderPreview = () => {
      state.mode = modeSel.value;
      state.org = orgIn.value;
      state.client = clientIn.value;
      state.docNo = docNoIn.value;
      state.gstRate = Number(gstSel.value) || 0;
      state.notes = notesIn.value;
      writeLS(DKEY, state);

      const sub = state.items.reduce((a, x) => a + (Number(x.qty) || 0) * (Number(x.rate) || 0), 0);
      const gst = (sub * state.gstRate) / 100;
      const grand = sub + gst;
      const titleMap = { invoice: "TAX INVOICE", quote: "PROJECT QUOTATION", letter: "OFFICIAL LETTER", notes: "STRUCTURED REPORT / NOTES", resume: "CURRICULUM VITAE" };
      preview.innerHTML = "";
      preview.append(
        el("div", { style: "display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0F172A;padding-bottom:10px;margin-bottom:12px;" }, [
          el("div", {}, [
            el("h3", { style: "margin:0;font-size:1.2rem;color:#0F172A;", text: state.org || "KHATU UNIVERSAL" }),
            el("div", { style: "font-size:0.78rem;color:#475569;", text: `To: ${state.client || "-"}` })
          ]),
          el("div", { style: "text-align:right;" }, [
            el("strong", { style: "font-size:0.95rem;color:#0284C7;", text: titleMap[state.mode] || "DOCUMENT" }),
            el("div", { style: "font-size:0.76rem;color:#475569;", text: `Ref: ${state.docNo} · ${new Date().toLocaleDateString("en-IN")}` })
          ])
        ])
      );
      if (state.mode === "invoice" || state.mode === "quote") {
        const tbl = el("table", {}, [
          el("thead", {}, [el("tr", {}, [el("th", { text: "Item / Description" }), el("th", { text: "Qty" }), el("th", { text: "Rate (₹)" }), el("th", { text: "Amount (₹)" })])]),
          el("tbody", {}, state.items.map((it) => el("tr", {}, [
            el("td", { text: it.desc }),
            el("td", { text: String(it.qty) }),
            el("td", { text: Number(it.rate).toLocaleString("en-IN") }),
            el("td", { text: ((Number(it.qty) || 0) * (Number(it.rate) || 0)).toLocaleString("en-IN") })
          ])))
        ]);
        preview.appendChild(tbl);
        preview.appendChild(el("div", { style: "text-align:right;font-size:0.84rem;margin-top:8px;" }, [
          el("div", { text: `Subtotal: ₹${sub.toLocaleString("en-IN")}` }),
          state.gstRate > 0 ? el("div", { text: `CGST (${state.gstRate / 2}%): ₹${(gst / 2).toLocaleString("en-IN")} · SGST (${state.gstRate / 2}%): ₹${(gst / 2).toLocaleString("en-IN")}` }) : null,
          el("div", { style: "font-size:1.05rem;font-weight:800;margin-top:4px;color:#0F172A;", text: `Grand Total: ₹${grand.toLocaleString("en-IN")}` }),
          el("div", { style: "font-size:0.74rem;color:#475569;margin-top:2px;", text: numToWordsINR(grand) })
        ]));
      }
      preview.appendChild(el("p", { style: "white-space:pre-wrap;margin:14px 0 0;padding-top:10px;border-top:1px solid #E2E8F0;font-size:0.82rem;color:#334155;", text: state.notes }));
    };

    const drawItems = () => {
      itemsWrap.innerHTML = "";
      state.items.forEach((it, i) => {
        const dIn = el("input", { type: "text", class: "ku-max-in", value: it.desc, style: "flex:2;min-width:160px;", oninput: () => { it.desc = dIn.value; renderPreview(); } });
        const qIn = el("input", { type: "number", class: "ku-max-in", value: String(it.qty), style: "width:66px;", min: "1", oninput: () => { it.qty = Math.max(0, Number(qIn.value) || 0); renderPreview(); } });
        const rIn = el("input", { type: "number", class: "ku-max-in", value: String(it.rate), style: "width:105px;", min: "0", oninput: () => { it.rate = Math.max(0, Number(rIn.value) || 0); renderPreview(); } });
        itemsWrap.appendChild(el("div", { class: "ku-max-row" }, [
          dIn, qIn, rIn,
          el("button", { type: "button", class: "ku-sw-btn-ghost", text: "×", onclick: () => { state.items.splice(i, 1); drawItems(); renderPreview(); } })
        ]));
      });
    };

    [modeSel, orgIn, clientIn, docNoIn, gstSel, notesIn].forEach((n) => n.addEventListener("input", renderPreview));
    drawItems();
    renderPreview();

    wrap.append(
      el("div", { class: "ku-max-row" }, [modeSel, gstSel, docNoIn]),
      el("div", { class: "ku-max-row" }, [orgIn, clientIn]),
      itemsWrap,
      el("div", { class: "ku-max-row" }, [
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "+ Add Line Item", onclick: () => { state.items.push({ desc: "Service / Item", qty: 1, rate: 1000 }); drawItems(); renderPreview(); } }),
        el("button", { type: "button", class: "ku-sw-btn", text: "Save as PDF / Print A4", onclick: () => window.print() }),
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
          const freqLbl = el("strong", { style: "color:#38BDF8;min-width:72px;", text: "440 Hz" });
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
          const canvas = el("canvas", { width: "600", height: "110", style: "width:100%;height:110px;background:#050812;border-radius:10px;border:1px solid rgba(56,189,248,0.28);" });
          const status = el("div", { style: "font-size:0.8rem;color:#94A3B8;", text: "Press Start Mic Test to see live waveform & record voiceover." });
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
                g.fillStyle = "#050812";
                g.fillRect(0, 0, canvas.width, canvas.height);
                g.strokeStyle = "#38BDF8";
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
          const info = el("div", { style: "font-size:0.82rem;color:#38BDF8;font-weight:700;", text: "Words: 0 · Speaking time @145 WPM: 0s" });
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
      }
    ]);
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
      }
    ]);
  }

  function mount(container, slug, opts) {
    if (!container) return;
    injectMaxCss();
    const toast = (opts && typeof opts.toast === "function") ? opts.toast : () => {};
    container.innerHTML = "";

    const map = {
      "ai-video-studio-lite": ["MAX VIDEO PRODUCTION SUITE", buildVideoStudioMax],
      "script-storyboard-generator": ["MAX STORYBOARD & TELEPROMPTER", buildStoryboardMax],
      "legacy-pc-booster": ["MAX SYSTEM DIAGNOSTICS & OPTIMIZER", buildPcBoosterMax],
      "document-pdf-master": ["MAX GST INVOICE & A4 PDF COMPOSER", buildPdfMasterMax],
      "audio-voice-studio": ["MAX AUDIO, MIC & FREQUENCY LAB", buildAudioStudioMax],
      "code-assistant": ["MAX DEVELOPER WORKBENCH", buildCodeAssistantMax]
    };
    const hit = map[slug];
    if (!hit) return;
    container.append(
      el("div", { style: "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:8px;" }, [
        el("strong", { style: "color:var(--swc,#00E5FF);font-size:0.9rem;letter-spacing:0.04em;", text: hit[0] }),
        el("span", { class: "ku-sw-free-chip", text: "MAX EDITION · BUILT-IN" })
      ]),
      hit[1](toast)
    );
  }

  window.KUFlagshipMax = { mount };
})();
