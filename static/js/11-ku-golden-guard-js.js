(function(){
  const UNLOCK_MS   = Date.parse("2028-01-01T00:00:00+05:30"); // Next year 2028 unlock
  const STORE_KEY   = "ku_golden_guard_2027_v1";
  const PROF_KEY    = "khatu_universal_profile_v1";
  const CONGRATS_SS = "ku_gg_congrats_shown_v1";

  let pendingPhotos = [];
  let cachedGoogleFlag = null;

  function getStoredProfile(){
    try {
      const raw = localStorage.getItem(PROF_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch(e){ return null; }
  }
  function isGoogleUser(){
    if(cachedGoogleFlag !== null) return cachedGoogleFlag;
    const p = getStoredProfile();
    return Boolean(p && p.authMode === "google" && p.user && (p.user.email || p.user.displayName || p.user.name));
  }
  function getGoogleEmail(){
    const p = getStoredProfile();
    return (p && p.user && p.user.email) ? String(p.user.email).toLowerCase() : "google-user";
  }
  function getGuard(){
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch(e){ return null; }
  }
  function saveGuard(obj){
    try { localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch(e){}
    try {
      if(typeof window.kuApiUrl === "function"){
        fetch(window.kuApiUrl("/api/workspace"), {
          method: "POST",
          headers: {"Content-Type":"application/json"},
          body: JSON.stringify({ key: STORE_KEY, value: { comment: obj.comment, lockedAt: obj.lockedAt, photoCount: (obj.photos ? obj.photos.length : (obj.photo ? 1 : 0)) } })
        }).catch(()=>{});
      }
    } catch(e){}
  }
  function esc(s){
    return String(s||"").replace(/[&<>"']/g, m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
  }
  function formatCountdown(ms){
    const diff = Math.max(0, ms - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    return `${d}d ${String(h).padStart(2,"0")}h ${String(m).padStart(2,"0")}m ${String(s).padStart(2,"0")}s`;
  }
  function getSavedPhotos(g){
    if(!g) return [];
    if(Array.isArray(g.photos) && g.photos.length) return g.photos;
    if(g.photo) return [g.photo];
    return [];
  }

  function syncGoldenBoxVisibility(){
    const ok = isGoogleUser();
    const ids = ["ku-hub-open-gg", "svc-golden-guard", "ku-prof-golden-guard", "ku-home-gg-ribbon"];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if(!el) return;
      if(ok){
        el.style.removeProperty("display");
        el.removeAttribute("hidden");
      } else {
        el.style.setProperty("display", "none", "important");
        el.setAttribute("hidden", "");
      }
    });
    document.querySelectorAll('[data-scroll="svc-golden-guard"]').forEach(el => {
      if(ok){
        el.style.removeProperty("display");
        el.removeAttribute("hidden");
      } else {
        el.style.setProperty("display", "none", "important");
        el.setAttribute("hidden", "");
      }
    });
  }

  function renderProfileShowcase(){
    syncGoldenBoxVisibility();
    const box = document.getElementById("ku-prof-golden-guard");
    const stat = document.getElementById("ku-stat-gg");
    if(!box) return;
    if(!isGoogleUser()){
      if(stat) stat.textContent = "Google Only";
      box.innerHTML = "";
      box.style.display = "none";
      renderHomeRibbon();
      return;
    }
    box.style.display = "";
    const g = getGuard();

    if(g && g.locked){
      if(stat) stat.textContent = "Locked";
      const unlocked = Date.now() >= UNLOCK_MS;
      const photos = getSavedPhotos(g);
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="ku-gg-badge">GOLDEN BOX · ${unlocked ? "UNLOCKED 2028" : "SAVED & LOCKED"}</span>
        </div>
        ${photos.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;margin-top:8px;">${photos.map(src => `<img src="${src}" alt="Golden Box Photo" class="ku-gg-photo-frame" style="margin:0;width:100%;height:110px;object-fit:cover;border-radius:10px;">`).join("")}</div>` : ""}
        <div class="ku-gg-msg-box" style="margin-top:8px;background:#fffbeb;color:#451a03;border:1px solid #fcd34d;">${esc(g.comment)}</div>
        <div class="ku-gg-countdown" id="ku-gg-prof-cd" style="color:#92400e;">
          ${unlocked ? "Your Golden Box is unlocked!" : "Unlocks on 1 Jan 2028 in: " + formatCountdown(UNLOCK_MS)}
        </div>
        <button type="button" id="ku-prof-edit-gg-btn" style="margin-top:8px;border:none;border-radius:999px;padding:7px 14px;font-size:0.76rem;font-weight:800;cursor:pointer;background:#fef3c7;color:#92400e;">Open Golden Box</button>
      `;
      document.getElementById("ku-prof-edit-gg-btn")?.addEventListener("click", ()=>window.openGoldenGuard());
    } else {
      if(stat) stat.textContent = "Ready";
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="ku-gg-badge">GOLDEN BOX · GOOGLE EXCLUSIVE</span>
        </div>
        <p style="margin:8px 0 10px;font-size:0.82rem;line-height:1.5;color:#451a03;">
          Write whatever is on your mind and attach your photos inside your personal <strong>Golden Box</strong>. Completely free — no payment ever!
        </p>
        <button type="button" id="ku-prof-open-gg-btn" style="border:none;border-radius:999px;padding:9px 16px;font-size:0.8rem;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1c1917;">
          Open Golden Box
        </button>
      `;
      document.getElementById("ku-prof-open-gg-btn")?.addEventListener("click", ()=>window.openGoldenGuard());
    }
    renderHomeRibbon();
  }

  function renderHomeRibbon(){
    let rib = document.getElementById("ku-home-gg-ribbon");
    const homePage = document.getElementById("page-home");
    if(!rib && homePage){
      rib = document.createElement("div");
      rib.id = "ku-home-gg-ribbon";
      homePage.insertBefore(rib, homePage.firstChild);
    }
    if(!rib) return;
    if(!isGoogleUser()){
      rib.classList.remove("show");
      rib.style.display = "none";
      rib.innerHTML = "";
      return;
    }
    const g = getGuard();
    if(g && g.locked){
      const photos = getSavedPhotos(g);
      rib.style.display = "";
      rib.classList.add("show");
      rib.innerHTML = `
        <div class="ku-gg-showcase" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 14px;cursor:pointer;" id="ku-home-gg-click">
          ${photos.length ? `<img src="${photos[0]}" alt="Golden Box" style="width:46px;height:46px;border-radius:10px;object-fit:cover;border:2px solid #d97706;flex-shrink:0;">` : ""}
          <div style="flex:1;min-width:180px;">
            <span class="ku-gg-badge">MY GOLDEN BOX</span>
            <div style="font-size:0.84rem;font-weight:700;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#451a03;">${esc(g.comment)}</div>
          </div>
          <span style="font-size:0.74rem;font-weight:800;white-space:nowrap;color:#92400e;">Open →</span>
        </div>
      `;
      document.getElementById("ku-home-gg-click")?.addEventListener("click", ()=>window.openGoldenGuard());
    } else {
      rib.classList.remove("show");
      rib.innerHTML = "";
    }
  }

  function renderModalBody(){
    const body = document.getElementById("ku-gg-body");
    if(!body) return;
    if(!isGoogleUser()){
      body.innerHTML = `<div style="padding:18px;border-radius:14px;background:#fffbeb;color:#78350f;text-align:center;font-weight:700;">Please Sign in with Google to access your Golden Box.</div>`;
      return;
    }
    const g = getGuard();
    pendingPhotos = getSavedPhotos(g).slice();

    const savedBanner = (g && g.locked)
      ? `<div style="padding:12px 14px;border-radius:12px;background:#ecfdf5;color:#065f46;font-size:0.84rem;font-weight:700;margin-bottom:12px;">Your Golden Box is locked &amp; saved in your Profile! (${Date.now() >= UNLOCK_MS ? "Unlocked!" : "Unlocks 1 Jan 2028 in " + formatCountdown(UNLOCK_MS)})</div>`
      : "";

    body.innerHTML = `
      ${savedBanner}
      <label style="display:block;font-size:0.8rem;font-weight:800;color:#92400e;margin-bottom:4px;">Write Whatever You Want (max 1,000 chars)</label>
      <textarea id="ku-gg-comment" class="ku-gg-textarea" maxlength="1000" placeholder="Write your thoughts, dreams, wishes, or memories..." style="background:#fff;color:#0f172a;border:1px solid #f59e0b;min-height:110px;">${g && g.comment ? esc(g.comment) : ""}</textarea>
      <div style="text-align:right;font-size:0.72rem;color:#64748b;margin-top:3px;"><span id="ku-gg-chars">${g && g.comment ? g.comment.length : 0}</span> / 1000</div>

      <label style="display:block;font-size:0.8rem;font-weight:800;color:#92400e;margin:12px 0 4px;">Add Your Photos (Optional)</label>
      <input type="file" id="ku-gg-photo-input" accept="image/*" multiple class="ku-gg-input" style="padding:8px;background:#fff;color:#0f172a;border:1px solid #fcd34d;border-radius:10px;">
      <div id="ku-gg-photo-preview-wrap" style="margin-top:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;"></div>

      <button type="button" id="ku-gg-lock-btn" class="ku-gg-btn-lock" style="margin-top:16px;width:100%;border:none;border-radius:12px;padding:12px 18px;font-size:0.94rem;font-weight:900;cursor:pointer;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1c1917;">Lock Golden Box</button>
    `;

    const ta = document.getElementById("ku-gg-comment");
    const cc = document.getElementById("ku-gg-chars");
    if(ta && cc) ta.addEventListener("input", ()=>cc.textContent = String(ta.value.length));

    const pw = document.getElementById("ku-gg-photo-preview-wrap");
    function drawPreviews(){
      if(!pw) return;
      pw.innerHTML = pendingPhotos.map((src, idx) =>
        `<div style="position:relative;">` +
          `<img src="${src}" alt="Photo ${idx + 1}" style="width:100%;height:96px;object-fit:cover;border-radius:10px;border:1px solid #f59e0b;">` +
          `<button type="button" data-rm-ggp="${idx}" style="position:absolute;top:4px;right:4px;background:#fff;color:#0f172a;border:1px solid #d97706;border-radius:999px;width:22px;height:22px;font-size:0.8rem;font-weight:900;cursor:pointer;line-height:1;">×</button>` +
        `</div>`
      ).join("");
      pw.querySelectorAll("[data-rm-ggp]").forEach(btn => {
        btn.addEventListener("click", () => {
          pendingPhotos.splice(Number(btn.getAttribute("data-rm-ggp")), 1);
          drawPreviews();
        });
      });
    }
    drawPreviews();

    const fi = document.getElementById("ku-gg-photo-input");
    if(fi){
      fi.addEventListener("change", ()=>{
        const files = Array.from(fi.files || []).slice(0, 6);
        files.forEach(file => {
          const reader = new FileReader();
          reader.onload = ()=>{
            const img = new Image();
            img.onload = ()=>{
              const maxDim = 640;
              let w = img.width, h = img.height;
              if(w > maxDim || h > maxDim){
                if(w >= h){ h = Math.round(h * maxDim / w); w = maxDim; }
                else { w = Math.round(w * maxDim / h); h = maxDim; }
              }
              const c = document.createElement("canvas");
              c.width = w; c.height = h;
              c.getContext("2d").drawImage(img, 0, 0, w, h);
              if(pendingPhotos.length < 6){
                pendingPhotos.push(c.toDataURL("image/jpeg", 0.78));
                drawPreviews();
              }
            };
            img.src = String(reader.result || "");
          };
          reader.readAsDataURL(file);
        });
        fi.value = "";
      });
    }

    document.getElementById("ku-gg-lock-btn")?.addEventListener("click", ()=>{
      const msg = (ta ? ta.value : "").trim();
      if(!msg && !pendingPhotos.length){
        if(typeof showToast === "function") showToast("Write a message or add a photo first!");
        return;
      }
      saveGuard({
        comment: msg,
        photos: pendingPhotos.slice(0, 6),
        photo: pendingPhotos[0] || "",
        locked: true,
        lockedAt: new Date().toISOString(),
        unlockAt: "2028-01-01T00:00:00+05:30"
      });
      renderModalBody();
      renderProfileShowcase();
      if(typeof showToast === "function") showToast("Golden Box locked & saved!");
    });
  }

  function showGoldenCongrats(){
    if(!isGoogleUser()) return;
    const key = CONGRATS_SS + "_" + getGoogleEmail();
    try {
      if(sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch(e){}

    let pop = document.getElementById("ku-gg-congrats-modal");
    if(!pop){
      pop = document.createElement("div");
      pop.id = "ku-gg-congrats-modal";
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-modal", "true");
      pop.style.cssText = "position:fixed;inset:0;z-index:13000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,0.36);backdrop-filter:blur(8px);";
      pop.innerHTML =
        `<div style="width:min(440px,100%);background:#FFFFFF;border-radius:22px;padding:28px 24px;text-align:center;box-shadow:0 26px 64px rgba(15,23,42,0.22);position:relative;color:#0F172A;">` +
          `<button type="button" id="ku-gg-cg-close" aria-label="Close" style="position:absolute;top:12px;right:12px;width:30px;height:30px;border-radius:999px;border:0;background:#F1F5F9;color:#0F172A;font-size:1.15rem;cursor:pointer;">×</button>` +
          `<div style="display:inline-flex;align-items:center;justify-content:center;width:58px;height:58px;border-radius:18px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1c1917;margin-bottom:14px;">` +
            `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>` +
          `</div>` +
          `<h3 style="margin:0 0 8px;font-size:1.35rem;font-weight:900;color:#92400e;">Congratulations! Your Golden Box</h3>` +
          `<p style="margin:0 0 18px;font-size:0.9rem;line-height:1.55;color:#475569;">Welcome! Your personal <strong>Golden Box</strong> is now unlocked for your Google account. Write whatever you want and save your favorite photos — completely free.</p>` +
          `<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">` +
            `<button type="button" id="ku-gg-cg-open" style="border:0;border-radius:999px;padding:10px 22px;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1c1917;font-weight:900;font-size:0.9rem;cursor:pointer;">Open Golden Box</button>` +
            `<button type="button" id="ku-gg-cg-later" style="border:0;border-radius:999px;padding:10px 18px;background:#F1F5F9;color:#334155;font-weight:700;font-size:0.88rem;cursor:pointer;">Later</button>` +
          `</div>` +
        `</div>`;
      document.body.appendChild(pop);
      const hide = () => { pop.style.display = "none"; };
      pop.querySelector("#ku-gg-cg-close")?.addEventListener("click", hide);
      pop.querySelector("#ku-gg-cg-later")?.addEventListener("click", hide);
      pop.addEventListener("click", e => { if(e.target === pop) hide(); });
      pop.querySelector("#ku-gg-cg-open")?.addEventListener("click", () => {
        hide();
        window.openGoldenGuard();
      });
    }
    pop.style.display = "flex";
  }

  window.kuShowGoldenCongrats = showGoldenCongrats;
  window.openGoldenGuard = function(){
    if(!isGoogleUser()){
      if(typeof showToast === "function") showToast("Sign in with Google to open your Golden Box.");
      return;
    }
    const m = document.getElementById("ku-gg-modal");
    if(!m) return;
    renderModalBody();
    m.classList.add("open");
  };

  document.addEventListener("DOMContentLoaded", ()=>{
    renderProfileShowcase();

    const closeBtn = document.getElementById("ku-gg-close");
    const modal = document.getElementById("ku-gg-modal");
    if(closeBtn && modal) closeBtn.addEventListener("click", ()=>modal.classList.remove("open"));
    if(modal) modal.addEventListener("click", e=>{ if(e.target === modal) modal.classList.remove("open"); });

    document.getElementById("svc-open-gg-btn")?.addEventListener("click", ()=>window.openGoldenGuard());

    window.addEventListener("ku-auth-changed", (ev) => {
      const d = ev && ev.detail ? ev.detail : {};
      cachedGoogleFlag = d.mode === "google" && Boolean(d.user);
      renderProfileShowcase();
      if(cachedGoogleFlag && d.fresh){
        setTimeout(showGoldenCongrats, 250);
      }
    });

    setInterval(()=>{
      const cd = document.getElementById("ku-gg-prof-cd");
      const g = getGuard();
      if(cd && g && g.locked && Date.now() < UNLOCK_MS){
        cd.textContent = "Unlocks on 1 Jan 2028 in: " + formatCountdown(UNLOCK_MS);
      }
    }, 1000);
  });
})();
