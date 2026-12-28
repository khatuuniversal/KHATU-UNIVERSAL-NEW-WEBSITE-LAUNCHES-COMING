(function(){
  document.addEventListener("DOMContentLoaded", ()=>{
    // 1. Scroll-to-Top button
    const topBtn = document.getElementById("ku-scroll-top");
    if(topBtn){
      window.addEventListener("scroll", ()=>topBtn.classList.toggle("show", window.scrollY > 360), { passive: true });
      topBtn.onclick = ()=>window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // 2. ESC key cleanly closes open modals/overlays
    document.addEventListener("keydown", e=>{
      if(e.key !== "Escape") return;
      const wm = document.getElementById("kua-watch-modal");
      if(wm && wm.classList.contains("open")){ wm.classList.remove("open"); return; }
      const rm = document.getElementById("ku-recovery-modal");
      if(rm && rm.style.display === "flex"){ rm.style.display = "none"; return; }
      const aw = document.getElementById("ku-agent-window");
      if(aw && aw.classList.contains("open") && typeof window.closeUnifiedAgent === "function"){ window.closeUnifiedAgent(); }
    });
  });
})();
