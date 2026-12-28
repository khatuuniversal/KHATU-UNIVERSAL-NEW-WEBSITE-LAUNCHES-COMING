(function(){
  const snowWrap = document.getElementById("xmas-snow");
  if(snowWrap){
    const glyphs = ["❄","❅","•","✻"];
    let s = "";
    const __snowCount = (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||"") ? 0 : 10;
    for(let i=0;i<__snowCount;i++){
      const left = Math.round(Math.random()*100);
      const size = 9 + Math.round(Math.random()*11);
      const dur = 8 + Math.random()*10;
      const delay = -(Math.random()*12);
      s += `<span class="xmas-flake" style="left:${left}%;font-size:${size}px;animation-duration:${dur.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s;">${glyphs[i%glyphs.length]}</span>`;
    }
    snowWrap.innerHTML = s;
  }

  const TPL = {
    xmas: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at top,#1e3a8a,#020617);font-family:system-ui,sans-serif;color:#fff}.card{text-align:center;padding:28px 24px;border-radius:20px;background:rgba(15,23,42,.75);border:1px solid rgba(251,191,36,.5);max-width:340px}h1{margin:6px 0;font-size:1.65rem;color:#fde68a}p{color:#cbd5e1;font-size:.9rem}button{margin-top:12px;padding:9px 20px;border:0;border-radius:999px;background:linear-gradient(90deg,#dc2626,#10b981);color:#fff;font-weight:700;cursor:pointer}</style></head><body><div class="card"><h1>Merry Christmas!</h1><p>Warm winter wishes from <strong>KHATU UNIVERSAL</strong>.</p><button onclick="alert('Happy Holidays!')">Send Wish</button></div>

</body></html>`,
    login: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:linear-gradient(135deg,#0f172a,#0c4a6e);font-family:system-ui,sans-serif;color:#f8fafc}form{width:290px;padding:24px;border-radius:16px;background:rgba(15,23,42,.88);border:1px solid rgba(56,189,248,.38);display:flex;flex-direction:column;gap:10px}input{padding:10px;border-radius:9px;border:1px solid #334155;background:#020617;color:#fff}button{padding:10px;border:0;border-radius:9px;background:linear-gradient(90deg,#0284c7,#10b981);color:#fff;font-weight:700;cursor:pointer}#m{font-size:.8rem;color:#6ee7b7;text-align:center}</style></head><body><form onsubmit="event.preventDefault();document.getElementById('m').textContent='Signed in: '+this.e.value;"><h2 style="margin:0;text-align:center">Sign In</h2><input name="e" type="email" placeholder="Email" required><input type="password" placeholder="Password" required><button>Login</button><div id="m"></div></form></body></html>`,
    calc: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1220;font-family:system-ui}.c{width:240px;padding:14px;border-radius:16px;background:#111827;border:1px solid #334155}#d{width:100%;box-sizing:border-box;padding:10px;font-size:1.3rem;text-align:right;border:0;border-radius:9px;background:#020617;color:#38bdf8;margin-bottom:8px}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}button{padding:11px;border:0;border-radius:9px;background:#1e293b;color:#fff;font-weight:700;cursor:pointer}.e{background:#10b981;grid-column:span 2}.x{background:#ef4444}</style></head><body><div class="c"><input id="d" readonly value="0"><div class="g"><button class="x" onclick="d.value='0'">C</button><button onclick="a('/')">/</button><button onclick="a('*')">*</button><button onclick="d.value=d.value.slice(0,-1)||'0'">⌫</button><button onclick="a('7')">7</button><button onclick="a('8')">8</button><button onclick="a('9')">9</button><button onclick="a('-')">-</button><button onclick="a('4')">4</button><button onclick="a('5')">5</button><button onclick="a('6')">6</button><button onclick="a('+')">+</button><button onclick="a('1')">1</button><button onclick="a('2')">2</button><button onclick="a('3')">3</button><button onclick="a('.')">.</button><button onclick="a('0')">0</button><button onclick="a('00')">00</button><button class="e" onclick="go()">=</button></div></div><script>const d=document.getElementById('d');function a(v){d.value=d.value==='0'?v:d.value+v}function go(){try{const x=d.value.replace(/[^0-9+\\-*/.]/g,'');d.value=String(Function('"use strict";return ('+x+')')())}catch{d.value='Err'}}<\/script></body></html>`,
    navbar: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;background:linear-gradient(135deg,#020617,#0f172a);font-family:system-ui;color:#fff}nav{display:flex;align-items:center;justify-content:space-between;padding:12px 18px;background:rgba(15,23,42,.75);border-bottom:1px solid rgba(56,189,248,.28)}.links a{color:#e2e8f0;text-decoration:none;margin-left:14px;font-size:.86rem}</style></head><body><nav><strong style="color:#38bdf8">KHATU UNIVERSAL</strong><div class="links"><a href="#">Home</a><a href="#">Tools</a><a href="#">Lab</a><a href="#">Contact</a></div></nav><div style="padding:48px 20px;text-align:center"><h2>Glassmorphism Navbar</h2><p style="color:#94a3b8">Clean responsive navigation bar.</p></div></body></html>`,
    todo: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f172a;font-family:system-ui;color:#fff}.b{width:290px;padding:18px;border-radius:14px;background:#1e293b;border:1px solid #334155}.r{display:flex;gap:6px}input{flex:1;padding:8px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#fff}button{padding:8px 12px;border:0;border-radius:8px;background:#10b981;color:#fff;font-weight:700;cursor:pointer}ul{list-style:none;padding:0;margin:12px 0 0;display:flex;flex-direction:column;gap:6px}li{padding:7px 9px;border-radius:8px;background:#0f172a;font-size:.85rem;display:flex;justify-content:space-between;cursor:pointer}li.d{text-decoration:line-through;opacity:.5}</style></head><body><div class="b"><h3 style="margin:0 0 8px">Tasks</h3><div class="r"><input id="t" placeholder="New task..."><button onclick="ad()">Add</button></div><ul id="l"></ul></div><script>function ad(){const i=document.getElementById('t'),v=i.value.trim();if(!v)return;const li=document.createElement('li');li.innerHTML='<span></span><b style="color:#f87171">×</b>';li.firstChild.textContent=v;li.onclick=e=>{if(e.target.tagName==='B')li.remove();else li.classList.toggle('d')};document.getElementById('l').appendChild(li);i.value=''}<\/script></body></html>`,
    pricing: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;padding:16px;background:#020617;font-family:system-ui;color:#fff}.c{width:170px;padding:18px;border-radius:16px;background:#0f172a;border:1px solid #334155;text-align:center}.pro{border-color:#10b981;background:linear-gradient(160deg,#064e3b,#0f172a)}.p{font-size:1.5rem;font-weight:800;margin:8px 0;color:#38bdf8}button{width:100%;padding:8px;border:0;border-radius:999px;background:#10b981;color:#fff;font-weight:700}</style></head><body><div class="c"><h3>Free</h3><div class="p">₹0</div><button>Start</button></div><div class="c pro"><h3>Pro</h3><div class="p">₹199</div><button>Upgrade</button></div></body></html>`,
    clock: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle,#0c4a6e,#020617);font-family:ui-monospace,monospace;color:#fff;text-align:center}#t{font-size:2.4rem;font-weight:800;color:#38bdf8}</style></head><body><div><div id="t"></div><div id="d" style="color:#cbd5e1;font-family:system-ui;font-size:.9rem"></div></div><script>function u(){const n=new Date();document.getElementById('t').textContent=n.toLocaleTimeString('en-IN');document.getElementById('d').textContent=n.toDateString()}u();setInterval(u,1000)<\/script></body></html>`,
    button: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#020617;font-family:system-ui}button{padding:14px 30px;font-size:1rem;font-weight:800;color:#fff;border:0;border-radius:999px;background:linear-gradient(90deg,#0ea5e9,#10b981,#fbbf24);cursor:pointer;box-shadow:0 0 26px rgba(16,185,129,.55)}</style></head><body><button onclick="this.textContent='Clicked!'">Hover &amp; Click</button></body></html>`
  };

  function dlHtml(content, filename){
    const blob = new Blob([content], { type:"text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url), 3000);
  }

  function isEditRequest(prompt){
    return /\b(change|edit|update|modify|replace|rename|turn|make it|set|add|remove|delete|bigger|smaller|color|colour|background|bg|theme|title|heading|button|text|font|dark|light|red|blue|green|yellow|orange|purple|pink|black|white|gold)\b|बदल|रंग|बड़ा|छोटा|जोड़|हटा|लाल|नीला|हरा|पीला|काला|सफेद/i.test(prompt||"");
  }

  function applySmartEdit(code, prompt){
    let out = String(code || "");
    const q = String(prompt || "").trim();
    const changes = [];

    const colorMap = {
      red:"#dc2626", "लाल":"#dc2626",
      blue:"#2563eb", "नीला":"#2563eb",
      green:"#16a34a", "हरा":"#16a34a",
      yellow:"#eab308", "पीला":"#eab308",
      orange:"#ea580c",
      purple:"#9333ea",
      pink:"#db2777",
      gold:"#d97706",
      black:"#09090b", "काला":"#09090b",
      white:"#fafafa", "सफेद":"#fafafa"
    };

    // 1. Background / Color updates
    for(const [name, hex] of Object.entries(colorMap)){
      if(new RegExp("(^|[^a-z])" + name + "([^a-z]|$)", "i").test(q)){
        if(/button|btn/i.test(q)){
          out = out.replace(/(button[^{]*\{[^}]*background\s*:\s*)[^;\}]+/i, `$1${hex}`);
          changes.push("button color → " + name);
        } else if(/text|font|heading|title/i.test(q)){
          out = out.replace(/(body\s*\{[^}]*color\s*:\s*)[^;\}]+/i, `$1${hex}`);
          out = out.replace(/(<h[1-3][^>]*>)/i, `$1<span style="color:${hex}">`).replace(/(<\/h[1-3]>)/i, `</span>$1`);
          changes.push("text color → " + name);
        } else {
          out = out.replace(/(body\s*\{[^}]*background\s*:\s*)[^;\}]+/i, `$1${hex}`);
          if(hex === "#fafafa") out = out.replace(/(body\s*\{[^}]*color\s*:\s*)[^;\}]+/i, "$1#09090b");
          if(hex === "#09090b") out = out.replace(/(body\s*\{[^}]*color\s*:\s*)[^;\}]+/i, "$1#fafafa");
          changes.push("background → " + name);
        }
        break;
      }
    }

    // 2. Dark / Light quick toggle
    if(/\bdark\b/i.test(q) && !changes.length){
      out = out.replace(/(body\s*\{[^}]*background\s*:\s*)[^;\}]+/i, "$1#09090b");
      out = out.replace(/(body\s*\{[^}]*color\s*:\s*)[^;\}]+/i, "$1#fafafa");
      changes.push("dark theme applied");
    } else if(/\blight\b/i.test(q) && !changes.length){
      out = out.replace(/(body\s*\{[^}]*background\s*:\s*)[^;\}]+/i, "$1#f4f4f5");
      out = out.replace(/(body\s*\{[^}]*color\s*:\s*)[^;\}]+/i, "$1#09090b");
      changes.push("light theme applied");
    }

    // 3. Heading / Title text replacement: e.g. "change title to Welcome Nitin"
    const titleM = q.match(/(?:title|heading|h1|text)\s*(?:to|=|:|karo|करो)?\s+["']?([^"']{2,60})["']?$/i);
    if(titleM && titleM[1] && !/^(red|blue|green|dark|light|black|white|big|small|bigger|smaller)$/i.test(titleM[1].trim())){
      const newTxt = titleM[1].trim().replace(/</g,"&lt;");
      if(/<h1[^>]*>[\s\S]*?<\/h1>/i.test(out)){
        out = out.replace(/(<h1[^>]*>)[\s\S]*?(<\/h1>)/i, `$1${newTxt}$2`);
        changes.push("heading updated → " + newTxt);
      } else if(/<h2[^>]*>[\s\S]*?<\/h2>/i.test(out)){
        out = out.replace(/(<h2[^>]*>)[\s\S]*?(<\/h2>)/i, `$1${newTxt}$2`);
        changes.push("heading updated → " + newTxt);
      }
    }

    // 4. Button text replacement: e.g. "change button text to Start Now"
    const btnM = q.match(/(?:button|btn)(?:\s+text)?\s+(?:to|=|:)\s+["']?([^"']{1,40})["']?/i);
    if(btnM && btnM[1]){
      const nt = btnM[1].trim().replace(/</g,"&lt;");
      out = out.replace(/(<button[^>]*>)[\s\S]*?(<\/button>)/i, `$1${nt}$2`);
      changes.push("button text → " + nt);
    }

    // 5. Font size adjustments
    if(/bigger|larger|increase font|बड़ा/i.test(q)){
      out = out.replace("</style>", "h1,h2{font-size:2.4rem!important;}p{font-size:1.12rem!important;}</style>");
      changes.push("font size increased");
    } else if(/smaller|decrease font|छोटा/i.test(q)){
      out = out.replace("</style>", "h1,h2{font-size:1.3rem!important;}p{font-size:0.86rem!important;}</style>");
      changes.push("font size decreased");
    }

    // 6. Add extra note / paragraph or button
    const addBtnM = q.match(/add\s+(?:a\s+)?button\s+(?:called|named|text)?\s*["']?([^"']{1,36})["']?/i);
    if(addBtnM && addBtnM[1]){
      const bt = addBtnM[1].trim().replace(/</g,"&lt;");
      out = out.replace("</body>", `<div style="text-align:center;margin:14px;"><button style="padding:10px 22px;border-radius:999px;border:0;background:#16a34a;color:#fff;font-weight:700;cursor:pointer;" onclick="alert('${bt}')">${bt}</button></div></body>`);
      changes.push("added button → " + bt);
    } else if(/^add\s+/i.test(q) && !changes.length){
      const extra = q.replace(/^add\s+(?:text|note|line|a\s+)?/i, "").trim().replace(/</g,"&lt;");
      if(extra){
        out = out.replace("</body>", `<div style="text-align:center;padding:10px 16px;font-family:system-ui;opacity:0.9;">${extra}</div></body>`);
        changes.push("added content → " + extra);
      }
    }

    // Fallback: always add subtle visible badge/comment if user requested an edit
    if(!changes.length){
      const safeNote = q.replace(/</g,"&lt;").slice(0, 70);
      out = out.replace("</body>", `<div style="text-align:center;font-size:12px;opacity:0.75;padding:8px;">Updated: ${safeNote}</div></body>`);
      changes.push("applied custom update");
    }

    return { code: out, summary: changes.join(", ") };
  }

  function pickTemplate(prompt){
    const q = (prompt||"").toLowerCase();
    if(/christmas|xmas|winter|santa|snow|wish/.test(q)) return ["xmas","Christmas Greeting Card"];
    if(/login|sign in|auth|form/.test(q)) return ["login","Login Form"];
    if(/calc|math/.test(q)) return ["calc","Calculator App"];
    if(/nav|header|menu/.test(q)) return ["navbar","Glass Navbar"];
    if(/todo|task|list/.test(q)) return ["todo","To-Do List"];
    if(/price|plan|card/.test(q)) return ["pricing","Pricing Cards"];
    if(/clock|time|watch/.test(q)) return ["clock","Live Digital Clock"];
    if(/button|btn|neon/.test(q)) return ["button","Animated Neon Button"];
    return ["xmas","Christmas Greeting Card"];
  }
  function renderRunnerPreview(code){
    const frame = document.getElementById("kr-preview");
    const con = document.getElementById("kr-console");
    if(!frame) return;
    if(con) con.innerHTML = "";
    const hook = `<script>(function(){const send=(t,a)=>parent.postMessage({kuLog:true,t,m:[...a].map(x=>typeof x==='object'?JSON.stringify(x):String(x)).join(' ')},'*');const oL=console.log,oW=console.warn,oE=console.error;console.log=function(){send('log',arguments);oL.apply(console,arguments)};console.warn=function(){send('warn',arguments);oW.apply(console,arguments)};console.error=function(){send('err',arguments);oE.apply(console,arguments)};window.addEventListener('error',e=>send('err',[e.message]));})();<\/script>`;
    frame.srcdoc = hook + (code || "");
  }
  window.addEventListener("message", ev => {
    const krFrame = document.getElementById("kr-preview");
    if(!krFrame || ev.source !== krFrame.contentWindow) return;
    if(!ev.data || !ev.data.kuLog) return;
    const con = document.getElementById("kr-console");
    if(!con) return;
    const line = document.createElement("div");
    line.className = ev.data.t === "err" ? "err" : (ev.data.t === "warn" ? "warn" : "");
    if(ev.data.t === "err"){
      const winEl = document.getElementById("ku-agent-window");
      const edEl = document.getElementById("kua-code-area");
      if(winEl){ winEl.classList.remove("ku-err-shake"); void winEl.offsetWidth; winEl.classList.add("ku-err-shake"); }
      if(edEl) edEl.style.borderColor = "#ef4444";
    }
    line.textContent = "> " + ev.data.m;
    con.appendChild(line); con.scrollTop = con.scrollHeight;
  });

  function switchKaTab(name){
    ["chat","code","ticket"].forEach(k=>{
      const p = document.getElementById("ka-panel-"+k);
      if(p){ p.classList.toggle("hidden", k!==name); p.style.display = (k===name) ? (k==="ticket"?"block":"flex") : "none"; }
    });
    document.querySelectorAll("#ka-left-tabs .ka-mode-tab").forEach(b=>b.classList.toggle("active", b.getAttribute("data-ka-tab")===name));
  }
  window.openCoderTab = function(tabName){ if(typeof goToPage==="function") goToPage("coder"); switchKaTab(tabName||"chat"); };

  function checkTicketInline(rawId, outEl){
    if(!outEl) return;
    const id = String(rawId||"").trim().toUpperCase();
    if(!id){ outEl.textContent = "Enter a Ticket ID like KU-123456."; return; }
    try{
      const saved = JSON.parse(localStorage.getItem("khatu_universal_tickets_v1") || "[]");
      const hit = saved.find(t => String(t.id||"").toUpperCase() === id);
      if(hit){
        const _e = window.kuEscapeHtml || (s => String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"));
        outEl.innerHTML = `<div style="padding:10px 12px;border-radius:10px;border:1px solid rgba(52,211,153,0.45);background:rgba(6,78,59,0.22);"><strong>${_e(hit.id)}</strong> &middot; <span style="color:#6ee7b7;">${_e(hit.status||"Recorded")}</span><div style="margin-top:4px;font-size:0.78rem;color:#cbd5e1;">${_e(String(hit.msg||"").slice(0,180))}</div></div>`;
        return;
      }
    }catch(_){}
    outEl.textContent = "Ticket " + id + " not found locally. Submit a new request on Contact.";
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    const kaEd = document.getElementById("ka-editor");
    const kaPv = document.getElementById("ka-preview");
    const kaLog = document.getElementById("ka-chat-log");
    const kaSplit = document.getElementById("ka-split");
    let kaTimer = null;

    function runAgentPreview(){ if(kaPv && kaEd) kaPv.srcdoc = kaEd.value || ""; }
    function addUserBubble(txt){
      if(!kaLog) return;
      const d = document.createElement("div"); d.className = "ka-bubble user"; d.textContent = txt;
      kaLog.appendChild(d); kaLog.scrollTop = kaLog.scrollHeight;
    }
    function runBuildStream(label, key){
      if(!kaLog) return;
      const b = document.createElement("div"); b.className = "ka-bubble bot";
      const safeLbl = (window.kuEscapeHtml ? window.kuEscapeHtml(label) : String(label||""));
      b.innerHTML = `<div class="ka-step-line">1. Planning ${safeLbl}...</div>`;
      kaLog.appendChild(b); kaLog.scrollTop = kaLog.scrollHeight;
      setTimeout(()=>{ b.innerHTML += `<div class="ka-step-line">2. Writing HTML / CSS / JS...</div>`; kaLog.scrollTop = kaLog.scrollHeight; }, 320);
      setTimeout(()=>{
        if(kaEd){ kaEd.value = TPL[key]; runAgentPreview(); }
        b.innerHTML += `<div class="ka-step-line">3. Preparing live preview &amp; snapshot...</div>`;
        kaLog.scrollTop = kaLog.scrollHeight;
      }, 700);
      setTimeout(()=>{
        const shot = document.createElement("div"); shot.className = "ka-shot-card";
        shot.innerHTML = `<div class="ka-shot-bar"><span>LIVE SNAPSHOT &middot; ${safeLbl}</span><span>READY</span></div>`;
        const ifr = document.createElement("iframe");
        ifr.className = "ka-shot-frame"; ifr.setAttribute("sandbox","allow-scripts"); ifr.srcdoc = TPL[key];
        shot.appendChild(ifr); b.appendChild(shot);
        const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;margin-top:7px;";
        const cBtn = document.createElement("button"); cBtn.type="button"; cBtn.className="ka-mini-btn"; cBtn.textContent="Edit Code"; cBtn.onclick=()=>switchKaTab("code");
        const rBtn = document.createElement("button"); rBtn.type="button"; rBtn.className="ka-mini-btn green"; rBtn.textContent="Open Preview"; rBtn.onclick=()=>{ if(kaSplit){ kaSplit.classList.add("mob-preview"); kaSplit.classList.remove("mob-code"); } runAgentPreview(); };
        row.appendChild(cBtn); row.appendChild(rBtn); b.appendChild(row);
        kaLog.scrollTop = kaLog.scrollHeight;
      }, 1150);
    }

    if(kaEd){ kaEd.value = TPL.xmas; runAgentPreview(); kaEd.addEventListener("input", ()=>{ clearTimeout(kaTimer); kaTimer = setTimeout(runAgentPreview, 280); }); }
    if(kaLog){
      const hi = document.createElement("div"); hi.className = "ka-bubble bot";
      hi.textContent = "I am KHATU AI Coding Agent. Tell me what to build (e.g. Login Form, Calculator, Christmas Card) — I will write the code, run it, and send a live preview snapshot!";
      kaLog.appendChild(hi);
    }
    document.querySelectorAll("#ka-left-tabs .ka-mode-tab").forEach(tab=>{ tab.onclick = ()=>switchKaTab(tab.getAttribute("data-ka-tab")); });

    const kaInp = document.getElementById("ka-prompt-inp");
    const kaGen = document.getElementById("ka-gen-btn");
    function handleAgentSend(){
      const q = (kaInp && kaInp.value || "").trim();
      if(!q) return;
      if(typeof khatuIsAttackPayload==="function" && khatuIsAttackPayload(q)){ addUserBubble("[blocked]"); return; }
      kaInp.value = ""; addUserBubble(q);
      const tkt = q.toUpperCase().match(/\bKU-\d{4,10}\b/);
      if(tkt){ const b = document.createElement("div"); b.className = "ka-bubble bot"; checkTicketInline(tkt[0], b); kaLog.appendChild(b); kaLog.scrollTop = kaLog.scrollHeight; return; }
      const [key, label] = pickTemplate(q);
      runBuildStream(label, key);
    }
    if(kaGen) kaGen.onclick = handleAgentSend;
    if(kaInp) kaInp.addEventListener("keydown", e=>{ if(e.key==="Enter") handleAgentSend(); });
    document.querySelectorAll("#ka-templates .ka-chip").forEach(ch=>{
      ch.onclick = ()=>{ const key = ch.getAttribute("data-tpl"); if(TPL[key]){ switchKaTab("chat"); addUserBubble("Build " + ch.textContent); runBuildStream(ch.textContent, key); } };
    });

    const kaRun = document.getElementById("ka-run-btn"); if(kaRun) kaRun.onclick = runAgentPreview;
    const kaClr = document.getElementById("ka-clear-btn"); if(kaClr) kaClr.onclick = ()=>{ if(kaEd){ kaEd.value = ""; runAgentPreview(); } };
    const kaCopy = document.getElementById("ka-copy-btn"); if(kaCopy) kaCopy.onclick = ()=>{ if(navigator.clipboard&&kaEd) navigator.clipboard.writeText(kaEd.value).catch(()=>{}); if(typeof showToast==="function") showToast("Code copied!"); };
    const kaDl = document.getElementById("ka-download-btn"); if(kaDl) kaDl.onclick = ()=>{ if(kaEd) dlHtml(kaEd.value, "khatu-coded-page.html"); };
    const kaSend = document.getElementById("ka-send-runner"); if(kaSend) kaSend.onclick = ()=>{ const krEd = document.getElementById("kr-editor"); if(krEd&&kaEd){ krEd.value=kaEd.value; renderRunnerPreview(krEd.value); } if(typeof goToPage==="function") goToPage("runner"); };
    const tktBtn = document.getElementById("ka-tkt-btn"); const tktInp = document.getElementById("ka-tkt-inp"); const tktOut = document.getElementById("ka-tkt-out");
    if(tktBtn) tktBtn.onclick = ()=>checkTicketInline(tktInp&&tktInp.value, tktOut);
    const aiTile = document.getElementById("tile-ai-agent"); if(aiTile) aiTile.onclick = ()=>window.openCoderTab("chat");

    const mbC = document.getElementById("ka-mob-code"); const mbP = document.getElementById("ka-mob-prev");
    if(mbC && mbP && kaSplit){
      mbC.onclick = ()=>{ kaSplit.classList.add("mob-code"); kaSplit.classList.remove("mob-preview"); mbC.classList.add("green"); mbP.classList.remove("green"); };
      mbP.onclick = ()=>{ kaSplit.classList.add("mob-preview"); kaSplit.classList.remove("mob-code"); mbP.classList.add("green"); mbC.classList.remove("green"); runAgentPreview(); };
    }

    const krEd = document.getElementById("kr-editor"); const krPv = document.getElementById("kr-preview"); const krLbl = document.getElementById("kr-size-lbl");
    const sample = `<!DOCTYPE html><html><body style="font-family:system-ui;background:#0f172a;color:#f8fafc;padding:24px;text-align:center"><h2>Hello from KHATU Code Run!</h2><p style="color:#6ee7b7">Check the console box below.</p><script>console.log("Code Run is working!");<\/script></body></html>`;
    if(krEd){ krEd.value = sample; renderRunnerPreview(sample); krEd.addEventListener("keydown", e=>{ if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){ e.preventDefault(); renderRunnerPreview(krEd.value); } }); }
    const krRun = document.getElementById("kr-run-btn"); if(krRun) krRun.onclick = ()=>renderRunnerPreview(krEd?krEd.value:"");
    const krClr = document.getElementById("kr-clear-btn"); if(krClr) krClr.onclick = ()=>{ if(krEd) krEd.value=""; renderRunnerPreview(""); };
    const krCopy = document.getElementById("kr-copy-btn"); if(krCopy) krCopy.onclick = ()=>{ if(navigator.clipboard&&krEd) navigator.clipboard.writeText(krEd.value).catch(()=>{}); if(typeof showToast==="function") showToast("Runner code copied!"); };
    const krDl = document.getElementById("kr-dl-btn"); if(krDl) krDl.onclick = ()=>{ if(krEd) dlHtml(krEd.value,"khatu-code-run.html"); };
    const krSamp = document.getElementById("kr-sample-btn"); if(krSamp) krSamp.onclick = ()=>{ if(krEd){ krEd.value=sample; renderRunnerPreview(sample); } };
    document.querySelectorAll("[data-kr-w]").forEach(btn=>{
      btn.onclick = ()=>{ const w = btn.getAttribute("data-kr-w"); if(krPv) krPv.style.width = w; if(krLbl) krLbl.textContent = w; document.querySelectorAll("[data-kr-w]").forEach(b=>b.classList.remove("green")); btn.classList.add("green"); };
    });
  });
})();
