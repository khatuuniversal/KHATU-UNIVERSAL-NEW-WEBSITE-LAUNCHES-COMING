(function(){
  const PREFS_KEY = "ku_profile_prefs_v1";
  const LOG_KEY = "ku_activity_log_v1";

  function readJSON(k, fallback){
    try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v === null ? fallback : v; }
    catch(e) { return fallback; }
  }
  function writeJSON(k, v){
    try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {}
  }

  function logActivity(label){
    try {
      const list = readJSON(LOG_KEY, []);
      const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      list.unshift({ label: String(label), time: time });
      writeJSON(LOG_KEY, list.slice(0, 8));
      renderTimeline();
    } catch(e) {}
  }

  function renderTimeline(){
    const ul = document.getElementById("ku-pro-timeline-list");
    if(!ul) return;
    const list = readJSON(LOG_KEY, []);
    if(!list.length){
      ul.innerHTML = '<li><span>Session ready on KHATU UNIVERSAL</span><small>Active</small></li>';
      return;
    }
    ul.innerHTML = list.map(function(it){
      const safe = String(it.label).replace(/[<>&]/g, "");
      const t = String(it.time || "").replace(/[<>&]/g, "");
      return "<li><span>" + safe + "</span><small>" + t + "</small></li>";
    }).join("");
  }

  function syncProProfile(){
    try {
      const custom = readJSON("ku_profile_custom_v1", {});
      const nameEl = document.getElementById("prof-display-name");
      const nameVal = (custom.name || (nameEl ? nameEl.textContent : "") || "").trim();
      const hasName = nameVal && nameVal.toLowerCase() !== "guest";
      const hasBio = !!(custom.bio && String(custom.bio).trim().length > 2);
      const hasPhoto = !!(custom.avatar && String(custom.avatar).length > 10);
      const customModels = readJSON("ku_custom_ai_models_v1", []);
      const hasModel = Array.isArray(customModels) && customModels.length > 0;
      const hasGG = !!localStorage.getItem("ku_golden_guard_entry_v1");

      let score = 20;
      if(hasName) score += 20;
      if(hasBio) score += 20;
      if(hasPhoto) score += 15;
      if(hasModel) score += 15;
      if(hasGG) score += 10;
      score = Math.min(100, score);

      const pctEl = document.getElementById("ku-pro-comp-pct");
      const fillEl = document.getElementById("ku-pro-comp-fill");
      const lblEl = document.getElementById("ku-pro-comp-label");
      const hintEl = document.getElementById("ku-pro-comp-hint");
      if(pctEl) pctEl.textContent = score + "%";
      if(fillEl) fillEl.style.width = score + "%";
      if(lblEl) lblEl.textContent = score >= 90 ? "Pro Profile Complete" : (score >= 60 ? "Strong Profile" : "Starter Profile");
      if(hintEl){
        const missing = [];
        if(!hasName) missing.push("name");
        if(!hasBio) missing.push("bio");
        if(!hasPhoto) missing.push("photo");
        if(!hasModel) missing.push("AI model");
        if(!hasGG) missing.push("Golden Box");
        hintEl.textContent = missing.length ? ("Add " + missing.join(", ") + " to reach 100%.") : "Your KHATU UNIVERSAL profile is 100% ready.";
      }

      const builds = readJSON("kua_history_v1", readJSON("ku_agent_builds_v1", []));
      const searches = readJSON("ku_search_recent_v1", readJSON("se_recent_queries", []));
      const labRuns = readJSON("ku_lab_runs_v1", []);
      const sb = document.getElementById("ku-stat-builds");
      const sm = document.getElementById("ku-stat-models");
      const ss = document.getElementById("ku-stat-searches");
      const sl = document.getElementById("ku-stat-lab");
      if(sb) sb.textContent = String(Array.isArray(builds) ? builds.length : 0);
      if(sm) sm.textContent = String(1 + (Array.isArray(customModels) ? customModels.length : 0));
      if(ss) ss.textContent = String(Array.isArray(searches) ? searches.length : 0);
      if(sl) sl.textContent = String(Array.isArray(labRuns) ? labRuns.length : 0);
      renderTimeline();
    } catch(e) {}
  }

  function initPrefs(){
    const prefs = readJSON(PREFS_KEY, { autosave: true, cmdk: true, compact: false });
    const ids = [["ku-pref-autosave", "autosave"], ["ku-pref-cmdk", "cmdk"], ["ku-pref-compact", "compact"]];
    ids.forEach(function(pair){
      const el = document.getElementById(pair[0]);
      if(!el) return;
      el.checked = !!prefs[pair[1]];
      el.addEventListener("change", function(){
        const cur = readJSON(PREFS_KEY, { autosave: true, cmdk: true, compact: false });
        cur[pair[1]] = el.checked;
        writeJSON(PREFS_KEY, cur);
        logActivity("Updated preference: " + pair[1]);
      });
    });
  }

  function exportProfile(){
    try {
      const payload = {
        app: "KHATU UNIVERSAL",
        exportedAt: new Date().toISOString(),
        profile: readJSON("ku_profile_custom_v1", {}),
        preferences: readJSON(PREFS_KEY, {}),
        recentActivity: readJSON(LOG_KEY, []),
        customModelsCount: (readJSON("ku_custom_ai_models_v1", []) || []).length
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "khatu-universal-profile.json";
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 400);
      logActivity("Exported profile JSON snapshot");
    } catch(e) {}
  }

  const ACTIONS = [
    { label: "Home Hub", hint: "Page", run: function(){ jumpTo("home"); } },
    { label: "KHATU UNIVERSAL SEARCH", hint: "Search Engine", run: function(){ jumpTo("search"); } },
    { label: "Services & Upcoming", hint: "Page", run: function(){ jumpTo("services"); } },
    { label: "Daily & Worker Tools", hint: "Page", run: function(){ jumpTo("tools"); } },
    { label: "Khatu Study Lab", hint: "Page", run: function(){ jumpTo("lab"); } },
    { label: "Your Profile", hint: "Account", run: function(){ jumpTo("profile"); syncProProfile(); } },
    { label: "Open AI Coding Agent", hint: "Workspace", run: function(){
      const w = document.getElementById("ku-agent-window");
      if(w){ w.classList.add("open"); logActivity("Opened AI Coding Agent"); }
    }},
    { label: "Toggle Dark / Light Theme", hint: "Appearance", run: function(){
      const btn = document.getElementById("theme-toggle-btn") || document.getElementById("ku-theme-toggle");
      if(btn) btn.click();
      else document.documentElement.classList.toggle("ku-dark-mode");
      logActivity("Toggled display theme");
    }},
    { label: "Export Profile JSON", hint: "Data", run: exportProfile }
  ];

  function jumpTo(page){
    const navBtn = document.querySelector('[data-go="' + page + '"]');
    if(navBtn) navBtn.click();
    else {
      document.querySelectorAll("section.page-view").forEach(function(s){ s.classList.remove("active"); });
      const target = document.getElementById("page-" + page);
      if(target) target.classList.add("active");
    }
    logActivity("Navigated to " + page);
  }

  function renderCmdK(filter){
    const list = document.getElementById("ku-cmdk-list");
    if(!list) return;
    const q = String(filter || "").trim().toLowerCase();
    const hits = ACTIONS.filter(function(a){
      return !q || a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q);
    });
    list.innerHTML = "";
    hits.forEach(function(a){
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ku-cmdk-item";
      b.innerHTML = "<strong>" + a.label + "</strong><span>" + a.hint + "</span>";
      b.addEventListener("click", function(){ closeCmdK(); a.run(); });
      list.appendChild(b);
    });
    if(!hits.length){
      list.innerHTML = '<div style="padding:14px;text-align:center;color:#94a3b8;font-size:0.84rem;">No matching action</div>';
    }
  }

  function openCmdK(){
    const prefs = readJSON(PREFS_KEY, { cmdk: true });
    if(prefs.cmdk === false) return;
    const m = document.getElementById("ku-cmdk-modal");
    const inp = document.getElementById("ku-cmdk-input");
    if(!m || !inp) return;
    m.classList.add("open");
    inp.value = "";
    renderCmdK("");
    setTimeout(function(){ inp.focus(); }, 20);
  }
  function closeCmdK(){
    const m = document.getElementById("ku-cmdk-modal");
    if(m) m.classList.remove("open");
  }

  document.addEventListener("DOMContentLoaded", function(){
    initPrefs();
    syncProProfile();
    const expBtn = document.getElementById("ku-pro-export-btn");
    if(expBtn) expBtn.addEventListener("click", exportProfile);
    const pCmd = document.getElementById("ku-pro-open-cmdk");
    if(pCmd) pCmd.addEventListener("click", openCmdK);
    const hCmd = document.getElementById("ku-home-open-cmdk");
    if(hCmd) hCmd.addEventListener("click", openCmdK);
    const m = document.getElementById("ku-cmdk-modal");
    const inp = document.getElementById("ku-cmdk-input");
    if(m) m.addEventListener("click", function(e){ if(e.target === m) closeCmdK(); });
    if(inp) inp.addEventListener("input", function(){ renderCmdK(inp.value); });
    document.addEventListener("keydown", function(e){
      if((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k"){
        e.preventDefault();
        if(m && m.classList.contains("open")) closeCmdK(); else openCmdK();
      } else if(e.key === "Escape"){
        closeCmdK();
      }
    });
    // Refresh profile stats whenever user switches to Profile
    document.querySelectorAll('[data-go="profile"]').forEach(function(el){
      el.addEventListener("click", function(){ setTimeout(syncProProfile, 80); });
    });
    window.kuSyncProProfile = syncProProfile;
  });
})();
