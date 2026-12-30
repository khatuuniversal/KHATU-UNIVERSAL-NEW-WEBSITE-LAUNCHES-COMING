(function(){
  const KEY = "ku_site_theme_v2";
  let busy = false;
  const mq = (typeof window.matchMedia === "function") ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function resolveIsDark(){
    let saved = null;
    try{ saved = localStorage.getItem(KEY); }catch(_){}
    if(saved === "dark") return true;
    if(saved === "bright") return false;
    return Boolean(mq && mq.matches);
  }

  function applyTheme(isDark, persistManual){
    document.documentElement.classList.toggle("ku-dark-mode", Boolean(isDark));
    const btn = document.getElementById("ku-theme-sweep-btn");
    if(btn) btn.innerHTML = isDark
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:4px;"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>Bright'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:4px;"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>Dark';
    const win = document.getElementById("ku-agent-window");
    const agBtn = document.getElementById("kua-theme-toggle");
    if(win) win.classList.toggle("kua-light", !isDark);
    if(agBtn) agBtn.textContent = isDark ? "Light" : "Dark";
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if(metaTheme) metaTheme.setAttribute("content", isDark ? "#0A1120" : "#F5F8FC");
    if(persistManual){
      try{ localStorage.setItem(KEY, isDark ? "dark" : "bright"); }catch(_){}
    }
  }

  function triggerSweepToggle(){
    if(busy) return;
    busy = true;
    const toDark = !document.documentElement.classList.contains("ku-dark-mode");
    const line = document.getElementById("ku-theme-sweep-line");
    if(line){
      line.classList.remove("sweep-white", "sweep-black");
      void line.offsetWidth;
      line.classList.add(toDark ? "sweep-white" : "sweep-black");
    }
    setTimeout(()=>applyTheme(toDark, true), 250);
    setTimeout(()=>{ busy = false; }, 650);
  }

  function syncWithDevice(){
    let saved = null;
    try{ saved = localStorage.getItem(KEY); }catch(_){}
    if(saved !== "dark" && saved !== "bright"){
      applyTheme(Boolean(mq && mq.matches), false);
    }
  }

  // Expose helper for programmatic reset back to auto device theme
  window.kuResetThemeAuto = function(){
    try{ localStorage.removeItem(KEY); }catch(_){}
    applyTheme(Boolean(mq && mq.matches), false);
  };

  document.addEventListener("DOMContentLoaded", ()=>{
    applyTheme(resolveIsDark(), false);
    const btn = document.getElementById("ku-theme-sweep-btn");
    if(btn) btn.addEventListener("click", triggerSweepToggle);
    if(mq){
      if(typeof mq.addEventListener === "function") mq.addEventListener("change", syncWithDevice);
      else if(typeof mq.addListener === "function") mq.addListener(syncWithDevice);
    }
  });
})();
