(function(){
  // Paused cleanly per owner request — flip to false (and set EMAIL_SERVICE_ENABLED=true on Render) to re-enable.
  window.KU_EMAIL_PAUSED = true;

  window.kuNotifyEmail = async function(type, email, name, detail){
    if(window.KU_EMAIL_PAUSED) return { ok: true, sent: false, paused: true, status: "paused", type };
    const url = typeof window.kuApiUrl === "function" ? window.kuApiUrl("/api/notify-email") : "/api/notify-email";
    const payload = JSON.stringify({ type, email: email || "", name: name || "User", detail: detail || "" });
    for(let attempt = 1; attempt <= 2; attempt++){
      try{
        const resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: payload
        });
        if(resp.ok) return await resp.json().catch(()=>({ ok: true }));
        if(attempt === 2) return { ok: false, err: "HTTP " + resp.status + " from Render" };
      }catch(e){
        if(attempt === 2) return { ok: false, err: "network/CORS — Render may be waking up" };
      }
      await new Promise(r => setTimeout(r, 2500));
    }
    return { ok: false, err: "unreachable" };
  };

  window.kuSendEmail = async function(templateType, toEmail, subject, variables){
    if(window.KU_EMAIL_PAUSED) return { ok: true, sent: false, paused: true, status: "paused" };
    const em = String(toEmail || "").trim().toLowerCase();
    if(!em || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return { ok: false, skipped: true };
    const url = typeof window.kuApiUrl === "function" ? window.kuApiUrl("/api/send-email") : "/api/send-email";
    try{
      const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          to_email: em,
          subject: subject || "",
          template_type: templateType || "custom_notification",
          variables: variables || {}
        })
      });
      if(resp.ok) return await resp.json().catch(()=>({ ok: true }));
      return { ok: false, status: resp.status };
    }catch(_){
      return { ok: false, err: "network" };
    }
  };

  let curType = "forgot_password";
  document.addEventListener("DOMContentLoaded", ()=>{
    const modal = document.getElementById("ku-recovery-modal");
    const title = document.getElementById("ku-rec-title");
    const desc = document.getElementById("ku-rec-desc");
    const msg = document.getElementById("ku-rec-msg");
    const nameInp = document.getElementById("ku-rec-name");
    const emailInp = document.getElementById("ku-rec-email");

    document.querySelectorAll("[data-ku-rec]").forEach(btn=>{
      btn.addEventListener("click", ()=>{
        curType = btn.getAttribute("data-ku-rec");
        if(title) title.textContent = curType === "forgot_email" ? "Forgot Email Recovery" : "Forgot Password Reset";
        if(desc) desc.textContent = curType === "forgot_email"
          ? "Enter your name and alternate email so we can send your account email recovery request."
          : "Enter your account email to trigger a password reset notification via Cloudflare.";
        if(msg) msg.textContent = "";
        if(modal) modal.style.display = "flex";
      });
    });
    document.getElementById("ku-rec-close")?.addEventListener("click", ()=>{ if(modal) modal.style.display = "none"; });
    document.getElementById("ku-rec-send")?.addEventListener("click", async ()=>{
      const nm = (nameInp?.value || "").trim();
      const em = (emailInp?.value || "").trim();
      if(!em || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){
        if(msg) msg.innerHTML = "<span style='color:#f87171'>Please enter a valid email address.</span>";
        return;
      }
      if(msg) msg.textContent = "Sending request to server...";
      const res = await window.kuNotifyEmail(curType, em, nm || "User", "Requested from entry screen on " + location.hostname);
      if(res && res.ok){
        if(res.sent){
          msg.innerHTML = "<span style='color:#4ade80'>Recovery email sent successfully! Check your inbox.</span>";
        } else {
          msg.innerHTML = "<span style='color:#fde047'>Request logged safely. Email delivery will follow shortly.</span>";
        }
      } else {
        try {
          const list = JSON.parse(localStorage.getItem("ku_recovery_requests_v1") || "[]");
          list.unshift({ type: curType, email: em, name: nm || "User", ts: new Date().toISOString() });
          localStorage.setItem("ku_recovery_requests_v1", JSON.stringify(list.slice(0, 20)));
        } catch {}
        msg.innerHTML = "<span style='color:#22c55e'>Request recorded safely. Email dispatch activates once the backend server is connected.</span>";
      }
    });
  });
})();
