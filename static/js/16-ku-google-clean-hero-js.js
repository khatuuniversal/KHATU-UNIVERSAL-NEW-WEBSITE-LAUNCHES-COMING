(function(){
  document.addEventListener("DOMContentLoaded", ()=>{
    const aiChip = document.getElementById("ku-hc-agent");
    if(aiChip) aiChip.addEventListener("click", ()=>{
      if(typeof window.openUnifiedAgent === "function") window.openUnifiedAgent("chat");
    });
    const ggChip = document.getElementById("ku-hc-gg");
    if(ggChip) ggChip.addEventListener("click", ()=>{
      if(typeof window.openGoldenGuard === "function") window.openGoldenGuard();
    });
  });
})();
