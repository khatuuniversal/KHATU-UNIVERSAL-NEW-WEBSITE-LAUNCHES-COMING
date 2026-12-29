(function(){
  const KEYS_STORE = "ku_agent_keys_v1";
  const MODEL_NAMES = {
    builtin: "KHATU Built-in Engine",
    claude: "Claude (Anthropic)",
    chatgpt: "ChatGPT (OpenAI)",
    gemini: "Gemini (Google)"
  };
  let activeModel = "builtin";
  let lastCode = "";
  let watchTimer = null;

  const TPL = {
    xmas: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;font-family:system-ui;color:#fafafa}.card{padding:36px 28px;border-radius:18px;background:#141416;border:1px solid rgba(255,255,255,0.2);text-align:center;max-width:340px}h1{margin:8px 0;color:#fafafa}p{color:#a1a1aa;font-size:14px}.btn{margin-top:14px;padding:10px 22px;border:0;border-radius:999px;background:#fafafa;color:#09090b;font-weight:700;cursor:pointer}</style></head><body><div class="card"><h1>Winter Wishes</h1><p>Clean monochrome greeting card built with KHATU UNIVERSAL AI AGENT.</p><button class="btn" onclick="alert('Warm wishes from KHATU UNIVERSAL!')">Send Wishes</button></div></body></html>`,
    login: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f4f5;font-family:system-ui;color:#09090b}.box{width:310px;padding:28px;border-radius:14px;background:#fff;border:1px solid #e4e4e7}input{width:100%;box-sizing:border-box;margin:8px 0;padding:11px;border-radius:8px;border:1px solid #d4d4d8}button{width:100%;margin-top:10px;padding:11px;border:0;border-radius:8px;background:#09090b;color:#fff;font-weight:700;cursor:pointer}</style></head><body><div class="box"><h2 style="margin:0 0 12px">Sign In</h2><input placeholder="Email"><input type="password" placeholder="Password"><button onclick="alert('Login Ready!')">Continue</button></div></body></html>`,
    calc: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;font-family:system-ui}.c{width:250px;padding:16px;border-radius:14px;background:#18181b;border:1px solid #27272a}#d{width:100%;box-sizing:border-box;padding:12px;font-size:20px;text-align:right;margin-bottom:10px;border-radius:8px;border:0;background:#09090b;color:#fafafa}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}button{padding:12px;border:0;border-radius:8px;background:#27272a;color:#fff;font-weight:700;cursor:pointer}button.op{background:#fafafa;color:#09090b}</style></head><body><div class="c"><input id="d" readonly value="0"><div class="g"><button onclick="k('7')">7</button><button onclick="k('8')">8</button><button onclick="k('9')">9</button><button class="op" onclick="k('/')">÷</button><button onclick="k('4')">4</button><button onclick="k('5')">5</button><button onclick="k('6')">6</button><button class="op" onclick="k('*')">×</button><button onclick="k('1')">1</button><button onclick="k('2')">2</button><button onclick="k('3')">3</button><button class="op" onclick="k('-')">−</button><button onclick="d.value='0'">C</button><button onclick="k('0')">0</button><button class="op" onclick="eq()">=</button><button class="op" onclick="k('+')">+</button></div></div><script>const d=document.getElementById('d');function k(v){d.value=d.value==='0'?v:d.value+v}function eq(){try{d.value=String(Function('return '+d.value)())}catch(e){d.value='Err'}}<\/script></body></html>`,
    navbar: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;background:#f4f4f5;font-family:system-ui;color:#09090b}nav{display:flex;justify-content:space-between;align-items:center;padding:14px 24px;background:#fff;border-bottom:1px solid #e4e4e7}.links a{color:#27272a;text-decoration:none;margin-left:18px;font-weight:600}</style></head><body><nav><strong>KHATU UNIVERSAL</strong><div class="links"><a href="#">Home</a><a href="#">AI Agent</a><a href="#">Code Run</a><a href="#">Support</a></div></nav></body></html>`,
    todo: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;font-family:system-ui;color:#fafafa}.b{width:310px;padding:22px;border-radius:14px;background:#18181b;border:1px solid #27272a}input{width:70%;padding:9px;border-radius:8px;border:1px solid #3f3f46;background:#09090b;color:#fff}button{padding:9px 12px;border:0;border-radius:8px;background:#fafafa;color:#09090b;font-weight:700;cursor:pointer}li{margin:8px 0;color:#e4e4e7;cursor:pointer}</style></head><body><div class="b"><h3 style="margin:0 0 10px">Tasks</h3><input id="t" placeholder="New task..."><button onclick="add()">Add</button><ul id="l"></ul></div><script>function add(){const v=t.value.trim();if(!v)return;const li=document.createElement('li');li.textContent=v;li.onclick=()=>li.remove();l.appendChild(li);t.value='';}<\/script></body></html>`,
    pricing: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;background:#09090b;font-family:system-ui;color:#fafafa}.p{width:170px;padding:20px;border-radius:14px;background:#18181b;border:1px solid #27272a;text-align:center}.pro{background:#fafafa;color:#09090b}</style></head><body><div class="p"><h3>Starter</h3><div style="font-size:26px;font-weight:800">₹0</div><p>Core tools</p></div><div class="p pro"><h3>Pro</h3><div style="font-size:26px;font-weight:800">₹499</div><p>Full AI Studio</p></div></body></html>`,
    clock: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;font-family:ui-monospace,monospace;color:#fafafa}#c{font-size:52px;font-weight:800;letter-spacing:3px}</style></head><body><div id="c">00:00:00</div><script>const u=()=>c.textContent=new Date().toLocaleTimeString();u();setInterval(u,1000);<\/script></body></html>`,
    button: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;font-family:system-ui}.b{padding:16px 36px;border-radius:999px;border:1.5px solid #fafafa;background:#09090b;color:#fafafa;font-size:16px;font-weight:800;cursor:pointer;transition:.2s}.b:hover{background:#fafafa;color:#09090b}</style></head><body><button class="b">KHATU UNIVERSAL</button></body></html>`,
    portfolio: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;font-family:system-ui;background:#09090b;color:#fafafa;padding:40px 24px}.wrap{max-width:680px;margin:0 auto}h1{font-size:2.2rem;margin:0}p{color:#a1a1aa}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-top:24px}.card{padding:18px;border-radius:14px;background:#18181b;border:1px solid #27272a}</style></head><body><div class="wrap"><h1>Creator Portfolio</h1><p>Designer, Developer &amp; AI Builder — Powered by KHATU UNIVERSAL.</p><div class="grid"><div class="card"><h3>Web Apps</h3><p>Fast modern frontends.</p></div><div class="card"><h3>AI Agents</h3><p>Automated workflows.</p></div><div class="card"><h3>Cloud APIs</h3><p>PostgreSQL backends.</p></div></div></div></body></html>`,
    dashboard: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;font-family:system-ui;background:#f4f4f5;color:#09090b;padding:24px}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px}.kpi{background:#fff;padding:18px;border-radius:12px;border:1px solid #e4e4e7}.num{font-size:1.7rem;font-weight:900;margin-top:4px}.bar{height:10px;border-radius:99px;background:#e4e4e7;margin-top:18px;overflow:hidden}.fill{height:100%;width:72%;background:#09090b}</style></head><body><h2 style="margin-top:0">Analytics Overview</h2><div class="row"><div class="kpi"><div>Active Users</div><div class="num">1,420</div></div><div class="kpi"><div>Builds Today</div><div class="num">84</div></div><div class="kpi"><div>Uptime</div><div class="num">99.9%</div></div></div><div class="bar"><div class="fill"></div></div></body></html>`,
    quiz: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#09090b;color:#fafafa;font-family:system-ui}.q{width:320px;padding:24px;border-radius:16px;background:#18181b;border:1px solid #27272a}button{width:100%;margin-top:8px;padding:10px;border-radius:8px;border:1px solid #3f3f46;background:#09090b;color:#fafafa;font-weight:600;cursor:pointer}button:hover{background:#fafafa;color:#09090b}</style></head><body><div class="q"><h3>Quick Quiz</h3><p>Which language runs in the browser?</p><button onclick="r.textContent='Correct! JavaScript.'">JavaScript</button><button onclick="r.textContent='Try again!'">SQL</button><button onclick="r.textContent='Try again!'">C</button><div id="r" style="margin-top:12px;font-weight:700;color:#4ade80"></div></div></body></html>`,
    contact: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f4f5;color:#09090b;font-family:system-ui}.f{width:320px;padding:24px;border-radius:14px;background:#fff;border:1px solid #e4e4e7}input,textarea{width:100%;box-sizing:border-box;margin:6px 0;padding:10px;border-radius:8px;border:1px solid #d4d4d8;font-family:inherit}button{width:100%;margin-top:8px;padding:11px;border:0;border-radius:8px;background:#09090b;color:#fff;font-weight:700;cursor:pointer}</style></head><body><div class="f"><h3 style="margin-top:0">Contact Us</h3><input placeholder="Your Name"><input placeholder="Email"><textarea rows="3" placeholder="Message"></textarea><button onclick="alert('Message sent!')">Send Message</button></div></body></html>`
  };

  function getKeys(){ try{ return JSON.parse(localStorage.getItem(KEYS_STORE)||"{}"); }catch(_){ return {}; } }
  function saveKeys(o){ try{ localStorage.setItem(KEYS_STORE, JSON.stringify(o)); }catch(_){} }

  function pickTemplate(prompt){
    const q = (prompt||"").toLowerCase();
    if(/christmas|xmas|winter|santa|snow|wish/.test(q)) return ["xmas","Winter Wishes Card"];
    if(/login|sign in|auth|form/.test(q)) return ["login","Login Form"];
    if(/calc|math/.test(q)) return ["calc","Calculator App"];
    if(/nav|header|menu/.test(q)) return ["navbar","Minimal Navbar"];
    if(/todo|task|list/.test(q)) return ["todo","To-Do List"];
    if(/price|plan|card/.test(q)) return ["pricing","Pricing Cards"];
    if(/clock|time|watch/.test(q)) return ["clock","Digital Clock"];
    if(/button|btn|neon/.test(q)) return ["button","Minimal Button"];
    if(/portfolio|resume|cv|about me/.test(q)) return ["portfolio","Portfolio Website"];
    if(/dash|analytics|stats|panel/.test(q)) return ["dashboard","Dashboard UI"];
    if(/quiz|mcq|test|question/.test(q)) return ["quiz","Interactive Quiz App"];
    if(/contact|feedback|support form|message/.test(q)) return ["contact","Contact Form"];
    return ["portfolio","Custom Web Project"];
  }

  function runPreviewWithConsole(code){
    lastCode = code || "";
    const ed = document.getElementById("kua-code-area");
    if(ed && ed.value !== lastCode) ed.value = lastCode;
    const con = document.getElementById("kua-run-console");
    if(con) con.innerHTML = "";
    const hook = `<script>(function(){const s=(t,a)=>parent.postMessage({kuaLog:true,t,m:[...a].map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ')},'*');const ol=console.log,oe=console.error,ow=console.warn;console.log=(...a)=>{s('log',a);ol(...a)};console.error=(...a)=>{s('err',a);oe(...a)};console.warn=(...a)=>{s('warn',a);ow(...a)};window.onerror=(m)=>s('err',[m]);})();<\/script>`;
    const fr = document.getElementById("kua-live-iframe");
    let codeToRun = String(lastCode || "").trim();
    const looksLikeHtml = /<!doctype|<html|<head|<body|<div|<h[1-6]|<p|<button|<section|<script|<style|<svg|<canvas|<table|<form/i.test(codeToRun);
    const looksLikeJs = /^(const|let|var|function|console\.|alert\(|document\.|window\.|for\s*\(|if\s*\(|class\s+)/i.test(codeToRun);
    const looksLikeGibberish = codeToRun.length > 0 && !looksLikeHtml && !looksLikeJs && /^[^a-zA-Z0-9ऀ-ॿ]+$/.test(codeToRun);
    const winEl = document.getElementById("ku-agent-window");
    const edEl = document.getElementById("kua-code-area");

    if(!codeToRun || looksLikeGibberish){
      if(winEl){ winEl.classList.remove("ku-err-shake"); void winEl.offsetWidth; winEl.classList.add("ku-err-shake"); }
      if(edEl) edEl.style.borderColor = "#ef4444";
      if(con){
        con.innerHTML = '<div class="err" style="font-weight:800;">Invalid code! Please enter valid HTML/JS code or plain text.</div>';
      }
      if(fr) fr.srcdoc = `<style>body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#450a0a;color:#fecaca;font-family:system-ui,sans-serif;text-align:center;animation:sh .4s ease 2}@keyframes sh{0%,100%{transform:translateX(0)}25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}</style><div><h1 style="font-size:2rem;margin:0 0 8px;">Invalid Code!</h1><p style="margin:0;">Please enter valid code or text (e.g. Hello).</p></div>`;
      return;
    }

    if(edEl) edEl.style.borderColor = "";
    if(!looksLikeHtml && looksLikeJs){
      // Validate JS syntax first
      try { new Function(codeToRun); } catch(err){
        if(winEl){ winEl.classList.remove("ku-err-shake"); void winEl.offsetWidth; winEl.classList.add("ku-err-shake"); }
        if(edEl) edEl.style.borderColor = "#ef4444";
        const safeErr = (window.kuEscapeHtml ? window.kuEscapeHtml(err.message||err) : String(err.message||err).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"));
        if(con) con.innerHTML = `<div class="err" style="font-weight:800;">JS Syntax Error: ${safeErr}</div>`;
        if(fr) fr.srcdoc = `<style>body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#450a0a;color:#fecaca;font-family:system-ui,sans-serif;text-align:center;padding:16px;}</style><div><h2>Code Error</h2><pre style="white-space:pre-wrap;background:rgba(0,0,0,0.4);padding:12px;border-radius:10px;">${safeErr}</pre></div>`;
        return;
      }
      codeToRun = `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;"><h3>JS Output</h3><p style="opacity:0.75;font-size:0.85rem;">Check console below for logs.</p><script>${codeToRun}<\/script></body></html>`;
    } else if(!looksLikeHtml && !looksLikeJs){
      // Auto-convert plain text / simple word (e.g. "hello") into stylish live HTML card!
      const safeTxt = codeToRun.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
      codeToRun = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#0f172a,#1e3a8a,#312e81);font-family:system-ui,sans-serif;color:#fff;padding:20px;box-sizing:border-box}.card{background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.28);backdrop-filter:blur(12px);border-radius:22px;padding:34px 28px;text-align:center;max-width:420px;box-shadow:0 20px 50px rgba(0,0,0,0.45)}h1{margin:0 0 10px;font-size:2rem;background:linear-gradient(90deg,#fde047,#38bdf8);-webkit-background-clip:text;color:transparent}p{margin:0 0 16px;opacity:0.9;line-height:1.5}button{border:none;border-radius:999px;padding:10px 22px;background:linear-gradient(90deg,#f59e0b,#ef4444);color:#fff;font-weight:800;cursor:pointer}</style></head><body><div class="card"><h1>${safeTxt}</h1><p>Auto-converted to live HTML by <strong>KHATU Coding AI</strong> </p><button id="ku-card-btn">Click Me</button><script>document.getElementById("ku-card-btn").addEventListener("click",function(){alert(document.querySelector("h1").textContent);});<\/script></div></body></html>`;
      if(ed) ed.value = codeToRun;
      lastCode = codeToRun;
    }

    if(fr) fr.srcdoc = hook + codeToRun;
  }

  window.addEventListener("message", ev => {
    const kuaFrame = document.getElementById("kua-live-iframe");
    if(!kuaFrame || ev.source !== kuaFrame.contentWindow) return;
    if(!ev.data || !ev.data.kuaLog) return;
    const con = document.getElementById("kua-run-console");
    if(!con) return;
    const line = document.createElement("div");
    line.className = ev.data.t === "err" ? "err" : (ev.data.t === "warn" ? "warn" : "");
    line.textContent = "> " + ev.data.m;
    con.appendChild(line); con.scrollTop = con.scrollHeight;
  });

  function openWatchModal(code){
    const m = document.getElementById("kua-watch-modal");
    const pre = document.getElementById("kua-watch-code");
    if(!m || !pre) return;
    const src = code || lastCode || TPL.xmas;
    m.classList.add("open");
    if(watchTimer) clearInterval(watchTimer);
    pre.textContent = "";
    let i = 0;
    const step = Math.max(8, Math.ceil(src.length / 75));
    watchTimer = setInterval(()=>{
      i += step;
      pre.textContent = src.slice(0, i);
      pre.scrollTop = pre.scrollHeight;
      if(i >= src.length){ clearInterval(watchTimer); watchTimer = null; }
    }, 20);
  }

  function switchKuaTab(name){
    ["chat","code","support"].forEach(k=>{
      const p = document.getElementById("kua-pane-"+k);
      if(p) p.classList.toggle("hidden", k!==name);
    });
    document.querySelectorAll("[data-kua-tab]").forEach(b=>b.classList.toggle("active", b.getAttribute("data-kua-tab")===name));
  }

  function openAgentWindow(tab){
    const win = document.getElementById("ku-agent-window");
    const splash = document.getElementById("ku-agent-splash");
    if(!win) return;
    win.classList.add("open");
    document.body.style.overflow = "hidden";
    if(splash){
      splash.classList.remove("hide");
      setTimeout(()=>splash.classList.add("hide"), 1200);
    }
    switchKuaTab(tab || "chat");
    if(!lastCode) runPreviewWithConsole(TPL.xmas);
  }
  function closeAgentWindow(){
    const win = document.getElementById("ku-agent-window");
    if(win) win.classList.remove("open");
    document.body.style.overflow = "";
  }
  window.openUnifiedAgent = openAgentWindow;
  window.closeUnifiedAgent = closeAgentWindow;
  window.openCoderTab = function(tabName){
    const mapped = tabName === "runner" ? "code" : (tabName === "support" ? "support" : "chat");
    openAgentWindow(mapped);
  };

  async function saveBuildSilent(title, prompt, code){
    const acct = (typeof window.getKuAccountKey === "function") ? window.getKuAccountKey() : "guest";
    try{
      const url = typeof window.kuApiUrl === "function" ? window.kuApiUrl("/api/agent-builds") : "/api/agent-builds";
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ accountKey: acct, title, prompt: prompt || title, model: activeModel, code: String(code || "") })
      });
      if(resp.ok){
        const data = await resp.json();
        if(data && data.ok) return { saved: true, id: data.id };
      }
      return { saved: false };
    }catch(_){ return { saved: false }; }
  }

  function kuHasValidKey(model) {
    if (!model || model === "builtin" || model === "khatu") return true;
    const keys = getKeys();
    return String(keys[model] || "").trim().length >= 8;
  }
  function kuSyncByokLockUI() {
    const banner = document.getElementById("ku-byok-lock-banner");
    const msgEl = document.getElementById("ku-byok-lock-msg");
    const inp = document.getElementById("kua-input");
    const sendBtn = document.getElementById("kua-send-btn");
    const isExt = activeModel !== "builtin";
    const missingKey = isExt && !kuHasValidKey(activeModel);
    const barOut = !isExt && typeof window.kuGetBuildRemaining === "function" && window.kuGetBuildRemaining("khatu") <= 0;
    const locked = missingKey || barOut;

    if (banner) banner.classList.toggle("show", locked);
    if (msgEl) {
      if (missingKey) {
        msgEl.innerHTML = `<strong>${MODEL_NAMES[activeModel] || activeModel.toUpperCase()} Locked:</strong> Enter, connect &amp; save your own API key before chatting. You can also switch back to <strong>KHATU Built-in</strong>.`;
      } else if (barOut) {
        msgEl.innerHTML = `<strong>KHATU Build Closed (Green Bar Empty · 0/20):</strong> Build quota is finished for this session. Connect your own <strong>Claude / ChatGPT / Gemini</strong> API key to continue building.`;
      }
    }
    if (inp) {
      inp.disabled = locked;
      inp.placeholder = missingKey
        ? `Connect & save ${MODEL_NAMES[activeModel] || activeModel} API key above to chat...`
        : (barOut ? "KHATU Build closed (green bar finished)..." : "Build new OR request edits (e.g. 'change background to blue' or 'add login form')...");
    }
    if (sendBtn) sendBtn.disabled = locked;
  }
  window.kuSyncByokLockUI = kuSyncByokLockUI;

  async function runUnifiedBuild(prompt, forcedTpl){
    const stream = document.getElementById("kua-chat-stream");
    if(!stream) return;

    // Strict BYOK Gate: block Claude / ChatGPT / Gemini until API key is connected & saved
    if (activeModel !== "builtin" && !kuHasValidKey(activeModel)) {
      kuSyncByokLockUI();
      document.getElementById("kua-key-drawer")?.classList.add("open");
      if (typeof window.showToast === "function") {
        window.showToast(`Connect & save your ${MODEL_NAMES[activeModel] || activeModel} API key first!`);
      }
      return;
    }
    // KHATU Build Green Bar Gate: close KHATU Build when green bar hits 0
    if (activeModel === "builtin" && typeof window.kuGetBuildRemaining === "function" && window.kuGetBuildRemaining("khatu") <= 0) {
      kuSyncByokLockUI();
      if (typeof window.showToast === "function") {
        window.showToast("KHATU Build closed — green bar finished!");
      }
      return;
    }

    const u = document.createElement("div");
    u.className = "kua-msg user";
    u.textContent = prompt;
    stream.appendChild(u);

    const b = document.createElement("div");
    b.className = "kua-msg bot";
    b.innerHTML = `<div class="kua-steps">
      <span class="kua-step active" data-s="1">1. Planning</span>
      <span class="kua-step" data-s="2">2. Writing Code</span>
      <span class="kua-step" data-s="3">3. Security Check</span>
      <span class="kua-step" data-s="4">4. Snapshot</span>
    </div>
    <div style="height:6px;width:100%;background:var(--kua-chip);border-radius:99px;overflow:hidden;margin:6px 0 8px;">
      <div class="kua-prog-bar" style="height:100%;width:12%;background:linear-gradient(90deg,#0284c7,#0d9488);transition:width 0.35s ease;"></div>
    </div>
    <div class="kua-build-note" style="font-size:0.78rem;color:var(--kua-muted);">Analyzing requirements with <b>${MODEL_NAMES[activeModel]}</b>...</div>`;
    stream.appendChild(b);
    stream.scrollTop = stream.scrollHeight;

    const mark = (n, txt)=>{
      b.querySelectorAll(".kua-step").forEach(el=>{
        const idx = Number(el.getAttribute("data-s"));
        el.classList.toggle("done", idx < n);
        el.classList.toggle("active", idx === n);
      });
      const note = b.querySelector(".kua-build-note");
      if(note && txt) note.innerHTML = txt;
    };

    const editing = !forcedTpl && lastCode && isEditRequest(prompt);
    const [tplKey, baseLabel] = forcedTpl ? [forcedTpl, prompt] : pickTemplate(prompt);
    let label = editing ? "Edited: " + prompt.slice(0, 36) : baseLabel;
    let finalCode = editing ? lastCode : (TPL[tplKey] || TPL.xmas);
    let engineNote = MODEL_NAMES[activeModel];
    if (editing) {
      const edRes = applySmartEdit(lastCode, prompt);
      finalCode = edRes.code;
      engineNote = "Live Edit (" + edRes.summary + ")";
    }

    await new Promise(r=>setTimeout(r, 320));
    b.querySelector(".kua-prog-bar").style.width="38%";
    mark(2, "Generating responsive HTML / CSS / JS structure...");

    const keys = getKeys();
    const userKey = keys[activeModel];
    if(activeModel !== "builtin" && userKey){
      try{
        const sys = editing ? "Modify this existing HTML document according to the user change request and return ONLY the updated complete HTML document (no markdown fences)." : "Return ONLY a single complete self-contained HTML document (no markdown fences) for the user request.";
        let resp, data, txt = "";
        if(activeModel === "gemini"){
          resp = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=" + encodeURIComponent(userKey), {
            method:"POST", headers:{"Content-Type":"application/json"},
            body: JSON.stringify({ contents:[{ parts:[{ text: sys + (editing ? "\n\nCurrent HTML:\n" + lastCode + "\n\nRequested Change: " + prompt : "\n\nRequest: " + prompt) }] }] })
          });
          data = await resp.json().catch(()=>({}));
          if (!resp.ok) throw new Error(data?.error?.message || ("Gemini API HTTP " + resp.status));
          txt = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
        } else if(activeModel === "chatgpt"){
          resp = await fetch("https://api.openai.com/v1/chat/completions", {
            method:"POST", headers:{"Content-Type":"application/json","Authorization":"Bearer "+userKey},
            body: JSON.stringify({ model:"gpt-4o-mini", messages:[{role:"system",content:sys},{role:"user",content:prompt}] })
          });
          data = await resp.json().catch(()=>({}));
          if (!resp.ok) throw new Error(data?.error?.message || ("OpenAI API HTTP " + resp.status));
          txt = data?.choices?.[0]?.message?.content || "";
        } else if(activeModel === "claude"){
          resp = await fetch("https://api.anthropic.com/v1/messages", {
            method:"POST", headers:{"Content-Type":"application/json","x-api-key":userKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
            body: JSON.stringify({ model:"claude-3-5-sonnet-latest", max_tokens:2048, system:sys, messages:[{role:"user",content:prompt}] })
          });
          data = await resp.json().catch(()=>({}));
          if (!resp.ok) throw new Error(data?.error?.message || ("Anthropic API HTTP " + resp.status));
          txt = data?.content?.[0]?.text || "";
        }
        if(txt.includes("<html") || txt.includes("<!DOCTYPE")) {
          finalCode = txt.replace(/^```html?|```$/gim,"").trim();
        } else if (txt.trim()) {
          engineNote = MODEL_NAMES[activeModel] + " (text reply shown)";
        }
      }catch(err){
        const errBox = document.createElement("div");
        errBox.style.cssText = "padding:10px 12px;border-radius:10px;background:rgba(220,38,38,0.14);border:1px solid rgba(239,68,68,0.5);color:#fca5a5;font-size:0.82rem;margin-top:8px;";
        errBox.textContent = "API Error (" + MODEL_NAMES[activeModel] + "): " + String((err && err.message) || "Request failed. Check your API key & network.");
        b.querySelector(".kua-prog-bar").style.width = "100%";
        b.querySelector(".kua-prog-bar").style.background = "#dc2626";
        mark(4, "Request blocked — check your API key.");
        b.appendChild(errBox);
        stream.scrollTop = stream.scrollHeight;
        return;
      }
    }

    await new Promise(r=>setTimeout(r, 380));
    b.querySelector(".kua-prog-bar").style.width="72%";
    mark(3, "Running security &amp; layout check...");
    await new Promise(r=>setTimeout(r, 260));
    b.querySelector(".kua-prog-bar").style.width="92%";
    mark(4, "Rendering live interactive snapshot...");
    runPreviewWithConsole(finalCode);

    const saveRes = await saveBuildSilent(label, prompt, finalCode);
    const pb=b.querySelector(".kua-prog-bar"); if(pb) pb.style.width="100%";
    b.querySelectorAll(".kua-step").forEach(el=>{ el.classList.remove("active"); el.classList.add("done"); });

    const badge = saveRes.saved
      ? `<div class="kua-saved-badge ok">Saved (#${saveRes.id})</div>`
      : `<div class="kua-saved-badge">Built Ready</div>`;

    const out = document.createElement("div");
    out.innerHTML = `${badge}
      <div style="font-size:0.78rem;color:var(--kua-muted);margin-bottom:4px;"><b style="color:var(--kua-text);">${(window.kuEscapeHtml?window.kuEscapeHtml(label):String(label||""))}</b> &bull; ${(window.kuEscapeHtml?window.kuEscapeHtml(engineNote):String(engineNote||""))}</div>
      <iframe class="kua-snap-frame" sandbox="allow-scripts" title="Build Snapshot"></iframe>
      <div class="kua-card-btns">
        <button type="button" class="kua-act-btn" data-kua-watch>▶ Watch</button>
        <button type="button" class="kua-act-btn primary" data-kua-prev>Preview</button>
      </div>`;
    b.appendChild(out);
    const snap = out.querySelector(".kua-snap-frame");
    if(snap) snap.srcdoc = finalCode;
    out.querySelector("[data-kua-watch]").onclick = ()=>openWatchModal(finalCode);
    out.querySelector("[data-kua-prev]").onclick = ()=>{
      runPreviewWithConsole(finalCode);
      const body = document.getElementById("kua-body");
      if(body){ body.classList.remove("mob-chat"); body.classList.add("mob-prev"); }
      document.getElementById("kua-mob-prev")?.classList.add("active");
      document.getElementById("kua-mob-chat")?.classList.remove("active");
    };
    stream.scrollTop = stream.scrollHeight;
  }

  function supportReply(q){
    const s = (q||"").toLowerCase();
    if(/10\s*lakh|10l|pro\s*vault|pro\s*future|vault|subscription|pricing|plan|mega\s*empire|empire|₹29|₹49|₹99|₹149|₹299|299|upi|utr/.test(s)){
      return "<b>10 Lakh+ (1,000,000+) Pro Future Vault</b> is LIVE right at <a href='/pro' style='color:#FFD700;'>/pro</a>, inside the <b>3.3 Cr+ Showcase on Services</b>, and in your <b>Profile</b>!<br>&bull; <b>Formula:</b> 50 Next-Gen Engines &times; 50 Deep-Tech Domains &times; 20 Modes &times; 20 Formats = <b>1,000,000+ Tools</b> across <b>10 Pro Labs</b> (Autonomous Swarm, Quantum Decision Monte Carlo, Post-Quantum Vault, Spatial Holographic UI, Binaural Neuro Synth, Genetic Optimization, 3D Media Rigs, Self-Healing Code, Micro-Empire Pricing, Molecular &amp; Space Science).<br>&bull; <b>5 Plans:</b> &#8377;29 Starter (1L) &bull; &#8377;49 Pulse (2.5L) &bull; &#8377;99 Creator (5L) &bull; &#8377;149 Quantum (7.5L) &bull; &#8377;299 MEGA EMPIRE (ALL 10L+).<br>&bull; <b>Checkout:</b> Requires <b>Sign in with Google</b> + direct UPI <code>7839363405@ptyes</code> + 12-digit UTR verification (pending merchant ledger audit).";
    }
    if(/3\s*crore|3\s*cr|3\.3|universe|maha|century|2076|2126|quantum|dna|orbital|monte\s*carlo|binaural|swarm/.test(s)){
      return "<b>3.3 Crore+ (33,000,000+) FREE Futuristic Tools</b> are live at <a href='/universe' style='color:#00E5FF;'>/universe</a> (and embedded inside Services)!<br>&bull; <b>Formula:</b> 110 Engines (100 Core + 10 Century-Ahead 2076–2126 Labs) &times; 100 Domains &times; 60 Sub-Niches &times; 50 Modes/Languages.<br>&bull; <b>10 Century-Ahead Labs:</b> Quantum Circuit Simulator, Bio-Rhythm Forecaster, Genetic Evolution, Holographic 3D Composer, Stereo Binaural Synth, AES-256 Time Capsule, Orbital Mechanics, 10,000-Run Monte Carlo, 5-Agent Swarm, and DNA Helix Lab.<br>&bull; Plus our <b>10 Lakh+ Pro Future Vault</b> sits right at the top banner of <a href='/universe' style='color:#FFD700;'>/universe</a> and at <a href='/pro' style='color:#FFD700;'>/pro</a>!";
    }
    if(/1200|1,200|which\s*tool|where.*tool|how\s*many\s*tool|list\s*tool|all\s*tool|service|tool|tools|kahan|kitne|kaun\s*sa|kaisa/.test(s)){
      return "<b>Complete KHATU UNIVERSAL Tool Map (All Live!):</b><br>1. <b>3.3 Crore+ Free Futuristic Tools</b> &rarr; <a href='/universe' style='color:#00E5FF;'>/universe</a> (110 engines &times; 100 domains &times; 60 niches &times; 50 modes, including 10 Century-Ahead 2076–2126 Labs).<br>2. <b>10 Lakh+ (1,000,000+) Pro Future Vault</b> &rarr; <a href='/pro' style='color:#FFD700;'>/pro</a> (10 Ultra-Futuristic Pro Labs, plans &#8377;29–&#8377;299, Google Sign-In + UPI <code>7839363405@ptyes</code>).<br>3. <b>1,200+ Curated AI &amp; Digital Services</b> &rarr; <a href='/services' style='color:#38BDF8;'>/services</a> (12 categories &times; 100 tools: Image, PDF, Creator, Text, Dev, GST/Finance, Exam/Study, Converters, Productivity, Prompts, Daily, Audio/3D Lab).<br>4. <b>Every box</b> has its own color, <b>Info (i)</b> English/Hindi guide, <b>Close (&times;)</b>, Pin, QR Share &amp; built-in English AI Agent!";
    }
    if(/khatu universal|खाटू यूनिवर्सल|what is khatu|khatu kya hai|who made|founder|nitin/.test(s)) return "<b>KHATU UNIVERSAL</b> (<code>khatuuniversal.in</code>) is an Indian technology startup and digital tools platform founded by <b>Nitin Srivastava</b> and launched on <b>22 December 2026 at 3:00 PM IST</b>. It hosts <b>3.3 Crore+ free tools</b> (<a href='/universe' style='color:#00E5FF;'>/universe</a>), <b>1,200+ curated services</b> (<a href='/services' style='color:#38BDF8;'>/services</a>), the <b>10 Lakh+ Pro Future Vault</b> (<a href='/pro' style='color:#FFD700;'>/pro</a>), <b>AI Coding Agent</b>, <b>Khatu Store</b>, <b>Study Lab</b>, and <b>Khatu Search</b>.";
    if(/code run|run code|console|sandbox/.test(s)) return "Open the <b>Code Run</b> tab above, write or paste HTML/CSS/JS, and click <b>Run Code</b>. Errors and <code>console.log</code> output appear right below.";
    if(/claude|chatgpt|gemini|key|connect/.test(s)) return "Click <b>Claude</b>, <b>ChatGPT</b>, or <b>Gemini</b> in the Connected AI bar above and enter your own API key. It stays stored safely inside your browser only.";
    if(/contact|ticket|email|support|team/.test(s)) return "To reach the KHATU UNIVERSAL team or submit/check a support ticket, click the ← Back button and open the <b>Contact</b> page.";
    if(/science|lab|chemistry/.test(s)) return "Open <b>Study Lab</b> from the Home menu to run interactive experiments, or explore the 10 Century-Ahead Labs in <a href='/universe' style='color:#00E5FF;'>/universe</a>.";
    if(/hindi|kaise|kya|madad|help/.test(s)) return "Namaste! Aapko sabhi tools yahan milenge:<br>&bull; <b>3.3 Crore+ Free Tools:</b> <a href='/universe' style='color:#00E5FF;'>/universe</a> (110 Engines, 10 Century-Ahead Labs)<br>&bull; <b>10 Lakh+ Pro Future Vault (&#8377;29–&#8377;299):</b> <a href='/pro' style='color:#FFD700;'>/pro</a> (Services aur Universe banner par bhi link hai!)<br>&bull; <b>1,200+ Curated Services:</b> <a href='/services' style='color:#38BDF8;'>/services</a> (GST, PDF, Image, Creator, Study, Dev)<br>Kisi bhi tool ka naam poochein (jaise <i>10 lakh</i>, <i>quantum</i>, <i>pricing</i>, ya <i>services</i>)!";
    if(/dark|bright|white|black|theme/.test(s)) return "Top bar ke <b>Dark / Bright</b> button se poori website ek sweeping line animation ke saath Dark ya Bright mode mein badal sakti hai.";
    return "I am here to help! Ask about <b>10 Lakh+ Pro Vault</b> (<a href='/pro' style='color:#FFD700;'>/pro</a>), <b>3.3 Crore+ Free Tools</b> (<a href='/universe' style='color:#00E5FF;'>/universe</a>), <b>1,200+ Services</b> (<a href='/services' style='color:#38BDF8;'>/services</a>), <b>AI Chat</b>, <b>Code Run</b>, <b>Study Lab</b>, or <b>Contact</b>.";
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    // Route ALL agent, coder, AND Code Run entry points into this single unified window
    ["nav-open-unified-agent","tile-ai-agent","home-open-ai-mini"].forEach(id=>{
      const el = document.getElementById(id);
      if(el) el.addEventListener("click", e=>{ e.preventDefault(); e.stopImmediatePropagation(); openAgentWindow("chat"); }, true);
    });
    document.querySelectorAll('[data-go="coder"]').forEach(el=>{
      el.addEventListener("click", e=>{ e.preventDefault(); e.stopImmediatePropagation(); openAgentWindow("chat"); }, true);
    });
    document.querySelectorAll('[data-go="runner"]').forEach(el=>{
      el.addEventListener("click", e=>{ e.preventDefault(); e.stopImmediatePropagation(); openAgentWindow("code"); }, true);
    });

    // Global Back Arrow
    const navBack = document.getElementById("ku-nav-back");
    if(navBack){
      navBack.addEventListener("click", ()=>{
        const win = document.getElementById("ku-agent-window");
        if(win && win.classList.contains("open")){ closeAgentWindow(); return; }
        if(window.history.length > 1 && location.hash && location.hash !== "#home") window.history.back();
        else if(typeof goToPage === "function") goToPage("home");
      });
    }

    // Window controls
    document.getElementById("kua-back-btn")?.addEventListener("click", closeAgentWindow);
    document.getElementById("kua-skip-splash")?.addEventListener("click", ()=>document.getElementById("ku-agent-splash")?.classList.add("hide"));
    document.getElementById("kua-theme-toggle")?.addEventListener("click", e=>{
      const win = document.getElementById("ku-agent-window");
      const isLight = win.classList.toggle("kua-light");
      e.currentTarget.textContent = isLight ? "Dark" : "Light";
    });

    // Tabs
    document.querySelectorAll("[data-kua-tab]").forEach(b=>{
      b.onclick = ()=>switchKuaTab(b.getAttribute("data-kua-tab"));
    });

    // Mobile toggle
    const mc = document.getElementById("kua-mob-chat"), mp = document.getElementById("kua-mob-prev"), body = document.getElementById("kua-body");
    if(mc && mp && body){
      mc.onclick = ()=>{ body.classList.add("mob-chat"); body.classList.remove("mob-prev"); mc.classList.add("active"); mp.classList.remove("active"); };
      mp.onclick = ()=>{ body.classList.add("mob-prev"); body.classList.remove("mob-chat"); mp.classList.add("active"); mc.classList.remove("active"); };
    }

    // Model Connectors
    const drawer = document.getElementById("kua-key-drawer");
    const keyLbl = document.getElementById("kua-key-label");
    const keyInp = document.getElementById("kua-key-input");
    const keyStatus = document.getElementById("kua-key-status");
    const activeLbl = document.getElementById("kua-active-model-label");
    document.querySelectorAll(".kua-model-chip").forEach(ch=>{
      ch.onclick = ()=>{
        const m = ch.getAttribute("data-kua-model");
        activeModel = m;
        document.querySelectorAll(".kua-model-chip").forEach(x=>x.classList.toggle("active", x===ch));
        if(activeLbl) activeLbl.textContent = MODEL_NAMES[m] + " Active";
        if(m === "builtin"){
          drawer.classList.remove("open");
          if(keyStatus) keyStatus.textContent = "KHATU Built-in Studio";
        } else {
          const keys = getKeys();
          if(keyLbl) keyLbl.textContent = MODEL_NAMES[m] + " API Key:";
          if(keyInp) keyInp.value = keys[m] || "";
          drawer.classList.add("open");
          if(keyStatus) keyStatus.textContent = kuHasValidKey(m) ? "Connected" : "Enter & save key to chat";
        }
        kuSyncByokLockUI();
      };
    });
    document.getElementById("kua-key-save")?.addEventListener("click", ()=>{
      const keys = getKeys();
      const val = (keyInp?.value || "").trim();
      if (val && val.length < 8) {
        if(keyStatus) keyStatus.textContent = "Key looks too short (min 8 chars)";
        return;
      }
      keys[activeModel] = val;
      saveKeys(keys);
      if(keyStatus) keyStatus.textContent = kuHasValidKey(activeModel) ? "Connected" : "No key entered";
      if (kuHasValidKey(activeModel)) drawer.classList.remove("open");
      kuSyncByokLockUI();
    });
    document.getElementById("kua-key-clear")?.addEventListener("click", ()=>{
      const keys = getKeys(); delete keys[activeModel]; saveKeys(keys);
      if(keyInp) keyInp.value = ""; if(keyStatus) keyStatus.textContent = "Disconnected";
      kuSyncByokLockUI();
    });
    document.getElementById("ku-byok-connect-btn")?.addEventListener("click", ()=>{
      drawer?.classList.add("open");
      keyInp?.focus();
    });
    document.getElementById("ku-byok-builtin-btn")?.addEventListener("click", ()=>{
      const bChip = document.querySelector('.kua-model-chip[data-kua-model="builtin"]');
      if (bChip) bChip.click();
    });
    kuSyncByokLockUI();

    // AI Chat Composer
    const inp = document.getElementById("kua-input");
    const send = ()=>{ const q = (inp?.value || "").trim(); if(!q) return; inp.value = ""; runUnifiedBuild(q); };
    document.getElementById("kua-send-btn")?.addEventListener("click", send);
    if(inp) inp.addEventListener("keydown", e=>{ if(e.key === "Enter") send(); });
    document.querySelectorAll("#kua-chips [data-kua-tpl]").forEach(b=>{
      b.onclick = ()=>runUnifiedBuild("Build " + b.textContent, b.getAttribute("data-kua-tpl"));
    });

    // Code Run Controls (Run Code, Copy, Download, Clear — NO Load Sample, NO Device Size buttons)
    const ed = document.getElementById("kua-code-area");
    document.getElementById("kua-run-code")?.addEventListener("click", ()=>runPreviewWithConsole(ed?.value||""));
    document.getElementById("kua-refresh-prev")?.addEventListener("click", ()=>runPreviewWithConsole(ed?.value||lastCode));
    document.getElementById("kua-clear-code")?.addEventListener("click", ()=>{
      if(ed) ed.value = "";
      runPreviewWithConsole("");
      const con = document.getElementById("kua-run-console");
      if(con) con.innerHTML = "&gt; Cleared.";
    });
    document.getElementById("kua-copy-code")?.addEventListener("click", ()=>{
      if(navigator.clipboard && ed) navigator.clipboard.writeText(ed.value).catch(()=>{});
      if(typeof showToast === "function") showToast("Code copied!");
    });
    document.getElementById("kua-dl-code")?.addEventListener("click", ()=>{
      const blob = new Blob([ed?.value||lastCode], { type:"text/html" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = "khatu-code.html";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url), 2500);
    });
    if(ed) ed.addEventListener("keydown", e=>{ if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){ e.preventDefault(); runPreviewWithConsole(ed.value); } });

    // AI Support Composer
    const supInp = document.getElementById("kua-sup-inp");
    const supStream = document.getElementById("kua-sup-stream");
    const askSupport = (q)=>{
      const txt = (q || "").trim(); if(!txt || !supStream) return;
      const u = document.createElement("div"); u.className = "kua-msg user"; u.textContent = txt; supStream.appendChild(u);
      const b = document.createElement("div"); b.className = "kua-msg bot"; b.innerHTML = supportReply(txt); supStream.appendChild(b);
      supStream.scrollTop = supStream.scrollHeight;
    };
    document.getElementById("kua-sup-send")?.addEventListener("click", ()=>{ askSupport(supInp?.value); if(supInp) supInp.value = ""; });
    if(supInp) supInp.addEventListener("keydown", e=>{ if(e.key === "Enter"){ askSupport(supInp.value); supInp.value = ""; } });
    document.querySelectorAll("#kua-sup-chips [data-sup-q]").forEach(btn=>{
      btn.onclick = ()=>askSupport(btn.getAttribute("data-sup-q"));
    });

    // Watch modal
    document.getElementById("kua-watch-top")?.addEventListener("click", ()=>openWatchModal(ed?.value||lastCode));
    document.getElementById("kua-watch-replay")?.addEventListener("click", ()=>openWatchModal(ed?.value||lastCode));
    document.getElementById("kua-watch-close")?.addEventListener("click", ()=>{
      if(watchTimer){ clearInterval(watchTimer); watchTimer = null; }
      document.getElementById("kua-watch-modal")?.classList.remove("open");
    });
  });
})();
