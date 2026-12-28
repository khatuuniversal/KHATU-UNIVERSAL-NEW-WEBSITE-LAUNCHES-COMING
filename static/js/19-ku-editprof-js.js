(function(){
  const PROF_KEY = "ku_profile_custom_v1";
  let draftPhoto = "";

  function loadProf(){ try { return JSON.parse(localStorage.getItem(PROF_KEY) || "{}"); } catch(e){ return {}; } }
  function saveProf(obj){ try { localStorage.setItem(PROF_KEY, JSON.stringify(obj)); } catch(e){} }

  function applyCustomProfile(){
    const p = loadProf();
    const nameEl = document.getElementById("prof-display-name");
    const bioEl = document.getElementById("prof-bio-line");
    const avEl = document.getElementById("prof-avatar-box");

    if(p.name && nameEl) nameEl.textContent = p.name;
    if(bioEl) bioEl.textContent = p.bio || "";
    if(avEl){
      if(p.photo){
        avEl.style.backgroundImage = `url("${p.photo}")`;
        avEl.style.backgroundSize = "cover";
        avEl.style.backgroundPosition = "center";
        avEl.textContent = "";
      } else if(p.name){
        avEl.style.backgroundImage = "";
        avEl.textContent = p.name.trim().charAt(0).toUpperCase();
      }
    }
    if(typeof window.kuSyncPrivateAgentUI === "function") window.kuSyncPrivateAgentUI();
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    applyCustomProfile();

    // Refresh custom profile & My AI Agent card whenever user opens Profile tab
    document.querySelectorAll('[data-go="profile"]').forEach(el=>{
      el.addEventListener("click", ()=>setTimeout(applyCustomProfile, 120));
    });

    const openBtn = document.getElementById("ku-edit-prof-btn");
    const modal = document.getElementById("ku-editprof-modal");
    const closeBtn = document.getElementById("ku-ep-close");
    const cancelBtn = document.getElementById("ku-ep-cancel");
    const saveBtn = document.getElementById("ku-ep-save");
    const fileInp = document.getElementById("ku-ep-photo");
    const prevDiv = document.getElementById("ku-ep-photo-prev");

    if(openBtn && modal){
      openBtn.addEventListener("click", ()=>{
        const p = loadProf();
        const curName = (document.getElementById("prof-display-name")?.textContent || "").trim();
        document.getElementById("ku-ep-name").value = p.name || curName;
        document.getElementById("ku-ep-bio").value = p.bio || "";
        draftPhoto = p.photo || "";
        prevDiv.innerHTML = draftPhoto ? `<img src="${draftPhoto}" style="width:56px;height:56px;border-radius:999px;object-fit:cover;border:2px solid #2563eb;">` : "";
        modal.classList.add("open");
      });
    }
    if(closeBtn && modal) closeBtn.onclick = ()=>modal.classList.remove("open");
    if(cancelBtn && modal) cancelBtn.onclick = ()=>modal.classList.remove("open");
    if(modal) modal.addEventListener("click", e=>{ if(e.target === modal) modal.classList.remove("open"); });

    if(fileInp){
      fileInp.addEventListener("change", ()=>{
        const f = fileInp.files && fileInp.files[0];
        if(!f) return;
        const r = new FileReader();
        r.onload = ()=>{
          const img = new Image();
          img.onload = ()=>{
            const s = 256;
            const c = document.createElement("canvas");
            c.width = s; c.height = s;
            const min = Math.min(img.width, img.height);
            c.getContext("2d").drawImage(img, (img.width-min)/2, (img.height-min)/2, min, min, 0, 0, s, s);
            draftPhoto = c.toDataURL("image/jpeg", 0.82);
            prevDiv.innerHTML = `<img src="${draftPhoto}" style="width:56px;height:56px;border-radius:999px;object-fit:cover;border:2px solid #2563eb;">`;
          };
          img.src = String(r.result || "");
        };
        r.readAsDataURL(f);
      });
    }

    if(saveBtn && modal){
      saveBtn.addEventListener("click", ()=>{
        const name = (document.getElementById("ku-ep-name").value || "").trim();
        const bio  = (document.getElementById("ku-ep-bio").value || "").trim();
        if(!name){ alert("Please enter a display name."); return; }
        saveProf({ name, bio, photo: draftPhoto });
        applyCustomProfile();
        modal.classList.remove("open");
        if(typeof showToast === "function") showToast("Profile updated!");
      });
    }
  });
})();
