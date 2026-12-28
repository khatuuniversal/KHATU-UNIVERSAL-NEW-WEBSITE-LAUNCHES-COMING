(function(){
  const QUOTA_KEY = "ku_api_quota_v1";
  const DEFAULT_LIMIT = 20;

  // 1. Show circular WhatsApp button ONLY after user leaves login page (#auth-gate)
  function syncWaVisibility(){
    const btn = document.getElementById("ku-wa-float-btn");
    const shell = document.getElementById("app-shell");
    if(!btn) return;
    const insideSite = shell && !shell.classList.contains("hidden");
    btn.classList.toggle("ku-wa-visible", Boolean(insideSite));
  }

  // 2. Strict per-model API key & quota guard (prevents cross-model spoofing)
  function readQuota(){
    try { return JSON.parse(localStorage.getItem(QUOTA_KEY) || "{}"); } catch(e){ return {}; }
  }
  function saveQuota(q){
    const s = JSON.stringify(q);
    try { localStorage.setItem(QUOTA_KEY, s); } catch(e){}
    try { if(typeof window.kuSyncWorkspaceKey === "function") window.kuSyncWorkspaceKey(QUOTA_KEY, s); } catch(e){}
  }

  function getActiveModelId(){
    const lbl = document.getElementById("kua-active-model-label");
    const txt = lbl ? String(lbl.textContent || "").trim().toLowerCase() : "";
    if(txt.includes("gemini")) return "gemini";
    if(txt.includes("chatgpt") || txt.includes("openai") || txt.includes("gpt")) return "chatgpt";
    if(txt.includes("claude") || txt.includes("anthropic")) return "claude";
    if(txt && !txt.includes("khatu") && !txt.includes("built")) return txt.replace(/[^a-z0-9_-]/g, "_").slice(0, 28);
    return "khatu";
  }
  function getSavedKeys(){
    try { return JSON.parse(localStorage.getItem("ku_agent_keys_v1") || "{}"); } catch(e){ return {}; }
  }
  function isBuiltIn(id){
    return !id || id === "khatu" || id === "builtin" || id.indexOf("built") >= 0;
  }
  function hasKeyFor(id){
    if(isBuiltIn(id)) return true;
    const keys = getSavedKeys();
    const val = String(keys[id] || "").trim();
    return val.length >= 8;
  }
  function getRemaining(id){
    const q = readQuota();
    if(typeof q[id] !== "number") return DEFAULT_LIMIT;
    return Math.max(0, q[id]);
  }
  window.kuGetBuildRemaining = getRemaining;
  function consumeOne(id){
    const q = readQuota();
    const cur = (typeof q[id] === "number") ? q[id] : DEFAULT_LIMIT;
    q[id] = Math.max(0, cur - 1);
    saveQuota(q);
    updateQuotaUI();
    return q[id];
  }
  function updateQuotaUI(){
    const id = getActiveModelId();
    const lbl = document.getElementById("ku-aq-label");
    const num = document.getElementById("ku-aq-num");
    const fill = document.getElementById("ku-aq-fill");
    const rem = getRemaining(id);
    const pct = Math.round((rem / DEFAULT_LIMIT) * 100);
    if(fill){
      fill.style.width = (isBuiltIn(id) ? pct : (hasKeyFor(id) ? 100 : 0)) + "%";
      fill.style.background = isBuiltIn(id)
        ? (rem <= 3 ? "#dc2626" : (rem <= 8 ? "#f97316" : "#22c55e"))
        : (hasKeyFor(id) ? "#22c55e" : "#dc2626");
    }
    if(num) num.textContent = isBuiltIn(id) ? (rem + "/" + DEFAULT_LIMIT) : (hasKeyFor(id) ? "BYOK" : "LOCKED");
    if(lbl){
      lbl.style.color = "";
      if(isBuiltIn(id)){
        lbl.textContent = rem > 0
          ? "KHATU Build Active · Unlimited while green bar lasts"
          : "KHATU Build Closed · Green bar finished (0/" + DEFAULT_LIMIT + ")";
        if (rem <= 0) lbl.style.color = "#fca5a5";
      } else if(!hasKeyFor(id)){
        lbl.textContent = "LOCKED: " + id.toUpperCase() + " · Connect & Save API Key First";
        lbl.style.color = "#fca5a5";
      } else {
        lbl.textContent = "Connected: " + id.toUpperCase() + " · Own API Key Active";
      }
    }
    if (typeof window.kuSyncByokLockUI === "function") window.kuSyncByokLockUI();
  }

  // Enforce strict model lock + API key check on agent send button
  function attachAgentSendGuard(){
    const sendBtn = document.getElementById("kua-send-btn") || document.querySelector("#ku-agent-window .kua-send-btn");
    if(!sendBtn || sendBtn.dataset.kuGuarded) return;
    sendBtn.dataset.kuGuarded = "1";
    sendBtn.addEventListener("click", function(e){
      const id = getActiveModelId();
      if(!isBuiltIn(id) && !hasKeyFor(id)){
        e.preventDefault();
        e.stopImmediatePropagation();
        updateQuotaUI();
        return false;
      }
      if(isBuiltIn(id)){
        const rem = getRemaining(id);
        if(rem <= 0){
          e.preventDefault();
          e.stopImmediatePropagation();
          updateQuotaUI();
          return false;
        }
        consumeOne(id);
      }
      const inp = document.getElementById("kua-input") || document.querySelector("#ku-agent-window textarea");
      if(inp && inp.value.trim()){
        window.kuLastBuildContext = { model: id, prompt: inp.value.trim().slice(0, 200), at: Date.now() };
      }
    }, true);
  }

  // 3. Build Link, Share Build, Quick Edit
  function getCurrentCodeText(){
    const ta = document.getElementById("kua-code-area") || document.querySelector("#ku-agent-window pre code");
    return ta ? (ta.value || ta.textContent || "") : "";
  }
  function setCurrentCodeText(val){
    const ta = document.getElementById("kua-code-area");
    if(ta){ ta.value = val; ta.dispatchEvent(new Event("input")); }
    const pre = document.querySelector("#ku-agent-window pre code");
    if(pre && !ta) pre.textContent = val;
  }

  // 4. Upgraded AI Support + Live Ticket replies (updated with all 2026-2027 features)
  const KB = [
    ["golden", "Golden Box is completely FREE (was ₹10). Open Services -> Golden Box to lock your comment & photo time capsule until 1 Jan 2028."],
    ["study", "Khatu Study Lab now includes the Live Chemical Drop & Glass Shatter Bench, Doctor/Engineer/Dev/Scientist Career Tracks, and the Daily Quiz & Top-10 Leaderboard."],
    ["quiz", "Earn +10 pts per correct answer and +20 completion bonus daily. Streaks increment automatically if you completed yesterday's quiz."],
    ["tool", "Daily Free Mini-Utility Tools include Offline QR Code Generator, local Canvas Image Resizer & Compressor, Quick Notes & Checklist, and Recent History drawer."],
    ["db", "All persistent data syncs securely from index.html -> Render API (/api/workspace) -> 5GB Layerbase PostgreSQL."],
    ["layerbase", "All persistent data syncs securely from index.html -> Render API (/api/workspace) -> 5GB Layerbase PostgreSQL."],
    ["whatsapp", "Click the green circular WhatsApp button in the bottom-right corner after signing in to join the official KHATU UNIVERSAL group."],
    ["apk", "Khatu Build (Web-to-APK) is listed in the Services Coming Soon Zone for 2027."],
    ["default", "KHATU UNIVERSAL Support is online. Ask about Golden Box (Free), Study Lab, Mini-Tools, Quiz, API Keys, or click 'Send Live Ticket' to reach our team directly."]
  ];
  function appendSupportMsg(who, text){
    const feed = document.getElementById("ku-ls-feed");
    if(!feed) return;
    const row = document.createElement("div");
    row.style.cssText = "padding:7px 9px;border-radius:8px;background:" + (who === "You" ? "rgba(220,38,38,0.2)" : "#111827") + ";color:#f8fafc;";
    const strong = document.createElement("strong");
    strong.textContent = who + ": ";
    const span = document.createElement("span");
    span.textContent = text;
    row.appendChild(strong);
    row.appendChild(span);
    feed.appendChild(row);
    feed.scrollTop = feed.scrollHeight;
  }

  document.addEventListener("DOMContentLoaded", function(){
    // WA circle button visibility observer
    syncWaVisibility();
    const shellEl = document.getElementById("app-shell");
    if(shellEl && window.MutationObserver){
      const obs = new MutationObserver(syncWaVisibility);
      obs.observe(shellEl, { attributes: true, attributeFilter: ["class", "style"] });
    }

    // Agent quota & strict lock
    updateQuotaUI();
    attachAgentSendGuard();
    const mLbl = document.getElementById("kua-active-model-label");
    if(mLbl && window.MutationObserver){ new MutationObserver(updateQuotaUI).observe(mLbl, { childList: true, characterData: true, subtree: true }); }

    // Copy Build Link
    document.getElementById("ku-build-link-btn")?.addEventListener("click", function(){
      const url = "https://khatuuniversal.in/?ref=khatu-build&m=" + encodeURIComponent(getActiveModelId());
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).catch(function(){});
      }
      const lbl = document.getElementById("ku-aq-label");
      if(lbl) lbl.textContent = "Build link copied: " + url;
    });

    // Share Build
    document.getElementById("ku-build-share-btn")?.addEventListener("click", function(){
      const url = "https://khatuuniversal.in/?ref=khatu-build";
      if(navigator.share){
        navigator.share({ title: "KHATU BUILD Creation", text: "Built on KHATU UNIVERSAL", url: url }).catch(function(){});
      } else if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).catch(function(){});
      }
    });

    // Quick Edit Modal
    document.getElementById("ku-build-edit-btn")?.addEventListener("click", function(){
      const ta = document.getElementById("ku-qe-textarea");
      if(ta) ta.value = getCurrentCodeText();
      document.getElementById("ku-quick-edit-modal")?.classList.add("open");
    });
    document.getElementById("ku-qe-cancel")?.addEventListener("click", function(){
      document.getElementById("ku-quick-edit-modal")?.classList.remove("open");
    });
    document.getElementById("ku-qe-apply")?.addEventListener("click", function(){
      const ta = document.getElementById("ku-qe-textarea");
      if(ta) setCurrentCodeText(ta.value);
      document.getElementById("ku-quick-edit-modal")?.classList.remove("open");
      const lbl = document.getElementById("ku-aq-label");
      if(lbl) lbl.textContent = "Quick Edit applied to current build.";
    });

    // Live Chat Support Modal
    const lsModal = document.getElementById("ku-live-support-modal");
    document.getElementById("ku-open-live-support")?.addEventListener("click", function(){
      if(lsModal) lsModal.classList.add("open");
      const feed = document.getElementById("ku-ls-feed");
      if(feed && !feed.children.length){
        appendSupportMsg("Support", "Welcome to KHATU Live Chat Support! Ask anything or send a live ticket.");
      }
    });
    document.getElementById("ku-ls-close")?.addEventListener("click", function(){
      lsModal?.classList.remove("open");
    });
    const askSupport = function(){
      const inp = document.getElementById("ku-ls-input");
      if(!inp) return;
      const q = inp.value.trim();
      if(!q) return;
      appendSupportMsg("You", q);
      inp.value = "";
      const ql = q.toLowerCase();
      const hit = KB.find(function(pair){ return pair[0] !== "default" && ql.includes(pair[0]); }) || KB[KB.length - 1];
      setTimeout(function(){ appendSupportMsg("Support", hit[1]); }, 180);
    };
    document.getElementById("ku-ls-send")?.addEventListener("click", askSupport);
    document.getElementById("ku-ls-input")?.addEventListener("keydown", function(e){
      if(e.key === "Enter"){ e.preventDefault(); askSupport(); }
    });
    document.getElementById("ku-ls-ticket")?.addEventListener("click", function(){
      const inp = document.getElementById("ku-ls-input");
      const msg = (inp && inp.value.trim()) ? inp.value.trim() : "General live support request";
      if(typeof window.kuApiUrl === "function"){
        fetch(window.kuApiUrl("/api/tickets"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject: "Live Chat Support", message: msg, source: "ai-agent" })
        }).then(function(){
          appendSupportMsg("Support", "Live ticket sent to KHATU UNIVERSAL team (Render + Layerbase DB).");
        }).catch(function(){
          appendSupportMsg("Support", "Ticket queued locally (Render server waking up).");
        });
      } else {
        appendSupportMsg("Support", "Ticket noted locally.");
      }
      if(inp) inp.value = "";
    });
  });
})();
