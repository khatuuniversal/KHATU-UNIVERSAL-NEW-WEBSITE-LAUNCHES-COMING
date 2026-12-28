(function(){
  const WA_PENDING_KEY = "ku_wa_pending_join_v1";
  const WA_JOINED_KEY = "ku_wa_joined_v1";
  const NUDGE_INTERVAL_MS = 60000; // Every 1 minute for Guest / Skip users

  function isGuestSession(){
    const shell = document.getElementById("app-shell");
    // Don't pop up while user is still on the login page
    if(!shell || shell.classList.contains("hidden")) return false;
    try {
      if(typeof window.getKuAccountKey === "function"){
        const k = String(window.getKuAccountKey() || "guest").trim().toLowerCase();
        return !k || k === "guest";
      }
    } catch(e){}
    return true;
  }

  function showGuestNudge(){
    if(!isGuestSession()) return;
    const m = document.getElementById("ku-guest-nudge-modal");
    if(m) m.classList.add("open");
  }
  function hideGuestNudge(){
    document.getElementById("ku-guest-nudge-modal")?.classList.remove("open");
  }

  document.addEventListener("DOMContentLoaded", function(){
    // 1-minute recurring Sign in with Google reminder for Guest / Skip sessions
    setInterval(showGuestNudge, NUDGE_INTERVAL_MS);

    document.getElementById("ku-nudge-go-login")?.addEventListener("click", function(){
      hideGuestNudge();
      const entryBtn = document.getElementById("btn-signout") || document.getElementById("logout-btn") || document.querySelector("[data-action=signout]");
      if(entryBtn){ entryBtn.click(); } else { window.location.reload(); }
    });
    document.getElementById("ku-nudge-dismiss")?.addEventListener("click", hideGuestNudge);
    document.getElementById("ku-guest-nudge-modal")?.addEventListener("click", function(e){
      if(e.target === this) hideGuestNudge();
    });
  });
})();
