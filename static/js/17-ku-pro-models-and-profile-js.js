(function(){
  const CUSTOM_MODELS_KEY = "ku_custom_models_v1";
  const USAGE_KEY = "ku_model_usage_v1";
  const SOFT_LIMIT = 18; // Alert 2 messages before hard limit
  const HARD_LIMIT = 20; // Auto-stop & show Switch button

  function loadJSON(k, fb){ try { const v=localStorage.getItem(k); return v?JSON.parse(v):fb; } catch(e){ return fb; } }
  function saveJSON(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function esc(s){ return String(s||"").replace(/[&<>"']/g, m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m])); }

  // Rotation chain requested by user: Gemini -> ChatGPT -> Claude -> Custom Models -> KHATU Built-in
  function getChain(){
    const customs = loadJSON(CUSTOM_MODELS_KEY, []).map(m => "custom:" + m.id);
    return ["gemini", "chatgpt", "claude", ...customs, "builtin"];
  }

  function renderCustomModelChips(){
    const slot = document.getElementById("kua-custom-models-slot");
    if(!slot) return;
    const customs = loadJSON(CUSTOM_MODELS_KEY, []);
    slot.innerHTML = customs.map(m =>
      `<button type="button" class="kua-model-chip" data-kua-model="custom:${esc(m.id)}" title="Custom AI Model">${esc(m.name)}</button>`
    ).join("");
    slot.querySelectorAll("[data-kua-model]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        document.querySelectorAll(".kua-model-chip").forEach(x=>x.classList.remove("active"));
        btn.classList.add("active");
        const st = document.getElementById("kua-key-status");
        if(st) st.textContent = btn.textContent + " Ready";
        refreshLimitBanner(btn.getAttribute("data-kua-model"));
      });
    });
    renderProfileModelsSummary();
  }

  function ensureLimitBanner(){
    let b = document.getElementById("kua-limit-banner");
    const win = document.getElementById("ku-agent-window");
    const body = document.getElementById("kua-body");
    if(!b && win && body){
      b = document.createElement("div");
      b.id = "kua-limit-banner";
      win.insertBefore(b, body);
    }
    return b;
  }

  function getActiveModelId(){
    const active = document.querySelector(".kua-model-chip.active[data-kua-model]");
    return active ? active.getAttribute("data-kua-model") : "builtin";
  }

  function getNextModelId(cur){
    const chain = getChain();
    const idx = chain.indexOf(cur);
    if(idx === -1) return "builtin";
    return chain[(idx + 1) % chain.length];
  }

  function labelFor(id){
    if(id === "builtin") return "KHATU Built-in";
    if(id === "gemini") return "Gemini";
    if(id === "chatgpt") return "ChatGPT";
    if(id === "claude") return "Claude";
    if(id && id.startsWith("custom:")){
      const cid = id.slice(7);
      const found = loadJSON(CUSTOM_MODELS_KEY, []).find(x=>x.id===cid);
      return found ? found.name : "Custom AI";
    }
    return id;
  }

  function switchToModel(targetId){
    const btn = document.querySelector(`.kua-model-chip[data-kua-model="${targetId}"]`);
    if(btn){
      document.querySelectorAll(".kua-model-chip").forEach(x=>x.classList.remove("active"));
      btn.classList.add("active");
      btn.click();
      const st = document.getElementById("kua-key-status");
      if(st) st.textContent = labelFor(targetId) + " Active";
      if(typeof showToast === "function") showToast("Switched to " + labelFor(targetId));
    }
    refreshLimitBanner(targetId);
  }

  function refreshLimitBanner(modelId){
    const b = ensureLimitBanner();
    if(!b) return;
    if(!modelId || modelId === "builtin"){ b.classList.remove("show","hard"); b.innerHTML=""; return; }
    const usage = loadJSON(USAGE_KEY, {});
    const count = Number(usage[modelId] || 0);
    const nextId = getNextModelId(modelId);

    if(count >= HARD_LIMIT){
      b.className = "show hard";
      b.innerHTML = `<span>Limit reached on <strong>${esc(labelFor(modelId))}</strong> (${count}/${HARD_LIMIT}). Messages paused.</span>
        <span style="display:flex;gap:6px;">
          <button type="button" id="kua-switch-model-btn">Switch to ${esc(labelFor(nextId))}</button>
          <button type="button" id="kua-banner-add-btn" class="kua-model-chip" style="padding:4px 10px;font-size:0.72rem;">+ Add AI</button>
        </span>`;
      const sw = document.getElementById("kua-switch-model-btn");
      if(sw) sw.onclick = ()=>switchToModel(nextId);
      const ab = document.getElementById("kua-banner-add-btn");
      if(ab) ab.onclick = ()=>document.getElementById("kua-addmodel-modal")?.classList.add("open");
    } else if(count >= SOFT_LIMIT){
      b.className = "show";
      b.innerHTML = `<span>Alert: <strong>${esc(labelFor(modelId))}</strong> limit approaching! Only <strong>${HARD_LIMIT - count}</strong> message(s) left.</span>
        <button type="button" id="kua-switch-model-btn">Switch to ${esc(labelFor(nextId))}</button>`;
      const sw = document.getElementById("kua-switch-model-btn");
      if(sw) sw.onclick = ()=>switchToModel(nextId);
    } else {
      b.classList.remove("show","hard");
      b.innerHTML = "";
    }
  }

  function renderProfileModelsSummary(){
    const anchor = document.getElementById("ku-prof-custom-agent");
    if(!anchor) return;
    let box = document.getElementById("ku-prof-models-summary");
    if(!box){
      box = document.createElement("div");
      box.id = "ku-prof-models-summary";
      box.style.marginTop = "14px";
      anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }
    const customs = loadJSON(CUSTOM_MODELS_KEY, []);
    const usage = loadJSON(USAGE_KEY, {});
    const totalUsed = Object.values(usage).reduce((a,b)=>a+Number(b||0), 0);
    box.innerHTML = `
      <div style="padding:14px;border-radius:16px;border:1px solid rgba(148,163,184,0.28);background:rgba(37,99,235,0.06);">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <strong style="font-size:0.88rem;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:4px;"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>Connected AI Models</strong>
          <span style="font-size:0.7rem;font-weight:700;opacity:0.75;">Total Prompts: ${totalUsed}</span>
        </div>
        <div style="font-size:0.76rem;line-height:1.55;opacity:0.88;">
          Active Stack: <strong>Gemini → ChatGPT → Claude${customs.length ? " → " + customs.map(m=>esc(m.name)).join(" → ") : ""} → KHATU Built-in</strong>
        </div>
        <button type="button" id="ku-prof-open-agent-btn" class="btn btn-sm" style="margin-top:8px;background:#2563eb;color:#fff;font-weight:800;border:none;">Open Coding Agent</button>
      </div>
    `;
    const ob = document.getElementById("ku-prof-open-agent-btn");
    if(ob) ob.onclick = ()=>{ if(typeof window.openUnifiedAgent==="function") window.openUnifiedAgent("chat"); };
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    renderCustomModelChips();
    renderProfileModelsSummary();

    // Wire "+ Add AI Model" button & modal
    const addBtn = document.getElementById("kua-add-model-btn");
    const modal = document.getElementById("kua-addmodel-modal");
    const cancelBtn = document.getElementById("kua-cm-cancel");
    const saveBtn = document.getElementById("kua-cm-save");

    if(addBtn && modal) addBtn.onclick = ()=>modal.classList.add("open");
    if(cancelBtn && modal) cancelBtn.onclick = ()=>modal.classList.remove("open");
    if(modal) modal.addEventListener("click", e=>{ if(e.target===modal) modal.classList.remove("open"); });
    if(saveBtn && modal){
      saveBtn.onclick = ()=>{
        const name = (document.getElementById("kua-cm-name").value || "").trim();
        const key  = (document.getElementById("kua-cm-key").value || "").trim();
        if(!name || !key){ alert("Please enter both Model Name and API Key."); return; }
        const id = name.toLowerCase().replace(/[^a-z0-9]+/g,"") + "_" + Date.now().toString(36).slice(-4);
        const list = loadJSON(CUSTOM_MODELS_KEY, []);
        list.push({ id, name, key, addedAt: new Date().toISOString() });
        saveJSON(CUSTOM_MODELS_KEY, list.slice(-8));
        document.getElementById("kua-cm-name").value = "";
        document.getElementById("kua-cm-key").value = "";
        modal.classList.remove("open");
        renderCustomModelChips();
        switchToModel("custom:" + id);
      };
    }

    // Track usage & enforce proactive limit warning when user sends inside Coding Agent
    const sendBtn = document.getElementById("kua-send-btn");
    const promptInp = document.getElementById("kua-prompt-input");
    const bumpUsage = ()=>{
      const mid = getActiveModelId();
      if(mid === "builtin") return;
      const usage = loadJSON(USAGE_KEY, {});
      usage[mid] = Number(usage[mid] || 0) + 1;
      saveJSON(USAGE_KEY, usage);
      refreshLimitBanner(mid);
      renderProfileModelsSummary();
    };
    if(sendBtn) sendBtn.addEventListener("click", bumpUsage, true);
    if(promptInp) promptInp.addEventListener("keydown", e=>{ if(e.key==="Enter" && !e.shiftKey) bumpUsage(); }, true);

    // Expose helper for manual testing if needed
    window.kuSimulateLimit = function(modelId){
      const id = modelId || getActiveModelId();
      const usage = loadJSON(USAGE_KEY, {});
      usage[id] = HARD_LIMIT;
      saveJSON(USAGE_KEY, usage);
      refreshLimitBanner(id);
    };
  });
})();
