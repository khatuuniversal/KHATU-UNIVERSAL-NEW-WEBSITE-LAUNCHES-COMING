(function(){
  const SYNC_PREFIXES = [
    "ku_mini_tools_history_",
    "ku_mini_notes_",
    "ku_quiz_user_",
    "ku_quiz_leaderboard_v1",
    "ku_profile_custom_v1",
    "ku_profile_prefs_v1",
    "ku_activity_log_v1",
    "ku_golden_guard_entry_v1"
  ];

  function getAcct(){
    try {
      if(typeof window.getKuAccountKey === "function"){
        return String(window.getKuAccountKey() || "guest").trim().toLowerCase() || "guest";
      }
    } catch(e){}
    return "guest";
  }

  function setStatus(msg, ok){
    const el = document.getElementById("ku-cloud-sync-status");
    if(!el) return;
    el.textContent = msg;
    el.style.color = ok === true ? "#86efac" : (ok === false ? "#fca5a5" : "#f8fafc");
  }

  function shouldRestoreKey(k){
    return SYNC_PREFIXES.some(function(p){ return k === p || k.indexOf(p) === 0; });
  }

  async function hydrateFromLayerbase(force){
    const acct = getAcct();
    if(!acct || acct === "guest" || acct === "skipped" || !(window.state && window.state.authMode === "google")){
      setStatus("Cloud DB: Sign in on main page to sync with Layerbase PostgreSQL.", null);
      return;
    }
    if(typeof window.kuApiUrl !== "function"){
      setStatus("Cloud DB: API helper unavailable (using temporary cache).", false);
      return;
    }
    setStatus("Cloud DB: Restoring from Layerbase PostgreSQL...", null);
    try {
      const url = window.kuApiUrl("/api/workspace?key=" + encodeURIComponent(acct));
      const res = await fetch(url, { method: "GET", credentials: "include", headers: { "Accept": "application/json" } });
      if(!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json();
      if(!json || !json.ok || !json.data) throw new Error("Bad response");
      let restored = 0;
      Object.keys(json.data).forEach(function(k){
        const val = json.data[k];
        if(shouldRestoreKey(k) && typeof val === "string" && val.length > 0){
          if(force || !localStorage.getItem(k)){
            try { localStorage.setItem(k, val); restored++; } catch(e){}
          }
        }
      });
      if(typeof window.kuSyncProProfile === "function") window.kuSyncProProfile();
      setStatus("Cloud DB: Connected to Layerbase PostgreSQL (" + restored + " keys synced).", true);
    } catch(e){
      setStatus("Cloud DB: Render server waking up or unreachable (cached locally).", false);
    }
  }

  async function pushAllToLayerbase(){
    const acct = getAcct();
    if(!acct || acct === "guest"){
      setStatus("Cloud DB: Sign in first to back up your data.", false);
      return;
    }
    if(typeof window.kuSyncWorkspaceKey !== "function") return;
    setStatus("Cloud DB: Backing up local keys to Layerbase...", null);
    let pushed = 0;
    try {
      for(let i = 0; i < localStorage.length; i++){
        const k = localStorage.key(i);
        if(k && shouldRestoreKey(k)){
          const v = localStorage.getItem(k);
          if(v){ window.kuSyncWorkspaceKey(k, v); pushed++; }
        }
      }
      setStatus("Cloud DB: Queued " + pushed + " keys to Layerbase PostgreSQL.", true);
    } catch(e){
      setStatus("Cloud DB: Backup failed (will retry next action).", false);
    }
  }

  window.kuHydrateFromLayerbase = hydrateFromLayerbase;
  window.kuPushAllToLayerbase = pushAllToLayerbase;

  document.addEventListener("DOMContentLoaded", function(){
    document.getElementById("ku-cloud-sync-now")?.addEventListener("click", function(){
      pushAllToLayerbase().then(function(){ setTimeout(function(){ hydrateFromLayerbase(true); }, 900); });
    });
    // Auto-restore from Layerbase PostgreSQL after load if signed in
    setTimeout(function(){ hydrateFromLayerbase(false); }, 800);
    // Re-check whenever user opens Profile
    document.querySelectorAll('[data-go="profile"]').forEach(function(el){
      el.addEventListener("click", function(){ setTimeout(function(){ hydrateFromLayerbase(false); }, 200); });
    });
  });
})();
