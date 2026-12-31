(function(){
  const SYNC_PREFIXES = [
    "ku_mini_tools_history_",
    "ku_mini_notes_",
    "ku_quiz_user_",
    "ku_quiz_leaderboard_v1",
    "ku_profile_custom_v1",
    "ku_profile_prefs_v1",
    "ku_activity_log_v1",
    "ku_golden_guard_entry_v1",
    "ku_services_favs_v1",
    "ku_services_recent_v1",
    "ku_lab_notebook_pro_",
    "khatu_universal_lab_v1",
    "khatu_universal_plans_v1",
    "daily_notes",
    "ku_mobile_studio_",
    "ku_os_progress_",
    "ku_career_",
    "ku_software_vault_",
    "ku_api_quota_v1",
    "ku_bug_reports_v1",
    "ku_flagship_suite_"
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
      setStatus("Cloud Sync: Sign in to back up and sync your data.", null);
      return;
    }
    if(typeof window.kuApiUrl !== "function"){
      setStatus("Cloud Sync: Using local browser cache right now.", false);
      return;
    }
    setStatus("Cloud Sync: Restoring your saved data...", null);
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
      setStatus("Cloud Sync: Connected & synced (" + restored + " keys synced).", true);
    } catch(e){
      setStatus("Cloud Sync: Server waking up — data cached safely locally.", false);
    }
  }

  async function pushAllToLayerbase(){
    const acct = getAcct();
    if(!acct || acct === "guest"){
      setStatus("Cloud Sync: Sign in first to back up your data.", false);
      return;
    }
    if(typeof window.kuSyncWorkspaceKey !== "function") return;
    setStatus("Cloud Sync: Backing up your data...", null);
    let pushed = 0;
    try {
      for(let i = 0; i < localStorage.length; i++){
        const k = localStorage.key(i);
        if(k && shouldRestoreKey(k)){
          const v = localStorage.getItem(k);
          if(v){ window.kuSyncWorkspaceKey(k, v); pushed++; }
        }
      }
      setStatus("Cloud Sync: Queued " + pushed + " items to Khatu Cloud.", true);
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
