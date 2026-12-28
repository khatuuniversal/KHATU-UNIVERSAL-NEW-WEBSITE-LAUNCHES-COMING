(function(){
  let lastBoomSig = "";
  window.kuTriggerLabBoom = function(mixNames){
    const sig = String(mixNames || "");
    if(sig && sig === lastBoomSig) return;
    lastBoomSig = sig;
    const labPage = document.getElementById("page-lab");
    if(labPage){
      labPage.classList.remove("ku-err-shake");
      void labPage.offsetWidth;
      labPage.classList.add("ku-err-shake");
    }
    const modal = document.getElementById("ku-lab-boom-modal");
    const msg = document.getElementById("ku-lab-boom-msg");
    if(msg){
      msg.textContent = "";
      const st = document.createElement("strong");
      st.textContent = sig;
      msg.appendChild(st);
      msg.appendChild(document.createTextNode(" is an invalid combination!"));
      msg.appendChild(document.createElement("br"));
      msg.appendChild(document.createTextNode("Please try a valid pair such as Baking Soda + Vinegar or Zinc + HCl."));
    }
    if(modal) modal.classList.add("open");
  };

  document.addEventListener("DOMContentLoaded", ()=>{
    const closeBtn = document.getElementById("ku-lab-boom-close");
    const modal = document.getElementById("ku-lab-boom-modal");
    if(closeBtn && modal) closeBtn.addEventListener("click", ()=>modal.classList.remove("open"));
    if(modal) modal.addEventListener("click", e=>{ if(e.target === modal) modal.classList.remove("open"); });

    const resetBtn = document.getElementById("btn-reset-lab");
    if(resetBtn) resetBtn.addEventListener("click", ()=>{ lastBoomSig = ""; });
  });
})();
