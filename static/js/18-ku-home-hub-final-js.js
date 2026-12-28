(function(){
  document.addEventListener("DOMContentLoaded", ()=>{
    const a = document.getElementById("ku-hub-open-agent");
    if(a) a.addEventListener("click", ()=>{ if(typeof window.openUnifiedAgent==="function") window.openUnifiedAgent("chat"); });
    const g = document.getElementById("ku-hub-open-gg");
    if(g) g.addEventListener("click", ()=>{ if(typeof window.openGoldenGuard==="function") window.openGoldenGuard(); });

    // Highlight selected age card in Terms & Age modal
    document.querySelectorAll('input[name="ku-age-opt"]').forEach(r=>{
      r.addEventListener("change", ()=>{
        document.querySelectorAll(".ku-age-card").forEach(c=>c.classList.remove("selected"));
        const card = r.closest(".ku-age-card");
        if(card) card.classList.add("selected");
      });
    });
  });
})();
