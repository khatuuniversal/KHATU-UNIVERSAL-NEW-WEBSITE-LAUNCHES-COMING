(function(){
  const AGENT_KEY = "ku_custom_ai_agent_v1";
  const TERMS_KEY = "ku_terms_accepted_v1";
  const NEW_UNTIL = Date.parse("2028-01-01T00:00:00+05:30");
  const SIX_MONTHS_MS = 180 * 86400000;

  function esc(s){
    return String(s||"").replace(/[&<>"']/g, m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  }
  function getAgent(){
    try { const r = localStorage.getItem(AGENT_KEY); return r ? JSON.parse(r) : null; } catch(e){ return null; }
  }
  function saveAgent(a){
    try { localStorage.setItem(AGENT_KEY, JSON.stringify(a)); } catch(e){}
  }

  // 1. Auto-hide NEW badge strictly on/after 1 Jan 2028
  function syncNewBadges2028(){
    const show = Date.now() < NEW_UNTIL;
    document.querySelectorAll(".ku-new-until-2028").forEach(el=>{
      el.style.display = show ? "" : "none";
    });
  }

  // 2. Render private navbar button + Profile card for the creator ONLY
  window.kuSyncPrivateAgentUI = function syncPrivateAgentUI(){
    const a = getAgent();
    const navList = document.querySelector(".nav-links");
    let existing = document.getElementById("ku-custom-agent-nav-li");
    if(a && navList){
      if(!existing){
        existing = document.createElement("li");
        existing.id = "ku-custom-agent-nav-li";
        existing.innerHTML = `<button type="button" class="nav-link" id="ku-custom-agent-nav"></button>`;
        navList.appendChild(existing);
      }
      const btn = document.getElementById("ku-custom-agent-nav");
      if(btn){
        btn.textContent = "" + a.name;
        btn.onclick = ()=>window.openPrivateAgentChat();
      }
    } else if(existing){
      existing.remove();
    }

    // Profile card
    const profBox = document.getElementById("ku-prof-custom-agent");
    if(profBox){
      if(a){
        const nextDt = new Date(a.nextCreateAt || (Date.parse(a.createdAt) + SIX_MONTHS_MS));
        profBox.innerHTML = `
          <div style="padding:14px;border-radius:16px;border:1.5px solid rgba(99,102,241,0.5);background:linear-gradient(145deg,rgba(37,99,235,0.12),rgba(124,58,237,0.1));">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:0.95rem;">${esc(a.name)}</strong>
              <span style="font-size:0.65rem;font-weight:800;padding:2px 8px;border-radius:999px;background:#2563eb;color:#fff;">PRIVATE AI</span>
            </div>
            <div style="font-size:0.75rem;opacity:0.82;margin:5px 0 8px;">Engine: <strong>${esc(a.provider)}</strong> · Next creation slot: <strong>${nextDt.toLocaleDateString("en-IN")}</strong></div>
            <button type="button" id="ku-prof-open-myagent" class="btn btn-sm" style="background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;border:none;font-weight:800;">Open ${esc(a.name)}</button>
          </div>
        `;
        const b = document.getElementById("ku-prof-open-myagent");
        if(b) b.onclick = ()=>window.openPrivateAgentChat();
      } else {
        profBox.innerHTML = `
          <div style="padding:14px;border-radius:16px;border:1.5px dashed rgba(99,102,241,0.48);background:rgba(37,99,235,0.06);">
            <div style="font-size:0.9rem;font-weight:800;margin-bottom:4px;">My Private AI Agent</div>
            <div style="font-size:0.78rem;opacity:0.8;line-height:1.45;margin-bottom:10px;">You haven't created your personal AI agent yet. Create one now and it will appear right here and in your top navbar.</div>
            <button type="button" id="ku-prof-create-myagent" class="btn btn-sm" style="background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;border:none;font-weight:800;">+ Create My AI Agent</button>
          </div>
        `;
        const cb = document.getElementById("ku-prof-create-myagent");
        if(cb) cb.onclick = ()=>{ if(typeof window.openAiTrainerModal==="function") window.openAiTrainerModal(); };
      }
    }
  }

  // 3. Open AI Trainer modal
  window.openAiTrainerModal = function(){
    const m = document.getElementById("ku-aitrain-modal");
    const body = document.getElementById("ku-aitrain-body");
    if(!m || !body) return;
    const existing = getAgent();
    if(existing && Date.now() < (existing.nextCreateAt || 0)){
      const unlockStr = new Date(existing.nextCreateAt).toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" });
      body.innerHTML = `
        <div style="padding:14px;border-radius:14px;background:rgba(37,99,235,0.16);border:1px solid rgba(96,165,250,0.45);font-size:0.86rem;line-height:1.55;">
          Your private AI Agent <strong>"${esc(existing.name)}"</strong> is already ready!<br>
          You can create another AI model after <strong>${unlockStr}</strong> (6-month limit).
        </div>
        <button type="button" id="ku-at-open-existing" style="width:100%;margin-top:12px;border:none;border-radius:999px;padding:11px;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;">Open ${esc(existing.name)}</button>
      `;
      document.getElementById("ku-at-open-existing").onclick = ()=>{ m.classList.remove("open"); window.openPrivateAgentChat(); };
      m.classList.add("open");
      return;
    }

    body.innerHTML = `
      <label style="display:block;font-size:0.76rem;font-weight:700;color:#cbd5e1;margin-top:6px;">Agent Name (Appears in your Profile &amp; Navbar)</label>
      <input type="text" id="ku-at-name" class="ku-v3-inp" maxlength="24" placeholder="e.g. Nitin AI, Study Bot, My Jarvis" />

      <label style="display:block;font-size:0.76rem;font-weight:700;color:#cbd5e1;margin-top:10px;">Select AI Engine</label>
      <select id="ku-at-provider" class="ku-v3-sel">
        <option value="KHATU Built-in AI">KHATU Universal Built-in AI (Free · Ready)</option>
        <option value="OpenAI (ChatGPT)">OpenAI / ChatGPT (Custom API Key)</option>
        <option value="Anthropic (Claude)">Anthropic / Claude (Custom API Key)</option>
        <option value="Google (Gemini)">Google / Gemini (Custom API Key)</option>
      </select>

      <div id="ku-at-key-wrap" style="display:none;margin-top:10px;">
        <label style="display:block;font-size:0.76rem;font-weight:700;color:#fde68a;">Your API Key (Stored ONLY in your browser)</label>
        <input type="password" id="ku-at-key" class="ku-v3-inp" placeholder="Paste your API key here..." />
      </div>

      <label style="display:block;font-size:0.76rem;font-weight:700;color:#cbd5e1;margin-top:10px;">Training Purpose / Role</label>
      <textarea id="ku-at-role" class="ku-v3-ta" placeholder="What should your AI agent help you with? (e.g. Coding, Hindi/English writing, Business planning...)"></textarea>

      <button type="button" id="ku-at-create-btn" style="width:100%;margin-top:14px;border:none;border-radius:999px;padding:12px;font-size:0.9rem;font-weight:900;cursor:pointer;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;">Create My AI Agent</button>
    `;

    const provSel = document.getElementById("ku-at-provider");
    const keyWrap = document.getElementById("ku-at-key-wrap");
    provSel.onchange = ()=> keyWrap.style.display = provSel.value.includes("Built-in") ? "none" : "block";

    document.getElementById("ku-at-create-btn").onclick = async ()=>{
      const name = (document.getElementById("ku-at-name").value || "").trim() || "My Khatu AI";
      const provider = provSel.value;
      const apiKey = (document.getElementById("ku-at-key").value || "").trim();
      const role = (document.getElementById("ku-at-role").value || "").trim() || "Helpful personal assistant";

      const steps = [
        `// Step 1/4: Initializing ${name} on KHATU AI Trade...\nconst agent = { name: "${name}", engine: "${provider}" };`,
        `// Step 2/4: Compiling role instructions...\nagent.systemPrompt = ${JSON.stringify(role)};`,
        `// Step 3/4: Attaching private creator-only memory shield...\nagent.visibility = "PRIVATE_CREATOR_ONLY";\nagent.nextCreateUnlock = "6 months";`,
        `// Step 4/4: Deploying ${name} to Profile & Navbar...\nexport default agent; // READY!`
      ];

      body.innerHTML = `
        <div style="font-size:0.86rem;font-weight:800;color:#93c5fd;" id="ku-at-step-txt">Step 1/4: Initializing...</div>
        <div class="ku-v3-prog"><i id="ku-at-prog-bar"></i></div>
        <pre class="ku-v3-code" id="ku-at-code-live"></pre>
      `;
      const stepEl = document.getElementById("ku-at-step-txt");
      const barEl = document.getElementById("ku-at-prog-bar");
      const codeEl = document.getElementById("ku-at-code-live");

      for(let i=0;i<steps.length;i++){
        stepEl.textContent = `Step ${i+1}/4: Building ${name}...`;
        barEl.style.width = ((i+1)*25) + "%";
        codeEl.textContent += (i ? "\n\n" : "") + steps[i];
        await new Promise(r=>setTimeout(r, 950));
      }

      const now = Date.now();
      saveAgent({
        name, provider, apiKey, role,
        createdAt: new Date(now).toISOString(),
        nextCreateAt: now + SIX_MONTHS_MS
      });
      window.kuSyncPrivateAgentUI();

      body.innerHTML += `
        <div style="margin-top:14px;padding:12px;border-radius:12px;background:rgba(16,185,129,0.16);border:1px solid #10b981;font-size:0.85rem;color:#d1fae5;line-height:1.5;">
          <strong>${esc(name)}</strong> is ready!<br>
          You can access it in your <strong>Profile</strong> or from the new <strong>"${esc(name)}"</strong> button added to your top bar (visible only to you).<br>
          <span style="opacity:0.85;font-size:0.75rem;">Next AI model creation unlocks in 6 months.</span>
        </div>
        <button type="button" id="ku-at-launch-now" style="width:100%;margin-top:10px;border:none;border-radius:999px;padding:11px;font-weight:800;cursor:pointer;background:#10b981;color:#022c22;">Open ${esc(name)} Now</button>
      `;
      document.getElementById("ku-at-launch-now").onclick = ()=>{ m.classList.remove("open"); window.openPrivateAgentChat(); };
    };

    m.classList.add("open");
  };

  // 4. Private Custom AI Agent Chat
  window.openPrivateAgentChat = function(){
    const a = getAgent();
    if(!a) return;
    document.getElementById("ku-myagent-title").textContent = "" + a.name;
    const log = document.getElementById("ku-myagent-log");
    if(!log.dataset.init){
      log.innerHTML = `<div style="color:#93c5fd;margin-bottom:8px;"><strong>${esc(a.name)}:</strong> Namaste! I'm your private AI agent (${esc(a.provider)}). Role: <em>${esc(a.role)}</em>. Ask me anything!</div>`;
      log.dataset.init = "1";
    }
    document.getElementById("ku-myagent-modal").classList.add("open");
  };

  // 5. Mandatory Terms & Conditions + Age Gate after login
  function checkTermsGate(){
    const accepted = localStorage.getItem(TERMS_KEY);
    if(accepted) return;
    const m = document.getElementById("ku-terms-modal");
    if(m) m.classList.add("open");
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    syncNewBadges2028();
    window.kuSyncPrivateAgentUI();

    const launchBtn = document.getElementById("svc-launch-aitrain-btn");
    if(launchBtn) launchBtn.addEventListener("click", ()=>window.openAiTrainerModal());

    const atClose = document.getElementById("ku-aitrain-close");
    const atModal = document.getElementById("ku-aitrain-modal");
    if(atClose && atModal) atClose.onclick = ()=>atModal.classList.remove("open");

    const maClose = document.getElementById("ku-myagent-close");
    const maModal = document.getElementById("ku-myagent-modal");
    if(maClose && maModal) maClose.onclick = ()=>maModal.classList.remove("open");

    // Handle private agent chat submit
    const maForm = document.getElementById("ku-myagent-form");
    const maInp = document.getElementById("ku-myagent-input");
    const maLog = document.getElementById("ku-myagent-log");
    if(maForm && maInp && maLog){
      maForm.addEventListener("submit", async e=>{
        e.preventDefault();
        const a = getAgent();
        const txt = maInp.value.trim();
        if(!a || !txt) return;
        maInp.value = "";
        maLog.innerHTML += `<div style="margin-bottom:8px;color:#fde68a;"><strong>You:</strong> ${esc(txt)}</div>`;
        maLog.scrollTop = maLog.scrollHeight;

        let reply = "";
        if(a.apiKey && a.provider.includes("OpenAI")){
          try {
            const r = await fetch("https://api.openai.com/v1/chat/completions", {
              method:"POST", headers:{"Content-Type":"application/json","Authorization":"Bearer "+a.apiKey},
              body: JSON.stringify({ model:"gpt-4o-mini", messages:[{role:"system",content:a.role},{role:"user",content:txt}] })
            });
            const d = await r.json();
            reply = d.choices?.[0]?.message?.content || "API error — check your OpenAI key.";
          } catch(err){ reply = "Network/key error connecting to OpenAI."; }
        } else if(a.apiKey && a.provider.includes("Gemini")){
          try {
            const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(a.apiKey)}`, {
              method:"POST", headers:{"Content-Type":"application/json"},
              body: JSON.stringify({ contents:[{parts:[{text:a.role + "\n\nUser: " + txt}]}] })
            });
            const d = await r.json();
            reply = d.candidates?.[0]?.content?.parts?.[0]?.text || "API error — check your Gemini key.";
          } catch(err){ reply = "Network/key error connecting to Gemini."; }
        } else {
          // Smart KHATU Built-in AI reply
          if(/khatu universal|खाटू यूनिवर्सल|founder|nitin/i.test(txt)){
            reply = "KHATU UNIVERSAL (khatuuniversal.in) is an Indian tech startup founded by Nitin Srivastava, launched on 22 Dec 2026 at 3:00 PM IST.";
          } else {
            reply = `[${a.name} · Built-in AI] Got it! Regarding "${txt}" — staying focused on your role (${a.role}), tell me if you want step-by-step code, a plan, or a quick summary.`;
          }
        }
        maLog.innerHTML += `<div style="margin-bottom:10px;color:#93c5fd;"><strong>${esc(a.name)}:</strong> ${esc(reply)}</div>`;
        maLog.scrollTop = maLog.scrollHeight;
      });
    }

    // Wire Terms & Conditions + Age Gate
    const tChk = document.getElementById("ku-terms-chk");
    const tBtn = document.getElementById("ku-terms-accept-btn");
    const tModal = document.getElementById("ku-terms-modal");
    const updateTermsBtn = ()=>{
      const ageChecked = Boolean(document.querySelector('input[name="ku-age-opt"]:checked'));
      const ok = Boolean(tChk && tChk.checked && ageChecked);
      if(tBtn){ tBtn.disabled = !ok; tBtn.style.opacity = ok ? "1" : "0.45"; }
    };
    if(tChk) tChk.addEventListener("change", updateTermsBtn);
    document.querySelectorAll('input[name="ku-age-opt"]').forEach(r=>r.addEventListener("change", updateTermsBtn));
    if(tBtn && tModal){
      tBtn.addEventListener("click", ()=>{
        const ageEl = document.querySelector('input[name="ku-age-opt"]:checked');
        if(!tChk.checked || !ageEl) return;
        try {
          localStorage.setItem(TERMS_KEY, JSON.stringify({ accepted: true, ageGroup: ageEl.value, at: new Date().toISOString() }));
        } catch(e){}
        tModal.classList.remove("open");
        if(typeof showToast === "function") showToast("Welcome to KHATU UNIVERSAL! (" + ageEl.value + ")");
      });
    }

    // Show Terms gate when main app shell becomes visible after login
    const shell = document.getElementById("app-shell");
    if(shell){
      if(!shell.classList.contains("hidden")) checkTermsGate();
      const obs = new MutationObserver(()=>{
        if(!shell.classList.contains("hidden")) checkTermsGate();
      });
      obs.observe(shell, { attributes: true, attributeFilter: ["class"] });
    }
  });
})();
