(function(){
  const BRAIN_KEY = "ku_search_brain_v1";
  function loadBrain(){
    try { return JSON.parse(localStorage.getItem(BRAIN_KEY) || "[]"); } catch(e){ return []; }
  }
  function saveBrain(arr){
    try { localStorage.setItem(BRAIN_KEY, JSON.stringify(arr.slice(0, 100))); } catch(e){}
  }
  function esc(s){
    return String(s||"").replace(/[&<>"']/g, m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    // Inject trained brain matches directly at top of #khatu-search-results on submit
    const form = document.getElementById("khatu-search-form");
    const inp = document.getElementById("khatu-search-input");
    const res = document.getElementById("khatu-search-results");

    if(form && inp && res){
      form.addEventListener("submit", ()=>{
        const q = inp.value.trim().toLowerCase();
        if(!q) return;
        const brain = loadBrain();
        const hits = brain.filter(x => q.includes(x.key.toLowerCase()) || x.key.toLowerCase().includes(q));
        if(hits.length){
          setTimeout(()=>{
            hits.forEach(h=>{
              const card = document.createElement("div");
              card.className = "serp-item";
              card.style.border = "1.5px solid #f59e0b";
              card.innerHTML = `<div style="font-size:0.68rem;font-weight:800;color:#b45309;letter-spacing:0.06em;margin-bottom:4px;">KHATU TRAINED BRAIN</div><strong>${esc(h.key)}</strong><p style="margin:6px 0 0;font-size:0.9rem;line-height:1.5;">${esc(h.answer)}</p>`;
              res.insertBefore(card, res.firstChild);
            });
          }, 180);
        }
      });
    }

    // Wire Train modal
    const modal = document.getElementById("kus-train-modal");
    const openBtn = document.getElementById("kus-open-train-btn");
    const cancelBtn = document.getElementById("kus-tr-cancel");
    const saveBtn = document.getElementById("kus-tr-save");
    if(openBtn && modal) openBtn.addEventListener("click", ()=>{
      document.getElementById("kus-tr-key").value = (inp && inp.value) ? inp.value.trim() : "";
      modal.classList.add("open");
    });
    if(cancelBtn && modal) cancelBtn.addEventListener("click", ()=>modal.classList.remove("open"));
    if(modal) modal.addEventListener("click", e=>{ if(e.target === modal) modal.classList.remove("open"); });
    if(saveBtn && modal) saveBtn.addEventListener("click", ()=>{
      const key = document.getElementById("kus-tr-key").value.trim();
      const answer = document.getElementById("kus-tr-ans").value.trim();
      if(!key || !answer){ alert("Please enter both keyword and answer."); return; }
      const brain = loadBrain().filter(x => x.key.toLowerCase() !== key.toLowerCase());
      brain.unshift({ key, answer, at: new Date().toISOString() });
      saveBrain(brain);
      modal.classList.remove("open");
      if(inp && form){ inp.value = key; form.dispatchEvent(new Event("submit", { cancelable: true })); }
      if(typeof showToast === "function") showToast("Saved! Khatu Search is now trained for: " + key);
    });
  });
})();
