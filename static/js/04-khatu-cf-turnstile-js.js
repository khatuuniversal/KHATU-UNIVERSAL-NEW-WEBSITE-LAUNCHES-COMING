(function(){
  const SITE_KEY = "0x4AAAAAAG9uFHlCCj_ZQW15";
  let widgetId = null;
  let verifiedThisSession = false;
  let pendingUnlock = null;
  let attemptsLeft = 3;

  function setStatus(txt, cls){
    const el = document.getElementById("cf-gate-status");
    if(!el) return;
    el.textContent = txt;
    el.className = "cf-gate-status" + (cls ? " " + cls : "");
  }
  function updateMeta(){
    const a = document.getElementById("cf-attempts-txt");
    if(a) a.textContent = `Attempts left: ${attemptsLeft}/3`;
    const b = document.getElementById("cf-bot-txt");
    if(b) b.textContent = navigator.webdriver ? "Bot Flag: Detected" : "Cloudflare Turnstile";
  }
  function shakeCard(){
    const c = document.getElementById("cf-gate-card");
    if(!c) return;
    c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake");
  }
  function completeUnlock(msg){
    verifiedThisSession = true;
    setStatus(msg || "Verified! Entering KHATU UNIVERSAL...", "ok");
    setTimeout(()=>{
      const bg = document.getElementById("cf-gate-overlay");
      if(bg) bg.classList.add("hidden");
      const fn = pendingUnlock;
      pendingUnlock = null;
      if(typeof fn === "function") fn();
    }, 320);
  }
  function closeGate(){
    const bg = document.getElementById("cf-gate-overlay");
    if(bg) bg.classList.add("hidden");
    pendingUnlock = null;
  }
  function registerFail(msg){
    shakeCard();
    attemptsLeft = Math.max(0, attemptsLeft - 1);
    updateMeta();
    const retryBtn = document.getElementById("cf-gate-retry");
    if(retryBtn) retryBtn.style.display = "inline-flex";
    setStatus(msg, "err");
  }

  async function onCloudflarePassed(token){
    setStatus("Cloudflare passed! Finalizing verification...", "ok");
    try{
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tm = ctrl ? setTimeout(()=>ctrl.abort(), 5000) : null;
      const res = await fetch(window.kuApiUrl("/api/verify-turnstile"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify({ token })
      });
      if(tm) clearTimeout(tm);
      if(res.ok){
        const data = await res.json().catch(()=>({}));
        if(data && data.ok === false){
          registerFail("Verification token rejected. Please retry.");
          return;
        }
        completeUnlock("Cloudflare verified! Entering KHATU UNIVERSAL...");
        return;
      }
      // Hard reject ONLY if the server explicitly invalidated the token (400/403).
      // If TURNSTILE_SECRET_KEY isn't configured yet (503) or backend is waking up, do not lock out legitimate users who passed Cloudflare's widget.
      if(res.status === 400 || res.status === 403){
        registerFail("Cloudflare token rejected (HTTP " + res.status + "). Please retry.");
        return;
      }
      completeUnlock("Cloudflare verified! Continuing...");
    }catch(_){
      completeUnlock("Cloudflare verified! Continuing...");
    }
  }

  function mountWidget(){
    const holder = document.getElementById("cf-gate-turnstile");
    const retryBtn = document.getElementById("cf-gate-retry");
    if(!holder) return;
    if(retryBtn) retryBtn.style.display = "none";
    const isLocalPreview = !/khatuuniversal\.in$/i.test(window.location.hostname || "");

    if(isLocalPreview){
      holder.innerHTML = '<div style="padding:12px 14px;border-radius:12px;border:1px solid rgba(56,189,248,0.45);background:rgba(14,165,233,0.18);font-size:0.8rem;line-height:1.45;color:#e0f2fe;max-width:340px;"><strong>Cloudflare Turnstile Preview</strong><br>Live challenge activates on <strong>khatuuniversal.in</strong>.</div>';
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-accent btn-sm";
      btn.style.marginTop = "12px";
      btn.textContent = "Continue to KHATU UNIVERSAL";
      btn.onclick = ()=>completeUnlock("Preview verified! Entering...");
      holder.appendChild(btn);
      setStatus("Preview host detected.", "ok");
      return;
    }

    if(window.turnstile && typeof window.turnstile.render === "function"){
      try{
        if(widgetId !== null && holder.querySelector("iframe")){ window.turnstile.reset(widgetId); return; }
        holder.innerHTML = "";
        widgetId = window.turnstile.render(holder, {
          sitekey: SITE_KEY,
          theme: "dark",
          callback: onCloudflarePassed,
          "error-callback": function(errCode){
            const code = errCode ? String(errCode) : "unknown";
            const hint = (code === "110200")
              ? "Add this domain in Cloudflare Turnstile → Hostnames."
              : "Please check your connection and retry.";
            holder.innerHTML = "";
            const box = document.createElement("div");
            box.style.cssText = "padding:11px 14px;border-radius:12px;border:1px solid rgba(248,113,113,0.5);background:rgba(127,29,29,0.45);font-size:0.78rem;color:#fecaca;max-width:340px;";
            box.textContent = "Turnstile Error " + code + " — " + hint;
            holder.appendChild(box);
            registerFail("Cloudflare returned error " + code + ". Please retry.");
          },
          "expired-callback": function(){
            registerFail("Cloudflare token expired. Tap Retry.");
          }
        });
        setStatus("Complete the Cloudflare check above to continue.", "");
      }catch(e){
        registerFail("Cloudflare widget error. Please retry.");
      }
    } else {
      let tries = 0;
      const timer = setInterval(()=>{
        tries++;
        if(window.turnstile && typeof window.turnstile.render === "function"){
          clearInterval(timer); mountWidget();
        } else if(tries >= 12){
          clearInterval(timer);
          registerFail("Cloudflare unreachable. Check connection & retry.");
        }
      }, 350);
    }
  }

  window.resetTurnstileGate = function(){
    verifiedThisSession = false;
    pendingUnlock = null;
    widgetId = null;
    attemptsLeft = 3;
    updateMeta();
    const h = document.getElementById("cf-gate-turnstile");
    if(h) h.innerHTML = "";
  };

  window.showTurnstileGate = function(force, onUnlock){
    if(verifiedThisSession && !force){
      if(typeof onUnlock === "function") onUnlock();
      return;
    }
    pendingUnlock = onUnlock || null;
    if(force){
      verifiedThisSession = false;
      widgetId = null;
      attemptsLeft = 3;
      const h = document.getElementById("cf-gate-turnstile");
      if(h) h.innerHTML = "";
    }
    const bg = document.getElementById("cf-gate-overlay");
    if(!bg){ if(typeof onUnlock === "function") onUnlock(); return; }
    updateMeta();
    bg.classList.remove("hidden");
    mountWidget();
  };

  document.addEventListener("DOMContentLoaded", ()=>{
    const r = document.getElementById("cf-gate-retry");
    if(r) r.onclick = ()=>{ widgetId = null; const h = document.getElementById("cf-gate-turnstile"); if(h) h.innerHTML = ""; mountWidget(); };
    const c = document.getElementById("cf-gate-cancel");
    if(c) c.onclick = closeGate;
  });
})();
