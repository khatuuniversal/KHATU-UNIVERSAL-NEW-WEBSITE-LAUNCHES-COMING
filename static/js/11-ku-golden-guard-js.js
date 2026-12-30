(function(){
  const START_MS  = Date.parse("2026-12-30T23:30:00+05:30"); // Auto-opens 30 Dec at 11:30 PM IST
  const END_MS    = Date.parse("2027-01-05T00:00:00+05:30"); // 4 Jan night 12:00 AM
  const UNLOCK_MS = Date.parse("2028-01-01T00:00:00+05:30"); // Next year 2028 unlock
  const STORE_KEY = "ku_golden_guard_2027_v1";
  const BYE_KEY   = "ku_golden_guard_bye_seen_v1";

  let pendingPhotoData = "";

  function isPreview(){
    try {
      const p = new URLSearchParams(window.location.search);
      return p.get("preview") === "newyear2027" || p.get("ny2027") === "1" || document.documentElement.classList.contains("ku-ny2027-active");
    } catch(e){ return false; }
  }
  function isWindowActive(){
    const now = Date.now();
    return isPreview() || (now >= START_MS && now < END_MS);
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
          body: JSON.stringify({ key: STORE_KEY, value: { comment: obj.comment, payRef: obj.payRef, lockedAt: obj.lockedAt, hasPhoto: Boolean(obj.photo) } })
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

  function renderProfileShowcase(){
    const box = document.getElementById("ku-prof-golden-guard");
    const stat = document.getElementById("ku-stat-gg");
    if(!box) return;
    const g = getGuard();

    if(g && g.locked){
      if(stat) stat.textContent = "Locked";
      const unlocked = Date.now() >= UNLOCK_MS;
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="ku-gg-badge">GOLDEN BOX · ${unlocked ? "UNLOCKED 2028" : "PERMANENTLY LOCKED"}</span>
          <span style="font-size:0.7rem;font-weight:700;opacity:0.8;">Free Lock ID: ${esc(g.payRef)}</span>
        </div>
        ${g.photo ? `<img src="${g.photo}" alt="Golden Box Saved Photo" class="ku-gg-photo-frame">` : ""}
        <div class="ku-gg-msg-box">${esc(g.comment)}</div>
        <div class="ku-gg-countdown" id="ku-gg-prof-cd">
          ${unlocked ? "Your 2027 Golden Box is now unlocked!" : "Unlocks on 1 Jan 2028 in: " + formatCountdown(UNLOCK_MS)}
        </div>
        <div style="margin-top:6px;font-size:0.68rem;opacity:0.75;">Read-only vault · Cannot be edited or changed once locked.</div>
      `;
    } else {
      if(stat) stat.textContent = isWindowActive() ? "Open (Free)" : "Opens 11:30 PM";
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <span class="ku-gg-badge">GOLDEN BOX · Free VAULT</span>
          <span style="font-size:0.7rem;font-weight:700;opacity:0.8;">2027 → 2028</span>
        </div>
        <p style="margin:8px 0 10px;font-size:0.82rem;line-height:1.5;">
          Write your permanent New Year comment &amp; attach your favorite photo for <strong>Free</strong>. Once locked, it stays shining here as a read-only <strong>Golden Box</strong> until <strong>1 Jan 2028</strong>.
        </p>
        <button type="button" id="ku-prof-open-gg-btn" style="border:none;border-radius:999px;padding:9px 16px;font-size:0.8rem;font-weight:800;cursor:pointer;background:linear-gradient(135deg,#fde047,#f59e0b);color:#1c1917;">
          ${isWindowActive() ? "Create & Lock Golden Box (Free)" : "Opens at 11:30 PM IST"}
        </button>
      `;
      const btn = document.getElementById("ku-prof-open-gg-btn");
      if(btn) btn.addEventListener("click", ()=>window.openGoldenGuard());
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
    const g = getGuard();
    if(g && g.locked){
      rib.classList.add("show");
      rib.innerHTML = `
        <div class="ku-gg-showcase" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:12px 14px;cursor:pointer;" id="ku-home-gg-click">
          ${g.photo ? `<img src="${g.photo}" alt="Golden Box" style="width:48px;height:48px;border-radius:10px;object-fit:cover;border:2px solid #d97706;flex-shrink:0;">` : `<div style="width:44px;height:44px;border-radius:10px;background:linear-gradient(135deg,#fde047,#f59e0b);display:flex;align-items:center;justify-content:center;font-size:1.3rem;flex-shrink:0;"></div>`}
          <div style="flex:1;min-width:180px;">
            <span class="ku-gg-badge">GOLDEN BOX · READ-ONLY</span>
            <div style="font-size:0.84rem;font-weight:700;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(g.comment)}</div>
          </div>
          <span style="font-size:0.72rem;font-weight:800;white-space:nowrap;">Unlocks 2028 →</span>
        </div>
      `;
      const clk = document.getElementById("ku-home-gg-click");
      if(clk) clk.addEventListener("click", ()=>{ if(typeof goToPage==="function") goToPage("profile"); });
    } else {
      rib.classList.remove("show");
      rib.innerHTML = "";
    }
  }

  function renderModalBody(){
    const body = document.getElementById("ku-gg-body");
    if(!body) return;
    const g = getGuard();
    if(g && g.locked){
      body.innerHTML = `
        <div class="ku-gg-pay-box" style="border-style:solid;background:rgba(22,163,74,0.14);border-color:rgba(74,222,128,0.5);color:#bbf7d0;">
          Your <strong>Golden Box</strong> is permanently saved &amp; <strong>LOCKED</strong>! (Free Lock ID: <strong>${esc(g.payRef)}</strong>)
        </div>
        ${g.photo ? `<img src="${g.photo}" alt="Locked Photo" class="ku-gg-photo-frame">` : ""}
        <div class="ku-gg-msg-box" style="background:rgba(255,255,255,0.08);color:#fef9c3;border-color:rgba(253,224,71,0.35);">${esc(g.comment)}</div>
        <div class="ku-gg-countdown" style="color:#fde047;">Unlocks on 1 Jan 2028 in: ${formatCountdown(UNLOCK_MS)}</div>
      `;
      return;
    }

    if(!isWindowActive()){
      body.innerHTML = `
        <div class="ku-gg-pay-box" style="text-align:center;padding:22px 16px;border-style:solid;border-color:#d97706;background:#fffbeb;color:#451a03;">
          <div style="font-size:2rem;line-height:1;margin-bottom:8px;color:#b45309;"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-3px;margin-right:6px;"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-3px;"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>
          <div style="font-size:1.2rem;font-weight:900;color:#92400e;margin-bottom:6px;">Opens Tonight at 11:30 PM IST!</div>
          <p style="margin:0 0 10px;font-size:0.88rem;line-height:1.6;color:#78350f;">
            Golden Box opens automatically at <strong>11:30 PM IST (30 Dec)</strong>. Write your one-time message, upload your favorite photo, and lock it free until <strong>1 Jan 2028</strong>.
          </p>
          <div style="font-size:0.78rem;font-weight:700;color:#b45309;" id="ku-gg-open-cd">Opens in: ${formatCountdown(START_MS)}</div>
        </div>
      `;
      return;
    }

    pendingPhotoData = "";
    body.innerHTML = `
      <label style="display:block;font-size:0.78rem;font-weight:700;color:#92400e;margin-bottom:4px;">Your One-Time Message (max 600 chars)</label>
      <textarea id="ku-gg-comment" class="ku-gg-textarea" maxlength="600" placeholder="Write your dream, promise, or special message for 2028..." style="background:#fff;color:#0f172a;border:1px solid #f59e0b;"></textarea>
      <div style="text-align:right;font-size:0.7rem;color:#64748b;margin-top:3px;"><span id="ku-gg-chars">0</span> / 600</div>

      <label style="display:block;font-size:0.78rem;font-weight:700;color:#92400e;margin:10px 0 4px;">Upload Your Photo (Optional · One-Time Lock)</label>
      <input type="file" id="ku-gg-photo-input" accept="image/*" class="ku-gg-input" style="padding:7px;background:#fff;color:#0f172a;">
      <div id="ku-gg-photo-preview-wrap" style="margin-top:8px;"></div>

      <label style="display:flex;align-items:flex-start;gap:8px;margin-top:12px;font-size:0.78rem;color:#334155;cursor:pointer;">
        <input type="checkbox" id="ku-gg-confirm" style="margin-top:2px;">
        <span>I understand this is a <strong>one-time free lock</strong> — once locked, my message &amp; photo become read-only inside my Profile until <strong>1 Jan 2028</strong>.</span>
      </label>

      <button type="button" id="ku-gg-lock-btn" class="ku-gg-btn-lock">Lock Golden Box Once (Free)</button>
    `;

    const ta = document.getElementById("ku-gg-comment");
    const cc = document.getElementById("ku-gg-chars");
    if(ta && cc) ta.addEventListener("input", ()=>cc.textContent = String(ta.value.length));

    const fi = document.getElementById("ku-gg-photo-input");
    const pw = document.getElementById("ku-gg-photo-preview-wrap");
    if(fi && pw){
      fi.addEventListener("change", ()=>{
        const file = fi.files && fi.files[0];
        if(!file) return;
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
            pendingPhotoData = c.toDataURL("image/jpeg", 0.78);
            pw.innerHTML = `<div style="position:relative;"><img src="${pendingPhotoData}" alt="Preview" class="ku-gg-photo-frame"><button type="button" id="ku-gg-rm-photo" style="position:absolute;top:8px;right:8px;background:#fff;color:#0f172a;border:1px solid #d97706;border-radius:999px;padding:3px 10px;font-size:0.72rem;font-weight:700;cursor:pointer;">Remove</button></div>`;
            const rm = document.getElementById("ku-gg-rm-photo");
            if(rm) rm.addEventListener("click", ()=>{ pendingPhotoData=""; fi.value=""; pw.innerHTML=""; });
          };
          img.src = String(reader.result || "");
        };
        reader.readAsDataURL(file);
      });
    }

    const lockBtn = document.getElementById("ku-gg-lock-btn");
    if(lockBtn){
      lockBtn.addEventListener("click", ()=>{
        const msg = (ta ? ta.value : "").trim();
        const payRef = "GB-" + Math.random().toString(36).slice(2,7).toUpperCase();
        const chk = document.getElementById("ku-gg-confirm");
        if(!msg){ alert("Please write your Golden Box message first!"); return; }
        if(!chk || !chk.checked){ alert("Please confirm the one-time lock checkbox."); return; }

        saveGuard({
          comment: msg,
          photo: pendingPhotoData || "",
          payRef,
          amount: 0,
          locked: true,
          lockedAt: new Date().toISOString(),
          unlockAt: "2028-01-01T00:00:00+05:30"
        });
        renderModalBody();
        renderProfileShowcase();
        if(typeof showToast === "function") showToast("Golden Box locked once in your Profile until 1 Jan 2028!");
      });
    }
  }

  window.openGoldenGuard = function(){
    const m = document.getElementById("ku-gg-modal");
    if(!m) return;
    renderModalBody();
    m.classList.add("open");
  };

  function checkGoodbye(){
    if(Date.now() >= END_MS && !localStorage.getItem(BYE_KEY)){
      const b = document.getElementById("ku-gg-bye-banner");
      if(b) b.classList.add("show");
    }
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    renderProfileShowcase();
    checkGoodbye();

    const closeBtn = document.getElementById("ku-gg-close");
    const modal = document.getElementById("ku-gg-modal");
    if(closeBtn && modal) closeBtn.addEventListener("click", ()=>modal.classList.remove("open"));
    if(modal) modal.addEventListener("click", e=>{ if(e.target === modal) modal.classList.remove("open"); });

    const svcBtn = document.getElementById("svc-open-gg-btn");
    if(svcBtn) svcBtn.addEventListener("click", ()=>window.openGoldenGuard());

    const nyBtn = document.getElementById("ku-ny-gg-btn");
    if(nyBtn) nyBtn.addEventListener("click", ()=>{
      const ov = document.getElementById("ku-ny-overlay");
      if(ov) ov.classList.remove("open");
      window.openGoldenGuard();
    });

    const byeClose = document.getElementById("ku-gg-bye-close");
    const byeBanner = document.getElementById("ku-gg-bye-banner");
    if(byeClose && byeBanner) byeClose.addEventListener("click", ()=>{
      byeBanner.classList.remove("show");
      try { localStorage.setItem(BYE_KEY, "1"); } catch(e){}
    });

    let wasActive = isWindowActive();
    setInterval(()=>{
      const nowActive = isWindowActive();
      if(!wasActive && nowActive){
        wasActive = true;
        renderProfileShowcase();
        const modal = document.getElementById("ku-gg-modal");
        if(modal && modal.classList.contains("open")) renderModalBody();
      }
      const openCd = document.getElementById("ku-gg-open-cd");
      if(openCd && !nowActive){
        openCd.textContent = "Opens in: " + formatCountdown(START_MS);
      }
      const cd = document.getElementById("ku-gg-prof-cd");
      const g = getGuard();
      if(cd && g && g.locked && Date.now() < UNLOCK_MS){
        cd.textContent = "Unlocks on 1 Jan 2028 in: " + formatCountdown(UNLOCK_MS);
      }
      checkGoodbye();
    }, 1000);
  });
})();
