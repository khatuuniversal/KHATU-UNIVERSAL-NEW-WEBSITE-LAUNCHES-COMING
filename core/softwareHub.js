/* KHATU UNIVERSAL — Intense Software Hub (3,000,000 / 30 Lakh Free Standalone Software Packages)
 * Formula: 100 Core Engines x 100 Domains x 60 Sub-Niches x 5 Standalone Editions = 3,000,000 Packages
 * Built-in Google Gemini API (GEMINI_API_KEY) workflow + Download -> Activation Key -> Instant Launch gate.
 * Isolated module: does NOT modify core/proceduralMatrix.js or any existing free tools.
 */
(function () {
  "use strict";

  const VAULT_KEY = "ku_software_vault_v1";
  const PINS_KEY = "ku_software_pins_v1";
  const GEMINI_KEY_STORAGE = "ku_sw_gemini_api_key_v1";
  const PAGE_SIZE = 24;

  const EDITIONS = [
    { id: "win-web", name: "Windows / Web Desktop", ext: ".html", size: "48 KB", tag: "DESKTOP" },
    { id: "android-wv", name: "Android APK-Ready", ext: ".html", size: "46 KB", tag: "ANDROID" },
    { id: "mac-linux", name: "macOS / Linux Portable", ext: ".html", size: "48 KB", tag: "PORTABLE" },
    { id: "cli-auto", name: "CLI Automation Pack", ext: ".html", size: "44 KB", tag: "CLI PACK" },
    { id: "ai-studio", name: "Gemini AI Studio", ext: ".html", size: "52 KB", tag: "AI STUDIO" }
  ];

  const ICONS = {
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    play: '<polygon points="5 3 19 12 5 21 5 3"/>'
  };

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (k === "class") n.className = attrs[k];
        else if (k === "text") n.textContent = attrs[k];
        else if (k === "style") n.setAttribute("style", attrs[k]);
        else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== false && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
      });
    }
    if (Array.isArray(children)) {
      children.forEach((c) => {
        if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
      });
    }
    return n;
  }

  function svg(name, size) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", String(size || 15));
    s.setAttribute("height", String(size || 15));
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2.2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONS[name] || ICONS.info;
    return s;
  }

  function toast(msg) {
    let t = document.getElementById("ku-sw-toast");
    if (!t) {
      t = el("div", { id: "ku-sw-toast", class: "ku-sw-toast ku-sw-hidden", role: "status", "aria-live": "polite" });
      document.body.appendChild(t);
    }
    t.textContent = String(msg || "");
    t.classList.remove("ku-sw-hidden");
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.add("ku-sw-hidden"), 2500);
  }

  function copyText(val, okMsg) {
    const str = String(val || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).then(() => toast(okMsg || "Copied!")).catch(() => toast("Copy failed."));
    } else {
      const ta = document.createElement("textarea");
      ta.value = str;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast(okMsg || "Copied!"); } catch (_) { toast("Copy failed."); }
      ta.remove();
    }
  }

  function readArr(key) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (_) { return []; }
  }
  function writeArr(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  function uniqueColor(slug, idx) {
    let h = 2166136261;
    const s = String(slug || idx || 0);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    const hue = ((h >>> 0) + (idx || 0) * 137.508) % 360;
    return `hsl(${hue.toFixed(0)}, 90%, 60%)`;
  }

  // Cryptographically random Activation Key generator: KU-ACT-XXXX-XXXX-XXXX
  function generateActivationKey() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 12; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    const chars = Array.from(bytes).map((b) => alphabet[b % alphabet.length]);
    return `KU-ACT-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8, 12).join("")}`;
  }

  // Lightweight deterministic checksum for offline file:// activation verification without storing plaintext key in exported HTML
  function hashKeySync(raw) {
    const s = String(raw || "").trim().toUpperCase();
    let h1 = 0xdeadbeef ^ s.length;
    let h2 = 0x41c6ce57 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      const ch = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, "0");
  }

  function safeAttr(s) {
    return String(s || "").replace(/[&<>"'`]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" }[c]));
  }

  // Compile a lightweight, runnable standalone .html software package with built-in Gemini API workflow & locked Activation Key gate
  function compileStandalonePackage(rec) {
    const keyHash = hashKeySync(rec.activationKey);
    const meta = {
      name: rec.name,
      engine: rec.engine,
      domain: rec.domain,
      niche: rec.niche,
      edition: rec.edition,
      sector: rec.sector,
      desc: rec.desc,
      keyHash
    };
    const safeMetaJson = JSON.stringify(meta).replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${safeAttr(rec.name)} — KHATU UNIVERSAL Software</title>
<style>
  *{box-sizing:border-box}body{margin:0;min-height:100vh;background:#05070E;color:#F1F5F9;font-family:system-ui,-apple-system,sans-serif;padding:18px}
  .wrap{max-width:960px;margin:0 auto}.card{background:#0B101B;border:1.5px solid rgba(0,229,255,.4);border-radius:18px;padding:20px;margin-bottom:14px}
  h1,h2,h3{margin:0 0 8px}.cyan{color:#00E5FF}.muted{color:#94A3B8;font-size:.86rem}
  .btn{padding:9px 15px;border:0;border-radius:10px;background:#00E5FF;color:#05070E;font-weight:800;cursor:pointer;font-size:.85rem}
  .btn-g{padding:8px 13px;border:1px solid rgba(148,163,184,.4);border-radius:10px;background:rgba(255,255,255,.06);color:#F1F5F9;font-weight:700;cursor:pointer;font-size:.82rem}
  input,textarea,select{width:100%;padding:10px 12px;border-radius:10px;background:#05070E;color:#F1F5F9;border:1.5px solid rgba(0,229,255,.32);font:inherit;margin-top:6px}
  .gate{position:fixed;inset:0;background:rgba(3,6,12,.96);display:flex;align-items:center;justify-content:center;padding:18px;z-index:99}
  .gate-box{width:min(440px,100%);background:#0B101B;border:1.5px solid #00E5FF;border-radius:20px;padding:24px;text-align:center}
  .tabs{display:flex;flex-wrap:wrap;gap:7px;margin:10px 0}.out{white-space:pre-wrap;background:#05070E;border:1px solid rgba(0,229,255,.28);border-radius:12px;padding:14px;min-height:110px;font-family:ui-monospace,monospace;font-size:.82rem;margin-top:10px}
  .hide{display:none!important}.err{color:#FCA5A5;font-size:.82rem;font-weight:700;min-height:18px;margin-top:8px}
</style>
</head>
<body>
<div id="gate" class="gate">
  <div class="gate-box">
    <div class="cyan" style="font-size:.72rem;font-weight:800;letter-spacing:.08em;">KHATU UNIVERSAL · SECURITY LOCK</div>
    <h2 style="margin-top:8px;">Enter Your Activation Key</h2>
    <p class="muted" id="g-name"></p>
    <input id="g-key" type="text" placeholder="KU-ACT-XXXX-XXXX-XXXX" autocomplete="off">
    <div class="err" id="g-err"></div>
    <button class="btn" id="g-unlock" style="width:100%;margin-top:8px;">Unlock &amp; Launch Software</button>
    <p class="muted" style="margin-top:10px;font-size:.74rem;">Find your key anytime inside Profile &rarr; My Software Vault on khatuuniversal.in</p>
  </div>
</div>
<div id="app" class="wrap hide">
  <div class="card">
    <div class="cyan" style="font-size:.72rem;font-weight:800;letter-spacing:.06em;" id="m-ed"></div>
    <h1 id="m-title"></h1>
    <p class="muted" id="m-desc"></p>
  </div>
  <div class="card">
    <h3>Google Gemini API Configuration (GEMINI_API_KEY)</h3>
    <p class="muted">Enter your Gemini API key below (stored only inside this browser). Without a key, local offline synthesis runs automatically.</p>
    <div style="display:grid;grid-template-columns:2fr 1fr;gap:8px;">
      <input id="gem-key" type="password" placeholder="GEMINI_API_KEY (optional for live Gemini calls)">
      <select id="gem-model"><option value="gemini-2.5-flash">gemini-2.5-flash</option><option value="gemini-2.0-flash">gemini-2.0-flash</option></select>
    </div>
    <div style="display:flex;gap:8px;margin-top:10px;align-items:center;">
      <button class="btn" id="gem-save">Save GEMINI_API_KEY</button>
      <span class="muted" id="gem-stat">Offline Local Mode Ready</span>
    </div>
  </div>
  <div class="card">
    <div class="tabs" id="wf-tabs">
      <button class="btn" data-mode="video">Video Generation Workflow</button>
      <button class="btn-g" data-mode="script">Script &amp; Storyboard</button>
      <button class="btn-g" data-mode="multi">Multimodal Analysis</button>
      <button class="btn-g" data-mode="auto">Task Automation</button>
    </div>
    <textarea id="wf-in" rows="4" placeholder="Enter your topic, prompt, or project brief..."></textarea>
    <div style="display:flex;gap:8px;margin-top:10px;">
      <button class="btn" id="wf-run">Run Workflow</button>
      <button class="btn-g" id="wf-copy">Copy Output</button>
    </div>
    <div class="out" id="wf-out">Ready. Enter a brief and click Run Workflow.</div>
  </div>
</div>
<script>
(function(){
  const META = ${safeMetaJson};
  const GEMINI_API_KEY_PLACEHOLDER = "GEMINI_API_KEY";
  function hKey(raw){
    const s = String(raw||"").trim().toUpperCase();
    let h1 = 0xdeadbeef ^ s.length, h2 = 0x41c6ce57 ^ s.length;
    for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
    h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
    h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
    return (4294967296*(2097151&h2)+(h1>>>0)).toString(16).padStart(14,"0");
  }
  const $=id=>document.getElementById(id);
  $("g-name").textContent = META.name + " (" + META.edition + ")";
  $("m-ed").textContent = META.sector + " · " + META.edition + " · FREE LICENSED COPY";
  $("m-title").textContent = META.name;
  $("m-desc").textContent = META.desc + " | Domain: " + META.domain + " | Audience: " + META.niche;
  function unlock(){
    const v = $("g-key").value.trim().toUpperCase();
    if(hKey(v) !== META.keyHash){ $("g-err").textContent = "Invalid Activation Key. Check Profile -> My Software Vault."; return; }
    $("gate").classList.add("hide");
    $("app").classList.remove("hide");
    try{ const sk = localStorage.getItem("ku_pkg_gemini_key"); if(sk){ $("gem-key").value = sk; $("gem-stat").textContent = "GEMINI_API_KEY Loaded"; } }catch(_){}
  }
  $("g-unlock").addEventListener("click", unlock);
  $("g-key").addEventListener("keydown", e=>{ if(e.key==="Enter") unlock(); });
  $("gem-save").addEventListener("click", ()=>{
    const k = $("gem-key").value.trim();
    try{ if(k) localStorage.setItem("ku_pkg_gemini_key", k); else localStorage.removeItem("ku_pkg_gemini_key"); }catch(_){}
    $("gem-stat").textContent = k ? "GEMINI_API_KEY Saved Locally" : "Offline Local Mode Ready";
  });
  let mode = "video";
  Array.from($("wf-tabs").children).forEach(b=>b.addEventListener("click", ()=>{
    mode = b.dataset.mode;
    Array.from($("wf-tabs").children).forEach(x=>x.className = x===b ? "btn" : "btn-g");
  }));
  $("wf-run").addEventListener("click", async ()=>{
    const brief = $("wf-in").value.trim() || (META.domain + " — " + META.engine);
    const key = $("gem-key").value.trim();
    const model = $("gem-model").value;
    $("wf-out").textContent = "Running " + mode + " workflow...";
    const prompt = "Software: " + META.name + "\\nMode: " + mode + "\\nDomain: " + META.domain + "\\nBrief: " + brief + "\\nProvide structured, actionable output.";
    if(key && key !== GEMINI_API_KEY_PLACEHOLDER){
      try{
        const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key), {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({ contents:[{ parts:[{ text: prompt }] }] })
        });
        const d = await r.json();
        const txt = d && d.candidates && d.candidates[0] && d.candidates[0].content && d.candidates[0].content.parts && d.candidates[0].content.parts[0] && d.candidates[0].content.parts[0].text;
        if(txt){ $("wf-out").textContent = txt; return; }
      }catch(_){}
    }
    $("wf-out").textContent =
      "=== " + META.name.toUpperCase() + " (" + mode.toUpperCase() + " WORKFLOW) ===\\n" +
      "Domain: " + META.domain + " | Audience: " + META.niche + "\\n" +
      "Engine Mode: Offline Local Synthesis (add GEMINI_API_KEY above for live Gemini API)\\n\\n" +
      "[Step 1] Input Analyzed: " + brief + "\\n" +
      "[Step 2] Core Structure:\\n  - Scene/Phase 1: Hook & context framing\\n  - Scene/Phase 2: Deep execution blueprint\\n  - Scene/Phase 3: Verification, polish & export\\n" +
      "[Step 3] Ready-to-Use Action Checklist generated locally.";
  });
  $("wf-copy").addEventListener("click", ()=>{
    if(navigator.clipboard) navigator.clipboard.writeText($("wf-out").textContent||"");
  });
})();
<\/script>
</body>
</html>`;
  }

  function triggerBlobDownload(rec) {
    try {
      const html = compileStandalonePackage(rec);
      const blob = new Blob([html], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeName = rec.slug.replace(/[^a-z0-9_-]/gi, "-").slice(0, 48);
      a.download = `khatu-${safeName}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1800);
    } catch (_) {}
  }

  function makeModal(accent) {
    const overlay = el("div", { class: "ku-sw-overlay", role: "dialog", "aria-modal": "true" });
    const modal = el("div", { class: "ku-sw-modal", style: `--swc:${accent || "#00E5FF"};` });
    const close = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (ev) => { if (ev.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    overlay.addEventListener("click", (ev) => { if (ev.target === overlay) close(); });
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    return { overlay, modal, close };
  }

  function openInfoModal(item, col) {
    const { modal, close } = makeModal(col);
    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", {}, [
          el("span", { class: "ku-sw-tag", text: `${item.sector} · SYSTEM SPECS` }),
          el("h3", { text: item.name })
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close info", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.84rem;color:#CBD5E1;line-height:1.5;", text: item.desc }),
      el("div", { class: "ku-sw-panel", style: "margin-bottom:12px;font-size:0.8rem;" }, [
        el("div", { text: `Edition: ${item.edition} (${item.size})` }),
        el("div", { text: `Domain: ${item.domain} · Target: ${item.niche}` }),
        el("div", { text: "AI Engine: Built-in Google Gemini API (GEMINI_API_KEY) + offline fallback" }),
        el("div", { text: "License: 100% FREE standalone package with unique Activation Key" })
      ]),
      el("div", { style: "display:flex;justify-content:flex-end;gap:8px;" }, [
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Close", onclick: close })
      ])
    );
  }

  // Full-Page Unlocked Software Interface (after valid Activation Key entry)
  function launchUnlockedSoftwarePage(rec, col) {
    document.querySelectorAll(".ku-sw-fullpage").forEach((n) => n.remove());
    const prevOverflow = document.body.style.overflow;
    const page = el("section", { class: "ku-sw-fullpage", id: "ku-sw-active-app", style: `--swc:${col || "#00E5FF"};`, "aria-label": rec.name });
    const close = () => {
      page.remove();
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onEsc);
    };
    const onEsc = (ev) => { if (ev.key === "Escape") close(); };
    document.addEventListener("keydown", onEsc);

    const gemIn = el("input", { type: "password", class: "ku-sw-input", id: "ku-sw-gem-key", placeholder: "GEMINI_API_KEY (optional — stored only in your browser)" });
    try { gemIn.value = localStorage.getItem(GEMINI_KEY_STORAGE) || ""; } catch (_) {}
    const gemModel = el("select", { class: "ku-sw-sel", id: "ku-sw-gem-model" }, [
      el("option", { value: "gemini-2.5-flash", text: "gemini-2.5-flash" }),
      el("option", { value: "gemini-2.0-flash", text: "gemini-2.0-flash" })
    ]);
    const gemStat = el("span", { style: "font-size:0.76rem;color:#4ADE80;font-weight:700;", text: gemIn.value ? "GEMINI_API_KEY Active" : "Offline Local Mode Ready" });

    let activeWf = "video";
    const tabsWrap = el("div", { class: "ku-sw-tabs" });
    const wfBtns = [];
    [["video", "Video Generation Workflow"], ["script", "Script & Storyboard"], ["multi", "Multimodal Analysis"], ["auto", "Task Automation"]].forEach(([id, lbl]) => {
      const b = el("button", {
        type: "button",
        class: id === "video" ? "ku-sw-btn" : "ku-sw-btn-ghost",
        text: lbl,
        onclick: () => {
          activeWf = id;
          wfBtns.forEach((x) => { x.btn.className = x.id === id ? "ku-sw-btn" : "ku-sw-btn-ghost"; });
        }
      });
      wfBtns.push({ id, btn: b });
      tabsWrap.appendChild(b);
    });

    const briefIn = el("textarea", { class: "ku-sw-input", rows: "4", id: "ku-sw-wf-in", placeholder: `Describe your ${rec.domain} project, video scene, or task...` });
    const outBox = el("div", { class: "ku-sw-out", id: "ku-sw-wf-out", text: `Activated: ${rec.name}\nKey: ${rec.activationKey}\nChoose a workflow tab above and click Run AI Workflow.` });

    const runWorkflow = async () => {
      const brief = briefIn.value.trim() || `${rec.domain} — ${rec.engine} (${rec.niche})`;
      const apiKey = gemIn.value.trim();
      outBox.textContent = `Running ${activeWf} workflow...`;
      if (apiKey && apiKey !== "GEMINI_API_KEY") {
        try {
          const prompt = `Software: ${rec.name}\nEdition: ${rec.edition}\nWorkflow: ${activeWf}\nDomain: ${rec.domain}\nTarget: ${rec.niche}\nBrief: ${brief}\nReturn a crisp, structured output.`;
          const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(gemModel.value)}:generateContent?key=${encodeURIComponent(apiKey)}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
          });
          const d = await r.json();
          const txt = d?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (txt) { outBox.textContent = txt; return; }
        } catch (_) {}
      }
      outBox.textContent =
        `=== ${rec.name.toUpperCase()} · ${activeWf.toUpperCase()} WORKFLOW ===\n` +
        `Domain: ${rec.domain} | Target: ${rec.niche} | Edition: ${rec.edition}\n` +
        `Mode: Offline Local Engine (save GEMINI_API_KEY above for live Gemini API)\n\n` +
        `1. Objective Parsed: ${brief}\n` +
        `2. Execution Plan:\n   - Phase A: Setup & prompt calibration for ${rec.domain}\n   - Phase B: High-impact ${activeWf} generation & multimodal review\n   - Phase C: Quality gate, export & repeatable automation\n` +
        `3. Status: Ready to copy or export cleanly.`;
    };

    const head = el("header", { class: "ku-sw-fp-head" }, [
      el("div", {}, [
        el("span", { class: "ku-sw-tag", text: `${rec.edition} · ACTIVATED` }),
        el("h2", { text: rec.name })
      ]),
      el("div", { style: "display:flex;gap:8px;align-items:center;" }, [
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Back to Software Hub", onclick: close }),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close software", onclick: close }, [svg("close", 16)])
      ])
    ]);

    const body = el("div", { class: "ku-sw-fp-body" }, [
      el("div", { class: "ku-sw-panel" }, [
        el("strong", { style: "color:#00E5FF;font-size:0.86rem;", text: "Google Gemini API Configuration (GEMINI_API_KEY)" }),
        el("div", { style: "display:flex;flex-wrap:wrap;gap:8px;" }, [gemIn, gemModel]),
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;align-items:center;" }, [
          el("button", {
            type: "button", class: "ku-sw-btn", text: "Save GEMINI_API_KEY",
            onclick: () => {
              const v = gemIn.value.trim();
              try { if (v) localStorage.setItem(GEMINI_KEY_STORAGE, v); else localStorage.removeItem(GEMINI_KEY_STORAGE); } catch (_) {}
              gemStat.textContent = v ? "GEMINI_API_KEY Active" : "Offline Local Mode Ready";
              toast(v ? "GEMINI_API_KEY saved in browser." : "Cleared GEMINI_API_KEY.");
            }
          }),
          gemStat
        ])
      ]),
      el("div", { class: "ku-sw-panel" }, [
        tabsWrap,
        briefIn,
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, [
          el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-wf-run", text: "Run AI Workflow", onclick: runWorkflow }),
          el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Copy Output", onclick: () => copyText(outBox.textContent, "Workflow output copied!") })
        ]),
        outBox
      ])
    ]);

    page.append(head, body);
    document.body.appendChild(page);
    document.body.style.overflow = "hidden";
  }

  // Step 2 -> Step 3: Locked "Enter Your Activation Key" popup -> Instant Unlock
  function openActivationGate(rec, col) {
    if (rec.status === "DEACTIVATED") {
      toast("This software is deactivated. Reactivate it in Profile -> My Software Vault.");
      return;
    }
    const { modal, close } = makeModal(col || "#00E5FF");
    const keyIn = el("input", {
      type: "text",
      class: "ku-sw-input",
      id: "ku-sw-act-input",
      style: "width:100%;text-align:center;font-family:ui-monospace,monospace;letter-spacing:0.08em;font-weight:800;",
      placeholder: "KU-ACT-XXXX-XXXX-XXXX",
      autocomplete: "off",
      "aria-label": "Enter Your Activation Key"
    });
    const errEl = el("div", { class: "ku-sw-err", id: "ku-sw-act-err" });
    const tryUnlock = () => {
      const entered = keyIn.value.trim().toUpperCase();
      if (hashKeySync(entered) !== hashKeySync(rec.activationKey)) {
        errEl.textContent = "Invalid Activation Key. View your key in Profile -> My Software Vault.";
        return;
      }
      close();
      launchUnlockedSoftwarePage(rec, col);
      toast(`${rec.name} unlocked!`);
    };
    keyIn.addEventListener("keydown", (ev) => { if (ev.key === "Enter") tryUnlock(); });

    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", {}, [
          el("span", { class: "ku-sw-tag", text: "SECURITY LOCK · VERIFY LICENSE" }),
          el("h3", { text: "Enter Your Activation Key" })
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close gate", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.84rem;color:#CBD5E1;", text: `Unlock "${rec.name}" (${rec.edition}) by entering the unique key generated when you downloaded it.` }),
      keyIn,
      errEl,
      el("div", { style: "display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;" }, [
        el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-act-unlock", style: "flex:1;", text: "Unlock & Launch Software", onclick: tryUnlock }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Cancel", onclick: close })
      ]),
      el("p", { style: "margin:10px 0 0;font-size:0.74rem;color:#94A3B8;text-align:center;", text: "Lost your key? Open Profile -> My Software Vault to reveal and copy it anytime." })
    );
    setTimeout(() => keyIn.focus(), 60);
  }

  // Step 1: Exact Download Complete Modal with Activation Key + Copy + Profile notice
  function openDownloadCompleteModal(rec, col) {
    const { modal, close } = makeModal(col || "#00E5FF");
    modal.append(
      el("div", { class: "ku-sw-m-head" }, [
        el("div", {}, [
          el("span", { class: "ku-sw-free-chip", text: "100% FREE STANDALONE SOFTWARE" }),
          el("h3", { style: "margin-top:6px;", text: "Download Complete!" })
        ]),
        el("button", { type: "button", class: "ku-sw-icon-btn ku-sw-x", "aria-label": "Close download modal", onclick: close }, [svg("close", 15)])
      ]),
      el("p", { style: "margin:0 0 6px;font-size:0.86rem;color:#E2E8F0;", text: `Package: ${rec.name} (${rec.edition})` }),
      el("div", { style: "font-size:0.74rem;font-weight:800;color:#94A3B8;letter-spacing:0.05em;text-transform:uppercase;margin-top:8px;", text: "Your Activation Key:" }),
      el("div", { class: "ku-sw-key-big", id: "ku-sw-dl-key", text: rec.activationKey }),
      el("p", { style: "margin:0 0 14px;font-size:0.82rem;color:#CBD5E1;line-height:1.48;", text: "This software is saved in your Profile. You can view your key anytime from there." }),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, [
        el("button", { type: "button", class: "ku-sw-btn", id: "ku-sw-dl-copy", text: "Copy Activation Key", onclick: () => copyText(rec.activationKey, "Activation Key copied!") }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", id: "ku-sw-dl-launch", text: "Launch Software Now", onclick: () => { close(); openActivationGate(rec, col); } }),
        el("button", { type: "button", class: "ku-sw-btn-ghost", text: "Close", onclick: close })
      ])
    );
  }

  let vaultRenderers = [];
  function notifyVaultChanged() {
    vaultRenderers.forEach((fn) => { try { fn(); } catch (_) {} });
  }

  function downloadSoftware(item, col) {
    const key = generateActivationKey();
    const rec = {
      id: `${item.slug}-${Date.now()}`,
      slug: item.slug,
      name: item.name,
      engine: item.engine,
      domain: item.domain,
      niche: item.niche,
      edition: item.edition,
      size: item.size,
      sector: item.sector,
      desc: item.desc,
      activationKey: key,
      status: "ACTIVE",
      downloadedAt: new Date().toISOString()
    };
    const vault = readArr(VAULT_KEY);
    vault.unshift(rec);
    writeArr(VAULT_KEY, vault.slice(0, 120));
    notifyVaultChanged();
    triggerBlobDownload(rec);
    openDownloadCompleteModal(rec, col);
    return rec;
  }

  // Mount Profile -> My Software Vault
  function mountProfileVault(host) {
    if (!host || host.dataset.swVaultMounted === "1") return;
    host.dataset.swVaultMounted = "1";
    host.classList.add("ku-sw-vault");

    const revealed = new Set();
    const render = () => {
      const list = readArr(VAULT_KEY);
      host.innerHTML = "";
      host.appendChild(el("div", { class: "ku-sw-vault-head" }, [
        el("h3", { text: `My Software Vault (${list.length})` }),
        el("span", { class: "ku-sw-free-chip", text: "SAVED KEYS & PACKAGES" })
      ]));
      if (!list.length) {
        host.appendChild(el("p", { style: "margin:0;font-size:0.82rem;color:#94A3B8;", text: "No downloaded software yet. Visit Services -> Intense Software Hub to download any of 3,000,000 free standalone tools." }));
        return;
      }
      const vlist = el("div", { class: "ku-sw-vlist" });
      list.forEach((rec, idx) => {
        const isActive = rec.status !== "DEACTIVATED";
        const isRev = revealed.has(rec.id);
        const masked = rec.activationKey ? `KU-ACT-••••-••••-${rec.activationKey.slice(-4)}` : "N/A";
        vlist.appendChild(el("article", { class: "ku-sw-vitem" }, [
          el("div", { class: "ku-sw-vitem-top" }, [
            el("div", {}, [
              el("strong", { style: "color:#FFFFFF;font-size:0.9rem;", text: rec.name }),
              el("div", { style: "font-size:0.72rem;color:#94A3B8;", text: `${rec.edition} · ${rec.domain} · ${rec.niche}` })
            ]),
            el("span", { class: "ku-sw-status " + (isActive ? "active" : "deactivated"), text: isActive ? "ACTIVE" : "DEACTIVATED" })
          ]),
          el("div", { class: "ku-sw-keybox" }, [
            el("span", { class: "ku-sw-key-txt", text: isRev ? rec.activationKey : masked }),
            el("div", { style: "display:flex;gap:6px;" }, [
              el("button", {
                type: "button", class: "ku-sw-btn-ghost", style: "padding:4px 8px;font-size:0.7rem;",
                text: isRev ? "Hide" : "Reveal Key",
                onclick: () => { if (isRev) revealed.delete(rec.id); else revealed.add(rec.id); render(); }
              }),
              el("button", {
                type: "button", class: "ku-sw-btn", style: "padding:4px 9px;font-size:0.7rem;",
                text: "Copy",
                onclick: () => copyText(rec.activationKey, "Activation Key copied!")
              })
            ])
          ]),
          el("div", { class: "ku-sw-vacts" }, [
            el("button", {
              type: "button", class: "ku-sw-btn", style: "padding:6px 11px;font-size:0.74rem;",
              disabled: isActive ? null : "disabled",
              text: "Launch",
              onclick: () => openActivationGate(rec, uniqueColor(rec.slug, idx))
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost", style: "padding:6px 10px;font-size:0.74rem;",
              text: "Re-download",
              onclick: () => { triggerBlobDownload(rec); toast("Re-downloaded " + rec.name); }
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost", style: "padding:6px 10px;font-size:0.74rem;",
              text: isActive ? "Deactivate" : "Reactivate",
              onclick: () => {
                const all = readArr(VAULT_KEY);
                const hit = all.find((x) => x.id === rec.id);
                if (hit) { hit.status = isActive ? "DEACTIVATED" : "ACTIVE"; writeArr(VAULT_KEY, all); render(); }
              }
            }),
            el("button", {
              type: "button", class: "ku-sw-btn-ghost ku-sw-btn-danger", style: "padding:6px 10px;font-size:0.74rem;",
              text: "Remove",
              onclick: () => {
                const filtered = readArr(VAULT_KEY).filter((x) => x.id !== rec.id);
                writeArr(VAULT_KEY, filtered);
                render();
                toast("Removed from My Software Vault.");
              }
            })
          ])
        ]));
      });
      host.appendChild(vlist);
    };

    vaultRenderers.push(render);
    render();
  }

  // Mount Intense Software Hub (3,000,000 / 30 Lakh Free Standalone Software Packages)
  function mountSoftwareHub(host, data) {
    if (!host || host.dataset.swHubMounted === "1") return;
    host.dataset.swHubMounted = "1";
    host.classList.add("ku-sw-hub");

    const { sectors, engines, domains, niches } = data;
    const total = engines.length * domains.length * niches.length * EDITIONS.length; // 3,000,000
    let activeSector = "all", activeDom = "all", activeEd = "all", cursor = 0, curState = null;

    const searchIn = el("input", { type: "search", class: "ku-sw-input", id: "ku-sw-search", placeholder: "Search 30 Lakh (3,000,000) free software packages (e.g. storyboard, gst, quantum, python)..." });
    const domSel = el("select", { class: "ku-sw-sel", "aria-label": "Filter by domain" }, [el("option", { value: "all", text: `All ${domains.length} Domains` }), ...domains.map((d) => el("option", { value: d.id, text: d.name }))]);
    const edSel = el("select", { class: "ku-sw-sel", "aria-label": "Filter by edition" }, [el("option", { value: "all", text: "All 5 Editions" }), ...EDITIONS.map((ed) => el("option", { value: ed.id, text: ed.name }))]);
    const pillsWrap = el("div", { class: "ku-sw-pills" });
    const countSpan = el("span", { id: "ku-sw-count" });
    const gridEl = el("div", { class: "ku-sw-grid", id: "ku-sw-grid" });
    const moreBtn = el("button", { type: "button", class: "ku-sw-btn", text: "Load Next 24 Software Packages" });
    const moreWrap = el("div", { class: "ku-sw-more" }, [moreBtn]);

    const head = el("div", { class: "ku-sw-head" }, [
      el("div", {}, [
        el("div", { class: "ku-sw-eyebrow" }, [el("span", { class: "ku-sw-dot" }), el("span", { text: "INTENSE SOFTWARE HUB · 3,000,000 (30 LAKH) FREE TOOLS" })]),
        el("h3", { text: "Intense Software Hub — 30 Lakh Free Standalone Software" }),
        el("p", { text: "3,000,000 standalone software packages extracted from the 3 Crore+ matrix with built-in Google Gemini API (GEMINI_API_KEY) workflow support and unique Activation Key security." })
      ]),
      el("div", { class: "ku-sw-head-actions" }, [
        el("button", {
          type: "button", class: "ku-sw-btn-ghost",
          text: "My Software Vault",
          onclick: () => {
            if (typeof window.goToPage === "function") window.goToPage("profile");
            setTimeout(() => document.getElementById("ku-prof-software-vault-mount")?.scrollIntoView({ behavior: "smooth", block: "start" }), 220);
          }
        })
      ])
    ]);

    const stats = el("div", { class: "ku-sw-stats" }, [
      el("div", { class: "ku-sw-stat" }, [el("strong", { "data-ku-count": "1", text: total.toLocaleString("en-IN") }), el("span", { text: "Downloadable Software" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "100% FREE" }), el("span", { text: "Zero Payment Required" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { text: "GEMINI API" }), el("span", { text: "Built-In AI Workflow" })]),
      el("div", { class: "ku-sw-stat" }, [el("strong", { "data-ku-count": "1", text: String(EDITIONS.length) }), el("span", { text: "Standalone Editions" })])
    ]);

    const buildState = () => {
      const q = (searchIn.value || "").trim().toLowerCase();
      const toks = q ? q.split(/\s+/).filter(Boolean) : [];
      const eList = activeSector === "all" ? engines : (activeSector === "pinned" ? engines : engines.filter((e) => e.sectorId === activeSector));
      const dList = activeDom === "all" ? domains : domains.filter((d) => d.id === activeDom);
      const edList = activeEd === "all" ? EDITIONS : EDITIONS.filter((x) => x.id === activeEd);
      if (activeSector === "pinned") {
        const pins = readArr(PINS_KEY);
        return { mode: "pins", total: pins.length, pins };
      }
      if (!toks.length) {
        return { mode: "matrix", total: eList.length * dList.length * niches.length * edList.length, eList, dList, nList: niches, edList };
      }
      const hits = [];
      outer: for (let ei = 0; ei < eList.length; ei++) {
        const e = eList[ei];
        const eh = (e.name + " " + e.desc + " " + e.sector).toLowerCase();
        for (let di = 0; di < dList.length; di++) {
          const d = dList[di];
          const edh = eh + " " + d.name.toLowerCase();
          for (let ni = 0; ni < niches.length; ni++) {
            const n = niches[ni];
            const ednh = edh + " " + n.name.toLowerCase();
            for (let xi = 0; xi < edList.length; xi++) {
              const ed = edList[xi];
              if (toks.every((tk) => (ednh + " " + ed.name.toLowerCase()).includes(tk))) {
                hits.push({ slug: `${e.id}--${d.id}--${n.id}--${ed.id}`, name: `${e.name} — ${d.name}`, engine: e.name, domain: d.name, niche: n.name, edition: ed.name, tag: ed.tag, size: ed.size, sector: e.sector, desc: e.desc });
                if (hits.length >= 480) break outer;
              }
            }
          }
        }
      }
      return { mode: "search", total: hits.length, hits };
    };

    const itemAt = (st, idx) => {
      if (st.mode === "pins") return st.pins[idx] || null;
      if (st.mode === "search") return st.hits[idx] || null;
      const xL = st.edList.length, nL = st.nList.length, dL = st.dList.length;
      const perE = dL * nL * xL, perD = nL * xL;
      const ei = Math.floor(idx / perE), r1 = idx % perE;
      const di = Math.floor(r1 / perD), r2 = r1 % perD;
      const ni = Math.floor(r2 / xL), xi = r2 % xL;
      if (ei >= st.eList.length) return null;
      const e = st.eList[ei], d = st.dList[di], n = st.nList[ni], ed = st.edList[xi];
      return { slug: `${e.id}--${d.id}--${n.id}--${ed.id}`, name: `${e.name} — ${d.name}`, engine: e.name, domain: d.name, niche: n.name, edition: ed.name, tag: ed.tag, size: ed.size, sector: e.sector, desc: e.desc };
    };

    const renderPills = () => {
      pillsWrap.innerHTML = "";
      const add = (id, lbl) => pillsWrap.appendChild(el("button", {
        type: "button",
        class: "ku-sw-pill" + (activeSector === id ? " active" : ""),
        text: lbl,
        onclick: () => { activeSector = id; renderPills(); renderGrid(true); }
      }));
      add("all", `All (${(total / 1e5).toFixed(0)}L)`);
      sectors.forEach((s) => add(s.id, s.name.split(",")[0]));
      add("pinned", `Pinned (${readArr(PINS_KEY).length})`);
    };

    const renderGrid = (reset) => {
      if (reset) { curState = buildState(); cursor = 0; gridEl.innerHTML = ""; }
      const pins = readArr(PINS_KEY);
      const pinSlugs = new Set(pins.map((x) => x.slug));
      const end = Math.min(curState.total, cursor + PAGE_SIZE);
      const frag = document.createDocumentFragment();
      for (let i = cursor; i < end; i++) {
        const it = itemAt(curState, i);
        if (!it) break;
        const col = uniqueColor(it.slug, i);
        const isPin = pinSlugs.has(it.slug);
        frag.appendChild(el("article", { class: "ku-sw-card", style: `--swc:${col};` }, [
          el("div", { class: "ku-sw-c-top" }, [
            el("span", { class: "ku-sw-tag", text: it.tag || it.edition }),
            el("div", { style: "display:inline-flex;gap:5px;align-items:center;" }, [
              el("span", { class: "ku-sw-free-chip", text: "FREE" }),
              el("button", { type: "button", class: "ku-sw-icon-btn", title: "System specs & info", "aria-label": "Info for " + it.name, onclick: () => openInfoModal(it, col) }, [svg("info", 13)])
            ])
          ]),
          el("h4", { text: it.name }),
          el("p", { text: `${it.desc} · Target: ${it.niche}` }),
          el("div", { class: "ku-sw-ed-row" }, [
            el("span", { class: "ku-sw-ed-chip", text: it.edition }),
            el("span", { class: "ku-sw-ed-chip", text: it.size })
          ]),
          el("div", { class: "ku-sw-c-foot" }, [
            el("button", { type: "button", class: "ku-sw-btn", text: "Download", onclick: () => downloadSoftware(it, col) }, [svg("download", 13)]),
            el("button", {
              type: "button",
              class: "ku-sw-btn-ghost",
              style: "padding:6px 9px;font-size:0.72rem;",
              text: isPin ? "Pinned" : "Pin",
              onclick: (ev) => {
                const cur = readArr(PINS_KEY);
                const k = cur.findIndex((p) => p.slug === it.slug);
                if (k >= 0) { cur.splice(k, 1); ev.target.textContent = "Pin"; }
                else { cur.unshift(it); ev.target.textContent = "Pinned"; }
                writeArr(PINS_KEY, cur.slice(0, 100));
                if (activeSector === "pinned") renderGrid(true);
              }
            })
          ])
        ]));
      }
      gridEl.appendChild(frag);
      cursor = end;
      countSpan.textContent = `Showing ${cursor} of ${curState.total.toLocaleString("en-IN")} free standalone software packages`;
      moreWrap.classList.toggle("ku-sw-hidden", cursor >= curState.total);
    };

    let tm = null;
    searchIn.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => renderGrid(true), 120); });
    domSel.addEventListener("change", () => { activeDom = domSel.value; renderGrid(true); });
    edSel.addEventListener("change", () => { activeEd = edSel.value; renderGrid(true); });
    moreBtn.addEventListener("click", () => renderGrid(false));

    host.append(
      head,
      stats,
      el("div", { class: "ku-sw-toolbar" }, [searchIn, domSel, edSel]),
      pillsWrap,
      el("div", { class: "ku-sw-meta" }, [countSpan, el("span", { class: "ku-sw-free-chip", text: "Virtualized · Max 24 Cards" })]),
      gridEl,
      moreWrap
    );
    renderPills();
    renderGrid(true);
    if (window.KUCounters) window.KUCounters.animateAll(stats, true);
  }

  async function init() {
    const vaultHost = document.getElementById("ku-prof-software-vault-mount");
    if (vaultHost) mountProfileVault(vaultHost);

    const hubHost = document.getElementById("ku-software-hub-mount");
    if (!hubHost) return;

    try {
      const [er, dr, nr] = await Promise.all([
        fetch("/data/seeds/engines.json?v=1"),
        fetch("/data/seeds/domains.json?v=2"),
        fetch("/data/seeds/niches.json?v=2")
      ]);
      const eData = await er.json();
      const domains = await dr.json();
      const niches = await nr.json();
      const data = { sectors: eData.sectors || [], engines: eData.engines || [], domains, niches };
      mountSoftwareHub(hubHost, data);
      window.KUSoftwareHub = {
        TOTAL: data.engines.length * domains.length * niches.length * EDITIONS.length,
        EDITIONS,
        generateActivationKey,
        hashKeySync,
        downloadSoftware,
        openActivationGate,
        compileStandalonePackage,
        refreshVault: notifyVaultChanged
      };
    } catch (_) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
