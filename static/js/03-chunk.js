const GOOGLE_CLIENT_ID = "898918999674-56765ppo3jh2njtsmnav671tn8hd2br8.apps.googleusercontent.com";

    (function setupManifest() {
      try {
        const iconUrl = document.querySelector('link[rel="icon"]').getAttribute("href");
        const manifest = { name:"KHATU UNIVERSAL", short_name:"KHATU", start_url:"./#home", display:"standalone", background_color:"#020308", theme_color:"#05070d", icons:[{src:iconUrl,sizes:"192x192",type:"image/jpeg"}] };
        document.getElementById("pwa-manifest").setAttribute("href", URL.createObjectURL(new Blob([JSON.stringify(manifest)], {type:"application/manifest+json"})));
      } catch {}
    })();

    /* Silent Chrome installability hook (no visible Install UI buttons) */
    let deferredPrompt = null;
    window.addEventListener("beforeinstallprompt", (e) => {
      deferredPrompt = e;
    });

/* Persistent Lab + Instant Profile Store */
    const STORE_KEY = "khatu_universal_lab_v1";
    const PROF_KEY = "khatu_universal_profile_v1";
    function loadJSON(k, fb) { try { return JSON.parse(localStorage.getItem(k)) || fb; } catch { return fb; } }
    function getKuAccountKey() {
      try {
        if (state && state.user && state.user.email) return String(state.user.email).trim().toLowerCase();
        if (state && state.user && state.user.name) return "user:" + String(state.user.name).trim().toLowerCase().replace(/\s+/g, "_");
      } catch {}
      return "guest";
    }
    window.getKuAccountKey = getKuAccountKey;
    const _kuSyncTimers = {};
    function kuSyncWorkspaceKey(k, valStr) {
      if (!k || k === "ku_agent_keys_v1") return;
      if (typeof state === "undefined" || state.authMode !== "google") return;
      clearTimeout(_kuSyncTimers[k]);
      _kuSyncTimers[k] = setTimeout(() => {
        fetch(window.kuApiUrl("/api/workspace"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ accountKey: getKuAccountKey(), dataKey: String(k), dataValue: String(valStr || "") })
        }).catch(() => {});
      }, 450);
    }
    window.kuSyncWorkspaceKey = kuSyncWorkspaceKey;
    function saveJSON(k, v) {
      const s = JSON.stringify(v);
      try { localStorage.setItem(k, s); } catch {}
      kuSyncWorkspaceKey(k, s);
    }

    const PLAN_KEY = "khatu_universal_plans_v1";
    const planMap = loadJSON(PLAN_KEY, {});
    const store = loadJSON(STORE_KEY, { runs:0, saved:[] });
    function currentAccountKey() {
      if (state.authMode === "google" && state.user && state.user.email) {
        return "g:" + String(state.user.email).trim().toLowerCase();
      }
      if (state.authMode === "guest") return "guest";
      return "skipped";
    }
    function isFreeTierActive() {
      return Boolean(planMap[currentAccountKey()]);
    }
    const savedProfile = loadJSON(PROF_KEY, null);
    const state = { page:"home", authMode:null, user:null, role:"Visitor", joined:"Today", gsiInit:false };

    function showToast(m) { const t=document.getElementById("toast"); t.textContent=m; t.classList.remove("hidden"); clearTimeout(t._t); t._t=setTimeout(()=>t.classList.add("hidden"),2800); }

    /* Security Hardening Helpers: Safe HTTPS URL validator + Client-Side WAF Guard + Rate Limiter + Zero-eval Math Parser */
    function khatuIsAttackPayload(raw) {
      const s = String(raw || "");
      return /(<\s*\/?\s*(script|iframe|object|embed|svg|img)\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|on(?:error|load|click|mouseover|focus|submit)\s*=|\bunion\s+all?\s+select\b|\bunion\s+select\b|\bdrop\s+table\b|\binsert\s+into\b|\bdelete\s+from\b|(?:'|")\s*or\s*(?:'|")?\d+(?:'|")?\s*=\s*(?:'|")?\d+|\.\.[\/\\]|\/etc\/passwd|win\.ini)/i.test(s);
    }
    const _khatuRateBuckets = Object.create(null);
    function khatuAllowAction(bucket, maxCount, windowMs) {
      const now = Date.now();
      const arr = (_khatuRateBuckets[bucket] || []).filter(t => now - t < windowMs);
      if (arr.length >= maxCount) {
        _khatuRateBuckets[bucket] = arr;
        return false;
      }
      arr.push(now);
      _khatuRateBuckets[bucket] = arr;
      return true;
    }
    function safeHttpsUrl(raw) {
      try {
        const u = new URL(String(raw || ""), window.location.href);
        return u.protocol === "https:" ? u.href : "#";
      } catch { return "#"; }
    }
    function safeCalc(expr) {
      const s = String(expr || "").replace(/\s+/g, "").slice(0, 80);
      if (!/^[0-9+\-*/().]+$/.test(s)) return NaN;
      let i = 0;
      function parseExpr() {
        let v = parseTerm();
        while (s[i] === "+" || s[i] === "-") {
          const op = s[i++]; const r = parseTerm();
          v = op === "+" ? v + r : v - r;
        }
        return v;
      }
      function parseTerm() {
        let v = parseFactor();
        while (s[i] === "*" || s[i] === "/") {
          const op = s[i++]; const r = parseFactor();
          v = op === "*" ? v * r : (r === 0 ? NaN : v / r);
        }
        return v;
      }
      function parseFactor() {
        if (s[i] === "+") { i++; return parseFactor(); }
        if (s[i] === "-") { i++; return -parseFactor(); }
        if (s[i] === "(") {
          i++; const v = parseExpr();
          if (s[i] !== ")") return NaN;
          i++; return v;
        }
        const m = s.slice(i).match(/^\d+(?:\.\d+)?/);
        if (!m) return NaN;
        i += m[0].length;
        return parseFloat(m[0]);
      }
      const res = parseExpr();
      return i === s.length ? res : NaN;
    }

    function escapeHtml(s) { return String(s||"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m])); }

    function activeDisplayName() {
      if (state.authMode === "google" && state.user) return state.user.displayName || state.user.name || "Account";
      if (state.authMode === "guest") return (state.user && state.user.displayName) || "Guest";
      return "Sign in skipped";
    }

    function syncAccountUI() {
      const planLabel = isFreeTierActive() ? "Free Tier (Active)" : "Not Activated";
      const dName = activeDisplayName();

      const ln=document.getElementById("lab-acct-name"), lp=document.getElementById("lab-acct-plan"), lr=document.getElementById("lab-stat-runs"), ls=document.getElementById("lab-stat-saved");
      if(ln) ln.textContent=dName; if(lp){lp.textContent=planLabel;lp.classList.toggle("plan-active",isFreeTierActive());} if(lr) lr.textContent=String(store.runs); if(ls) ls.textContent=String(store.saved.length);
      const h1=document.getElementById("btn-activate-free-header"), h2=document.getElementById("btn-activate-free-tier"), pf=document.getElementById("prof-activate-free");
      const btnText = isFreeTierActive() ? "Free Tier Active" : "Activate Free Tier";
      if(h1) h1.textContent=btnText; if(h2) h2.textContent=btnText; if(pf) pf.textContent=btnText;

      /* Dedicated Profile Page Sync */
      const pName = document.getElementById("prof-display-name");
      const pEmail = document.getElementById("prof-email");
      const pBadge = document.getElementById("prof-mode-badge");
      const pAvatar = document.getElementById("prof-avatar-box");
      const pPlan = document.getElementById("prof-plan-text");
      const pRuns = document.getElementById("prof-runs");
      const pSaved = document.getElementById("prof-saved");
      const pJoined = document.getElementById("prof-joined");
      const pInput = document.getElementById("prof-custom-name");

      if (pName) pName.textContent = dName;
      if (pEmail) pEmail.textContent = state.authMode === "google" && state.user && state.user.email ? state.user.email : (state.authMode === "guest" ? "Guest session (no email linked)" : "Sign in skipped");
      if (pBadge) pBadge.textContent = state.authMode === "google" ? "Google Verified" : state.authMode === "guest" ? "Guest Mode" : "Skipped";
      if (pPlan) pPlan.textContent = planLabel;
      if (pRuns) pRuns.textContent = String(store.runs);
      if (pSaved) pSaved.textContent = String(store.saved.length);
      if (pJoined) pJoined.textContent = state.joined || "Today";
      if (pInput && document.activeElement !== pInput) pInput.value = state.authMode === "skipped" ? "" : dName;
      if (pAvatar) {
        if (state.authMode === "google" && state.user && state.user.picture) {
          pAvatar.innerHTML = `<img src="${escapeHtml(safeHttpsUrl(state.user.picture))}" alt="" style="width:100%;height:100%;border-radius:20px;object-fit:cover;">`;
        } else {
          pAvatar.textContent = state.authMode === "guest" ? "G" : dName.charAt(0).toUpperCase();
        }
      }
      document.querySelectorAll(".role-pill").forEach(b => b.classList.toggle("active", b.getAttribute("data-role") === state.role));
    }

    function activateFreeTier() {
      if (state.authMode === "skipped") {
        showToast("Please Sign in first to activate Free Tier.");
        return;
      }
      const key = currentAccountKey();
      planMap[key] = true;
      saveJSON(PLAN_KEY, planMap);
      syncAccountUI();
      renderAuthSlot();
      showToast("Study Lab Free Tier activated for this account!");
      if (typeof kuApiPost === "function") kuApiPost("/api/profile", { accountKey: key, email: (state.user && state.user.email) || "", displayName: activeDisplayName(), role: state.role, freeTier: true });
    }
    document.getElementById("btn-activate-free-header").addEventListener("click", activateFreeTier);
    document.getElementById("btn-activate-free-tier").addEventListener("click", activateFreeTier);
    document.getElementById("prof-activate-free").addEventListener("click", activateFreeTier);

    document.querySelectorAll(".role-pill").forEach(btn => btn.addEventListener("click", () => {
      state.role = btn.getAttribute("data-role");
      syncAccountUI();
    }));

    document.getElementById("prof-save-btn").addEventListener("click", () => {
      const val = document.getElementById("prof-custom-name").value.trim();
      if (state.authMode !== "skipped") {
        if (!state.user) state.user = {};
        if (val) state.user.displayName = val;
        saveJSON(PROF_KEY, { authMode: state.authMode, user: state.user, role: state.role, joined: state.joined });
      }
      syncAccountUI(); renderAuthSlot();
      const st = document.getElementById("prof-save-status");
      st.textContent = "Profile updated!"; st.classList.remove("hidden");
      setTimeout(() => st.classList.add("hidden"), 2500);
    });
    document.getElementById("prof-open-notebook").addEventListener("click", () => {
      goToPage("lab");
      document.querySelector('[data-labtab="notebook"]').click();
    });
    document.getElementById("prof-signout-btn").addEventListener("click", returnToEntry);

    const PAGE_TITLES = {
      home: "KHATU UNIVERSAL OFFICIAL WEBSITE",
      search: "Search / KHATU UNIVERSAL OFFICIAL WEBSITE",
      services: "Services / KHATU UNIVERSAL OFFICIAL WEBSITE",
      tools: "Daily Tools / KHATU UNIVERSAL OFFICIAL WEBSITE",
      lab: "Study Lab / KHATU UNIVERSAL OFFICIAL WEBSITE",
      coder: "Coding Agent / KHATU UNIVERSAL OFFICIAL WEBSITE",
      runner: "Code Run / KHATU UNIVERSAL OFFICIAL WEBSITE",
      profile: "Profile / KHATU UNIVERSAL OFFICIAL WEBSITE",
      process: "FAQ & Process / KHATU UNIVERSAL OFFICIAL WEBSITE",
      faq: "FAQ & Process / KHATU UNIVERSAL OFFICIAL WEBSITE",
      store: "KHATU STORE — Official Apps / KHATU UNIVERSAL",
      appstudio: "Mobile App Studio / KHATU UNIVERSAL",
      contact: "Support & Contact / KHATU UNIVERSAL OFFICIAL WEBSITE"
    };
    function goToPage(page, fromHash) {
      if (page === "process") page = "faq";
      const scrollToSwHub = (page === "software-hub" || page === "ku-software-hub-mount");
      if (scrollToSwHub) page = "services";
      const valid=["home","search","store","appstudio","profile","services","tools","lab","coder","runner","faq","contact"];
      const target=valid.includes(page)?page:"home"; state.page=target;
      document.title = PAGE_TITLES[target] || "KHATU UNIVERSAL OFFICIAL WEBSITE";
      if (typeof closeAllDotMenus === "function") closeAllDotMenus();
      const activeDomId = target === "appstudio" ? "page-mobile-studio" : ("page-" + target);
      document.querySelectorAll(".page-view").forEach(s=>s.classList.toggle("active",s.id===activeDomId));
      document.querySelectorAll("[data-go]").forEach(el=>{ if(el.classList.contains("nav-link")) el.classList.toggle("active",el.getAttribute("data-go")===target); });
      document.getElementById("mobile-drawer").classList.remove("open");
      if(!fromHash && window.location.hash!=="#"+target) history.pushState(null,"","#"+target);
      if (scrollToSwHub) {
        setTimeout(() => document.getElementById("ku-software-hub-mount")?.scrollIntoView({ behavior: "smooth", block: "start" }), 90);
      } else {
        window.scrollTo({top:0,behavior:"smooth"});
      }
      syncAccountUI();
    }
    window.goToPage = goToPage;
    window.openSoftwareHub = function() {
      const es = document.getElementById("entry-screen");
      const sh = document.getElementById("app-shell");
      if (es) es.classList.add("hidden");
      if (sh) sh.classList.remove("hidden");
      const fab = document.getElementById("ai-fab");
      if (fab) fab.classList.remove("hidden");
      goToPage("services");
      setTimeout(() => document.getElementById("ku-software-hub-mount")?.scrollIntoView({ behavior: "smooth", block: "start" }), 90);
    };
    window.addEventListener("hashchange", () => {
      const h = (window.location.hash || "#home").slice(1);
      goToPage(h, true);
    });

    function renderAuthSlot() {
      const slot=document.getElementById("auth-slot"); if(!slot) return;
      const planText=isFreeTierActive()?"Study Lab: Free Tier (Active)":"Study Lab: Free Tier Available";
      const statsText=`${store.runs} runs · ${store.saved.length} saved`;
      if (state.authMode==="google"&&state.user) {
        const n=escapeHtml(activeDisplayName()), e=escapeHtml(state.user.email||"");
        const av=state.user.picture?`<img class="profile-avatar" src="${escapeHtml(safeHttpsUrl(state.user.picture))}" alt="${n}">`:`<span class="profile-avatar">${n.charAt(0).toUpperCase()}</span>`;
        slot.innerHTML=`<button type="button" id="profile-toggle" class="profile-chip" title="${n}" aria-label="${n} — Open profile menu">${av}<span class="profile-label">${n}</span></button><div id="profile-menu" class="profile-menu hidden"><div class="pm-head"><div class="pm-name">${n}</div>${e?`<div class="pm-sub">${e}</div>`:""}</div><div class="pm-plan-box"><strong>${planText}</strong><span>${statsText}</span></div><button type="button" class="pm-btn" id="pm-open-prof">View Profile</button><button type="button" class="pm-btn" id="pm-open-lab">Study Lab</button><button type="button" class="pm-btn" id="pm-logout">Sign out</button></div>`;
      } else if (state.authMode==="guest") {
        const n=escapeHtml(activeDisplayName());
        slot.innerHTML=`<button type="button" id="profile-toggle" class="profile-chip" title="${n}" aria-label="${n} — Open profile menu"><span class="profile-avatar">G</span><span class="profile-label">${n}</span></button><div id="profile-menu" class="profile-menu hidden"><div class="pm-head"><div class="pm-name">${n}</div></div><div class="pm-plan-box"><strong>${planText}</strong><span>${statsText}</span></div><button type="button" class="pm-btn" id="pm-open-prof">View Profile</button><button type="button" class="pm-btn" id="pm-open-lab">Study Lab</button><button type="button" class="pm-btn" id="pm-switch">Go to Sign In</button></div>`;
      } else {
        slot.innerHTML=`<button type="button" id="skipped-signin-btn" class="skipped-btn" title="Sign in skipped — click to sign in">Sign in</button>`;
      }
      const tg=document.getElementById("profile-toggle"), mn=document.getElementById("profile-menu");
      if(tg&&mn) tg.addEventListener("click",e=>{e.stopPropagation();mn.classList.toggle("hidden");});
      const op=document.getElementById("pm-open-prof"); if(op) op.addEventListener("click",()=>{mn.classList.add("hidden");goToPage("profile");});
      const ol=document.getElementById("pm-open-lab"); if(ol) ol.addEventListener("click",()=>{mn.classList.add("hidden");goToPage("lab");});
      const lo=document.getElementById("pm-logout"); if(lo) lo.addEventListener("click",returnToEntry);
      const sw=document.getElementById("pm-switch"); if(sw) sw.addEventListener("click",returnToEntry);
      const sk=document.getElementById("skipped-signin-btn"); if(sk) sk.addEventListener("click",returnToEntry);
    }
    document.addEventListener("click",()=>{const m=document.getElementById("profile-menu");if(m)m.classList.add("hidden");});

    function enterApp(mode, user=null, autoProfile=false, skipTurnstile=false) {
      const unlockNow = () => {
        state.authMode=mode; state.user=user;
        const joinedDate = new Date().toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" });
        if (mode === "google" && user) {
          state.joined = (savedProfile && savedProfile.user && savedProfile.user.email === user.email && savedProfile.joined) ? savedProfile.joined : joinedDate;
          state.role = (savedProfile && savedProfile.user && savedProfile.user.email === user.email && savedProfile.role) ? savedProfile.role : "Developer";
          saveJSON(PROF_KEY, { authMode:"google", user, role:state.role, joined:state.joined, ts:Date.now() });
        } else if (mode === "guest") {
          const guestUser = user || { displayName: "Guest" };
          state.user = guestUser;
          state.joined = (savedProfile && savedProfile.joined) ? savedProfile.joined : joinedDate;
          state.role = (savedProfile && savedProfile.role) ? savedProfile.role : "Guest";
          saveJSON(PROF_KEY, { authMode:"guest", user:guestUser, role:state.role, joined:state.joined, ts:Date.now() });
        } else if (mode === "skipped") {
          saveJSON(PROF_KEY, { authMode:"skipped", user:null, role:"Visitor", joined:joinedDate, ts:Date.now() });
        }
        localStorage.removeItem("ku_explicit_logout_v1");
        document.documentElement.classList.add("ku-has-session");
        document.getElementById("entry-screen").classList.add("hidden");
        document.getElementById("app-shell").classList.remove("hidden");
        if (mode === "google" && user && user.email && !skipTurnstile) {
          const _em = (state && state.user && state.user.email) ? state.user.email : "";
          const _nm = (state && state.user && (state.user.displayName || state.user.name)) ? (state.user.displayName || state.user.name) : "Creator";
          try {
            const _wk = "ku_welcome_sent_" + _em.toLowerCase();
            if (_em && !localStorage.getItem(_wk) && typeof window.kuSendEmail === "function") {
              window.kuSendEmail("welcome", _em, "", { name: _nm }).then((res) => {
                try { if (res && res.sent) localStorage.setItem(_wk, "1"); } catch {}
              }).catch(() => {});
            }
          } catch {}
        }
        if (mode === "google" && user && user.email) {
          try {
            const ret = sessionStorage.getItem("ku_return_after_google");
            if (ret && /^\/(pro|universe|services)(\/.*|#.*|\?.*)?$/i.test(ret)) {
              sessionStorage.removeItem("ku_return_after_google");
              setTimeout(() => { window.location.href = ret; }, 200);
              return;
            }
          } catch {}
        }
        document.getElementById("ai-fab").classList.remove("hidden");
        renderAuthSlot();
        if (autoProfile) { goToPage("profile"); showToast("Profile created & ready!"); }
        else { goToPage((window.location.hash||"").replace("#","")||"home"); }
      };
      const needsCfCheck = !skipTurnstile && (mode === "guest" || mode === "google");
      if (needsCfCheck && typeof window.showTurnstileGate === "function") window.showTurnstileGate(true, unlockNow);
      else unlockNow();
    }
    function returnToEntry() {
      state.authMode=null; state.user=null;
      try {
        localStorage.removeItem(PROF_KEY);
        localStorage.setItem("ku_explicit_logout_v1", "1");
      } catch {}
      document.documentElement.classList.remove("ku-has-session");
      try {
        if (window.google && window.google.accounts && window.google.accounts.id) {
          window.google.accounts.id.disableAutoSelect();
          if (typeof window.google.accounts.id.cancel === "function") window.google.accounts.id.cancel();
        }
      } catch {}
      document.getElementById("app-shell").classList.add("hidden");
      document.getElementById("ai-fab").classList.add("hidden");
      document.getElementById("ai-panel").classList.add("hidden");
      if (typeof window.stopScienceLabOnLogout === "function") window.stopScienceLabOnLogout();
      document.getElementById("entry-screen").classList.remove("hidden");
      try { if (typeof window.kuApiUrl === "function" && /^https?:$/i.test(window.location.protocol)) { fetch(window.kuApiUrl("/api/auth/logout"), { method: "POST", credentials: "include" }).catch(()=>{}); } } catch {}
      if (typeof window.resetTurnstileGate === "function") window.resetTurnstileGate();
    }

    function decodeJwt(s){try{const p=String(s||"").split(".")[1];return p?JSON.parse(decodeURIComponent(atob(p.replace(/-/g,"+").replace(/_/g,"/")).split("").map(c=>"%"+("00"+c.charCodeAt(0).toString(16)).slice(-2)).join(""))):null;}catch{return null;}}
    function initGsi(){
      if(state.gsiInit) return true;
      if(!window.google||!window.google.accounts||!window.google.accounts.id) return false;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        auto_select: false,
        cancel_on_tap_outside: true,
        use_fedcm_for_prompt: false,
        callback: async r=>{
          const cred=r&&r.credential;
          if(!cred) return;
          try { localStorage.removeItem("ku_explicit_logout_v1"); } catch {}
          if (typeof showToast === "function") showToast("Signing in with Google...");
          try{
            if(typeof window.kuApiUrl==="function"&&/^https?:$/i.test(window.location.protocol)){
              const ctrl=typeof AbortController!=="undefined"?new AbortController():null;
              const tm=ctrl?setTimeout(()=>ctrl.abort(),1500):null;
              const authRes=await fetch(window.kuApiUrl("/api/auth/google"),{method:"POST",headers:{"Content-Type":"application/json"},credentials:"include",signal:ctrl?ctrl.signal:undefined,body:JSON.stringify({credential:cred})});
              if(tm) clearTimeout(tm);
              if(authRes.ok){
                const d=await authRes.json();
                if(d&&d.ok&&d.user){
                  enterApp("google",{name:d.user.displayName||"Account",displayName:d.user.displayName||"Account",email:d.user.email||"",picture:d.user.picture||""},true);
                  return;
                }
              } else if(authRes.status===401){
                if(typeof showToast==="function") showToast("Google sign-in verification failed.");
                return;
              }
            }
          }catch(_){}
          const p=decodeJwt(cred);
          if(p){
            enterApp("google",{name:p.name||p.given_name||"Account",displayName:p.name||p.given_name||"Account",email:p.email||"",picture:p.picture||""},true);
          }
        }
      });
      try { window.google.accounts.id.disableAutoSelect(); } catch {}
      state.gsiInit=true;
      return true;
    }
    document.getElementById("entry-google-btn").addEventListener("click",()=>{
      if(initGsi()&&window.location.protocol.startsWith("http")){
        try { window.google.accounts.id.disableAutoSelect(); } catch {}
        window.google.accounts.id.prompt();
      } else {
        showToast("Live Google Sign-In works once hosted on khatuuniversal.in");
      }
    });

    // Immediate session restore on refresh (prevents login screen flash & auto-logout for Google, Guest, and Skipped sessions)
    function kuRestoreSavedSession(){
      let explicitlyLoggedOut = false;
      try { explicitlyLoggedOut = localStorage.getItem("ku_explicit_logout_v1") === "1"; } catch {}
      if (explicitlyLoggedOut) {
        document.documentElement.classList.remove("ku-has-session");
        return false;
      }
      const latest = loadJSON(PROF_KEY, savedProfile);
      if (latest && latest.authMode === "google" && latest.user) {
        state.role = latest.role || "Developer";
        state.joined = latest.joined || "Today";
        enterApp("google", latest.user, false, true);
        return true;
      }
      if (latest && latest.authMode === "guest") {
        state.role = latest.role || "Guest";
        state.joined = latest.joined || "Today";
        enterApp("guest", latest.user || { displayName: "Guest" }, false, true);
        return true;
      }
      if (latest && latest.authMode === "skipped") {
        enterApp("skipped", null, false, true);
        return true;
      }
      return false;
    }
    const __kuRestored = kuRestoreSavedSession();
    // Handle ?signin=google redirect from Pro Vault: take non-Google users directly to Google Sign-In
    let __kuForceGoogleSignIn = false;
    try {
      const __sp = new URLSearchParams(window.location.search || "");
      __kuForceGoogleSignIn = __sp.get("signin") === "google";
    } catch {}
    if (__kuForceGoogleSignIn) {
      if (state.authMode === "google" && state.user && state.user.email) {
        try {
          const ret = sessionStorage.getItem("ku_return_after_google");
          if (ret && /^\/(pro|universe|services)(\/.*|#.*|\?.*)?$/i.test(ret)) {
            sessionStorage.removeItem("ku_return_after_google");
            window.location.replace(ret);
          }
        } catch {}
      } else {
        returnToEntry();
        setTimeout(() => {
          const gBtn = document.getElementById("entry-google-btn");
          if (gBtn) {
            gBtn.scrollIntoView({ behavior: "smooth", block: "center" });
            gBtn.focus();
            gBtn.style.boxShadow = "0 0 0 4px rgba(0,229,255,0.45), 0 10px 28px rgba(0,229,255,0.35)";
          }
          if (typeof showToast === "function") showToast("Please click Sign in with Google to continue to checkout.");
        }, 250);
      }
    }
    // Silent server cookie check ONLY if user did not explicitly sign out (prevents unwanted auto-login!)
    let __kuLoggedOutFlag = false;
    try { __kuLoggedOutFlag = localStorage.getItem("ku_explicit_logout_v1") === "1"; } catch {}
    if (!__kuRestored && !__kuLoggedOutFlag && typeof window.kuApiUrl === "function" && /^https?:$/i.test(window.location.protocol)) {
      fetch(window.kuApiUrl("/api/auth/me"), { credentials: "include" })
        .then(r => r.ok ? r.json() : null)
        .then(d => {
          if (d && d.authenticated && d.user && !state.authMode) {
            enterApp("google", {
              name: d.user.displayName || d.user.name || "Account",
              displayName: d.user.displayName || d.user.name || "Account",
              email: d.user.email || "",
              picture: d.user.picture || ""
            }, false, true);
          }
        }).catch(()=>{});
    }
    window.addEventListener("load",()=>{
      setTimeout(()=>{if(initGsi()&&window.location.protocol.startsWith("http")){const slot=document.getElementById("gsi-entry-slot");if(slot)window.google.accounts.id.renderButton(slot,{type:"standard",theme:"outline",size:"large",shape:"pill",width:264,text:"continue_with"});}},900);
    });

    document.getElementById("prof-switch-gmail-btn")?.addEventListener("click", () => {
      returnToEntry();
      showToast("Signed out — select any Gmail account to sign in.");
    });
    document.getElementById("prof-clear-cache-btn")?.addEventListener("click", () => {
      try { localStorage.removeItem("ku_agent_keys_v1"); localStorage.removeItem("ku_api_base_url"); } catch {}
      if (typeof showToast === "function") showToast("Local browser cache cleared safely.");
    });
    document.getElementById("entry-guest-btn").addEventListener("click",()=>enterApp("guest",{displayName:"Guest"},false));
    document.getElementById("entry-skip-btn").addEventListener("click",()=>enterApp("skipped",null,false));

    document.querySelectorAll("[data-go]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();goToPage(el.getAttribute("data-go"));}));
    document.querySelectorAll("[data-open-software-hub]").forEach(el=>el.addEventListener("click",e=>{e.preventDefault();if(typeof window.openSoftwareHub==="function")window.openSoftwareHub();}));
    try{const _swH=(window.location.hash||"").replace("#","");if(!__kuForceGoogleSignIn&&(_swH==="software-hub"||_swH==="ku-software-hub-mount")&&typeof window.openSoftwareHub==="function")window.openSoftwareHub();}catch(_){}
    document.getElementById("menu-toggle").addEventListener("click",()=>document.getElementById("mobile-drawer").classList.toggle("open"));
    document.querySelectorAll(".faq-q").forEach(b=>b.addEventListener("click",()=>b.closest(".faq-item").classList.toggle("open")));
    /* Hidden recipient email (never shown in UI, headers, or preview) */
    let _cfLastSend = 0;
    const _K_DEST = "a2hhdHV1bml2ZXJzYWxAZ21haWwuY29t";
    function showTrainMailSuccess(tid, elapsedSec) {
      const pop = document.getElementById("ku-train-popup");
      if (!pop) return showToast("Mail sent! Ticket #" + tid);
      const tEl = document.getElementById("ku-train-title");
      const sEl = document.getElementById("ku-train-sub");
      if (tEl) tEl.textContent = "Successfully Mail Sent!";
      if (sEl) sEl.textContent = `Ticket #${tid} · Delivered in ${elapsedSec}s`;
      pop.classList.remove("show");
      void pop.offsetWidth;
      pop.classList.add("show");
      clearTimeout(pop._timer);
      pop._timer = setTimeout(() => pop.classList.remove("show"), 3600);
    }
    document.getElementById("contact-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (Date.now() - _cfLastSend < 4000) return showToast("Please wait a few seconds before sending again.");
      _cfLastSend = Date.now();
      const t0 = Date.now();
      const n = document.getElementById("cf-name").value.trim().slice(0, 80);
      const em = document.getElementById("cf-email").value.trim();
      const tp = document.getElementById("cf-topic").value;
      const ms = document.getElementById("cf-msg").value.trim();
      const st = document.getElementById("form-status");
      const btn = e.target.querySelector('button[type="submit"]');
      const dest = atob(_K_DEST);
      const tid = "KU-" + String(Date.now()).slice(-6);
      const mailtoHref = "mailto:" + dest + "?subject=" + encodeURIComponent("KHATU UNIVERSAL · " + tp) + "&body=" + encodeURIComponent("Ticket: #" + tid + "\nName: " + n + "\nEmail: " + em + "\n\n" + ms);
      if (typeof khatuIsAttackPayload === "function" && (khatuIsAttackPayload(n) || khatuIsAttackPayload(ms))) {
        st.textContent = "Unsafe text detected. Please remove script/HTML tags and retry.";
        st.classList.remove("hidden");
        return;
      }
      btn.disabled = true;
      st.textContent = "Sending fast (up to 5s)...";
      st.classList.remove("hidden");
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
      try {
        const res = await fetch("https://formsubmit.co/ajax/" + encodeURIComponent(dest), {
          method: "POST",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          signal: ctrl ? ctrl.signal : undefined,
          body: JSON.stringify({
            name: n, email: em, topic: tp, ticket: tid, message: ms,
            _captcha: "false",
            _subject: "KHATU UNIVERSAL · " + tp + " (#" + tid + ")",
            _autoresponse: "Thank you for contacting KHATU UNIVERSAL! Ticket #" + tid + " received for " + tp + ".",
            _template: "table"
          })
        });
        const data = await res.json().catch(() => ({}));
        const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
        const msgStr = String((data && data.message) || "");
        if (res.ok && (data.success === true || data.success === "true")) {
          saveSupportTicket({ id: tid, name: n, topic: tp, msg: ms, status: "Sent", note: `Delivered successfully in ${elapsed}s.`, createdAt: new Date().toLocaleString("en-IN") });
          st.textContent = `Done! Ticket #${tid} sent in ${elapsed}s.`;
          showTrainMailSuccess(tid, elapsed);
          e.target.reset();
        } else if (/activat/i.test(msgStr)) {
          saveSupportTicket({ id: tid, name: n, topic: tp, msg: ms, status: "Pending Activation", note: "FormSubmit needs one-time activation click in your Gmail Inbox/Spam before delivering mails.", createdAt: new Date().toLocaleString("en-IN") });
          st.textContent = `One-time FormSubmit activation required! Open your inbox/Spam and click "Activate Form", then retry. Ticket #${tid} saved.`;
          showToast("Check inbox once to activate FormSubmit!");
        } else {
          throw new Error(msgStr || "Send failed");
        }
      } catch (err) {
        const isTimeout = err && err.name === "AbortError";
        saveSupportTicket({ id: tid, name: n, topic: tp, msg: ms, status: isTimeout ? "Timeout (>5s)" : "Not Delivered", note: isTimeout ? "Mail server took longer than 5s. Try again or use Open Mail App." : "Direct send failed or blocked. Use Open Mail App or verify HTTPS/activation.", createdAt: new Date().toLocaleString("en-IN") });
        st.textContent = isTimeout
          ? `Server took longer than 5s (Ticket #${tid}). Tap below to send instantly via your mail app.`
          : `Direct send blocked right now (Ticket #${tid}). Opening your mail app...`;
        const link = document.createElement("a");
        link.href = mailtoHref;
        link.className = "btn btn-ghost btn-sm";
        link.style.cssText = "margin-left:8px;display:inline-flex;";
        link.textContent = "Open Mail App →";
        st.appendChild(link);
        if (!isTimeout) showToast("Check HTTPS hosting / FormSubmit activation.");
      } finally {
        if (timer) clearTimeout(timer);
        btn.disabled = false;
      }
    });

    function updateEstimator(){const b=parseInt(document.getElementById("est-type").value,10),s=parseInt(document.getElementById("est-scope").value,10),a=parseInt(document.getElementById("est-ai").value,10),mn=b+s+a;document.getElementById("est-weeks").textContent=`${mn} – ${mn+(s>=4?3:2)} Weeks`;document.getElementById("est-note").textContent=a>0?"Includes AI & QA":"Design, build & QA";}
    ["est-type","est-scope","est-ai"].forEach(id=>document.getElementById(id).addEventListener("change",updateEstimator)); updateEstimator();

    /* Search / Command Palette (supports Ctrl+K / Cmd+K & ESC) */
    const SEARCH_INDEX=[
      {title:"Golden Box (Free Comment Vault)",desc:"Write a permanent New Year comment & photo, locked in your Profile until 1 Jan 2028",page:"profile",action:"golden-guard",badge:"Free Vault",tags:"golden box comment free vault vault lock time capsule photo new year 2027 2028 wish profile memory"},
      {title:"Your Profile",desc:"Display name, Google status, Golden Box showcase, security score & stats",page:"profile",badge:"Profile",tags:"profile account identity security shield golden box cache stats google guest"},
      {title:"KHATU Coding Agent",desc:"Build, edit & run HTML/CSS/JS websites and apps live with AI chat & preview",page:"home",action:"coding-agent",badge:"AI Agent",tags:"coding agent ai chat build code edit website app html css js claude chatgpt gemini"},
      {title:"Khatu Study Lab",desc:"Chemical reactions, Free Tier & Saved Notebook",page:"lab",badge:"Lab",tags:"study lab chemistry reaction experiment burner timer plan notebook"},
      {title:"Services",desc:"Mobile apps, web platforms, AI Support, Study Lab & Golden Box",page:"services",badge:"Services",tags:"services hub golden box ecommerce mobile app web ai tools"},
      {title:"Daily & Worker Tools",desc:"Item counter, daily wage & OT calculator, bulk calc & notes",page:"tools",badge:"Tools",tags:"tools worker daily wage calculator tally counter bricks bags notes"},
      {title:"Smart Tally Counter",desc:"Count bricks, bags, stock & daily work units",page:"tools",badge:"Counter",tags:"tally counter count bricks bags stock units"},
      {title:"Daily Wage Calculator",desc:"Days × rate + overtime − advance",page:"tools",badge:"Calc",tags:"wage salary overtime advance calculator labour"},
      {title:"E-Commerce Sector",desc:"Dedicated shopping sector (Coming Soon)",page:"services",scroll:"svc-ecommerce",badge:"Soon",tags:"ecommerce shop shopping cart buy order sector"},
      {title:"Mobile App Development Studio",desc:"Live Android phone preview + Kotlin, AndroidManifest, Flutter & PWA code generator",page:"appstudio",badge:"Live",tags:"mobile android ios app apk kotlin flutter pwa studio development"},
      {title:"Timeline Estimator",desc:"Estimate project delivery weeks",page:"services",badge:"Tool",tags:"estimator timeline project weeks cost"},
      {title:"FAQ & Process",desc:"4-step build workflow + common questions & answers",page:"faq",badge:"FAQ & Process",tags:"faq process workflow steps build launch help questions answers support"},
      {title:"Saved Notebook (Study Lab)",desc:"Write, edit, search, export custom study notes & saved reactions",page:"lab",badge:"Notebook",tags:"notebook save notes study lab chemistry observation export markdown"},
      {title:"Google NotebookLM",desc:"Link your NotebookLM URL & export Study Lab notes as .md sources",page:"lab",badge:"Google AI",tags:"notebooklm google ai study notes audio overview source connect"},
      {title:"Google Gemini App",desc:"Quick-launch Gemini App, copy notes, or link your favorite Gem URL",page:"lab",badge:"Google AI",tags:"gemini google ai app gem connect api key notes"},
      {title:"Khatu Search",desc:"Search live world knowledge & site tools",page:"search",badge:"Search",tags:"search web engine world find lookup"},
      {title:"Customer Support & Contact",desc:"Send a direct message, quick topics, WhatsApp & ticket tracker",page:"contact",badge:"Support",tags:"contact support email message ticket help whatsapp customer"}
    ];
    const sm=document.getElementById("search-modal"),si=document.getElementById("global-search-input"),sr=document.getElementById("search-results");
    function kuHi(txt, terms){
      let out = escapeHtml(txt);
      terms.forEach(term=>{
        if(term.length < 2) return;
        const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        out = out.replace(new RegExp("(" + safe + ")", "ig"), '<mark style="background:rgba(253,224,71,0.55);color:#0f172a;border-radius:3px;padding:0 2px;">$1</mark>');
      });
      return out;
    }
    function openSearch(){sm.classList.remove("hidden");si.value="";renderSearch("");setTimeout(()=>si.focus(),50);}
    function renderSearch(q){
      const raw=(q||"").trim().toLowerCase();
      const terms=raw.split(/\s+/).filter(Boolean);
      const scored=SEARCH_INDEX.map(item=>{
        if(!terms.length) return {item,score:1};
        const titleL=item.title.toLowerCase(), descL=item.desc.toLowerCase(), tagsL=(item.tags||"").toLowerCase(), badgeL=item.badge.toLowerCase();
        let score=0;
        for(const term of terms){
          if(titleL === term) score += 20;
          else if(titleL.startsWith(term)) score += 14;
          else if(titleL.includes(term)) score += 10;
          if(badgeL.includes(term)) score += 6;
          if(tagsL.includes(term)) score += 5;
          if(descL.includes(term)) score += 3;
        }
        return {item,score};
      }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
      const head = terms.length ? `<div style="padding:4px 10px 6px;font-size:0.72rem;font-weight:700;opacity:0.72;">${scored.length} match${scored.length===1?"":"es"} found</div>` : "";
      sr.innerHTML=head+(scored.length?scored.map((x,idx)=>{
        const it=x.item;
        return `<button type="button" class="sr-item" data-sr-idx="${idx}" data-sr="${it.page}"><div><strong>${kuHi(it.title,terms)}</strong><span>${kuHi(it.desc,terms)}</span></div><span class="sr-badge">${escapeHtml(it.badge)}</span></button>`;
      }).join(""):`<div style="padding:1rem;text-align:center;color:var(--ink-sub);font-size:0.84rem;">No matches found. Try searching <em>Golden Box</em>, <em>Coding Agent</em>, <em>Lab</em>, or <em>Wage</em>.</div>`);
      sr.querySelectorAll("[data-sr-idx]").forEach(b=>b.addEventListener("click",()=>{
        const entry = scored[Number(b.getAttribute("data-sr-idx"))].item;
        sm.classList.add("hidden");
        if(entry.action === "golden-guard" && typeof window.openGoldenGuard === "function"){
          goToPage("profile");
          window.openGoldenGuard();
          return;
        }
        if(entry.action === "coding-agent" && typeof window.openUnifiedAgent === "function"){
          window.openUnifiedAgent("chat");
          return;
        }
        goToPage(entry.page);
        if(entry.scroll){
          setTimeout(()=>{ const el=document.getElementById(entry.scroll); if(el) el.scrollIntoView({behavior:"smooth",block:"center"}); }, 180);
        }
      }));
    }
    document.getElementById("open-search-btn").addEventListener("click",()=>{ if(typeof goToPage==="function") goToPage("search"); setTimeout(()=>{ document.getElementById("khatu-search-input")?.focus(); }, 160); });
    document.getElementById("close-search-btn").addEventListener("click",()=>sm.classList.add("hidden"));
    sm.addEventListener("click",e=>{if(e.target===sm)sm.classList.add("hidden");}); si.addEventListener("input",()=>renderSearch(si.value));
    document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();if(!document.getElementById("app-shell").classList.contains("hidden"))openSearch();}if(e.key==="Escape"){sm.classList.add("hidden");aiPanel.classList.add("hidden");closeAllDotMenus();}});

    const aiFab=document.getElementById("ai-fab"),aiPanel=document.getElementById("ai-panel"),aiMsgs=document.getElementById("ai-messages");
    aiFab.addEventListener("click",()=>aiPanel.classList.toggle("hidden"));
    document.getElementById("ai-close").addEventListener("click",()=>aiPanel.classList.add("hidden"));
    function addAiMsg(t, w, actions) {
      const d = document.createElement("div");
      d.className = "ai-msg " + w;
      const pText = document.createElement("div");
      pText.textContent = t;
      d.appendChild(pText);
      if (w === "bot" && Array.isArray(actions) && actions.length) {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;";
        actions.forEach(a => {
          if (a.href) {
            const link = document.createElement("a");
            link.href = safeHttpsUrl(a.href);
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className = "btn btn-accent btn-sm";
            link.style.cssText = "padding:4px 10px;font-size:0.74rem;text-decoration:none;";
            link.textContent = a.label;
            row.appendChild(link);
          } else if (typeof a.onClick === "function") {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "btn btn-ghost btn-sm";
            btn.style.cssText = "padding:4px 10px;font-size:0.74rem;";
            btn.textContent = a.label;
            btn.addEventListener("click", a.onClick);
            row.appendChild(btn);
          }
        });
        d.appendChild(row);
      }
      aiMsgs.appendChild(d);
      aiMsgs.scrollTop = aiMsgs.scrollHeight;
    }
    function _aiHaversineKm(c1, c2) {
      const R = 6371, dLat = (c2[0]-c1[0])*Math.PI/180, dLon = (c2[1]-c1[1])*Math.PI/180;
      const a = Math.sin(dLat/2)**2 + Math.cos(c1[0]*Math.PI/180)*Math.cos(c2[0]*Math.PI/180)*Math.sin(dLon/2)**2;
      return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    }
    function getAiReply(raw) {
      const text = String(raw || "").trim();
      const q = text.toLowerCase();
      if (!q) return { text: "Ask me anything — distances, maps, Study Lab, coding, or general questions." };

      // Safety guard inside chat too
      if (typeof khatuIsAttackPayload === "function" && khatuIsAttackPayload(text)) {
        return { text: "This input looked unsafe, so it was not processed." };
      }

      // 1. Greetings
      if (/^(hi|hello|hey|namaste|hlo|hii|नमस्ते|हेलो|हाय)[!.,\s]*$/i.test(text)) {
        return { text: "Hello! I am the KHATU UNIVERSAL assistant. Ask me about cities, math, Study Lab, coding, or website features." };
      }

      // 2. Two-place Route / Distance directly inside Chat (e.g., "प्रयागराज से अयोध्या कितना है")
      const distMatch = text.match(/(.+?)\s+(?:to|se|से)\s+(.+?)(?:\s+(?:distance|kitna|kitni|doori|दूरी|कितना|कितनी|दूर|है|hai|km|की))?\s*\??$/i);
      if (distMatch) {
        const oRaw = distMatch[1].replace(/^(?:distance\s+from|from|find|search|route\s+from|सर्च\s+करो|बताओ|कि|इसमें)\s*/i, "").trim();
        const dRaw = distMatch[2].replace(/\s*(?:की\s*दूरी|दूरी|कितना\s*दूर|कितना\s*है|कितना|कितनी\s*दूर|कितनी\s*है|कितनी|दूर\s*है|दूर|distance|kitna\s*hai|kitni\s*hai|kitna|kitni|km|है|hai).*$/i, "").trim();
        if (oRaw.length >= 2 && dRaw.length >= 2 && oRaw.length <= 45 && dRaw.length <= 45) {
          const gDir = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(oRaw)}&destination=${encodeURIComponent(dRaw)}&travelmode=driving`;
          const c1 = (typeof KUS_PLACES === "object") && KUS_PLACES[oRaw.toLowerCase()];
          const c2 = (typeof KUS_PLACES === "object") && KUS_PLACES[dRaw.toLowerCase()];
          if (c1 && c2) {
            const roadKm = Math.round(_aiHaversineKm(c1, c2) * 1.26);
            const hrs = Math.floor(roadKm / 55), mins = Math.round(((roadKm / 55) - hrs) * 60);
            return {
              text: `${oRaw} → ${dRaw}: लगभग ${roadKm.toLocaleString("en-IN")} किमी (सड़क मार्ग का अनुमानित समय: ${hrs} घंटे ${mins} मिनट)। सटीक लाइव रूट देखने के लिए नीचे Google Maps खोलें:`,
              actions: [
                { label: "Open Google Maps →", href: gDir },
                { label: "Full Route in KUS", onClick: () => { goToPage("search"); if (typeof runKhatuSearch === "function") { const inp = document.getElementById("kus-search-input") || document.getElementById("se-input"); if (inp) inp.value = text; runKhatuSearch(text); } aiPanel.classList.add("hidden"); } }
              ]
            };
          }
          return {
            text: `${oRaw} → ${dRaw} का लाइव रास्ता और सटीक दूरी सीधे Google Maps पर देखें:`,
            actions: [{ label: "Open Google Maps →", href: gDir }]
          };
        }
      }

      // 3. Single Location / "Where is ..." / Map query directly inside Chat (e.g., "जम्मू कश्मीर कहां है")
      const isLocAsk = /\b(where is|location|map|maps|direction|temple|mandir|city|state)\b|कहां है|कहाँ है|किधर है|मैप|नक्शा|लोकेशन|मंदिर/i.test(text);
      const matchedPlace = (typeof KUS_PLACES === "object") ? Object.keys(KUS_PLACES).find(pk => pk.length >= 3 && q.includes(pk)) : null;
      if (isLocAsk || matchedPlace) {
        const cleanP = matchedPlace ? matchedPlace : text.replace(/\b(where is|location of|google map|map of|maps|in india|tell me)\b|कहां है|कहाँ है|किधर है|मैप|नक्शा|लोकेशन|बताओ/gi, "").trim();
        const placeLabel = cleanP || text;
        const gPlace = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeLabel)}`;
        const gDir = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(placeLabel)}`;
        return {
          text: `${placeLabel} की सटीक लोकेशन, फ़ोटो और रास्ता आप सीधे Google Maps पर देख सकते हैं:`,
          actions: [
            { label: "Open Google Maps →", href: gPlace },
            { label: "Get Directions", href: gDir }
          ]
        };
      }

      // 4. Instant Math inside Chat
      if (/^[0-9+\-*/().\s]+$/.test(text) && /[+\-*/]/.test(text) && typeof safeCalc === "function") {
        const val = safeCalc(text);
        if (isFinite(val)) return { text: `Answer: ${text} = ${val}` };
      }

      // 5. Direct Knowledge Base match (51 India + Science + Tech + Daily topics)
      if (typeof SE_KB !== "undefined" && Array.isArray(SE_KB)) {
        const hit = SE_KB.find(it => it.keys.some(k => q.includes(k.toLowerCase())));
        if (hit) {
          const acts = [{ label: "More in KUS Search →", onClick: () => { goToPage("search"); if (typeof runKhatuSearch === "function") { const inp = document.getElementById("kus-search-input") || document.getElementById("se-input"); if (inp) inp.value = text; runKhatuSearch(text); } aiPanel.classList.add("hidden"); } }];
          if (hit.go) acts.unshift({ label: "Open Page", onClick: () => { goToPage(hit.go); aiPanel.classList.add("hidden"); } });
          return { text: `${hit.title}: ${hit.body}`, actions: acts };
        }
      }

      // 6. Website Sections (NO auto Free Tier activation!)
      if (q.includes("free") || q.includes("tier") || q.includes("plan")) {
        goToPage("lab");
        const statusTxt = isFreeTierActive()
          ? "Study Lab Free Tier is already active on this account."
          : "मैंने Study Lab खोल दिया है। अगर आप Free Tier लेना चाहते हैं, तो खुद 'Activate Free Tier' बटन पर क्लिक करें (यह अपने-आप चालू नहीं होता)।";
        return { text: statusTxt };
      }
      if (q.includes("molar") || q.includes("weight") || q.includes("mass")) {
        goToPage("lab");
        const tb = document.querySelector('[data-labtab="molar"]'); if (tb) tb.click();
        return { text: "Opened the Study Lab Molar Mass Calculator!" };
      }
      if (q.includes("ph") || q.includes("acid") || q.includes("base")) {
        goToPage("lab");
        const tb = document.querySelector('[data-labtab="phguide"]'); if (tb) tb.click();
        return { text: "Study Lab का Interactive pH Scale (0–14) खोल दिया है!" };
      }
      if (q.includes("tool") || q.includes("count") || q.includes("wage") || q.includes("tally") || q.includes("note")) {
        goToPage("tools");
        return { text: "Opened Daily & Worker Tools!" };
      }
      if (q.includes("prof") || q.includes("account")) {
        goToPage("profile");
        return { text: "आपका Profile पेज खोल दिया गया है!" };
      }
      if (q.includes("lab") || q.includes("chem")) {
        goToPage("lab");
        return { text: "Opened Khatu Study Lab!" };
      }
      if (q.includes("bug") || q.includes("error") || q.includes("contact") || q.includes("mail")) {
        goToPage("contact");
        return { text: "Opened the Support & Contact form — please send your message there." };
      }

      // 7. Mobile-friendly smart fallback (NO Ctrl+K!)
      return {
        text: `"${text}" के लिए पूरा लाइव जवाब, इमेज और वेब लिंक देखने के लिए नीचे एक टैप में KUS Search खोलें:`,
        actions: [
          { label: "Search in KUS →", onClick: () => { goToPage("search"); if (typeof runKhatuSearch === "function") { const inp = document.getElementById("kus-search-input") || document.getElementById("se-input"); if (inp) inp.value = text; runKhatuSearch(text); } aiPanel.classList.add("hidden"); } },
          { label: "Open Study Lab", onClick: () => { goToPage("lab"); aiPanel.classList.add("hidden"); } }
        ]
      };
    }
    function handleAiSend(v) {
      addAiMsg(v, "user");
      setTimeout(() => {
        const res = getAiReply(v);
        if (typeof res === "string") addAiMsg(res, "bot");
        else addAiMsg(res.text, "bot", res.actions);
      }, 200);
    }
    document.getElementById("ai-form").addEventListener("submit", e => {
      e.preventDefault();
      const inp = document.getElementById("ai-input"), v = inp.value.trim();
      if (!v) return;
      inp.value = "";
      handleAiSend(v);
    });
    document.querySelectorAll(".ai-chip").forEach(c => c.addEventListener("click", () => handleAiSend(c.getAttribute("data-ask"))));

    /* Study Lab Engine */
    const REAGENTS=[
      {id:"h2o",name:"Water",formula:"H₂O",color:"#bae6fd",ph:7.0},{id:"nahco3",name:"Baking Soda",formula:"NaHCO₃",color:"#f8fafc",ph:8.4},
      {id:"ch3cooh",name:"Vinegar",formula:"CH₃COOH",color:"#fef3c7",ph:2.8},{id:"hcl",name:"Hydrochloric Acid",formula:"HCl",color:"#fca5a5",ph:1.2},
      {id:"naoh",name:"Sodium Hydroxide",formula:"NaOH",color:"#d8b4fe",ph:13.0},{id:"cuso4",name:"Copper Sulfate",formula:"CuSO₄",color:"#0284c7",ph:4.8},
      {id:"fe",name:"Iron Filings",formula:"Fe",color:"#64748b",ph:7.0},{id:"zn",name:"Zinc Granules",formula:"Zn",color:"#94a3b8",ph:7.0},
      {id:"agno3",name:"Silver Nitrate",formula:"AgNO₃",color:"#e2e8f0",ph:6.5},{id:"nacl",name:"Table Salt",formula:"NaCl",color:"#ffffff",ph:7.0},
      {id:"caco3",name:"Chalk Powder",formula:"CaCO₃",color:"#f1f5f9",ph:9.2},{id:"i2",name:"Iodine Sol.",formula:"I₂",color:"#b45309",ph:6.2},
      {id:"starch",name:"Starch Sol.",formula:"Starch",color:"#f5f5f4",ph:7.0},{id:"phph",name:"Phenolphthalein",formula:"C₂₀H₁₄O₄",color:"#fbcfe8",ph:7.0},
      {id:"h2o2",name:"Hydrogen Peroxide",formula:"H₂O₂",color:"#e0f2fe",ph:6.2},{id:"kmno4",name:"Pot. Permanganate",formula:"KMnO₄",color:"#9333ea",ph:7.0},{id:"nh3",name:"Ammonia Sol.",formula:"NH₃",color:"#cffafe",ph:11.2},{id:"h2so4",name:"Sulfuric Acid",formula:"H₂SO₄",color:"#fecaca",ph:0.8}
    ];
    const REACTIONS=[
      {req:["nahco3","ch3cooh"],type:"Gas Evolution",eq:"NaHCO₃ + CH₃COOH → CH₃COONa + H₂O + CO₂↑",desc:"Vigorous CO₂ fizzing; slightly cools down.",color:"rgba(232,244,255,0.72)",bubbles:24,tempDelta:-4.2,ph:6.8,precip:0},
      {req:["zn","hcl"],type:"Single Displacement",eq:"Zn + 2HCl → ZnCl₂ + H₂↑",desc:"Rapid hydrogen gas bubbles—classic pop test!",color:"rgba(220,240,255,0.62)",bubbles:28,tempDelta:9.2,ph:3.4,precip:8,precipColor:"#64748b",steam:true},
      {req:["zn","cuso4"],type:"Redox Displacement",eq:"Zn + CuSO₄ → ZnSO₄ + Cu↓",desc:"Blue solution fades as copper metal deposits.",color:"rgba(186,230,253,0.46)",bubbles:2,tempDelta:6.5,ph:5.5,precip:18,precipColor:"#b45309"},
      {req:["caco3","hcl"],type:"Acid–Carbonate",eq:"CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑",desc:"Strong CO₂ effervescence from chalk powder.",color:"rgba(236,248,255,0.68)",bubbles:26,tempDelta:3.5,ph:5.5,precip:6,precipColor:"#f1f5f9"},
      {req:["hcl","naoh"],type:"Neutralization",eq:"HCl + NaOH → NaCl + H₂O + Heat",desc:"Strong acid & base neutralize, releasing heat.",color:"rgba(219,234,254,0.52)",bubbles:5,tempDelta:11.5,ph:7.0,steam:true},
      {req:["cuso4","fe"],type:"Redox Displacement",eq:"CuSO₄ + Fe → FeSO₄ + Cu↓",desc:"Turns pale green while copper deposits below.",color:"rgba(52,211,153,0.62)",bubbles:3,tempDelta:4.8,ph:5.2,precip:16,precipColor:"#b45309"},
      {req:["cuso4","naoh"],type:"Precipitation",eq:"CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄",desc:"Thick blue precipitate settles down.",color:"rgba(37,99,235,0.55)",bubbles:2,tempDelta:2.0,ph:9.8,precip:22,precipColor:"#1d4ed8"},
      {req:["agno3","nacl"],type:"Precipitation",eq:"AgNO₃ + NaCl → AgCl↓ + NaNO₃",desc:"Instant white curdy AgCl precipitate.",color:"rgba(226,232,240,0.72)",bubbles:0,tempDelta:0.5,ph:6.9,precip:22,precipColor:"#fff"},
      {req:["i2","starch"],type:"Indicator Test",eq:"I₂ + Starch → Blue–Black Complex",desc:"Iodine turns dramatic deep blue-black.",color:"rgba(17,24,62,0.92)",bubbles:0,tempDelta:0,ph:6.6,precip:0},
      {req:["phph","naoh"],type:"pH Indicator",eq:"Phenolphthalein + OH⁻ → Bright Pink",desc:"Turns vivid magenta-pink in alkaline solution.",color:"rgba(236,72,153,0.80)",bubbles:0,tempDelta:0.2,ph:12.6,precip:0},
      {req:["phph","naoh","hcl"],type:"Reverse Titration",eq:"Pink Basic + HCl → Colorless",desc:"Acid neutralizes base; pink fades clear.",color:"rgba(224,242,254,0.45)",bubbles:4,tempDelta:8.0,ph:7.0,precip:0},
      {req:["cuso4","h2o"],type:"Aqueous Solution",eq:"CuSO₄ + H₂O → Cu²⁺ + SO₄²⁻",desc:"Dissolves into sapphire-blue solution.",color:"rgba(2,132,199,0.76)",bubbles:0,tempDelta:0.8,ph:4.8,precip:0},
      {req:["nacl","h2o"],type:"Dissolution",eq:"NaCl + H₂O → Na⁺ + Cl⁻",desc:"Forms clear saline solution.",color:"rgba(186,230,253,0.48)",bubbles:0,tempDelta:-0.4,ph:7.0,precip:0},
      {req:["h2o2","kmno4"],type:"Rapid Decomposition",eq:"2H₂O₂ + KMnO₄ → O₂↑ + MnO₂↓ + Heat",desc:"Dramatic oxygen gas burst & dark manganese precipitate.",color:"rgba(88,28,135,0.68)",bubbles:30,tempDelta:12.0,ph:7.4,precip:14,precipColor:"#451a03",steam:true},
      {req:["nh3","hcl"],type:"Salt Formation",eq:"NH₃ + HCl → NH₄Cl (white fumes)",desc:"Dense white ammonium chloride mist forms immediately.",color:"rgba(241,245,249,0.78)",bubbles:6,tempDelta:7.5,ph:5.2,steam:true},
      {req:["nh3","cuso4"],type:"Complex Ion",eq:"CuSO₄ + 4NH₃ → [Cu(NH₃)₄]²⁺",desc:"Turns deep royal-blue tetraammine copper complex!",color:"rgba(29,78,216,0.88)",bubbles:0,tempDelta:2.4,ph:10.4,precip:0},
      {req:["h2so4","nahco3"],type:"Gas Evolution",eq:"H₂SO₄ + 2NaHCO₃ → Na₂SO₄ + 2H₂O + 2CO₂↑",desc:"Very fast CO₂ effervescence with mild warming.",color:"rgba(226,232,240,0.74)",bubbles:28,tempDelta:4.5,ph:6.2},
      {req:["h2so4","zn"],type:"Displacement",eq:"Zn + H₂SO₄ → ZnSO₄ + H₂↑",desc:"Strong hydrogen bubbling and exothermic heat.",color:"rgba(203,213,225,0.58)",bubbles:26,tempDelta:10.5,ph:2.8,steam:true},
      {req:["h2so4","naoh"],type:"Neutralization",eq:"H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O + Heat",desc:"Fast exothermic acid-base neutralization.",color:"rgba(219,234,254,0.52)",bubbles:4,tempDelta:13.0,ph:7.0,steam:true}
    ];
    const labState={items:[],burner:false,temp:25,ph:7,lastEq:null};
    function logLab(t,m){const l=document.getElementById("lab-log"),d=document.createElement("div");d.className="log-entry";d.innerHTML=`<strong>${escapeHtml(t)}:</strong> ${escapeHtml(m)}`;l.prepend(d);}
    function setBubbles(n){const l=document.getElementById("bubble-layer");l.innerHTML="";for(let i=0;i<n;i++){const b=document.createElement("div");b.className="bubble";const s=4+Math.random()*6;b.style.width=s+"px";b.style.height=s+"px";b.style.left=(6+Math.random()*88)+"%";b.style.animationDuration=(0.7+Math.random()*1.1)+"s";b.style.animationDelay=(Math.random()*1.2)+"s";l.appendChild(b);}}
    function setSteam(on){const l=document.getElementById("steam-layer");l.innerHTML="";if(!on)return;for(let i=0;i<7;i++){const p=document.createElement("div");p.className="steam-puff";p.style.left=(10+Math.random()*80)+"%";p.style.animationDelay=(Math.random()*1.5)+"s";l.appendChild(p);}}
    function evaluateLab(){
      const liq=document.getElementById("beaker-liquid"),pr=document.getElementById("precipitate-layer"),ct=document.getElementById("beaker-contents"),ids=labState.items;
      if(!ids.length){liq.style.height="0%";pr.style.height="0px";setBubbles(0);setSteam(labState.burner);document.getElementById("lab-temp").textContent=(labState.burner?65:25).toFixed(1)+" °C";document.getElementById("lab-ph").textContent="7.0 (Neutral)";document.getElementById("ph-pin").style.left="50%";ct.textContent="Beaker is empty — pick chemicals.";document.getElementById("eq-type").textContent="Ready";document.getElementById("eq-formula").textContent="Add 2+ chemicals";document.getElementById("eq-desc").textContent="Mix Baking Soda + Vinegar for CO₂ fizz or Zinc + HCl for hydrogen gas.";labState.lastEq=null;return;}
      const names=ids.map(id=>REAGENTS.find(r=>r.id===id).formula).join(" + ");ct.textContent="Inside: "+names;liq.style.height=Math.min(82,24+ids.length*16)+"%";
      const m=[...REACTIONS].sort((a,b)=>b.req.length-a.req.length).find(rx=>rx.req.every(r=>ids.includes(r)));
      if(m){labState.temp=25+m.tempDelta+(labState.burner?42:0);labState.ph=m.ph;labState.lastEq={type:m.type,eq:m.eq,items:[...ids]};liq.style.backgroundColor=m.color;pr.style.height=(m.precip||0)+"px";if(m.precipColor)pr.style.backgroundColor=m.precipColor;setBubbles((m.bubbles||0)+(labState.burner?10:0));setSteam(Boolean(m.steam||labState.burner));document.getElementById("eq-type").textContent=m.type;document.getElementById("eq-formula").textContent=m.eq;document.getElementById("eq-desc").textContent=m.desc;store.runs+=1;saveJSON(STORE_KEY,store);syncAccountUI();renderAuthSlot();logLab(m.type,m.eq);}
      else{labState.temp=labState.burner?88:25;labState.ph=ids.reduce((s,id)=>s+REAGENTS.find(r=>r.id===id).ph,0)/ids.length;labState.lastEq={type:"Mixture",eq:names,items:[...ids]};liq.style.backgroundColor=REAGENTS.find(r=>r.id===ids[ids.length-1]).color;pr.style.height="0px";setBubbles(labState.burner&&ids.includes("h2o")?14:0);setSteam(labState.burner&&ids.includes("h2o"));document.getElementById("eq-type").textContent=labState.burner&&ids.includes("h2o")?"Boiling":"Mixture";document.getElementById("eq-formula").textContent=labState.burner&&ids.includes("h2o")?"H₂O(l) + Heat → H₂O(g)↑":names;document.getElementById("eq-desc").textContent="Add a matching reagent or turn on the burner.";}
      if(ids.length>=2 && typeof window.kuTriggerLabBoom==="function"){window.kuTriggerLabBoom(names);} document.getElementById("lab-temp").textContent=labState.temp.toFixed(1)+" °C";
      document.getElementById("lab-ph").textContent=`${labState.ph.toFixed(1)} (${labState.ph<6.5?"Acidic":labState.ph>7.5?"Basic":"Neutral"})`;
      document.getElementById("ph-pin").style.left=Math.max(4,Math.min(96,(labState.ph/14)*100))+"%";
    }
    function renderNotebook(){const box=document.getElementById("notebook-list");if(!store.saved.length){box.innerHTML=`<div style="color:var(--ink-sub);font-size:0.84rem;">No saved experiments yet. Click Save after running a reaction.</div>`;return;}box.innerHTML=store.saved.map((it,i)=>`<div class="info-row"><div><strong style="display:block;text-align:left;">${escapeHtml(it.eq)}</strong><span>${escapeHtml(it.type)}</span></div><button type="button" class="btn btn-ghost btn-sm" data-ld="${i}">Load</button></div>`).join("");box.querySelectorAll("[data-ld]").forEach(b=>b.addEventListener("click",()=>{const e=store.saved[+b.getAttribute("data-ld")];if(e){labState.items=[...e.items];document.querySelector('[data-labtab="reactions"]').click();evaluateLab();}}));}
    document.getElementById("btn-save-exp").addEventListener("click",()=>{if(!labState.lastEq)return showToast("Run a reaction first!");store.saved.unshift(labState.lastEq);store.saved=store.saved.slice(0,20);saveJSON(STORE_KEY,store);syncAccountUI();renderAuthSlot();renderNotebook();showToast("Saved to Notebook!");});
    document.getElementById("btn-clear-notebook").addEventListener("click",()=>{store.saved=[];saveJSON(STORE_KEY,store);syncAccountUI();renderAuthSlot();renderNotebook();showToast("Cleared.");});
    const rGrid=document.getElementById("reagent-grid");REAGENTS.forEach(r=>{const b=document.createElement("button");b.type="button";b.className="reagent-btn";b.innerHTML=`<span class="r-dot" style="background:${r.color};"></span><span class="r-info"><strong>${r.name}</strong><span>${r.formula}</span></span>`;b.addEventListener("click",()=>{if(labState.items.includes(r.id))return showToast("Already added!");if(labState.items.length>=4)return showToast("Beaker full! Click Reset.");labState.items.push(r.id);logLab("Added",r.name);evaluateLab();});rGrid.appendChild(b);});
    const PRESETS={fizz:["nahco3","ch3cooh"],copper:["cuso4","fe"],zinc:["zn","hcl"],neutral:["hcl","naoh"],silver:["agno3","nacl"],starch:["i2","starch"],pink:["phph","naoh"]};
    document.querySelectorAll("[data-preset]").forEach(b=>b.addEventListener("click",()=>{labState.items=[...PRESETS[b.getAttribute("data-preset")]];evaluateLab();}));
    document.getElementById("btn-burner").addEventListener("click",()=>{labState.burner=!labState.burner;document.getElementById("btn-burner").textContent=labState.burner?"Burner: ON ":"Burner: Off";document.getElementById("burner-base").classList.toggle("on",labState.burner);evaluateLab();});
    document.getElementById("btn-stir").addEventListener("click",()=>{const l=document.getElementById("beaker-liquid");l.classList.remove("stirring");void l.offsetWidth;l.classList.add("stirring");logLab("Stir","Mixed thoroughly.");});
    document.getElementById("btn-reset-lab").addEventListener("click",()=>{labState.items=[];labState.burner=false;document.getElementById("btn-burner").textContent="Burner: Off";document.getElementById("burner-base").classList.remove("on");evaluateLab();logLab("Reset","Beaker cleaned.");});
    document.querySelectorAll("[data-labtab]").forEach(btn=>btn.addEventListener("click",()=>{const id=btn.getAttribute("data-labtab");document.querySelectorAll("[data-labtab]").forEach(b=>b.classList.toggle("active",b===btn));document.querySelectorAll(".lab-pane").forEach(p=>p.classList.toggle("active",p.id==="labpane-"+id));if(id==="notebook")renderNotebook();}));

    const ELEMENTS=[[1,"H","Hydrogen","1.008 u","Nonmetal","Gas"],[2,"He","Helium","4.003 u","Noble Gas","Gas"],[6,"C","Carbon","12.011 u","Nonmetal","Solid"],[7,"N","Nitrogen","14.007 u","Nonmetal","Gas"],[8,"O","Oxygen","15.999 u","Nonmetal","Gas"],[11,"Na","Sodium","22.990 u","Alkali Metal","Solid"],[12,"Mg","Magnesium","24.305 u","Alkaline Earth","Solid"],[13,"Al","Aluminium","26.982 u","Post-transition","Solid"],[16,"S","Sulfur","32.06 u","Nonmetal","Solid"],[17,"Cl","Chlorine","35.45 u","Halogen","Gas"],[19,"K","Potassium","39.098 u","Alkali Metal","Solid"],[20,"Ca","Calcium","40.078 u","Alkaline Earth","Solid"],[26,"Fe","Iron","55.845 u","Transition Metal","Solid"],[29,"Cu","Copper","63.546 u","Transition Metal","Solid"],[30,"Zn","Zinc","65.38 u","Transition Metal","Solid"],[47,"Ag","Silver","107.87 u","Transition Metal","Solid"],[53,"I","Iodine","126.90 u","Halogen","Solid"],[79,"Au","Gold","196.97 u","Transition Metal","Solid"]];
    const pGrid=document.getElementById("ptable-grid");ELEMENTS.forEach(([num,sym,name,mass,cat,st],i)=>{const t=document.createElement("button");t.type="button";t.className="el-tile"+(i===0?" selected":"");t.innerHTML=`<span class="el-num">${num}</span><span class="el-sym">${sym}</span><span class="el-name">${name}</span>`;t.addEventListener("click",()=>{pGrid.querySelectorAll(".el-tile").forEach(x=>x.classList.remove("selected"));t.classList.add("selected");document.getElementById("eld-title").textContent=`${name} (${sym}) · #${num}`;document.getElementById("eld-desc").textContent=`Atomic Mass: ${mass} · ${cat} · ${st} at 25°C`;});pGrid.appendChild(t);});
    function updateConv(){const c=parseFloat(document.getElementById("conv-c").value)||0;document.getElementById("out-f").textContent=(c*9/5+32).toFixed(2)+" °F";document.getElementById("out-k").textContent=(c+273.15).toFixed(2)+" K";const g=parseFloat(document.getElementById("conv-g").value)||0;document.getElementById("out-mg").textContent=(g*1000).toFixed(0)+" mg";document.getElementById("out-kg").textContent=(g/1000).toFixed(3)+" kg";const ml=parseFloat(document.getElementById("conv-ml").value)||0;document.getElementById("out-l").textContent=(ml/1000).toFixed(3)+" L";document.getElementById("out-cm3").textContent=ml.toFixed(0)+" cm³";}
    ["conv-c","conv-g","conv-ml"].forEach(id=>document.getElementById(id).addEventListener("input",updateConv)); updateConv(); renderNotebook(); syncAccountUI();

    /* Battery-optimized 3D Solar System (pauses rendering while tab is hidden) */
    const starCanvas=document.getElementById("starfield-canvas"),sCtx=starCanvas.getContext("2d"),solarCanvas=document.getElementById("solar-canvas"),pCtx=solarCanvas.getContext("2d");
    let W=0,H=0,DPR=1,stars=[],meteors=[],asteroids=[];

    /* Gentle Winter Snowfall drifting over the Solar System sky */
    const SNOW = Array.from({length: 55}, () => ({
      x: Math.random() * (window.innerWidth || 1200),
      y: Math.random() * (window.innerHeight || 800),
      r: 0.8 + Math.random() * 1.9,
      vy: 0.35 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.35,
      a: 0.32 + Math.random() * 0.5
    }));

    const starColors=[[255,255,255],[206,226,255],[255,242,214],[182,210,255],[255,216,170]];
    const __kuIsTouchDevice=(()=>{try{return (window.matchMedia&&window.matchMedia("(pointer: coarse)").matches)||(navigator.maxTouchPoints>0)||(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||""));}catch(e){return false;}})();
function initSpace(){try{if(!starCanvas||!solarCanvas||!sCtx||!pCtx)return;W=Math.max(1,window.innerWidth||document.documentElement.clientWidth||1024);H=Math.max(1,window.innerHeight||document.documentElement.clientHeight||768);const rawDPR=window.devicePixelRatio||1;const isLowMem=(navigator.deviceMemory&&navigator.deviceMemory<=4);DPR=(__kuIsTouchDevice||isLowMem)?1:Math.min(rawDPR,1.5);const maxDim=(__kuIsTouchDevice||isLowMem)?1280:1920;const scale=Math.min(1,maxDim/Math.max(W*DPR,H*DPR));const effDPR=Math.max(0.5,DPR*scale);[starCanvas,solarCanvas].forEach(c=>{if(!c)return;c.width=Math.max(1,Math.floor(W*effDPR));c.height=Math.max(1,Math.floor(H*effDPR));c.style.width=W+"px";c.style.height=H+"px";});sCtx.setTransform(effDPR,0,0,effDPR,0,0);pCtx.setTransform(effDPR,0,0,effDPR,0,0);const maxStars=__kuIsTouchDevice?120:260;const maxAst=__kuIsTouchDevice?75:150;stars=Array.from({length:Math.min(maxStars,Math.max(40,Math.floor((W*H)/(__kuIsTouchDevice?6500:3600))))},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()<0.08?1.4+Math.random()*0.7:0.45+Math.random()*0.9,base:0.25+Math.random()*0.7,speed:0.0008+Math.random()*0.002,phase:Math.random()*Math.PI*2,col:starColors[Math.floor(Math.random()*starColors.length)]}));asteroids=Array.from({length:maxAst},()=>({angle:Math.random()*Math.PI*2,speed:0.00032+Math.random()*0.00026,band:0.35+(Math.random()-0.5)*0.055,size:0.5+Math.random()*1.1,alpha:0.16+Math.random()*0.36}));}catch(e){}}
    const PLANETS=[{id:"mercury",rNorm:0.125,radius:3.4,speed:0.00145,angle:0.4,tilt:0.37},{id:"venus",rNorm:0.175,radius:5.5,speed:0.00105,angle:2.1,tilt:0.37},{id:"earth",rNorm:0.235,radius:6.4,speed:0.00078,angle:4.0,tilt:0.37,hasMoon:true},{id:"mars",rNorm:0.292,radius:4.6,speed:0.00060,angle:1.3,tilt:0.37},{id:"jupiter",rNorm:0.435,radius:14.5,speed:0.00033,angle:5.2,tilt:0.37},{id:"saturn",rNorm:0.545,radius:12.0,speed:0.00024,angle:2.8,tilt:0.37,hasRings:true},{id:"uranus",rNorm:0.640,radius:8.2,speed:0.00017,angle:0.9,tilt:0.37,hasThinRing:true},{id:"neptune",rNorm:0.725,radius:7.8,speed:0.00013,angle:3.6,tilt:0.37}];
    function drawSun(cx,cy,t,r){const p=1+Math.sin(t*0.0014)*0.035;const o=pCtx.createRadialGradient(cx,cy,r*0.6,cx,cy,r*6*p);o.addColorStop(0,"rgba(255,224,140,0.52)");o.addColorStop(0.22,"rgba(255,166,62,0.2)");o.addColorStop(1,"rgba(0,0,0,0)");pCtx.fillStyle=o;pCtx.beginPath();pCtx.arc(cx,cy,r*6*p,0,Math.PI*2);pCtx.fill();const c=pCtx.createRadialGradient(cx-r*0.14,cy-r*0.14,r*0.08,cx,cy,r);c.addColorStop(0,"#fffef0");c.addColorStop(0.45,"#ffe382");c.addColorStop(0.8,"#ff9e2b");c.addColorStop(1,"#d94f0c");pCtx.fillStyle=c;pCtx.beginPath();pCtx.arc(cx,cy,r,0,Math.PI*2);pCtx.fill();}
    function drawRingHalf(x,y,r,f,sa){pCtx.save();pCtx.translate(x,y);pCtx.rotate(-0.26);pCtx.beginPath();if(f)pCtx.rect(-r*3,0,r*6,r*3);else pCtx.rect(-r*3,-r*3,r*6,r*3);pCtx.clip();[{rx:2.38,ry:0.72,lw:r*0.28,c:"rgba(218,198,152,0.56)"},{rx:2.02,ry:0.61,lw:r*0.06,c:"rgba(18,16,14,0.62)"},{rx:1.78,ry:0.54,lw:r*0.34,c:"rgba(240,222,174,0.8)"},{rx:1.42,ry:0.43,lw:r*0.16,c:"rgba(184,162,128,0.34)"}].forEach(b=>{pCtx.beginPath();pCtx.ellipse(0,0,r*b.rx,r*b.ry,0,0,Math.PI*2);pCtx.strokeStyle=b.c;pCtx.lineWidth=b.lw;pCtx.stroke();});pCtx.fillStyle="rgba(0,0,0,0.22)";pCtx.beginPath();pCtx.ellipse(Math.cos(sa+Math.PI)*r*0.8,0,r*0.9,r*0.32,0,0,Math.PI*2);pCtx.fill();pCtx.restore();}
    function drawPlanet(p,x,y,r,cx,cy,t){const sa=Math.atan2(cy-y,cx-x),sx=x+Math.cos(sa)*r*0.42,sy=y+Math.sin(sa)*r*0.42;if(p.hasRings)drawRingHalf(x,y,r,false,sa);if(p.hasThinRing){pCtx.save();pCtx.translate(x,y);pCtx.rotate(1.18);pCtx.strokeStyle="rgba(186,232,245,0.3)";pCtx.lineWidth=1.3;pCtx.beginPath();pCtx.ellipse(0,0,r*1.65,r*0.36,0,0,Math.PI*2);pCtx.stroke();pCtx.restore();}pCtx.save();pCtx.beginPath();pCtx.arc(x,y,r,0,Math.PI*2);pCtx.clip();if(p.id==="mercury"){pCtx.fillStyle="#8e8c89";pCtx.fillRect(x-r,y-r,r*2,r*2);}else if(p.id==="venus"){const g=pCtx.createLinearGradient(x,y-r,x,y+r);g.addColorStop(0,"#e5c589");g.addColorStop(1,"#a67d47");pCtx.fillStyle=g;pCtx.fillRect(x-r,y-r,r*2,r*2);}else if(p.id==="earth"){const o=pCtx.createRadialGradient(sx,sy,r*0.1,x,y,r*1.2);o.addColorStop(0,"#3d9bff");o.addColorStop(0.6,"#1754b0");o.addColorStop(1,"#081c45");pCtx.fillStyle=o;pCtx.fillRect(x-r,y-r,r*2,r*2);pCtx.fillStyle="#3c8c52";pCtx.beginPath();pCtx.ellipse(x-r*0.2,y-r*0.1,r*0.36,r*0.22,-0.4,0,Math.PI*2);pCtx.fill();pCtx.fillStyle="#6fa159";pCtx.beginPath();pCtx.ellipse(x+r*0.28,y+r*0.18,r*0.26,r*0.18,0.35,0,Math.PI*2);pCtx.fill();}else if(p.id==="mars"){pCtx.fillStyle="#c45c35";pCtx.fillRect(x-r,y-r,r*2,r*2);pCtx.fillStyle="rgba(255,244,236,0.75)";pCtx.beginPath();pCtx.ellipse(x,y-r*0.86,r*0.36,r*0.14,0,0,Math.PI*2);pCtx.fill();}else if(p.id==="jupiter"){const bg=pCtx.createLinearGradient(x,y-r,x,y+r);[[0,"#b89672"],[0.25,"#e3cca8"],[0.45,"#a86b43"],[0.65,"#efe0c4"],[1,"#755d49"]].forEach(([s,c])=>bg.addColorStop(s,c));pCtx.fillStyle=bg;pCtx.fillRect(x-r,y-r,r*2,r*2);pCtx.fillStyle="rgba(182,74,42,0.8)";pCtx.beginPath();pCtx.ellipse(x+r*0.22,y+r*0.26,r*0.26,r*0.14,-0.08,0,Math.PI*2);pCtx.fill();}else if(p.id==="saturn"){const sg=pCtx.createLinearGradient(x,y-r,x,y+r);sg.addColorStop(0,"#b89f6d");sg.addColorStop(0.5,"#e8d29c");sg.addColorStop(1,"#9c8559");pCtx.fillStyle=sg;pCtx.fillRect(x-r,y-r,r*2,r*2);}else if(p.id==="uranus"){const ug=pCtx.createLinearGradient(x,y-r,x,y+r);ug.addColorStop(0,"#a7e6f2");ug.addColorStop(1,"#4d95ab");pCtx.fillStyle=ug;pCtx.fillRect(x-r,y-r,r*2,r*2);}else{const ng=pCtx.createLinearGradient(x,y-r,x,y+r);ng.addColorStop(0,"#4b7dff");ng.addColorStop(1,"#122a78");pCtx.fillStyle=ng;pCtx.fillRect(x-r,y-r,r*2,r*2);}const sh=pCtx.createRadialGradient(sx,sy,r*0.16,x,y,r*1.15);sh.addColorStop(0,"rgba(255,250,232,0.22)");sh.addColorStop(0.45,"rgba(0,0,0,0)");sh.addColorStop(0.84,"rgba(0,0,0,0.58)");sh.addColorStop(1,"rgba(0,0,0,0.88)");pCtx.fillStyle=sh;pCtx.beginPath();pCtx.arc(x,y,r*1.02,0,Math.PI*2);pCtx.fill();pCtx.restore();if(p.hasRings)drawRingHalf(x,y,r,true,sa);if(p.hasMoon){const ma=t*0.0022;pCtx.fillStyle="#cfd4dc";pCtx.beginPath();pCtx.arc(x+Math.cos(ma)*r*2.35,y+Math.sin(ma)*r*1.05,1.9,0,Math.PI*2);pCtx.fill();}}
    let lt=0;
    let __kuLastFrame=0;let __kuBrightStaticDrawn=false;function frame(t){if(document.hidden){setTimeout(function(){requestAnimationFrame(frame);},600);return;}if(!sCtx||!pCtx)return;const __isDark=document.documentElement.classList.contains("ku-dark-mode")||document.body.classList.contains("ku-dark-mode");if(!__isDark){if(__kuBrightStaticDrawn){setTimeout(function(){requestAnimationFrame(frame);},1200);return;}__kuBrightStaticDrawn=true;}else{__kuBrightStaticDrawn=false;}const __minGap=__kuIsTouchDevice?66:33;if(t-__kuLastFrame<__minGap){requestAnimationFrame(frame);return;}__kuLastFrame=t;try{const dt=Math.min(48,t-(lt||t));lt=t;sCtx.fillStyle="#010207";sCtx.fillRect(0,0,W,H);const g1=sCtx.createRadialGradient(W*0.2,H*0.24,20,W*0.2,H*0.24,Math.max(W,H)*0.55);g1.addColorStop(0,"rgba(14,42,58,0.24)");g1.addColorStop(1,"rgba(0,0,0,0)");sCtx.fillStyle=g1;sCtx.fillRect(0,0,W,H);const g2=sCtx.createRadialGradient(W*0.8,H*0.76,20,W*0.8,H*0.76,Math.max(W,H)*0.5);g2.addColorStop(0,"rgba(48,22,42,0.2)");g2.addColorStop(1,"rgba(0,0,0,0)");sCtx.fillStyle=g2;sCtx.fillRect(0,0,W,H);for(const s of stars){const a=s.base*(0.62+0.38*Math.sin(t*s.speed+s.phase));sCtx.fillStyle=`rgba(${s.col[0]},${s.col[1]},${s.col[2]},${a.toFixed(3)})`;sCtx.beginPath();sCtx.arc(s.x,s.y,s.r,0,Math.PI*2);sCtx.fill();}if(Math.random()<0.0055&&meteors.length<2)meteors.push({x:Math.random()*W*0.8,y:Math.random()*H*0.4,vx:6+Math.random()*5,vy:2.2+Math.random()*2.4,life:1});meteors=meteors.filter(m=>{m.x+=m.vx;m.y+=m.vy;m.life-=0.022;if(m.life<=0)return false;const g=sCtx.createLinearGradient(m.x,m.y,m.x-m.vx*11,m.y-m.vy*11);g.addColorStop(0,`rgba(255,255,255,${m.life})`);g.addColorStop(1,"rgba(255,255,255,0)");sCtx.strokeStyle=g;sCtx.lineWidth=1.5;sCtx.beginPath();sCtx.moveTo(m.x,m.y);sCtx.lineTo(m.x-m.vx*11,m.y-m.vy*11);sCtx.stroke();return true;});for(const f of SNOW){f.y+=f.vy*(dt/16.67);f.x+=f.vx*(dt/16.67)+Math.sin(t*0.001+f.r)*0.12;if(f.y>H+4){f.y=-4;f.x=Math.random()*W;}if(f.x>W+4)f.x=-4;if(f.x<-4)f.x=W+4;sCtx.fillStyle=`rgba(224,242,254,${f.a.toFixed(2)})`;sCtx.beginPath();sCtx.arc(f.x,f.y,f.r,0,Math.PI*2);sCtx.fill();}pCtx.clearRect(0,0,W,H);const cx=W*0.5,cy=H*0.5,maxR=Math.min(W*0.62,H*0.92),sunR=Math.max(22,Math.min(38,maxR*0.068));PLANETS.forEach(p=>{pCtx.strokeStyle="rgba(220,232,255,0.22)";pCtx.lineWidth=0.85;pCtx.beginPath();pCtx.ellipse(cx,cy,maxR*p.rNorm,maxR*p.rNorm*p.tilt,0,0,Math.PI*2);pCtx.stroke();});for(const a of asteroids){a.angle+=a.speed*(dt/16.67);const rx=maxR*a.band,ry=rx*0.37;pCtx.fillStyle=`rgba(182,174,162,${a.alpha})`;pCtx.fillRect(cx+Math.cos(a.angle)*rx,cy+Math.sin(a.angle)*ry,a.size,a.size);}const items=PLANETS.map(p=>{p.angle+=p.speed*(dt/16.67);const rx=maxR*p.rNorm,ry=rx*p.tilt,depth=Math.sin(p.angle);return{p,x:cx+Math.cos(p.angle)*rx,y:cy+Math.sin(p.angle)*ry,r:p.radius*(0.84+(depth+1)*0.13)*(Math.min(W,H)<600?0.82:1),depth};});items.filter(i=>i.depth<0).sort((a,b)=>a.depth-b.depth).forEach(i=>drawPlanet(i.p,i.x,i.y,i.r,cx,cy,t));drawSun(cx,cy,t,sunR);items.filter(i=>i.depth>=0).sort((a,b)=>a.depth-b.depth).forEach(i=>drawPlanet(i.p,i.x,i.y,i.r,cx,cy,t));}catch(e){}requestAnimationFrame(frame);}


    document.querySelectorAll("[data-home-tool]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tid = btn.getAttribute("data-home-tool");
        goToPage("tools");
        setTimeout(() => {
          const el = document.getElementById(tid);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
      });
    });

    /* Desktop & Tablet Vertical Dot-Menus */
    function closeAllDotMenus() {
      document.querySelectorAll("[data-dotmenu].open").forEach(w => w.classList.remove("open"));
    }
    document.querySelectorAll("[data-dottoggle]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const wrap = btn.closest("[data-dotmenu]");
        const wasOpen = wrap.classList.contains("open");
        closeAllDotMenus();
        if (!wasOpen) wrap.classList.add("open");
      });
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-dotmenu]")) closeAllDotMenus();
    });
    document.querySelectorAll("[data-scroll]").forEach(btn => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.getAttribute("data-scroll"));
        closeAllDotMenus();
        if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    document.querySelectorAll("[data-labjump]").forEach(btn => {
      btn.addEventListener("click", () => {
        const tab = btn.getAttribute("data-labjump");
        closeAllDotMenus();
        const tbtn = document.querySelector(`[data-labtab="${tab}"]`);
        if (tbtn) tbtn.click();
      });
    });
    document.querySelectorAll("[data-notify]").forEach(btn => {
      btn.addEventListener("click", () => {
        const nm = btn.getAttribute("data-notify");
        showToast(`${nm} is Coming Soon — we will announce it on KHATU UNIVERSAL.`);
      });
    });
    const svcOpenAi = document.getElementById("svc-open-ai");
    if (svcOpenAi) svcOpenAi.addEventListener("click", () => aiPanel.classList.remove("hidden"));

    /* Daily & Worker Tools Engine */
    const TALLY_KEY = "khatu_universal_tally_v1";
    const NOTES_KEY = "khatu_universal_notes_v1";
    const tallyState = loadJSON(TALLY_KEY, { count: 0, label: "Items", saved: [] });
    const tallyCountEl = document.getElementById("tally-count");
    const tallyLabelEl = document.getElementById("tally-label");
    const tallyListEl = document.getElementById("tally-saved-list");
    function renderTally() {
      tallyCountEl.textContent = String(tallyState.count);
      tallyLabelEl.value = tallyState.label || "Items";
      if (!tallyState.saved.length) {
        tallyListEl.innerHTML = `<div style="font-size:0.78rem;color:var(--ink-sub);text-align:center;">No saved counts yet.</div>`;
        return;
      }
      tallyListEl.innerHTML = tallyState.saved.map((it, i) =>
        `<div class="tally-item"><div><strong>${escapeHtml(it.label)}: ${it.count}</strong><span style="display:block;font-size:0.7rem;color:var(--ink-sub);">${escapeHtml(it.time)}</span></div><button type="button" class="btn btn-ghost btn-sm" data-del-tally="${i}">Delete</button></div>`
      ).join("");
      tallyListEl.querySelectorAll("[data-del-tally]").forEach(b => b.addEventListener("click", () => {
        tallyState.saved.splice(+b.getAttribute("data-del-tally"), 1);
        saveJSON(TALLY_KEY, tallyState);
        renderTally();
      }));
    }
    function bumpTally(delta) {
      tallyState.count = Math.max(0, tallyState.count + delta);
      tallyState.label = tallyLabelEl.value.trim() || "Items";
      saveJSON(TALLY_KEY, tallyState);
      renderTally();
    }
    document.getElementById("tally-plus-1").addEventListener("click", () => bumpTally(1));
    document.querySelectorAll("[data-tally]").forEach(b => b.addEventListener("click", () => bumpTally(+b.getAttribute("data-tally"))));
    tallyLabelEl.addEventListener("input", () => { tallyState.label = tallyLabelEl.value; saveJSON(TALLY_KEY, tallyState); });
    document.getElementById("tally-reset").addEventListener("click", () => { tallyState.count = 0; saveJSON(TALLY_KEY, tallyState); renderTally(); showToast("Counter reset to 0."); });
    document.getElementById("tally-save").addEventListener("click", () => {
      const label = tallyLabelEl.value.trim() || "Items";
      tallyState.saved.unshift({ label, count: tallyState.count, time: new Date().toLocaleString() });
      tallyState.saved = tallyState.saved.slice(0, 20);
      saveJSON(TALLY_KEY, tallyState);
      renderTally();
      showToast(`Saved ${label}: ${tallyState.count}`);
    });
    renderTally();

    function updateWageCalc() {
      const days = Math.max(0, parseFloat(document.getElementById("wg-days").value) || 0);
      const rate = Math.max(0, parseFloat(document.getElementById("wg-rate").value) || 0);
      const otHrs = Math.max(0, parseFloat(document.getElementById("wg-ot-hrs").value) || 0);
      const otRate = Math.max(0, parseFloat(document.getElementById("wg-ot-rate").value) || 0);
      const adv = Math.max(0, parseFloat(document.getElementById("wg-adv").value) || 0);
      const base = days * rate, ot = otHrs * otRate, net = Math.max(0, base + ot - adv);
      document.getElementById("wg-breakdown").textContent = `Base ₹${base.toLocaleString("en-IN")} + OT ₹${ot.toLocaleString("en-IN")} − Adv ₹${adv.toLocaleString("en-IN")}`;
      document.getElementById("wg-total").textContent = "₹" + net.toLocaleString("en-IN");
    }
    ["wg-days","wg-rate","wg-ot-hrs","wg-ot-rate","wg-adv"].forEach(id => document.getElementById(id).addEventListener("input", updateWageCalc));
    updateWageCalc();

    function updateQtyCalc() {
      const units = Math.max(0, parseFloat(document.getElementById("qt-units").value) || 0);
      const wt = Math.max(0, parseFloat(document.getElementById("qt-wt").value) || 0);
      const price = Math.max(0, parseFloat(document.getElementById("qt-price").value) || 0);
      document.getElementById("qt-weight-out").textContent = `Total Weight: ${(units * wt).toLocaleString("en-IN")} kg`;
      document.getElementById("qt-cost-out").textContent = "₹" + (units * price).toLocaleString("en-IN");
    }
    ["qt-units","qt-wt","qt-price"].forEach(id => document.getElementById(id).addEventListener("input", updateQtyCalc));
    updateQtyCalc();

    const notesInput = document.getElementById("quick-notes-input");
    const notesStatus = document.getElementById("notes-status");
    try { notesInput.value = localStorage.getItem(NOTES_KEY) || ""; } catch {}
    notesInput.addEventListener("input", () => {
      try { localStorage.setItem(NOTES_KEY, notesInput.value); } catch {}
        if (typeof kuSyncWorkspaceKey === "function") kuSyncWorkspaceKey("daily_notes", notesInput.value);
        notesStatus.textContent = "Saving to Cloud...";
        setTimeout(() => { notesStatus.textContent = "Synced to Cloud"; }, 650);
    });
    document.getElementById("notes-clear").addEventListener("click", () => {
      notesInput.value = "";
      try { localStorage.removeItem(NOTES_KEY); } catch {}
        if (typeof kuSyncWorkspaceKey === "function") kuSyncWorkspaceKey("daily_notes", "");
      notesStatus.textContent = "Cleared";
    });


    /* Khatu Search Engine v2 (Instant Math/Units + Built-in Knowledge Base + Site Tools + Live Wikipedia API) */
    const SE_KB = [
      {keys:["khatu universal","khatuuniversal","khatuuniversal.in","खाटू यूनिवर्सल","खाटू यूनिवरसल","who made khatu","what is khatu universal","khatu website","khatu app","founder of khatu"],title:"KHATU UNIVERSAL (खाटू यूनिवर्सल)",tag:"Official Tech Ecosystem",body:"KHATU UNIVERSAL is an Indian technology startup and multi-tool digital platform (khatuuniversal.in), founded by Nitin Srivastava and officially launched on 22 December 2026 at 3:00 PM IST.",points:["Live Features: AI Coding Agent, Khatu Study Lab, Daily & Worker Tools, Khatu Search, and Golden Box (2027–2028).","AI Support & Live Preview: Build, edit, and run websites and code instantly.","Official Domain: khatuuniversal.in (Protected by Cloudflare with Node.js + PostgreSQL backend)."],go:"home"},
      {keys:["khatu shyam","खाटू श्याम","श्याम बाबा","sikar","सीकर","barbarik","बर्बरीक","khatu mandir","khatu temple"],title:"Khatu Shyam Ji (खाटू श्याम जी)",tag:"India · Heritage",body:"राजस्थान के सीकर ज़िले में स्थित श्री खाटू श्याम जी मंदिर भारत के प्रमुख तीर्थ स्थलों में से एक है। यहाँ बर्बरीक (श्याम बाबा) को कलियुग के अवतार और 'हारे का सहारा' के रूप में पूजा जाता है।",points:["नज़दीकी प्रमुख रेलवे स्टेशन: रींगस जंक्शन (लगभग 17 किमी)।","सबसे बड़ा मेला: फाल्गुन मास का लक्खी मेला (फरवरी–मार्च)।","लोकेशन और रास्ता देखने के लिए ऊपर Open Google Maps पर क्लिक करें।"],go:null},
      {keys:["prayagraj","allahabad","प्रयागराज","sangam","संगम","kumbh","कुंभ","triveni"],title:"Prayagraj (प्रयागराज)",tag:"India · City",body:"प्रयागराज उत्तर प्रदेश का ऐतिहासिक और आध्यात्मिक शहर है, जो गंगा, यमुना और सरस्वती के त्रिवेणी संगम के लिए विश्व प्रसिद्ध है। यहाँ हर 12 वर्ष में महाकुंभ का आयोजन होता है।",points:["प्रमुख स्थल: त्रिवेणी संगम, आनंद भवन, प्रयागराज किला, इलाहाबाद विश्वविद्यालय।","भारत का मानक समय (IST, 82.5°E) मिर्ज़ापुर–प्रयागराज क्षेत्र से गुज़रता है।"],go:null},
      {keys:["ayodhya","ram mandir","अयोध्या","राम मंदिर","sarayu","सरयू"],title:"Ayodhya Ram Mandir (अयोध्या राम मंदिर)",tag:"India · Heritage",body:"सरयू नदी के किनारे बसा अयोध्या उत्तर प्रदेश में भगवान श्री राम की जन्मभूमि है। भव्य श्री राम जन्मभूमि मंदिर की प्राण प्रतिष्ठा 22 जनवरी 2024 को हुई थी।",points:["शैली: पारंपरिक नागर वास्तुकला (लोहे या स्टील के बिना निर्माण)।","मुख्य स्थल: राम की पैड़ी, हनुमानगढ़ी, कनक भवन।"],go:null},
      {keys:["varanasi","banaras","kashi","वाराणसी","काशी","बनारस","vishwanath"],title:"Varanasi / Kashi (वाराणसी)",tag:"India · Heritage",body:"वाराणसी (काशी) दुनिया के सबसे प्राचीन जीवित शहरों में से एक है। यह गंगा के घाटों, काशी विश्वनाथ मंदिर, गंगा आरती और बनारसी साड़ी के लिए प्रसिद्ध है।",points:["प्रमुख घाट: दशाश्वमेध घाट, अस्सी घाट, मणिकर्णिका घाट।","प्रसिद्ध विश्वविद्यालय: BHU (काशी हिंदू विश्वविद्यालय)।"],go:null},
      {keys:["taj mahal","agra","ताजमहल","आगरा"],title:"Taj Mahal, Agra (ताजमहल)",tag:"India · Wonder",body:"ताजमहल आगरा (उत्तर प्रदेश) में यमुना नदी के किनारे स्थित सफ़ेद संगमरमर का मकबरा है और दुनिया के सात अजूबों में शामिल है। इसे मुग़ल सम्राट शाहजहाँ ने 1632–1653 के बीच बनवाया था।",points:["UNESCO विश्व धरोहर स्थल (1983)।","शुक्रवार को ताजमहल सामान्य पर्यटकों के लिए बंद रहता है।"],go:null},
      {keys:["kedarnath","badrinath","केदारनाथ","बद्रीनाथ","char dham","चार धाम"],title:"Kedarnath & Badrinath (केदारनाथ-बद्रीनाथ)",tag:"India · Pilgrimage",body:"उत्तराखंड के हिमालय में स्थित केदारनाथ (भगवान शिव के 12 ज्योतिर्लिंगों में एक) और बद्रीनाथ (भगवान विष्णु का धाम) प्रसिद्ध चार धाम यात्रा का हिस्सा हैं।",points:["यात्रा का मुख्य समय: अप्रैल/मई से अक्टूबर/नवंबर (सर्दियों में कपाट बंद रहते हैं)।","केदारनाथ पहुँचने के लिए गौरीकुंड से लगभग 16–18 किमी की चढ़ाई करनी पड़ती है।"],go:null},
      {keys:["himalaya","हिमालय","everest","माउंट एवरेस्ट","mountain"],title:"Himalayas (हिमालय पर्वत)",tag:"Geography",body:"हिमालय दुनिया की सबसे ऊँची पर्वत श्रृंखला है, जो भारत, नेपाल, भूटान, तिब्बत (चीन) और पाकिस्तान तक फैली है। विश्व की सबसे ऊँची चोटी माउंट एवरेस्ट (8,848.86 मीटर) यहीं स्थित है।",points:["गंगा, यमुना और ब्रह्मपुत्र जैसी प्रमुख नदियों का उद्गम क्षेत्र।","भारत के मौसम और मानसून को संतुलित रखने में बड़ी भूमिका।"],go:null},
      {keys:["india","bharat","भारत","capital of india","delhi","नई दिल्ली","pm of india"],title:"India (भारत गणराज्य)",tag:"India · Facts",body:"भारत दक्षिण एशिया का सबसे बड़ा देश और दुनिया का सबसे बड़ा लोकतंत्र है। इसकी राजधानी नई दिल्ली है और यहाँ 28 राज्य व 8 केंद्र शासित प्रदेश हैं।",points:["राष्ट्रीय ध्वज: तिरंगा · राष्ट्रीय गान: जन गण मन।","मुद्रा: भारतीय रुपया (₹, INR) · समय क्षेत्र: IST (UTC+5:30)।"],go:null},
      {keys:["constitution","samvidhan","संविधान","ambedkar","अंबेडकर","republic day","26 january"],title:"Indian Constitution (भारत का संविधान)",tag:"Civics · India",body:"भारत का संविधान दुनिया का सबसे लंबा लिखित संविधान है। डॉ. भीमराव अंबेडकर प्रारूप समिति (Drafting Committee) के अध्यक्ष थे। इसे 26 नवंबर 1949 को अपनाया गया और 26 जनवरी 1950 को लागू किया गया।",points:["मौलिक अधिकार (अनुच्छेद 12–35) हर नागरिक को समानता और स्वतंत्रता देते हैं।","संविधान दिवस: 26 नवंबर · गणतंत्र दिवस: 26 जनवरी।"],go:null},
      {keys:["isro","chandrayaan","चंद्रयान","space","अंतरिक्ष","aditya l1","mangalyaan"],title:"ISRO & Chandrayaan-3 (इसरो)",tag:"Space · India",body:"भारतीय अंतरिक्ष अनुसंधान संगठन (ISRO) भारत की राष्ट्रीय अंतरिक्ष एजेंसी है। 23 अगस्त 2023 को Chandrayaan-3 ने चंद्रमा के दक्षिणी ध्रुव के पास सफल सॉफ्ट लैंडिंग कर इतिहास रचा।",points:["भारत चंद्रमा के दक्षिणी ध्रुव पर पहुँचने वाला दुनिया का पहला देश बना।","राष्ट्रीय अंतरिक्ष दिवस: हर वर्ष 23 अगस्त।"],go:null},
      {keys:["upi","digital india","यूपीआई","npci","online payment"],title:"UPI (Unified Payments Interface)",tag:"India · FinTech",body:"UPI (यूपीआई) NPCI द्वारा बनाया गया भारत का तुरंत ऑनलाइन पेमेंट सिस्टम है, जिससे मोबाइल नंबर या QR कोड से 24×7 सीधे बैंक खाते में पैसे भेजे जाते हैं।",points:["यह दुनिया का सबसे तेज़ और बड़ा रियल-टाइम डिजिटल पेमेंट नेटवर्क है।","सुरक्षा टिप: किसी अनजान व्यक्ति को पैसे लेने के लिए कभी UPI PIN न डालें।"],go:null},
      {keys:["independence day","15 august","आजादी","स्वाधीनता","gandhi","गांधी"],title:"Indian Independence (15 अगस्त 1947)",tag:"History · India",body:"15 अगस्त 1947 को भारत को ब्रिटिश शासन से आज़ादी मिली। महात्मा गांधी, भगत सिंह, सुभाष चंद्र बोस, सरदार पटेल और लाखों स्वतंत्रता सेनानियों के बलिदान से आज़ादी संभव हुई।",points:["गांधी जयंती: 2 अक्टूबर · अहिंसा और सत्याग्रह के प्रतीक।","सरदार वल्लभभाई पटेल: भारत की 560+ रियासतों के एकीकरण के सूत्रधार।"],go:null},
      {keys:["solar system","सौर मंडल","planets","ग्रह","sun","सूर्य","earth","पृथ्वी","mars","मंगल"],title:"Solar System (सौर मंडल)",tag:"Astronomy",body:"हमारे सौर मंडल में सूर्य के चारों ओर 8 ग्रह परिक्रमा करते हैं: बुध, शुक्र, पृथ्वी, मंगल, बृहस्पति, शनि, अरुण (यूरेनस) और वरुण (नेप्च्यून)।",points:["सबसे बड़ा ग्रह: बृहस्पति (Jupiter) · सबसे छोटा: बुध (Mercury)।","पृथ्वी एकमात्र ज्ञात ग्रह है जहाँ जीवन मौजूद है।"],go:null},
      {keys:["water","h2o","पानी","जल","oxygen","ऑक्सीजन","dna","photosynthesis","प्रकाश संश्लेषण"],title:"Water (H₂O) & Life Science",tag:"Chemistry & Biology",body:"पानी का रासायनिक सूत्र H₂O है — इसमें 2 हाइड्रोजन और 1 ऑक्सीजन परमाणु होते हैं। पौधे प्रकाश संश्लेषण (Photosynthesis) से सूर्य के प्रकाश में भोजन और ऑक्सीजन बनाते हैं।",points:["शुद्ध पानी का pH मान 7 (तटस्थ/Neutral) होता है।","उबलने का बिंदु: 100°C · जमने का बिंदु: 0°C।"],go:null},
      {keys:["speed of light","प्रकाश की गति","e=mc2","einstein","आइंस्टीन","black hole","ब्लैक होल"],title:"Speed of Light & Relativity",tag:"Physics",body:"निर्वात (vacuum) में प्रकाश की गति लगभग 2,99,792 किमी प्रति सेकंड (3×10⁸ m/s) होती है। अल्बर्ट आइंस्टीन का प्रसिद्ध सूत्र E = mc² ऊर्जा और द्रव्यमान के संबंध को दर्शाता है।",points:["सूर्य का प्रकाश पृथ्वी तक पहुँचने में लगभग 8 मिनट 20 सेकंड लेता है।","ब्लैक होल का गुरुत्वाकर्षण इतना अधिक होता है कि प्रकाश भी बाहर नहीं निकल सकता।"],go:null},
      {keys:["python","javascript","html","css","coding","programming","कोडिंग","node js","nodejs","java"],title:"Coding & Web Languages Guide",tag:"Programming",body:"वेबसाइट बनाने के लिए HTML (ढाँचा), CSS (डिज़ाइन) और JavaScript (लॉजिक) मुख्य भाषाएँ हैं। बैकएंड सर्वर के लिए Python, Node.js, Java, Go और डेटाबेस के लिए SQL का उपयोग होता है।",points:["शुरुआत करने के लिए सबसे आसान क्रम: HTML → CSS → JavaScript → Python।","स्टैटिक होस्टिंग केवल HTML/CSS/JS चलाती है; Python/Node.js के लिए बैकएंड सर्वर चाहिए।"],go:null},
      {keys:["yoga","योग","pranayam","प्राणायाम","health","स्वास्थ्य","fitness","फिटनेस"],title:"Yoga & Daily Health (योग)",tag:"Wellness",body:"योग भारत की प्राचीन शारीरिक और मानसिक स्वास्थ्य पद्धति है। नियमित प्राणायाम, सूर्य नमस्कार और हल्का व्यायाम तनाव कम करके एकाग्रता और शरीर की ऊर्जा बढ़ाते हैं।",points:["अंतर्राष्ट्रीय योग दिवस: हर वर्ष 21 जून।","सुबह खाली पेट 15–20 मिनट का अभ्यास सबसे उपयोगी माना जाता है।"],go:null},
      {keys:["cricket","क्रिकेट","ipl","world cup","virat","rohit","dhoni"],title:"Cricket in India (क्रिकेट)",tag:"Sports",body:"क्रिकेट भारत का सबसे लोकप्रिय खेल है। भारत ने 1983 व 2011 में ODI विश्व कप और 2007 व 2024 में T20 विश्व कप जीता है। IPL दुनिया की सबसे बड़ी T20 लीग है।",points:["टेस्ट क्रिकेट: 5 दिन · ODI: 50 ओवर · T20: 20 ओवर।","भारत में क्रिकेट संचालन संस्था: BCCI।"],go:null},
      {keys:["gst","जीएसटी","income tax","pan card","aadhaar","आधार"],title:"GST & Basic Tax Info (India)",tag:"Finance · India",body:"GST (Goods and Services Tax) भारत में 1 जुलाई 2017 को लागू अप्रत्यक्ष कर प्रणाली है। इसकी सामान्य दरें 0%, 5%, 12%, 18% और 28% होती हैं।",points:["आधिकारिक पोर्टल: gst.gov.in (रजिस्ट्रेशन और रिटर्न फाइलिंग)।","सलाह: बड़े टैक्स या कानूनी निर्णय के लिए हमेशा रजिस्टर्ड CA से परामर्श लें।"],go:null},
      {keys:["railway","train","रेलवे","irctc","ट्रेन"],title:"Indian Railways (भारतीय रेल)",tag:"India · Transport",body:"भारतीय रेल दुनिया के सबसे बड़े रेल नेटवर्क में से एक है, जो रोज़ाना करोड़ों यात्रियों को जोड़ता है। ऑनलाइन टिकट बुकिंग के लिए आधिकारिक वेबसाइट irctc.co.in है।",points:["सुरक्षा/हेल्पलाइन नंबर: 139 (रेल मदद)।","सफ़र से पहले केवल आधिकारिक IRCTC ऐप या काउंटर से ही टिकट बुक करें।"],go:null},
      {keys:["khatu universal","kus","khatu search","खाटू यूनिवर्सल","नितिन","nitin srivastava"],title:"KHATU UNIVERSAL & KUS Search",tag:"Official",body:"KHATU UNIVERSAL एक भारतीय डिजिटल प्लेटफ़ॉर्म है जो KUS स्मार्ट सर्च, Khatu Study Lab, Daily & Worker Tools और Instant Profile एक ही सुरक्षित इंटरफ़ेस में देता है।",points:["मेक इन इंडिया पहल के साथ निर्मित।","लाइव लोकेशन रूट, इमेज गैलरी और सुरक्षित क्लाइंट-साइड डिज़ाइन।"],go:"services"},
      {keys:["anda","murgi","अंडा","मुर्गी","chicken or egg","egg first","chicken first","egg or chicken"],title:"पहले अंडा आया या मुर्गी? (Chicken or Egg)",tag:"Science & Evolution",body:"विज्ञान (Evolution) के अनुसार पहले अंडा आया। लाखों साल पहले दो अलग पक्षी-पूर्वजों के DNA म्यूटेशन से एक ऐसा अंडा बना, जिसमें से आधुनिक मुर्गी (chicken) का पहला बच्चा निकला।",points:["एवोल्यूशन के हिसाब से जेनेटिक म्यूटेशन अंडे में होता है।","अंडे देने वाले जीव मुर्गियों से करोड़ों साल पहले से धरती पर मौजूद थे।","जवाब: सबसे पहले अंडा आया!"],go:null},
      {keys:["gravity","gurutvakarshan","गुरुत्वाकर्षण","newton"],title:"Gravity (गुरुत्वाकर्षण)",tag:"Physics",body:"Gravity is the natural force of attraction between masses. On Earth it gives objects weight (~9.81 m/s² acceleration) and keeps planets orbiting the Sun.",points:["Explained by Isaac Newton (1687) & Albert Einstein (General Relativity).","Keeps Moon orbiting Earth and Earth orbiting the Sun."],go:null},
      {keys:["ai","artificial intelligence","एआई","chatgpt","gemini"],title:"Artificial Intelligence (AI)",tag:"Technology",body:"AI enables computers to analyze data, summarize text, answer questions, recognize patterns, and assist with creative or everyday tasks.",points:["Used in search summaries, voice assistants, science & automation.","Khatu AI Support is built right into KHATU UNIVERSAL."],go:null},
      {keys:["sun","surya","सूर्य","suraj"],title:"The Sun (सूर्य)",tag:"Astronomy",body:"The Sun is a G-type main-sequence star containing ~99.86% of the Solar System's mass. Its core fuses hydrogen into helium, releasing light and heat.",points:["Distance from Earth: ~150 million km (~8.3 light-minutes).","Drives weather, daylight, and plant photosynthesis on Earth."],go:null},
      {keys:["moon","chand","चंद्रमा","chaand"],title:"The Moon (चंद्रमा)",tag:"Astronomy",body:"Earth's only natural satellite, orbiting ~384,400 km away. It drives ocean tides on Earth and completes one orbit in ~27.3 days.",points:["Always shows nearly the same face to Earth (tidal locking).","India's Chandrayaan-3 landed near the lunar south pole in 2023."],go:null},
      {keys:["photosynthesis","prakash sanshleshan","प्रकाश संश्लेषण","plant"],title:"Photosynthesis",tag:"Biology",body:"Plants use sunlight, water (H₂O), and carbon dioxide (CO₂) inside chlorophyll to produce glucose (food) and release oxygen (O₂).",points:["Equation: 6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂.","Primary source of atmospheric oxygen for life on Earth."],go:null},
      {keys:["electricity","bijli","बिजली","current","ohm"],title:"Electricity & Ohm's Law",tag:"Physics",body:"Electricity is the flow of electric charge (electrons). Ohm's Law connects Voltage (V), Current (I), and Resistance (R) as V = I × R.",points:["Unit of Current: Ampere (A) · Voltage: Volt (V) · Power: Watt (W)."],go:null},
      {keys:["computer","pc","cpu","ram","कंप्यूटर"],title:"How a Computer Works",tag:"Technology",body:"A computer takes input, processes instructions in the CPU using fast memory (RAM), stores files on SSD/HDD, and displays output.",points:["Hardware = physical parts · Software = apps & operating systems."],go:null},
      {keys:["prayagraj","allahabad","प्रयागराज","uttar pradesh","up"],title:"Prayagraj, Uttar Pradesh",tag:"Geography",body:"Historic city in Uttar Pradesh, India, situated at the sacred Triveni Sangam where the Ganga, Yamuna, and mythical Saraswati rivers meet.",points:["Major cultural, educational, and administrative center in North India."],go:null},
      {keys:["taj mahal","ताज महल","agra","आगरा"],title:"Taj Mahal (Agra)",tag:"History",body:"Iconic white-marble mausoleum built in Agra by Mughal emperor Shah Jahan in memory of Mumtaz Mahal. One of the New 7 Wonders of the World.",points:["UNESCO World Heritage Site on the south bank of the Yamuna river."],go:null},
      {keys:["cricket","क्रिकेट","ipl","kohli","rohit"],title:"Cricket",tag:"Sports",body:"Bat-and-ball sport played between two teams of 11 players across three main formats: Test (5 days), ODI (50 overs), and T20 (20 overs).",points:["One of the most popular sports in India and across the Commonwealth."],go:null},
      {keys:["solar system","planet","sun","orbit","space"],title:"Solar System",tag:"Astronomy",body:"Our Solar System contains the Sun and 8 major planets: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, and Neptune, orbiting in elliptical paths under gravity.",go:null},
      {keys:["earth","globe","world","blue planet"],title:"Earth",tag:"Astronomy",body:"Earth is the 3rd planet from the Sun, ~12,742 km in diameter, with liquid water, an oxygen-nitrogen atmosphere, and one natural satellite (the Moon).",go:null},
      {keys:["mars","red planet"],title:"Mars",tag:"Astronomy",body:"Mars is the 4th planet from the Sun, known for iron-oxide red dust, polar ice caps, and Olympus Mons—the tallest volcano in the Solar System.",go:null},
      {keys:["water","h2o","liquid","boiling"],title:"Water (H₂O)",tag:"Chemistry",body:"Water is a neutral compound (pH 7.0 at 25°C) that freezes at 0°C and boils at 100°C at standard atmospheric pressure.",go:"lab"},
      {keys:["acid","base","ph","hcl","naoh","neutralization"],title:"Acids, Bases & pH Scale",tag:"Chemistry",body:"pH runs from 0 (strong acid, e.g. HCl) through 7 (neutral, H₂O) to 14 (strong base, e.g. NaOH). Mixing acid + base produces salt, water, and heat.",go:"lab"},
      {keys:["chemistry","reaction","beaker","experiment","lab","science"],title:"Khatu Study Lab",tag:"KHATU UNIVERSAL",body:"Mix 18 chemicals across 19 reactions with animated beaker, bubbles, steam, pH/temperature meters, stopwatch timer, quiz, and .txt notebook export.",go:"lab"},
      {keys:["hydrogen","zn","zinc","pop test"],title:"Hydrogen Gas (H₂)",tag:"Chemistry",body:"Element #1 (atomic mass 1.008 u). Reacting Zinc with HCl or H₂SO₄ releases rapid hydrogen gas bubbles.",go:"lab"},
      {keys:["carbon dioxide","co2","baking soda","vinegar","fizz"],title:"Carbon Dioxide (CO₂)",tag:"Chemistry",body:"Produced when Baking Soda (NaHCO₃) reacts with Vinegar (CH₃COOH) or Acid—creates classic fizzing bubbles.",go:"lab"},
      {keys:["python","programming","code","coding","backend"],title:"Python",tag:"Technology",body:"A widely used high-level language for web backends, automation, data analysis, and AI/ML services.",go:null},
      {keys:["javascript","js","html","css","web","website"],title:"HTML, CSS & JavaScript",tag:"Technology",body:"The three core web technologies: HTML structures content, CSS styles layouts, and JavaScript adds interactivity directly in the browser.",go:null},
      {keys:["java","jvm","spring"],title:"Java",tag:"Technology",body:"Object-oriented, statically typed programming language widely used for enterprise backends and Android apps.",go:null},
      {keys:["india","bharat","new delhi","prayagraj"],title:"India",tag:"Geography",body:"South Asian republic and world's most populous nation, capital New Delhi, currency Indian Rupee (INR / ₹), known for diverse culture and fast-growing tech sector.",go:null},
      {keys:["counter","tally","brick","bricks","bag","bags","count","worker","labour","labor"],title:"Smart Tally & Item Counter",tag:"Daily Tools",body:"Count bricks, cement bags, boxes, or daily work units with +1, +5, +10, +50, Reset, and local browser save.",go:"tools"},
      {keys:["wage","salary","overtime","ot","pay","payment","dihadi","calculator"],title:"Daily Wage & Overtime Calculator",tag:"Daily Tools",body:"Calculate Days × Daily Rate + Overtime Hours × OT Rate − Advance deductions instantly in ₹.",go:"tools"},
      {keys:["bulk","quantity","weight","cost","material","total"],title:"Bulk Quantity & Cost Calculator",tag:"Daily Tools",body:"Multiply number of units by weight per unit and price per unit for instant material estimates.",go:"tools"},
      {keys:["note","notes","notepad","list","write"],title:"Quick Work Notes",tag:"Daily Tools",body:"Write daily counts, measurements, or reminders saved automatically in your browser.",go:"tools"},
      {keys:["service","services","ecommerce","e-commerce","mobile app","app"],title:"Services & E-Commerce Sector",tag:"KHATU UNIVERSAL",body:"Active services include AI Support, Khatu Study Lab, Daily Tools, and Profile/Search. Mobile App Development and E-Commerce Sector are Coming Soon.",go:"services"},
      {keys:["profile","account","google","sign in","login"],title:"Your Profile",tag:"KHATU UNIVERSAL",body:"Sign in with Google to auto-create and open your persistent profile page with editable display name, role, and Study Lab stats.",go:"profile"},
      {keys:["contact","support","mail","auto mail","email","bug","help"],title:"Auto-Mail Center & Support",tag:"KHATU UNIVERSAL",body:"Submit bugs or feedback from the Contact form to generate a support ticket and trigger the auto-reply workflow.",go:"contact"}
    ];
    const SE_HIST_KEY = "khatu_universal_search_hist_v1";
    const seForm = document.getElementById("khatu-search-form");
    const seInput = document.getElementById("khatu-search-input");
    const seStatus = document.getElementById("khatu-search-status");
    const seResults = document.getElementById("khatu-search-results");
    const seExt = document.getElementById("khatu-search-ext");
    let seTab = "all";


    function buildAiOverviewCard(q, instant, kbHits, wpSummary) {
      let summary = "";
      let pts = [];
      if (instant) {
        summary = `Quick calculated result for "${q}": ${instant.value}.`;
        pts = [instant.sub];
      } else if (kbHits && kbHits.length) {
        summary = kbHits[0].body;
        pts = Array.isArray(kbHits[0].points) ? kbHits[0].points : [];
      } else if (wpSummary) {
        summary = wpSummary;
        pts = ["Summarized from live Wikipedia data."];
      } else {
        summary = `Here are the best matches and quick web links for "${q}". Use World Knowledge or open Google / Wikipedia below for deep reading.`;
        pts = ["Try asking math (e.g. 25 * 14), units (37 c to f), science, India, or 'pehle anda aaya ya murgi'."];
      }
      const ptsHtml = pts.length ? `<ul class="kus-ai-points">${pts.map(x => `<li>${escapeHtml(x)}</li>`).join("")}</ul>` : "";
      return `<div class="kus-ai-overview"><div class="kus-ai-badge">KUS AI Overview · Quick Summary</div><p class="kus-ai-summary">${escapeHtml(summary)}</p>${ptsHtml}</div>`;
    }


    /* KUS Smart Distance & Route Estimator + Google Maps Deep Link */
    const KUS_PLACES = {
      "prayagraj":[25.4358,81.8463],"allahabad":[25.4358,81.8463],"प्रयागराज":[25.4358,81.8463],
      "jammu and kashmir":[33.7782,76.5762],"jammu kashmir":[33.7782,76.5762],"जम्मू कश्मीर":[33.7782,76.5762],"जम्मू और कश्मीर":[33.7782,76.5762],"jammu":[32.7266,74.8570],"जम्मू":[32.7266,74.8570],"kashmir":[34.0837,74.7973],"कश्मीर":[34.0837,74.7973],"srinagar":[34.0837,74.7973],"श्रीनगर":[34.0837,74.7973],"vaishno devi":[33.0308,74.9490],"वैष्णो देवी":[33.0308,74.9490],"ladakh":[34.1526,77.5771],"लद्दाख":[34.1526,77.5771],"leh":[34.1526,77.5771],
      "delhi":[28.6139,77.2090],"new delhi":[28.6139,77.2090],"दिल्ली":[28.6139,77.2090],
      "mumbai":[19.0760,72.8777],"मुंबई":[19.0760,72.8777],"bombay":[19.0760,72.8777],
      "varanasi":[25.3176,82.9739],"banaras":[25.3176,82.9739],"kashi":[25.3176,82.9739],"वाराणसी":[25.3176,82.9739],"बनारस":[25.3176,82.9739],
      "lucknow":[26.8467,80.9462],"लखनऊ":[26.8467,80.9462],
      "agra":[27.1767,78.0081],"आगरा":[27.1767,78.0081],
      "kanpur":[26.4499,80.3319],"कानपुर":[26.4499,80.3319],
      "ayodhya":[26.7922,82.1998],"अयोध्या":[26.7922,82.1998],
      "jaipur":[26.9124,75.7873],"जयपुर":[26.9124,75.7873],
      "khatu":[27.3676,75.4024],"khatu shyam":[27.3676,75.4024],"खाटू":[27.3676,75.4024],"खाटू श्याम":[27.3676,75.4024],
      "kolkata":[22.5726,88.3639],"कोलकाता":[22.5726,88.3639],
      "bengaluru":[12.9716,77.5946],"bangalore":[12.9716,77.5946],"बेंगलुरु":[12.9716,77.5946],
      "hyderabad":[17.3850,78.4867],"हैदराबाद":[17.3850,78.4867],
      "chennai":[13.0827,80.2707],"चेन्नई":[13.0827,80.2707],
      "pune":[18.5204,73.8567],"पुणे":[18.5204,73.8567],
      "ahmedabad":[23.0225,72.5714],"अहमदाबाद":[23.0225,72.5714],
      "surat":[21.1702,72.8311],"सूरत":[21.1702,72.8311],
      "patna":[25.5941,85.1376],"पटना":[25.5941,85.1376],
      "bhopal":[23.2599,77.4126],"भोपाल":[23.2599,77.4126],
      "indore":[22.7196,75.8577],"इंदौर":[22.7196,75.8577],
      "chandigarh":[30.7333,76.7794],"चंडीगढ़":[30.7333,76.7794],
      "shimla":[31.1048,77.1734],"शिमला":[31.1048,77.1734],
      "manali":[32.2432,77.1892],"मनाली":[32.2432,77.1892],
      "haridwar":[29.9457,78.1642],"हरिद्वार":[29.9457,78.1642],
      "rishikesh":[30.0869,78.2676],"ऋषिकेश":[30.0869,78.2676],
      "kedarnath":[30.7346,79.0669],"केदारनाथ":[30.7346,79.0669],
      "himalaya":[30.7346,79.0669],"himalayas":[30.7346,79.0669],"हिमालय":[30.7346,79.0669],
      "dehradun":[30.3165,78.0322],"देहरादून":[30.3165,78.0322],
      "nainital":[29.3919,79.4542],"नैनीताल":[29.3919,79.4542],
      "goa":[15.2993,74.1240],"गोवा":[15.2993,74.1240],
      "udaipur":[24.5854,73.7125],"उदयपुर":[24.5854,73.7125],
      "amritsar":[31.6340,74.8723],"अमृतसर":[31.6340,74.8723],
      "nagpur":[21.1458,79.0882],"नागपुर":[21.1458,79.0882],
      "mathura":[27.4924,77.6737],"मथुरा":[27.4924,77.6737],
      "vrindavan":[27.5806,77.7006],"वृंदावन":[27.5806,77.7006],
      "gorakhpur":[26.7606,83.3732],"गोरखपुर":[26.7606,83.3732],
      "mirzapur":[25.1337,82.5644],"मिर्जापुर":[25.1337,82.5644],
      "pratapgarh":[25.8970,81.9416],"प्रतापगढ़":[25.8970,81.9416],
      "jaunpur":[25.7464,82.6837],"जौनपुर":[25.7464,82.6837],
      "sultanpur":[26.2648,82.0727],"सुल्तानपुर":[26.2648,82.0727],
      "jhansi":[25.4484,78.5685],"झांसी":[25.4484,78.5685],
      "bareilly":[28.3670,79.4304],"बरेली":[28.3670,79.4304],
      "meerut":[28.9845,77.7064],"मेरठ":[28.9845,77.7064],
      "aligarh":[27.8974,78.0880],"अलीगढ़":[27.8974,78.0880],
      "noida":[28.5355,77.3910],"नोएडा":[28.5355,77.3910],
      "ghaziabad":[28.6692,77.4538],"गाजियाबाद":[28.6692,77.4538],
      "jodhpur":[26.2389,73.0243],"जोधपुर":[26.2389,73.0243],
      "bikaner":[28.0229,73.3119],"बीकानेर":[28.0229,73.3119],
      "ajmer":[26.4499,74.6399],"अजमेर":[26.4499,74.6399],
      "sikar":[27.6094,75.1399],"सीकर":[27.6094,75.1399],
      "salasar":[27.7235,74.7186],"सालासर":[27.7235,74.7186],
      "gaya":[24.7914,85.0002],"गया":[24.7914,85.0002],
      "ujjain":[23.1765,75.7885],"उज्जैन":[23.1765,75.7885],
      "gwalior":[26.2183,78.1828],"ग्वालियर":[26.2183,78.1828],
      "jabalpur":[23.1815,79.9864],"जबलपुर":[23.1815,79.9864],
      "badrinath":[30.7433,79.4938],"बद्रीनाथ":[30.7433,79.4938],
      "gangotri":[30.9947,78.9398],"गंगोत्री":[30.9947,78.9398],
      "yamunotri":[31.0140,78.4600],"यमुनोत्री":[31.0140,78.4600],
      "ranchi":[23.3441,85.3096],"रांची":[23.3441,85.3096],
      "guwahati":[26.1445,91.7362],"गुवाहाटी":[26.1445,91.7362],

    };
    function haversineKm(a, b) {
      const toR = d => d * Math.PI / 180;
      const dLat = toR(b[0] - a[0]), dLon = toR(b[1] - a[1]);
      const h = Math.sin(dLat/2)**2 + Math.cos(toR(a[0]))*Math.cos(toR(b[0]))*Math.sin(dLon/2)**2;
      return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    }
    function parseDistanceQuery(raw) {
      if (/^\s*-?\d+(?:\.\d+)?\s*(?:km|m|cm|mm|mi|miles?|ft|in|kg|g|lb|lbs|oz|c|f|k|gb|mb|kb|tb|hr|hrs|min|sec|bigha|acre|sqft|usd|inr|eur)\s+(?:to|in|into)\s+(?:km|m|cm|mm|mi|miles?|ft|in|kg|g|lb|lbs|oz|c|f|k|gb|mb|kb|tb|hr|hrs|min|sec|bigha|acre|sqft|usd|inr|eur)\s*$/i.test(String(raw || ""))) return null;
      const q = raw.trim().replace(/[?!.]+$/g, "");
      const low = q.toLowerCase();
      // Remove filler tail words (Hindi/Hinglish/English)
      const cleaned = low
        .replace(/\b(distance|route|how far|between|ki doori|ki duri|kitni door|kitna door|kitni dur|kitna dur|kitna|kitni|hai|time|drive|from|map|maps|google map)\b/g, " ")
        .replace(/(की दूरी|कितनी दूर|कितना दूर|दूरी|कितनी|कितना|है|रास्ता)/g, " ")
        .replace(/\s+/g, " ").trim();
      let m = cleaned.match(/^(.+?)\s+(?:to|se|से)\s+(.+)$/);
      if (!m) {
        // Also support raw "from X to Y"
        m = low.match(/from\s+(.+?)\s+to\s+(.+?)(?:\s+distance|\s+route|$)/);
      }
      if (!m) return null;
      const origin = m[1].trim().replace(/^(from|यहाँ|यहां)\s*/i, "");
      const dest = m[2].trim().replace(/\s*(ki|का|के|की)$/i, "");
      if (!origin || !dest || origin.length < 2 || dest.length < 2) return null;
      // Only trigger if query looks like a distance/route query OR both places are known cities
      const knownBoth = KUS_PLACES[origin] && KUS_PLACES[dest];
      const hasRouteHint = /(doori|duri|distance|route|far|km|map|दूरी|दूर|रास्ता|\bto\b|\bse\b|से)/i.test(low);
      if (!knownBoth && !hasRouteHint) return null;
      return { origin, dest };
    }

    async function geocodeAnyPlace(name) {
      const local = KUS_PLACES[name.toLowerCase().trim()];
      if (local) return local;
      // 1. OpenStreetMap Nominatim (covers lakhs of Indian villages, towns, tehsils & districts)
      try {
        const u1 = "https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=" + encodeURIComponent(name);
        const r1 = await fetch(u1);
        if (r1.ok) { const a = await r1.json(); if (a && a[0]) return [+a[0].lat, +a[0].lon]; }
      } catch {}
      // 2. Photon (Komoot OSM) global fallback
      try {
        const u2 = "https://photon.komoot.io/api/?limit=1&q=" + encodeURIComponent(name);
        const r2 = await fetch(u2);
        if (r2.ok) {
          const d = await r2.json();
          const c = d && d.features && d.features[0] && d.features[0].geometry && d.features[0].geometry.coordinates;
          if (c && c.length >= 2) return [+c[1], +c[0]];
        }
      } catch {}
      // 3. Global Nominatim fallback
      try {
        const u3 = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(name);
        const r3 = await fetch(u3);
        if (r3.ok) { const a = await r3.json(); if (a && a[0]) return [+a[0].lat, +a[0].lon]; }
      } catch {}
      return null;
    }
    async function fetchRealRoadRoute(origin, dest, oCoords, dCoords) {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${oCoords[1]},${oCoords[0]};${dCoords[1]},${dCoords[0]}?overview=false`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          const rt = data && data.routes && data.routes[0];
          if (rt) {
            const km = Math.round(rt.distance / 1000);
            const totalMins = Math.round(rt.duration / 60);
            const hrs = Math.floor(totalMins / 60), mins = totalMins % 60;
            const tStr = hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;
            const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}&travelmode=driving`;
            const oLabel = origin.charAt(0).toUpperCase() + origin.slice(1);
            const dLabel = dest.charAt(0).toUpperCase() + dest.slice(1);
            const el = document.getElementById("kus-live-route");
            if (el) {
              el.outerHTML = `<div class="kus-route-card" id="kus-live-route">
                <span class="kus-route-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>KUS Live Road Route · Verified</span>
                <div class="kus-route-path">${escapeHtml(oLabel)} → ${escapeHtml(dLabel)}</div>
                <div class="kus-route-stats">
                  <div class="kus-route-stat"><strong>${km.toLocaleString("en-IN")} km</strong><span>Live road distance</span></div>
                  <div class="kus-route-stat"><strong>${tStr}</strong><span>Estimated drive time</span></div>
                </div>
                <a class="btn-gmaps" href="${gmapsUrl}" target="_blank" rel="noopener noreferrer">Open Google Maps →</a>
              </div>`;
            }
          }
        }
      } catch {}
    }

    function buildRouteCard(origin, dest, oCoords, dCoords) {
      const gmapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}&travelmode=driving`;
      let statsHtml = `<div class="kus-route-stat"><strong>Live Route</strong><span>Tap below for exact km &amp; time</span></div>`;
      if (oCoords && dCoords) {
        const roadKm = Math.round(haversineKm(oCoords, dCoords) * 1.24);
        const totalMins = Math.round((roadKm / 55) * 60);
        const hrs = Math.floor(totalMins / 60), mins = totalMins % 60;
        const timeStr = hrs > 0 ? `${hrs} hr ${mins} min` : `${mins} min`;
        statsHtml = `
          <div class="kus-route-stat"><strong>~${roadKm.toLocaleString("en-IN")} km</strong><span>Est. road distance</span></div>
          <div class="kus-route-stat"><strong>~${timeStr}</strong><span>Est. drive time</span></div>
        `;
      }
      const oLabel = origin.charAt(0).toUpperCase() + origin.slice(1);
      const dLabel = dest.charAt(0).toUpperCase() + dest.slice(1);
      return `<div class="kus-route-card" id="kus-live-route">
        <span class="kus-route-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>KUS Route &amp; Distance</span>
        <div class="kus-route-path">${escapeHtml(oLabel)} → ${escapeHtml(dLabel)}</div>
        <div class="kus-route-stats">${statsHtml}</div>
        <a class="btn-gmaps" href="${gmapsUrl}" target="_blank" rel="noopener noreferrer">Open Google Maps →</a>
      </div>`;
    }

    function evalInstantTool(raw) {
      const q = raw.trim();
      // Safe arithmetic expression check (digits, operators, parens, decimals only)
      if (/^[0-9+\-*/().\s]+$/.test(q) && /[+\-*/]/.test(q)) {
        try {
          const val = safeCalc(q);
          if (typeof val === "number" && isFinite(val)) {
            return { label: "Instant Math Answer", value: `${q} = ${Number(val.toFixed(6))}`, sub: "Calculated locally in your browser" };
          }
        } catch {}
      }
      // Unit conversions (e.g., "37 c to f", "50 kg to g", "2.5 l to ml", "10 km to m")
      const um = q.toLowerCase().match(/^(-?\d+(?:\.\d+)?)\s*(c|f|k|kg|g|mg|km|m|cm|l|ml)\s+(?:to|in)\s+(c|f|k|kg|g|mg|km|m|cm|l|ml)$/);
      if (um) {
        const v = parseFloat(um[1]), a = um[2], b = um[3];
        let out = null;
        if (a==="c"&&b==="f") out = `${(v*9/5+32).toFixed(2)} °F`;
        else if (a==="f"&&b==="c") out = `${((v-32)*5/9).toFixed(2)} °C`;
        else if (a==="c"&&b==="k") out = `${(v+273.15).toFixed(2)} K`;
        else if (a==="k"&&b==="c") out = `${(v-273.15).toFixed(2)} °C`;
        else if (a==="kg"&&b==="g") out = `${(v*1000).toLocaleString("en-IN")} g`;
        else if (a==="g"&&b==="kg") out = `${(v/1000).toFixed(4)} kg`;
        else if (a==="g"&&b==="mg") out = `${(v*1000).toLocaleString("en-IN")} mg`;
        else if (a==="km"&&b==="m") out = `${(v*1000).toLocaleString("en-IN")} m`;
        else if (a==="m"&&b==="cm") out = `${(v*100).toLocaleString("en-IN")} cm`;
        else if (a==="l"&&b==="ml") out = `${(v*1000).toLocaleString("en-IN")} mL`;
        else if (a==="ml"&&b==="l") out = `${(v/1000).toFixed(4)} L`;
        if (out) return { label: "Instant Unit Conversion", value: `${v} ${a.toUpperCase()} = ${out}`, sub: "Converted locally in your browser" };
      }
      return null;
    }

    document.querySelectorAll("[data-setab]").forEach(btn => {
      btn.addEventListener("click", () => {
        seTab = btn.getAttribute("data-setab");
        document.querySelectorAll("[data-setab]").forEach(b => b.classList.toggle("active", b === btn));
        if (seInput.value.trim()) runKhatuSearch(seInput.value.trim());
      });
    });
    document.querySelectorAll("[data-qchip]").forEach(c => {
      c.addEventListener("click", () => {
        const q = c.getAttribute("data-qchip");
        seInput.value = q;
        runKhatuSearch(q);
      });
    });

    const homeSeForm = document.getElementById("home-search-form");
    const homeSeInput = document.getElementById("home-search-input");
    if (homeSeForm) {
      homeSeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = homeSeInput.value.trim();
        if (!q) return;
        const hi = document.getElementById("home-inline-results");
        if (hi) hi.classList.add("hidden");
        goToPage("search");
        seInput.value = q;
        runKhatuSearch(q);
      });
    }
    document.querySelectorAll("[data-hsearch]").forEach(c => {
      c.addEventListener("click", () => {
        const q = c.getAttribute("data-hsearch");
        goToPage("search");
        seInput.value = q;
        runKhatuSearch(q);
      });
    });

    async function runKhatuSearch(q) {
      q = String(q || "").trim().slice(0, 160);
      if (!q) return;
      if (khatuIsAttackPayload(q)) {
        showToast("Blocked unsafe query pattern.");
        return;
      }
      if (!khatuAllowAction("search", 12, 10000)) {
        showToast("Too many requests. Please wait a moment.");
        return;
      }
      const t0 = Date.now();
      const hist = loadJSON(SE_HIST_KEY, []).filter(x => x.toLowerCase() !== q.toLowerCase());
      hist.unshift(q);
      saveJSON(SE_HIST_KEY, hist.slice(0, 6));

      const kpEl = document.getElementById("khatu-knowledge-panel");
      seStatus.textContent = `Searching "${q}"...`;
      seResults.innerHTML = "";
      if (kpEl) kpEl.innerHTML = "";
      seExt.classList.remove("hidden");
      seExt.innerHTML = `
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?q=${encodeURIComponent(q)}">Google Web</a>
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}">Google Images</a>
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}">YouTube</a>
        
        <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener noreferrer" href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(q)}"> Wikipedia (EN)</a>
      `;

      // Direct media/news tab shortcuts
      if (seTab === "images") {
        const gImgUrl = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`;
        seStatus.textContent = `Searching live images for "${q}"...`;
        seResults.innerHTML = `<div class="serp-item" style="display:flex;flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;"><div><strong>Live Images for "${escapeHtml(q)}"</strong><span class="serp-cite-url">Loading photos directly inside KUS…</span></div><a class="btn-gmaps" style="background:#38bdf8;color:#082f49;" href="${gImgUrl}" target="_blank" rel="noopener noreferrer">Open Google Images →</a></div><div id="kus-img-grid-box" class="kus-img-grid"></div>`;
        const gBox = document.getElementById("kus-img-grid-box");
        try {
          const imgs = [];
          const wpImgUrl = "https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=" + encodeURIComponent(q) + "&gsrlimit=12&prop=pageimages&piprop=thumbnail&pithumbsize=480&format=json&origin=*";
          const r1 = await fetch(wpImgUrl);
          if (r1.ok) {
            const d1 = await r1.json();
            const pages = d1 && d1.query && d1.query.pages ? Object.values(d1.query.pages) : [];
            pages.forEach(pg => {
              if (pg.thumbnail && pg.thumbnail.source) {
                imgs.push({ src: pg.thumbnail.source, title: pg.title, href: "https://en.wikipedia.org/wiki/" + encodeURIComponent(pg.title.replace(/ /g, "_")) });
              }
            });
          }
          if (imgs.length < 4) {
            const cmUrl = "https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=" + encodeURIComponent(q) + "&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=480&format=json&origin=*";
            const r2 = await fetch(cmUrl);
            if (r2.ok) {
              const d2 = await r2.json();
              const pages = d2 && d2.query && d2.query.pages ? Object.values(d2.query.pages) : [];
              pages.forEach(pg => {
                const info = pg.imageinfo && pg.imageinfo[0];
                if (info && info.mime && info.mime.startsWith("image/") && (info.thumburl || info.url)) {
                  imgs.push({ src: info.thumburl || info.url, title: pg.title.replace(/^File:/i, "").replace(/\.[^.]+$/, ""), href: info.descriptionurl || info.url });
                }
              });
            }
          }
          if (imgs.length && gBox) {
            seStatus.textContent = `Showing ${imgs.length} live image(s) for "${q}"`;
            gBox.innerHTML = imgs.slice(0, 12).map(im => `<a class="kus-img-card" href="${safeHttpsUrl(im.href)}" target="_blank" rel="noopener noreferrer"><img src="${safeHttpsUrl(im.src)}" alt="${escapeHtml(im.title)}" loading="lazy"><span>${escapeHtml(im.title)}</span></a>`).join("");
          } else if (gBox) {
            seStatus.textContent = `No inline preview images returned — tap Open Google Images above.`;
          }
        } catch {
          seStatus.textContent = `Live image fetch requires internet — tap Open Google Images above.`;
        }
        return;
      }
      if (seTab === "videos" || seTab === "news") {
        const label = seTab === "videos" ? "Videos" : "News";
        const extUrl = seTab === "videos"
          ? `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
          : `https://news.google.com/search?q=${encodeURIComponent(q)}`;
        seStatus.textContent = `KUS ${label} · Ready`;
        seResults.innerHTML = `<div class="serp-item"><div class="serp-cite"><span class="serp-fav">K</span><div><strong>KUS ${label}</strong><span class="serp-cite-url">khatuuniversal.in › search › ${seTab}</span></div></div><a class="serp-title" href="${extUrl}" target="_blank" rel="noopener noreferrer">Open live ${label} for "${escapeHtml(q)}" →</a><p class="serp-snip">Browse verified external ${label.toLowerCase()} results for "${escapeHtml(q)}" in a new tab.</p></div>`;
        return;
      }

      const low = q.toLowerCase();
      const instant = evalInstantTool(q);
      const kbHits = SE_KB.filter(item =>
        item.keys.some(k => low.includes(k) || k.includes(low)) ||
        item.title.toLowerCase().includes(low) ||
        item.body.toLowerCase().includes(low)
      );

      const blocks = [];
      const routeReq = parseDistanceQuery(q);
      if (routeReq) {
        const oC = KUS_PLACES[routeReq.origin] || null;
        const dC = KUS_PLACES[routeReq.dest] || null;
        blocks.push(buildRouteCard(routeReq.origin, routeReq.dest, oC, dC));
        if (seTab === "all" || seTab === "web") {
          Promise.all([
            oC ? Promise.resolve(oC) : geocodeAnyPlace(routeReq.origin),
            dC ? Promise.resolve(dC) : geocodeAnyPlace(routeReq.dest)
          ]).then(([oc2, dc2]) => {
            if (oc2 && dc2) {
              const el = document.getElementById("kus-live-route");
              if (el && (!oC || !dC)) el.outerHTML = buildRouteCard(routeReq.origin, routeReq.dest, oc2, dc2);
              fetchRealRoadRoute(routeReq.origin, routeReq.dest, oc2, dc2);
            }
          });
        }
      }
      // 0. Instant Google Maps Quick Card for any place/location query (even single place!)
      const isLocWord = /\b(map|maps|location|direction|directions|where is|distance|route|navigate|temple|mandir|station|airport|near)\b|मैप|नक्शा|लोकेशन|रास्ता|दूरी|कहां है|कहाँ है|मंदिर|स्टेशन|एयरपोर्ट/i.test(q);
      const hasKnownPlace = typeof KUS_PLACES === "object" && Object.keys(KUS_PLACES).some(pk => pk.length >= 3 && low.includes(pk));
      if ((isLocWord || hasKnownPlace) && (seTab === "all" || seTab === "ai" || seTab === "web")) {
        const cleanPlace = q.replace(/\b(location|google map|map of|maps|where is|in india|ki doori|kaise jaye)\b|मैप|नक्शा|लोकेशन|कहां है|कहाँ है|की दूरी/gi, "").trim() || q;
        const gPlaceUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cleanPlace)}`;
        const gDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(cleanPlace)}`;
        blocks.push(`<div class="kus-map-quick"><div class="kus-map-quick-info"><span class="kus-route-badge"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;margin-right:4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>Google Maps · Instant Location</span><strong>${escapeHtml(cleanPlace)}</strong><span>View live map, photos, reviews &amp; turn-by-turn route directly on Google Maps.</span></div><div class="kus-map-quick-actions"><a class="btn-gmaps" href="${gPlaceUrl}" target="_blank" rel="noopener noreferrer">Open Google Maps →</a><a class="btn btn-ghost btn-sm" href="${gDirUrl}" target="_blank" rel="noopener noreferrer">Get Directions</a></div></div>`);
      }

      // 1. AI Overview ALWAYS first on All / AI tabs
      if (seTab === "all" || seTab === "ai") {
        blocks.push(buildAiOverviewCard(q, instant, kbHits, ""));
      }
      if (instant) {
        blocks.push(`<div class="se-instant-card"><span class="se-res-meta">${instant.label}</span><strong>${escapeHtml(instant.value)}</strong><span style="font-size:0.74rem;color:#bae6fd;">${instant.sub}</span></div>`);
      }

      // 2. Right Knowledge Panel
      if (kpEl && kbHits.length) {
        const kp = kbHits[0];
        const actBtn = kp.go ? `<button type="button" class="btn btn-accent btn-sm" data-se-go="${kp.go}" style="width:100%;">Open ${escapeHtml(kp.title)}</button>` : "";
        kpEl.innerHTML = `<div class="serp-kp"><h3>${escapeHtml(kp.title)}</h3><span class="serp-kp-sub">${escapeHtml(kp.tag)}</span><p>${escapeHtml(kp.body)}</p>${actBtn}</div>`;
        kpEl.querySelectorAll("[data-se-go]").forEach(b => b.addEventListener("click", () => goToPage(b.getAttribute("data-se-go"))));
      }

      // 3. Google-style organic results
      if (seTab !== "ai") {
        kbHits.forEach(it => {
          const urlLabel = it.go ? `khatuuniversal.in › ${it.go}` : `khatuuniversal.in › knowledge › ${it.tag.toLowerCase().replace(/\s+/g,"-")}`;
          const titleEl = it.go
            ? `<a class="serp-title" href="#${it.go}" data-se-go="${it.go}">${escapeHtml(it.title)}</a>`
            : `<a class="serp-title" href="https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(it.title)}" target="_blank" rel="noopener noreferrer">${escapeHtml(it.title)}</a>`;
          blocks.push(`<div class="serp-item"><div class="serp-cite"><span class="serp-fav">${escapeHtml(it.tag.charAt(0).toUpperCase())}</span><div><strong>${escapeHtml(it.tag)}</strong><span class="serp-cite-url">${escapeHtml(urlLabel)}</span></div></div>${titleEl}<p class="serp-snip">${escapeHtml(it.body)}</p></div>`);
        });
        if (seTab === "all" || seTab === "site") {
          SEARCH_INDEX.filter(i => i.title.toLowerCase().includes(low) || i.desc.toLowerCase().includes(low) || i.badge.toLowerCase().includes(low))
            .slice(0, 4).forEach(it => {
              blocks.push(`<div class="serp-item"><div class="serp-cite"><span class="serp-fav">K</span><div><strong>KHATU UNIVERSAL</strong><span class="serp-cite-url">khatuuniversal.in › ${escapeHtml(it.page)}</span></div></div><a class="serp-title" href="#${it.page}" data-se-go="${it.page}">${escapeHtml(it.title)}</a><p class="serp-snip">${escapeHtml(it.desc)}</p></div>`);
            });
        }
      }

      // 4. People Also Ask accordion
      if (seTab === "all") {
        const paa = [
          { q: "पहले अंडा आया या मुर्गी?", a: "विज्ञान के अनुसार पहले अंडा आया—दो पक्षी-पूर्वजों के DNA म्यूटेशन से पहले अंडे में आधुनिक मुर्गी बनी।" },
          { q: "How do I use the Khatu Study Lab?", a: "Open Study Lab, tap 2+ chemicals (or pick a preset), toggle the burner, and hit Save to export later." },
          { q: "Where are the daily worker counting tools?", a: "Open Daily Tools for the Item Counter, Wage & Overtime Calculator, Bulk Quantity Calculator, and Work Notes." }
        ];
        blocks.push(`<div class="serp-paa"><div class="serp-paa-title">People also ask</div>${paa.map((x, idx) => `<div><button type="button" class="serp-paa-btn" data-paa="${idx}"><span>${escapeHtml(x.q)}</span><span>+</span></button><div class="serp-paa-ans hidden" id="paa-ans-${idx}">${escapeHtml(x.a)}</div></div>`).join("")}</div>`);
      }

      // Paint immediately, then enrich with live Wikipedia results when online
      function renderBlocks(arr) {
        seResults.innerHTML = arr.join("");
        const secs = ((Date.now() - t0) / 1000).toFixed(2);
        seStatus.textContent = `About ${arr.length} results (${secs} seconds)`;
        seResults.querySelectorAll("[data-se-go]").forEach(a => a.addEventListener("click", (e) => { e.preventDefault(); goToPage(a.getAttribute("data-se-go")); }));
        seResults.querySelectorAll("[data-paa]").forEach(b => b.addEventListener("click", () => {
          const ans = document.getElementById("paa-ans-" + b.getAttribute("data-paa"));
          if (ans) ans.classList.toggle("hidden");
        }));
      }
      renderBlocks(blocks);

      if (seTab === "all" || seTab === "web") {
        try {
          const wpUrl = "https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=6&srsearch=" + encodeURIComponent(q);
          const res = await fetch(wpUrl);
          if (res.ok) {
            const data = await res.json();
            const list = (data && data.query && data.query.search) || [];
            if (list.length && !kbHits.length && !instant && blocks.length && blocks[0].includes("kus-ai-overview")) {
              blocks[0] = buildAiOverviewCard(q, null, [], list[0].snippet.replace(/<[^>]+>/g, "") + "…");
            }
            list.forEach(item => {
              const cleanSnip = item.snippet.replace(/<[^>]+>/g, "");
              const url = "https://en.wikipedia.org/wiki/" + encodeURIComponent(item.title.replace(/ /g, "_"));
              blocks.push(`<div class="serp-item"><div class="serp-cite"><span class="serp-fav">W</span><div><strong>Wikipedia</strong><span class="serp-cite-url">en.wikipedia.org › wiki › ${escapeHtml(item.title)}</span></div></div><a class="serp-title" href="${url}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a><p class="serp-snip">${escapeHtml(cleanSnip)}…</p></div>`);
            });
            renderBlocks(blocks);
          }
        } catch {}
      }
    }
    seForm.addEventListener("submit", (e) => {
      e.preventDefault();
      runKhatuSearch(seInput.value.trim());
    });

    /* Lab Stopwatch Timer */
    let labTimerInt = null, labTimerMs = 0, labTimerStart = 0;
    window.stopScienceLabOnLogout = function() {
      if (labTimerInt) { clearInterval(labTimerInt); labTimerInt = null; }
      labTimerMs = 0; labTimerStart = 0;
      const b = document.getElementById("lt-start") || document.querySelector("[id*='lt-btn']");
      if (b) b.textContent = "Start";
      if (typeof renderTimer === "function") try { renderTimer(); } catch {}
      const burner = document.getElementById("burner-toggle");
      if (burner && burner.classList && burner.classList.contains("on")) burner.click();
      if (typeof window.closeUnifiedAgent === "function") try { window.closeUnifiedAgent(); } catch {}
    };
    const ltDisp = document.getElementById("lab-timer-display");
    const ltBtn = document.getElementById("lab-timer-toggle");
    function renderTimer() {
      const total = labTimerMs + (labTimerInt ? (Date.now() - labTimerStart) : 0);
      const mins = Math.floor(total / 60000);
      const secs = Math.floor((total % 60000) / 1000);
      const tenths = Math.floor((total % 1000) / 100);
      ltDisp.textContent = `${String(mins).padStart(2,"0")}:${String(secs).padStart(2,"0")}.${tenths}`;
    }
    ltBtn.addEventListener("click", () => {
      if (labTimerInt) {
        labTimerMs += Date.now() - labTimerStart;
        clearInterval(labTimerInt); labTimerInt = null;
        ltBtn.textContent = "Start";
      } else {
        labTimerStart = Date.now();
        labTimerInt = setInterval(renderTimer, 100);
        ltBtn.textContent = "Pause";
      }
    });
    document.getElementById("lab-timer-reset").addEventListener("click", () => {
      if (labTimerInt) { clearInterval(labTimerInt); labTimerInt = null; }
      labTimerMs = 0; ltBtn.textContent = "Start"; renderTimer();
    });

    /* Export Saved Notebook (.txt) */
    document.getElementById("btn-export-notebook").addEventListener("click", () => {
      if (!store.saved.length) return showToast("No saved experiments to export.");
      const lines = ["KHATU UNIVERSAL — Saved Lab Notebook", "=".repeat(40), ...store.saved.map((e, i) => `${i+1}. [${e.type}] ${e.eq}`)];
      const blob = new Blob([lines.join("\n")], { type: "text/plain" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "khatu-science-lab-notebook.txt";
      a.click();
      showToast("Notebook exported as .txt!");
    });

    /* Interactive Chemistry Quiz */
    const QUIZ_QS = [
      { q: "Which chemical gives the classic hydrogen 'pop test' with Zinc (Zn)?", opts: ["HCl", "NaCl", "Water", "Starch"], ans: 0 },
      { q: "Which solution detects Starch by turning blue-black?", opts: ["Iodine (I₂)", "Vinegar", "Baking Soda", "Ammonia"], ans: 0 },
      { q: "What is the chemical formula of Sulfuric Acid?", opts: ["HCl", "H₂SO₄", "NaOH", "CaCO₃"], ans: 1 },
      { q: "Which gas is released when Baking Soda reacts with Vinegar?", opts: ["Oxygen (O₂)", "Carbon Dioxide (CO₂)", "Nitrogen (N₂)", "Helium (He)"], ans: 1 },
      { q: "What is the pH of a neutral aqueous solution at 25°C?", opts: ["1.0", "5.0", "7.0", "12.0"], ans: 2 },
      { q: "Which indicator turns bright magenta-pink in a base (NaOH)?", opts: ["Phenolphthalein", "Iodine", "Table Salt", "Chalk Powder"], ans: 0 },
      { q: "Mixing Copper Sulfate (CuSO₄) with Ammonia (NH₃) produces what color?", opts: ["Deep Royal Blue", "Bright Yellow", "Pure White", "Dark Brown"], ans: 0 },
      { q: "What white precipitate forms when AgNO₃ reacts with NaCl?", opts: ["AgCl", "CuSO₄", "ZnCl₂", "Na₂SO₄"], ans: 0 }
    ];
    let qIdx = 0, qScore = 0, qTotal = 0, qLocked = false;
    function renderQuiz() {
      const item = QUIZ_QS[qIdx % QUIZ_QS.length];
      qLocked = false;
      document.getElementById("quiz-score-badge").textContent = `Score: ${qScore} / ${qTotal}`;
      document.getElementById("quiz-q-text").textContent = `Q${(qIdx % QUIZ_QS.length) + 1}. ${item.q}`;
      document.getElementById("quiz-feedback").textContent = "";
      const box = document.getElementById("quiz-opts");
      box.innerHTML = item.opts.map((o, i) => `<button type="button" class="quiz-opt-btn" data-qopt="${i}">${escapeHtml(o)}</button>`).join("");
      box.querySelectorAll("[data-qopt]").forEach(b => b.addEventListener("click", () => {
        if (qLocked) return;
        qLocked = true;
        qTotal += 1;
        const pick = +b.getAttribute("data-qopt");
        if (pick === item.ans) {
          qScore += 1; b.classList.add("correct");
          document.getElementById("quiz-feedback").textContent = "Correct!";
        } else {
          b.classList.add("wrong");
          box.querySelector(`[data-qopt="${item.ans}"]`).classList.add("correct");
          document.getElementById("quiz-feedback").textContent = `Correct answer: ${item.opts[item.ans]}`;
        }
        document.getElementById("quiz-score-badge").textContent = `Score: ${qScore} / ${qTotal}`;
      }));
    }
    document.getElementById("quiz-next-btn").addEventListener("click", () => { qIdx += 1; renderQuiz(); });
    document.getElementById("quiz-reset-btn").addEventListener("click", () => { qIdx = 0; qScore = 0; qTotal = 0; renderQuiz(); });
    renderQuiz();


    const homeOpenAiMini = document.getElementById("home-open-ai-mini");
    if (homeOpenAiMini) homeOpenAiMini.addEventListener("click", () => aiPanel.classList.remove("hidden"));


    /* Slide-Left Search Knob → Green Done Checkmark & Auto-Search */
    (function initSlideSearch() {
      const form = document.getElementById("home-search-form");
      const btn = document.getElementById("slide-search-btn");
      const fill = document.getElementById("slide-green-fill");
      const inp = document.getElementById("home-search-input");
      if (!form || !btn || !fill) return;
      const mag = btn.querySelector(".ico-mag");
      const chk = btn.querySelector(".ico-check");
      let dragging = false, startX = 0, maxDrag = 160, curDx = 0, didDrag = false;

      function applyProgress(p) {
        const clamped = Math.max(0, Math.min(1, p));
        fill.style.width = (clamped * 100).toFixed(1) + "%";
        btn.style.transform = `translateX(${(-clamped * maxDrag).toFixed(1)}px)`;
        if (mag && chk) {
          mag.style.opacity = String(1 - clamped);
          mag.style.transform = `scale(${(1 - clamped * 0.45).toFixed(2)}) rotate(${(clamped * 25).toFixed(1)}deg)`;
          chk.style.opacity = String(clamped);
          chk.style.transform = `scale(${(0.5 + clamped * 0.5).toFixed(2)}) rotate(${(-25 + clamped * 25).toFixed(1)}deg)`;
        }
        const g = Math.round(clamped * 197);
        if (clamped > 0.12) {
          btn.style.background = `rgba(34, ${Math.min(220, 120 + Math.round(clamped * 77))}, 94, ${(0.25 + clamped * 0.72).toFixed(2)})`;
          btn.style.borderColor = `rgba(74, 222, 128, ${(0.4 + clamped * 0.6).toFixed(2)})`;
          btn.style.color = clamped > 0.55 ? "#052e16" : "#f0f9ff";
        } else {
          btn.style.background = "";
          btn.style.borderColor = "";
          btn.style.color = "";
        }
      }

      function resetKnob() {
        btn.classList.remove("is-done");
        form.classList.remove("dragging");
        if (mag && chk) { mag.style.opacity = ""; mag.style.transform = ""; chk.style.opacity = ""; chk.style.transform = ""; }
        btn.style.transform = "";
        btn.style.background = "";
        btn.style.borderColor = "";
        btn.style.color = "";
        fill.style.width = "0%";
      }

      function fireGreenSearch() {
        btn.classList.add("is-done");
        fill.style.width = "100%";
        btn.style.transform = `translateX(${-maxDrag}px)`;
        if (mag && chk) { mag.style.opacity = "0"; chk.style.opacity = "1"; chk.style.transform = "scale(1) rotate(0deg)"; }
        const q = (inp && inp.value.trim()) || "";
        if (q) form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
        else if (inp) inp.focus();
        setTimeout(resetKnob, 950);
      }

      btn.addEventListener("pointerdown", (e) => {
        dragging = true;
        didDrag = false;
        startX = e.clientX;
        const rect = form.getBoundingClientRect ? form.getBoundingClientRect() : { width: 320 };
        maxDrag = Math.max(90, Math.min(240, rect.width * 0.58));
        form.classList.add("dragging");
        if (btn.setPointerCapture) try { btn.setPointerCapture(e.pointerId); } catch {}
      });
      btn.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        curDx = Math.max(0, startX - e.clientX);
        if (curDx > 6) didDrag = true;
        applyProgress(curDx / maxDrag);
      });
      function finishDrag() {
        if (!dragging) return;
        dragging = false;
        form.classList.remove("dragging");
        const ratio = curDx / maxDrag;
        curDx = 0;
        if (didDrag && ratio >= 0.45) {
          fireGreenSearch();
        } else if (didDrag) {
          resetKnob();
        }
      }
      btn.addEventListener("pointerup", finishDrag);
      btn.addEventListener("pointercancel", finishDrag);
      btn.addEventListener("click", (e) => {
        if (didDrag) { e.preventDefault(); didDrag = false; return; }
        e.preventDefault();
        const rect = form.getBoundingClientRect ? form.getBoundingClientRect() : { width: 320 };
        maxDrag = Math.max(90, Math.min(240, rect.width * 0.58));
        fireGreenSearch();
      });
    })();


    /* Voice Search Helper (Web Speech API) */
    function bindVoiceSearch(btnId, inputEl, onResult) {
      const btn = document.getElementById(btnId);
      if (!btn || !inputEl) return;
      btn.addEventListener("click", () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) return showToast("Voice search isn't supported in this browser.");
        try {
          const rec = new SR();
          rec.lang = "en-IN";
          rec.interimResults = false;
          btn.classList.add("listening");
          rec.onresult = (e) => {
            const text = (e.results && e.results[0] && e.results[0][0] && e.results[0][0].transcript) || "";
            if (text) { inputEl.value = text; onResult(text); }
          };
          rec.onerror = () => showToast("Could not hear clearly. Try typing.");
          rec.onend = () => btn.classList.remove("listening");
          rec.start();
        } catch { btn.classList.remove("listening"); }
      });
    }
    bindVoiceSearch("home-mic-btn", document.getElementById("home-search-input"), (q) => {
      goToPage("search");
      seInput.value = q;
      runKhatuSearch(q);
    });
    bindVoiceSearch("se-mic-btn", document.getElementById("khatu-search-input"), (q) => runKhatuSearch(q));

    /* Recent Searches Strip on #search */
    function renderRecentSearches() {
      const bar = document.getElementById("se-recent-bar");
      if (!bar) return;
      const hist = loadJSON(SE_HIST_KEY, []);
      if (!hist.length) { bar.classList.add("hidden"); return; }
      bar.classList.remove("hidden");
      bar.innerHTML = `<span>Recent:</span>` + hist.map(h => `<button type="button" class="se-chip" data-rchip="${escapeHtml(h)}">${escapeHtml(h)}</button>`).join("") + `<button type="button" class="se-chip" id="se-clear-hist">Clear</button>`;
      bar.querySelectorAll("[data-rchip]").forEach(b => b.addEventListener("click", () => {
        const q = b.getAttribute("data-rchip");
        seInput.value = q; runKhatuSearch(q);
      }));
      const clr = document.getElementById("se-clear-hist");
      if (clr) clr.addEventListener("click", () => { try { localStorage.removeItem(SE_HIST_KEY); } catch {} renderRecentSearches(); });
    }
    renderRecentSearches();

    /* Services Filter Pills + Share Site */
    document.querySelectorAll("[data-svcfilter]").forEach(btn => {
      btn.addEventListener("click", () => {
        const f = btn.getAttribute("data-svcfilter");
        document.querySelectorAll("[data-svcfilter]").forEach(b => b.classList.toggle("active", b === btn));
        document.querySelectorAll("#page-services .svc-card").forEach(card => {
          const isSoon = !!card.querySelector(".svc-badge.soon");
          card.style.display = (f === "all" || (f === "soon" && isSoon) || (f === "live" && !isSoon)) ? "" : "none";
        });
        const ecom = document.getElementById("svc-ecommerce");
        if (ecom) ecom.style.display = (f === "live") ? "none" : "";
      });
    });
    const shareBtn = document.getElementById("btn-share-site");
    if (shareBtn) shareBtn.addEventListener("click", async () => {
      const shareData = { title: "KHATU UNIVERSAL", text: "Check out KHATU UNIVERSAL — KUS Search, Study Lab & Daily Tools!", url: window.location.href };
      try {
        if (navigator.share) await navigator.share(shareData);
        else if (navigator.clipboard) { await navigator.clipboard.writeText(window.location.href); showToast("Link copied to clipboard!"); }
      } catch {}
    });

    /* Daily Tools Upgrades: Copy Pay Summary, Export Counts, Copy Note, % & Discount Calc */
    const wgCopy = document.getElementById("wg-copy-btn");
    if (wgCopy) wgCopy.addEventListener("click", () => {
      const txt = `KHATU UNIVERSAL Wage Summary\n${document.getElementById("wg-breakdown").textContent}\nTotal Pay: ${document.getElementById("wg-total").textContent}`;
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => showToast("Pay summary copied!")).catch(() => showToast("Copied!"));
      else showToast(txt);
    });
    const tExp = document.getElementById("tally-export");
    if (tExp) tExp.addEventListener("click", () => {
      const lines = ["KHATU UNIVERSAL — Saved Counts", "=".repeat(32), `Current (${tallyState.label}): ${tallyState.count}`, ...tallyState.saved.map(s => `${s.label}: ${s.count} (${s.time})`)];
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
      a.download = "khatu-tally-counts.txt";
      a.click();
      showToast("Counts exported as .txt!");
    });
    const nCopy = document.getElementById("notes-copy");
    if (nCopy) nCopy.addEventListener("click", () => {
      const v = document.getElementById("quick-notes-input").value;
      if (!v.trim()) return showToast("Write a note first.");
      if (navigator.clipboard) navigator.clipboard.writeText(v).then(() => showToast("Notes copied!")).catch(() => {});
    });
    function updatePctCalc() {
      const amt = Math.max(0, parseFloat(document.getElementById("pc-amount").value) || 0);
      const rate = Math.max(0, parseFloat(document.getElementById("pc-rate").value) || 0);
      const part = (amt * rate) / 100;
      document.getElementById("pc-part").textContent = `${rate}% = ₹${part.toLocaleString("en-IN")} | After Discount: ₹${Math.max(0, amt - part).toLocaleString("en-IN")}`;
      document.getElementById("pc-added").textContent = `₹${(amt + part).toLocaleString("en-IN")} (+%)`;
    }
    ["pc-amount","pc-rate"].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener("input", updatePctCalc); });
    if (document.getElementById("pc-amount")) updatePctCalc();

    /* Study Lab Upgrades: Chemical Filter + Copy Equation */
    const rFilt = document.getElementById("reagent-filter");
    if (rFilt) rFilt.addEventListener("input", () => {
      const q = rFilt.value.trim().toLowerCase();
      document.querySelectorAll("#reagent-grid .reagent-btn").forEach(b => {
        b.style.display = (!q || b.textContent.toLowerCase().includes(q)) ? "" : "none";
      });
    });
    const cpEq = document.getElementById("btn-copy-eq");
    if (cpEq) cpEq.addEventListener("click", () => {
      const eq = document.getElementById("eq-formula").textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(eq).then(() => showToast("Equation copied!")).catch(() => {});
    });

    let __kuResizeTimer=null;window.addEventListener("resize",function(){clearTimeout(__kuResizeTimer);__kuResizeTimer=setTimeout(initSpace,180);},{passive:true}); initSpace(); requestAnimationFrame(frame);
    document.getElementById("yr").textContent=new Date().getFullYear();

    /* Auto-Expiring Left-Side NEW Tag System (auto-removes at data-new-until midnight IST) */
    function syncNewTags(nowMs) {
      const now = typeof nowMs === "number" ? nowMs : Date.now();
      document.querySelectorAll("[data-new-until]").forEach(el => {
        const raw = el.getAttribute("data-new-until");
        const exp = new Date(raw).getTime();
        const isActive = !isNaN(exp) && now <= exp;
        const oldStrip = el.querySelector(":scope > .ku-new-strip");
        const oldBadge = el.querySelector(":scope > .ku-new-badge");
        if (isActive) {
          el.classList.add("ku-is-new");
          if (!oldStrip && el.tagName !== "H2" && !el.classList.contains("lab-chip-btn")) {
            const s = document.createElement("span");
            s.className = "ku-new-strip";
            s.setAttribute("aria-hidden", "true");
            el.prepend(s);
          }
          if (!oldBadge) {
            const b = document.createElement("span");
            b.className = "ku-new-badge";
            b.textContent = el.getAttribute("data-new-label") || "NEW";
            if (el.classList.contains("card")) {
              b.style.marginBottom = "8px";
            }
            el.prepend(b);
          }
        } else {
          el.classList.remove("ku-is-new");
          if (oldStrip) oldStrip.remove();
          if (oldBadge) oldBadge.remove();
        }
      });
    }
    syncNewTags();
    setInterval(syncNewTags, 30000);

    /* Study Lab: Molar Mass Calculator */
    const ATOMIC_MASS = {
      H:1.008, He:4.003, Li:6.94, Be:9.012, B:10.81, C:12.011, N:14.007, O:15.999,
      F:18.998, Ne:20.18, Na:22.99, Mg:24.305, Al:26.982, Si:28.085, P:30.974, S:32.06,
      Cl:35.45, Ar:39.948, K:39.098, Ca:40.078, Fe:55.845, Cu:63.546, Zn:65.38, Br:79.904,
      Ag:107.868, I:126.904, Ba:137.327, Au:196.967, Hg:200.59, Pb:207.2
    };
    function parseFormulaCounts(formula) {
      const f = String(formula || "").trim().slice(0, 40);
      if (!f || !/^[A-Za-z0-9()]+$/.test(f)) return null;
      const stack = [Object.create(null)];
      let i = 0;
      while (i < f.length) {
        const ch = f[i];
        if (ch === "(") { stack.push(Object.create(null)); i++; }
        else if (ch === ")") {
          i++;
          if (stack.length < 2) return null;
          let numStr = "";
          while (i < f.length && /\d/.test(f[i])) { numStr += f[i++]; }
          const mult = numStr ? parseInt(numStr, 10) : 1;
          const group = stack.pop();
          const top = stack[stack.length - 1];
          for (const el in group) top[el] = (top[el] || 0) + group[el] * mult;
        } else if (/[A-Z]/.test(ch)) {
          let sym = ch; i++;
          if (i < f.length && /[a-z]/.test(f[i])) sym += f[i++];
          if (!(sym in ATOMIC_MASS)) return { unknown: sym };
          let numStr = "";
          while (i < f.length && /\d/.test(f[i])) { numStr += f[i++]; }
          const cnt = numStr ? parseInt(numStr, 10) : 1;
          const top = stack[stack.length - 1];
          top[sym] = (top[sym] || 0) + cnt;
        } else {
          return null;
        }
      }
      if (stack.length !== 1) return null;
      return stack[0];
    }
    function calcMolarMass(formula) {
      const counts = parseFormulaCounts(formula);
      if (!counts) return { error: "Invalid formula. Use valid symbols like H2O, H2SO4, or Ca(OH)2." };
      if (counts.unknown) return { error: `Element "${counts.unknown}" is not in the quick table.` };
      let total = 0;
      const parts = [];
      for (const sym of Object.keys(counts)) {
        const cnt = counts[sym];
        const mass = ATOMIC_MASS[sym] * cnt;
        total += mass;
        parts.push({ sym, cnt, mass });
      }
      return { total, parts };
    }
    function renderMolarMass(formula) {
      const out = document.getElementById("molar-output");
      if (!out) return;
      const res = calcMolarMass(formula);
      if (res.error) {
        out.innerHTML = `<div style="color:#fda4af;font-size:0.86rem;">${escapeHtml(res.error)}</div>`;
        return;
      }
      const rows = res.parts.map(pt => `<div class="molar-row"><span>${escapeHtml(pt.sym)} × ${pt.cnt}</span><strong>${pt.mass.toFixed(3)} g/mol (${((pt.mass/res.total)*100).toFixed(1)}%)</strong></div>`).join("");
      out.innerHTML = `<div style="font-size:0.75rem;color:var(--ink-sub);">Formula: <strong style="color:#e0f2fe;">${escapeHtml(formula)}</strong></div><div class="molar-total">${res.total.toFixed(3)} g/mol</div><div class="molar-rows">${rows}</div>`;
    }
    const molarInput = document.getElementById("molar-input");
    const molarBtn = document.getElementById("molar-calc-btn");
    if (molarBtn && molarInput) {
      molarBtn.addEventListener("click", () => renderMolarMass(molarInput.value));
      molarInput.addEventListener("keydown", e => { if (e.key === "Enter") renderMolarMass(molarInput.value); });
      document.querySelectorAll("[data-formula]").forEach(b => b.addEventListener("click", () => {
        const f = b.getAttribute("data-formula");
        molarInput.value = f;
        renderMolarMass(f);
      }));
      renderMolarMass(molarInput.value);
    }

    /* Study Lab: Interactive pH Scale Explorer (0–14) */
    const PH_DATA = [
      [0,"#991b1b","Strong Acid","Battery Acid / Conc. HCl","Highly corrosive; H⁺ concentration = 1 mol/L. Handle only with lab protection."],
      [1,"#dc2626","Strong Acid","Gastric (Stomach) Acid","pH 1–2 helps break down food and kill harmful microbes inside the stomach."],
      [2,"#ea580c","Strong Acid","Lemon Juice / Vinegar","Contains citric acid (lemon) or acetic acid (CH₃COOH in vinegar)."],
      [3,"#f97316","Acidic","Orange Juice / Soft Drinks","Sour taste; frequent acidic drinks can gradually wear tooth enamel."],
      [4,"#f59e0b","Acidic","Tomato Juice / Acid Rain","Mildly acidic; normal rain is ~5.6 while polluted acid rain drops near 4."],
      [5,"#eab308","Weak Acid","Black Coffee / Bananas","Slightly acidic everyday drinks and foods."],
      [6,"#84cc16","Weak Acid","Milk / Saliva","Very close to neutral; fresh milk has pH ~6.5–6.7."],
      [7,"#10b981","Neutral","Pure Water (H₂O)","Equal H⁺ and OH⁻ ions. Ideal neutral reference point."],
      [8,"#14b8a6","Weak Base","Sea Water / Egg White","Slightly alkaline due to dissolved natural salts."],
      [9,"#06b6d4","Weak Base","Baking Soda (NaHCO₃)","Used in cooking and neutralizing mild acid spills or heartburn."],
      [10,"#0ea5e9","Alkaline","Milk of Magnesia (Mg(OH)₂)","Common antacid that safely neutralizes excess stomach acid."],
      [11,"#3b82f6","Base","Household Ammonia (NH₃)","Used in glass & surface cleaners; avoid mixing with bleach."],
      [12,"#6366f1","Strong Base","Soapy Water / Lime Water","Feels slippery due to hydroxide (OH⁻) ions."],
      [13,"#7c3aed","Strong Base","Bleach (NaClO)","Strong disinfectant; wear gloves and ventilate well."],
      [14,"#581c87","Strongest Base","Drain Cleaner (NaOH)","Caustic soda (pH ~14); severely corrosive—avoid skin contact."]
    ];
    const phSpec = document.getElementById("ph-spectrum");
    const phDetail = document.getElementById("ph-detail");
    const phGrid = document.getElementById("ph-quick-grid");
    function selectPh(val) {
      const item = PH_DATA[val] || PH_DATA[7];
      if (phSpec) phSpec.querySelectorAll(".ph-cell").forEach(c => c.classList.toggle("selected", +c.dataset.ph === item[0]));
      if (phDetail) {
        phDetail.innerHTML = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;"><span style="background:${item[1]};color:#fff;font-weight:800;padding:4px 10px;border-radius:8px;font-size:0.9rem;">pH ${item[0]}</span><strong style="font-size:1.02rem;">${escapeHtml(item[3])}</strong><span style="font-size:0.76rem;color:#7dd3fc;">${escapeHtml(item[2])}</span></div><p style="margin:8px 0 0;font-size:0.84rem;color:var(--ink-sub);">${escapeHtml(item[4])}</p>`;
      }
    }
    if (phSpec && phDetail) {
      phSpec.innerHTML = PH_DATA.map(([n, col]) => `<button type="button" class="ph-cell" data-ph="${n}" style="background:${col};">${n}</button>`).join("");
      phSpec.querySelectorAll(".ph-cell").forEach(b => b.addEventListener("click", () => selectPh(+b.dataset.ph)));
      if (phGrid) {
        [2, 7, 9, 10, 13, 14].forEach(idx => {
          const it = PH_DATA[idx];
          const card = document.createElement("button");
          card.type = "button";
          card.className = "ph-mini-card";
          card.innerHTML = `<strong>${escapeHtml(it[3])}</strong><span>pH ${it[0]} · ${escapeHtml(it[2])}</span>`;
          card.addEventListener("click", () => selectPh(it[0]));
          phGrid.appendChild(card);
        });
      }
      selectPh(7);
    }


    /* Support Ticket Storage & Checker (per-device local history) */
    const TICKET_KEY = "khatu_universal_tickets_v1";
    function loadTickets() {
      const list = loadJSON(TICKET_KEY, []);
      return Array.isArray(list) ? list : [];
    }
    function saveSupportTicket(t) {
      const list = loadTickets().filter(x => x && x.id !== t.id);
      list.unshift(t);
      saveJSON(TICKET_KEY, list.slice(0, 30));
      renderRecentTickets();
      if (typeof kuApiPost === "function") kuApiPost("/api/tickets", t);
    }
    function statusBadgeStyle(st) {
      const s = String(st || "").toLowerCase();
      if (s === "sent") return "background:rgba(16,185,129,0.2);color:#6ee7b7;border:1px solid rgba(52,211,153,0.45);";
      if (s.includes("activation")) return "background:rgba(245,158,11,0.2);color:#fcd34d;border:1px solid rgba(251,191,36,0.45);";
      return "background:rgba(244,63,94,0.18);color:#fda4af;border:1px solid rgba(251,113,133,0.4);";
    }
    function lookupSupportTicket(rawId) {
      const q = String(rawId || "").trim().toUpperCase().replace(/^#/, "");
      const box = document.getElementById("ticket-result-box");
      if (!box) return null;
      if (!q) {
        box.innerHTML = `<div style="font-size:0.84rem;color:#fda4af;">Please enter a Ticket ID like <strong>KU-123456</strong>.</div>`;
        return null;
      }
      const found = loadTickets().find(t => String(t.id || "").toUpperCase() === q);
      if (!found) {
        box.innerHTML = `<div style="padding:12px 14px;border-radius:12px;border:1px solid rgba(251,113,133,0.35);background:rgba(60,12,24,0.45);font-size:0.84rem;color:#fecdd3;">No ticket found for <strong>${escapeHtml(q)}</strong> on this browser/device. Double-check the ID or send a new message above.</div>`;
        return null;
      }
      const preview = String(found.msg || "").slice(0, 160);
      box.innerHTML = `<div style="padding:14px 16px;border-radius:14px;border:1px solid rgba(148,210,255,0.28);background:rgba(10,20,38,0.85);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:1rem;color:#7dd3fc;">Ticket #${escapeHtml(found.id)}</strong>
          <span style="padding:3px 10px;border-radius:999px;font-size:0.74rem;font-weight:700;${statusBadgeStyle(found.status)}">${escapeHtml(found.status)}</span>
        </div>
        <div style="margin-top:8px;font-size:0.82rem;color:var(--ink-sub);display:flex;flex-wrap:wrap;gap:14px;">
          <span>Name: <strong style="color:var(--ink);">${escapeHtml(found.name || "-")}</strong></span>
          <span>Topic: <strong style="color:var(--ink);">${escapeHtml(found.topic || "-")}</strong></span>
          <span>Time: <strong style="color:var(--ink);">${escapeHtml(found.createdAt || "-")}</strong></span>
        </div>
        <p style="margin:8px 0 6px;font-size:0.84rem;color:var(--ink);">${escapeHtml(preview)}${String(found.msg || "").length > 160 ? "…" : ""}</p>
        <div style="font-size:0.8rem;color:#bae6fd;">Status detail: ${escapeHtml(found.note || "")}</div>
      </div>`;
      return found;
    }
    function renderRecentTickets() {
      const wrap = document.getElementById("ticket-recent-wrap");
      if (!wrap) return;
      const list = loadTickets();
      if (!list.length) {
        wrap.innerHTML = `<div style="font-size:0.78rem;color:var(--ink-sub);">No tickets created on this device yet.</div>`;
        return;
      }
      wrap.innerHTML = `<div style="font-size:0.76rem;color:var(--ink-sub);margin-bottom:6px;font-weight:600;">Recent Tickets (tap to check):</div>` +
        `<div style="display:flex;flex-wrap:wrap;gap:7px;">` +
        list.slice(0, 8).map(t => `<button type="button" class="molar-chip" data-tcheck="${escapeHtml(t.id)}">#${escapeHtml(t.id)} · ${escapeHtml(t.status)}</button>`).join("") +
        `</div>`;
      wrap.querySelectorAll("[data-tcheck]").forEach(b => b.addEventListener("click", () => {
        const id = b.getAttribute("data-tcheck");
        const inp = document.getElementById("ticket-search-input");
        if (inp) inp.value = id;
        lookupSupportTicket(id);
      }));
    }
    const tCheckBtn = document.getElementById("ticket-check-btn");
    const tCheckInp = document.getElementById("ticket-search-input");
    const tClearBtn = document.getElementById("ticket-clear-btn");
    if (tCheckBtn && tCheckInp) {
      tCheckBtn.addEventListener("click", () => lookupSupportTicket(tCheckInp.value));
      tCheckInp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); lookupSupportTicket(tCheckInp.value); } });
    }
    if (tClearBtn) {
      tClearBtn.addEventListener("click", () => {
        saveJSON(TICKET_KEY, []);
        const box = document.getElementById("ticket-result-box");
        if (box) box.innerHTML = "";
        renderRecentTickets();
        showToast("Ticket history cleared on this device.");
      });
    }
    renderRecentTickets();


    /* Study Lab: Physics Simulator + Biology Explorer + Formula Cheat Sheet */
    function updatePhysicsLab() {
      const vEl = document.getElementById("phy-v-slider");
      const rEl = document.getElementById("phy-r-slider");
      if (!vEl || !rEl) return;
      const V = parseFloat(vEl.value) || 0;
      const R = Math.max(1, parseFloat(rEl.value) || 1);
      const I = V / R;
      const P = V * I;
      const H = P * 10;
      document.getElementById("phy-v-label").textContent = `${V} V`;
      document.getElementById("phy-r-label").textContent = `${R} Ω`;
      document.getElementById("phy-out-i").textContent = `${I.toFixed(2)} A`;
      document.getElementById("phy-out-p").textContent = `${P.toFixed(2)} W`;
      document.getElementById("phy-out-h").textContent = `${H.toFixed(1)} J`;
      const glow = Math.min(1, P / 60);
      const svg = document.getElementById("phy-bulb-svg");
      const box = document.getElementById("phy-bulb-box");
      if (svg) svg.style.filter = `drop-shadow(0 0 ${Math.round(4 + glow * 22)}px rgba(250,204,21,${(0.25 + glow * 0.75).toFixed(2)}))`;
      if (box) box.style.background = `rgba(250, 204, 21, ${(glow * 0.24).toFixed(2)})`;
    }
    function updatePhysicsCards() {
      const d = parseFloat((document.getElementById("phy-dist") || {}).value) || 0;
      const t = Math.max(0.001, parseFloat((document.getElementById("phy-time") || {}).value) || 1);
      const kmh = d / t;
      const spEl = document.getElementById("phy-out-speed");
      if (spEl) spEl.textContent = `${kmh.toFixed(1)} km/h (${(kmh / 3.6).toFixed(1)} m/s)`;

      const m = parseFloat((document.getElementById("phy-mass") || {}).value) || 0;
      const a = parseFloat((document.getElementById("phy-acc") || {}).value) || 0;
      const fEl = document.getElementById("phy-out-force");
      if (fEl) fEl.textContent = `${(m * a).toFixed(2)} N`;

      const km = parseFloat((document.getElementById("phy-ke-m") || {}).value) || 0;
      const kv = parseFloat((document.getElementById("phy-ke-v") || {}).value) || 0;
      const keEl = document.getElementById("phy-out-ke");
      if (keEl) keEl.textContent = `${(0.5 * km * kv * kv).toFixed(1)} J`;
    }
    ["phy-v-slider", "phy-r-slider"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", updatePhysicsLab);
    });
    ["phy-dist", "phy-time", "phy-mass", "phy-acc", "phy-ke-m", "phy-ke-v"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("input", updatePhysicsCards);
    });
    updatePhysicsLab();
    updatePhysicsCards();

    const BIO_CELL_DATA = [
      { name:"Nucleus", type:"both", fn:"Control center of the cell; stores DNA and directs growth & division." },
      { name:"Mitochondria", type:"both", fn:"Powerhouse of the cell — produces ATP energy via cellular respiration." },
      { name:"Ribosomes", type:"both", fn:"Protein factories of the cell; build proteins from amino acids." },
      { name:"Cell Membrane", type:"both", fn:"Selectively permeable outer boundary controlling what enters & exits." },
      { name:"Chloroplast", type:"plant", fn:"Contains chlorophyll; performs photosynthesis using sunlight, CO₂ & H₂O." },
      { name:"Cell Wall", type:"plant", fn:"Rigid cellulose layer outside the membrane giving plants strength & shape." },
      { name:"Large Central Vacuole", type:"plant", fn:"Stores water & nutrients; maintains turgor pressure in plant cells." },
      { name:"Lysosomes", type:"animal", fn:"Clean-up crew; digests worn-out cell parts and wastes using enzymes." },
      { name:"Centrioles", type:"animal", fn:"Organize spindle fibers during animal cell division (mitosis)." }
    ];
    function renderBioCells(filter) {
      const grid = document.getElementById("bio-cell-grid");
      if (!grid) return;
      const items = BIO_CELL_DATA.filter(x => filter === "all" || x.type === "both" || x.type === filter);
      grid.innerHTML = items.map(x => {
        const cls = x.type === "plant" ? "bio-plant" : x.type === "animal" ? "bio-animal" : "bio-both";
        const lbl = x.type === "plant" ? "Plant Only" : x.type === "animal" ? "Animal Only" : "Plant & Animal";
        return `<div class="sci-subcard"><span class="bio-tag ${cls}">${lbl}</span><h4>${escapeHtml(x.name)}</h4><p>${escapeHtml(x.fn)}</p></div>`;
      }).join("");
    }
    document.querySelectorAll("[data-cellfilter]").forEach(b => b.addEventListener("click", () => renderBioCells(b.getAttribute("data-cellfilter"))));
    renderBioCells("all");

    const BIO_SYSTEMS = [
      ["Circulatory System", "Heart pumps blood (~72 beats/min) carrying O₂ via red blood cells & nutrients."],
      ["Respiratory System", "Lungs exchange O₂ and CO₂ inside millions of tiny air sacs called alveoli."],
      ["Nervous System", "Brain, spinal cord & nerves transmit fast electrical signals for thought & reflex."],
      ["Digestive System", "Breaks food into absorbable glucose, amino acids & fatty acids (stomach + small intestine)."],
      ["Skeletal System", "206 adult bones protect organs, store calcium & form the body's frame."],
      ["Immune System", "White blood cells & antibodies defend the body against viruses & bacteria."]
    ];
    const sysGrid = document.getElementById("bio-systems-grid");
    if (sysGrid) {
      sysGrid.innerHTML = BIO_SYSTEMS.map(([t, d]) => `<div class="sci-subcard"><h4>${escapeHtml(t)}</h4><p>${escapeHtml(d)}</p></div>`).join("");
    }

    const SCI_FORMULAS = [
      ["Physics", "Ohm's Law", "V = I × R", "Voltage = Current × Resistance"],
      ["Physics", "Newton's 2nd Law", "F = m × a", "Force = Mass × Acceleration"],
      ["Physics", "Kinetic Energy", "KE = ½ m v²", "Energy of a moving object (Joules)"],
      ["Physics", "Gravitational g", "g ≈ 9.81 m/s²", "Earth surface acceleration due to gravity"],
      ["Physics", "Speed of Light", "c ≈ 3 × 10⁸ m/s", "Exact: 299,792,458 m/s in vacuum"],
      ["Physics", "Einstein Energy", "E = m c²", "Mass-energy equivalence"],
      ["Chemistry", "Avogadro Constant", "Nₐ = 6.022 × 10²³ mol⁻¹", "Particles in 1 mole of substance"],
      ["Chemistry", "Ideal Gas Law", "P V = n R T", "R = 8.314 J/(mol·K)"],
      ["Chemistry", "pH Definition", "pH = -log₁₀[H⁺]", "7 = neutral, <7 acid, >7 base"],
      ["Chemistry", "Density", "ρ = m / V", "Mass per unit volume (kg/m³ or g/cm³)"],
      ["Chemistry", "Molarity", "M = n / V(L)", "Moles of solute per liter of solution"],
      ["Biology", "Photosynthesis", "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", "Sunlight + chlorophyll in plants"],
      ["Biology", "Cell Respiration", "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP", "Releases usable ATP in mitochondria"],
      ["Biology", "BMI Formula", "BMI = kg / m²", "Standard quick body-mass ratio"],
      ["Biology", "Human Blood pH", "7.35 – 7.45", "Tightly regulated slightly alkaline range"]
    ];
    function renderFormulas(cat) {
      const grid = document.getElementById("formula-sheet-grid");
      if (!grid) return;
      const list = SCI_FORMULAS.filter(x => cat === "all" || x[0] === cat);
      grid.innerHTML = list.map(([sub, name, expr, note], idx) =>
        `<div class="formula-card"><div><span class="bio-tag ${sub==="Physics"?"bio-both":sub==="Chemistry"?"bio-plant":"bio-animal"}">${sub}</span><h4 style="margin:0 0 4px;font-size:0.9rem;color:#e0f2fe;">${escapeHtml(name)}</h4><div class="formula-expr">${escapeHtml(expr)}</div><p style="margin:4px 0 0;font-size:0.75rem;color:var(--ink-sub);">${escapeHtml(note)}</p></div><button type="button" class="btn btn-ghost btn-sm" data-copyf="${escapeHtml(name + ": " + expr)}">Copy</button></div>`
      ).join("");
      grid.querySelectorAll("[data-copyf]").forEach(b => b.addEventListener("click", () => {
        const txt = b.getAttribute("data-copyf");
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
        showToast("Copied: " + txt);
      }));
    }
    document.querySelectorAll("[data-formfilter]").forEach(b => b.addEventListener("click", () => renderFormulas(b.getAttribute("data-formfilter"))));
    renderFormulas("all");


    /* Secure Layerbase Backend Sync (connects to server.js; DB credentials stay private on Render server) */
    const KU_API_ENABLED = /^https?:$/.test(window.location.protocol);
    async function kuApiPost(path, payload) {
      if (!KU_API_ENABLED) return null;
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tm = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
      try {
        const res = await fetch(window.kuApiUrl(path), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          signal: ctrl ? ctrl.signal : undefined,
          body: JSON.stringify(payload)
        });
        if (!res.ok) return null;
        return await res.json().catch(() => null);
      } catch { return null; }
      finally { if (tm) clearTimeout(tm); }
    }
    async function kuApiGet(path) {
      if (!KU_API_ENABLED) return null;
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tm = ctrl ? setTimeout(() => ctrl.abort(), 4500) : null;
      try {
        const res = await fetch(window.kuApiUrl(path), { credentials: "include", signal: ctrl ? ctrl.signal : undefined });
        if (!res.ok) return null;
        return await res.json().catch(() => null);
      } catch { return null; }
      finally { if (tm) clearTimeout(tm); }
    }
    async function syncAccountFromCloud() {
      const key = typeof currentAccountKey === "function" ? currentAccountKey() : "";
      if (!key || key === "skipped") return;
      const data = await kuApiGet("/api/profile?key=" + encodeURIComponent(key));
      if (data && data.ok) {
        planMap[key] = Boolean(data.freeTier);
        saveJSON(PLAN_KEY, planMap);
        if (data.profile && data.profile.display_name && state.user) {
          state.user.displayName = state.user.displayName || data.profile.display_name;
          state.role = data.profile.role || state.role;
        }
        syncAccountUI();
        renderAuthSlot();
      }
      const expData = await kuApiGet("/api/experiments?key=" + encodeURIComponent(key));
      if (expData && expData.ok && Array.isArray(expData.saved) && expData.saved.length) {
        store.saved = expData.saved;
        saveJSON(STORE_KEY, store);
        if (typeof renderNotebook === "function") renderNotebook();
        syncAccountUI();
      }
    }
