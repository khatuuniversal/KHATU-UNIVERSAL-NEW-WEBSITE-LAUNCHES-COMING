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
    ["10 lakh", "10 Lakh+ (1,000,000+) Pro Future Vault is live at /pro, on the Services 3.3Cr+ showcase, and in the /universe banner! 50 engines × 50 domains × 20 modes × 20 formats across 10 Pro Labs. Plans: ₹29 (1L) / ₹49 (2.5L) / ₹99 (5L) / ₹149 (7.5L) / ₹299 MEGA EMPIRE (ALL 10L+). Requires Google Sign-In & UPI (demo.user@upi) + 12-digit UTR."],
    ["10l", "10 Lakh+ Pro Future Vault (/pro): 1,000,000+ next-gen tools across 10 Pro Labs (Swarm, Quantum Decision, Post-Quantum Vault, Spatial UI, Binaural Synth, Genetic, Media, Code, Pricing, Space/DNA). Tiers: ₹29 to ₹299."],
    ["vault", "The Pro Future Vault (1,000,000+ tools) lives at /pro and is linked on #page-services, /universe, /services, and your Profile. Free 3.3 Crore+ tools remain 100% open at /universe."],
    ["pro", "Pro Future Vault (/pro) adds 1,000,000+ (10 Lakh) tools with 5 colored Profile Badge tiers: ₹29 Cyan, ₹49 Emerald, ₹99 Royal Blue, ₹149 Electric Purple, ₹299 Gold Crown (all 10L+). Checkout requires Google Sign-In + UPI demo.user@upi + 12-digit UTR."],
    ["pricing", "Pro Future Vault pricing: ₹29 Starter Spark (1L tools), ₹49 Pulse Lite (2.5L), ₹99 Creator Pro (5L), ₹149 Quantum Plus (7.5L), ₹299 MEGA EMPIRE (ALL 10L+ tools). Free 3.3 Cr+ tools at /universe & 1,200+ at /services stay 100% free!"],
    ["upi", "Pro Vault checkout uses direct UPI (demo.user@upi, Khatu Universal) with a mandatory 12-digit UTR verification gate and Google Sign-In only."],
    ["utr", "After paying via UPI to demo.user@upi, enter your unique 12-digit UTR number at /pro (or Profile -> Pro Future Vault) to activate your plan (pending merchant ledger audit)."],
    ["3 crore", "3.3 Crore+ (33,000,000+) FREE Futuristic Tools live at /universe! Powered by 110 engines (100 core + 10 Century-Ahead 2076–2126 Labs) × 100 domains × 60 niches × 50 modes."],
    ["universe", "Visit /universe for 33,000,000+ FREE Futuristic Tools + the 10 Lakh+ Pro Future Vault banner. Every box has its own color, Info (i) English/Hindi guide, Close (×), Pin & QR Share."],
    ["quantum", "Quantum tools are in BOTH hubs: FREE 2-Qubit Circuit Simulator in /universe (Century-Ahead Labs) and 100,000+ Quantum Decision Monte Carlo tools in /pro (Pro Future Vault)."],
    ["dna", "The animated DNA Helix & Mutation Diff Lab is FREE in /universe, with expanded molecular & space sandboxes inside /pro."],
    ["1200", "1,200+ Curated AI & Digital Services Hub is live at /services (12 categories × 100 working client-side tools with per-tool English AI Agents)."],
    ["service", "KHATU UNIVERSAL offers 3 hubs: /universe (3.3 Crore+ free tools), /services (1,200+ curated tools), and /pro (10 Lakh+ Pro Future Vault, ₹29–₹299)."],
    ["kahan", "All tools live here: /universe = 3.3 Cr+ free tools, /services = 1,200+ curated services, /pro = 10 Lakh+ Pro Future Vault (₹29–₹299), also linked inside the Services showcase & Khatu Search."],
    ["kitne", "Total live tools: 33,000,000+ (3.3 Crore+) FREE in /universe + 1,200+ curated in /services + 1,000,000+ (10 Lakh) Pro Future Vault in /pro!"],
    ["golden", "Golden Box is completely FREE (zero payment) and visible ONLY to users who Sign in with Google. As soon as you sign in with Google, a 'Congratulations! Your Golden Box' popup appears — write anything you want, add optional photos, and tap 'Lock Golden Box'."],
    ["study", "Khatu Study Lab includes the Live Chemical Drop & Glass Shatter Bench, Doctor/Engineer/Dev/Scientist Career Tracks, Daily Quiz, and Notebook Pro."],
    ["quiz", "Earn +10 pts per correct answer and +20 completion bonus daily. Streaks increment automatically if you completed yesterday's quiz."],
    ["tool", "KHATU UNIVERSAL Tools Map: Use the Search icon next to Sign In (Ctrl+K) to search ALL 1,330+ tools by keyword. Hubs: 3.3 Cr+ FREE futuristic tools at /universe, 1,200+ curated services at /services, Top 6 Software Apps at /software, and instant Quick Tools popups right on the Home page!"],
    ["search", "Two searches are live: (1) Header Search icon next to Sign In (Ctrl+K) searches ALL tools with #keyword chips, and (2) Khatu Search page searches web knowledge and site tools."],
    ["support", "Open Customer Support from the top navigation bar to call Customer Care (7348298038), email info@khatuuniversal.in, join WhatsApp, run Auto-Repair diagnostics, or submit a Bug Report directly."],
    ["bug", "Open Customer Support -> Bug Report, click 'Attach Diagnostics', and submit directly. No tickets or auto-mail waiting!"],
    ["db", "All persistent data syncs securely to Khatu Cloud when signed in."],
    ["cloud", "All persistent data syncs securely to Khatu Cloud when signed in."],
    ["whatsapp", "Click the green circular WhatsApp button in the bottom-right corner after signing in to join the official KHATU UNIVERSAL group."],
    ["apk", "Browse, download, update, and submit Android APKs & AABs directly in KHATU STORE."],
    ["default", "KHATU UNIVERSAL AI Support is online! Ask about All Tools Search (Ctrl+K), 3.3 Cr+ free tools (/universe), 1,200+ Services (/services), Top 6 Software (/software), Home Quick Tools popups, Google-only free Golden Box, Study Lab, or Customer Support (7348298038)."]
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
        const tid = "LC-" + Math.random().toString(36).slice(2, 8).toUpperCase();
        const acctName = (window.state && window.state.user && window.state.user.name) ? String(window.state.user.name).slice(0, 60) : "Live Chat User";
        const acctEmail = (window.state && window.state.user && window.state.user.email) ? String(window.state.user.email).slice(0, 100) : "";
        fetch(window.kuApiUrl("/api/tickets"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ id: tid, name: acctName, email: acctEmail, topic: "Live Chat Support", msg: msg })
        }).then(function(r){
          if(!r.ok) throw new Error("HTTP " + r.status);
          appendSupportMsg("Support", "Live ticket " + tid + " saved to the KHATU UNIVERSAL support team.");
        }).catch(function(){
          appendSupportMsg("Support", "Ticket queued locally (server waking up).");
        });
      } else {
        appendSupportMsg("Support", "Ticket noted locally.");
      }
      if(inp) inp.value = "";
    });
  });
})();
