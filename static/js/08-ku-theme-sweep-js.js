(function(){
  function enforceBrightMode(){
    document.documentElement.classList.remove("ku-dark-mode");
    const win = document.getElementById("ku-agent-window");
    if(win) win.classList.add("kua-light");
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if(metaTheme) metaTheme.setAttribute("content", "#F8FAFC");
    const btn = document.getElementById("ku-theme-sweep-btn");
    if(btn) btn.remove();
    try{
      localStorage.removeItem("ku_site_theme_v1");
      localStorage.setItem("ku_site_theme_v2", "bright");
    }catch(_){}
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", enforceBrightMode, { once: true });
  else enforceBrightMode();
})();
