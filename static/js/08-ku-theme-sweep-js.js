(function(){
  const KEY = "ku_site_theme_v1";
  let busy = false;

  function applyTheme(isDark){
    document.documentElement.classList.toggle("ku-dark-mode", isDark);
    const btn = document.getElementById("ku-theme-sweep-btn");
    if(btn) btn.textContent = isDark ? "☀ Bright" : "🌙 Dark";
    const win = document.getElementById("ku-agent-window");
    const agBtn = document.getElementById("kua-theme-toggle");
    if(win) win.classList.toggle("kua-light", !isDark);
    if(agBtn) agBtn.textContent = isDark ? "☀ White" : "◐ Black";
    try{ localStorage.setItem(KEY, isDark ? "dark" : "bright"); }catch(_){}
  }

  function triggerSweepToggle(){
    if(busy) return;
    busy = true;
    const toDark = !document.documentElement.classList.contains("ku-dark-mode");
    const line = document.getElementById("ku-theme-sweep-line");
    if(line){
      line.classList.remove("sweep-white", "sweep-black");
      void line.offsetWidth; // restart animation cleanly
      // White line sweeps across to turn site DARK; Black line sweeps across to turn site BRIGHT
      line.classList.add(toDark ? "sweep-white" : "sweep-black");
    }
    // Switch the theme right behind the moving line midpoint
    setTimeout(()=>applyTheme(toDark), 250);
    setTimeout(()=>{ busy = false; }, 650);
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    let saved = "bright";
    try{ saved = localStorage.getItem(KEY) || "bright"; }catch(_){}
    applyTheme(saved === "dark");
    const btn = document.getElementById("ku-theme-sweep-btn");
    if(btn) btn.addEventListener("click", triggerSweepToggle);
  });
})();
