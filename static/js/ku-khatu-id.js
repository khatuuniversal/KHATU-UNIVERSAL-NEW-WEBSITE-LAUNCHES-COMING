/* KHATU UNIVERSAL — KHATU UNIVERSAL ID System
 * - Official website keeps Sign in with Google untouched.
 * - Mobile Android APKs (KhatuUniversalApp/ UA or ?app=1) HIDE Sign in with Google
 *   and require the user's KHATU UNIVERSAL ID (created in Profile on khatuuniversal.in).
 */
(function () {
  "use strict";

  const ID_KEY = "ku_universal_id_v1";
  const APP_AUTH_KEY = "ku_app_khatu_id_v1";
  const SESSION_FLAG = "ku_is_mobile_app";
  const RENDER_FALLBACK = "https://khatu-universal-new-website-launches.onrender.com";
  const ID_RE = /^KU-[A-Z0-9_]{4,18}$/;

  function apiBaseUrl(path) {
    if (typeof window.kuApiUrl === "function") return window.kuApiUrl(path);
    return RENDER_FALLBACK + path;
  }

  function isMobileApp() {
    try {
      const ua = navigator.userAgent || "";
      const qs = window.location.search || "";
      if (/[?&]app=1\b/.test(qs) || /KhatuUniversalApp\//i.test(ua)) {
        try { sessionStorage.setItem(SESSION_FLAG, "1"); } catch (_) {}
        return true;
      }
      if (sessionStorage.getItem(SESSION_FLAG) === "1") return true;
    } catch (_) {}
    return false;
  }

  function normalizeId(raw) {
    let s = String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!s) return "";
    if (!s.startsWith("KU-")) s = "KU-" + s.replace(/^KU[-_]?/, "");
    return s.slice(0, 21);
  }

  function sanitizeFirstName(raw) {
    const first = String(raw || "").trim().split(/[\s@._-]+/)[0] || "";
    const clean = first.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14);
    if (!clean || clean === "MEMBER" || clean === "GUEST") return "";
    return clean;
  }

  function readJson(k) {
    try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (_) { return null; }
  }
  function writeJson(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {}
  }

  function currentAccount() {
    const prof = readJson("khatu_universal_profile_v1");
    if (prof && prof.user && prof.user.email) {
      const dn = String(prof.user.displayName || prof.user.name || "").trim();
      const first = sanitizeFirstName(dn || prof.user.email);
      return {
        accountKey: String(prof.user.email).trim().toLowerCase(),
        displayName: (dn || first || "Member").slice(0, 60),
        firstName: first
      };
    }
    if (prof && prof.user && prof.user.name) {
      const dn = String(prof.user.name).trim();
      const first = sanitizeFirstName(dn);
      return {
        accountKey: "user:" + dn.toLowerCase().replace(/\s+/g, "_").slice(0, 48),
        displayName: dn.slice(0, 60),
        firstName: first
      };
    }
    return { accountKey: "guest", displayName: "Member", firstName: "" };
  }

  function copyStr(val, msg) {
    const s = String(val || "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(s).then(() => toast(msg || "Copied!")).catch(() => toast("Copy failed."));
    } else {
      const ta = document.createElement("textarea");
      ta.value = s;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast(msg || "Copied!"); } catch (_) {}
      ta.remove();
    }
  }

  function toast(msg) {
    if (typeof window.showToast === "function") {
      try { window.showToast(msg); return; } catch (_) {}
    }
    let t = document.getElementById("ku-id-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "ku-id-toast";
      t.setAttribute("style", "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#0F172A;color:#F8FAFC;padding:10px 18px;border-radius:10px;font-size:0.84rem;font-weight:700;z-index:2147483647;box-shadow:0 8px 24px rgba(0,0,0,0.35);");
      document.body.appendChild(t);
    }
    t.textContent = String(msg || "");
    t.style.display = "block";
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.display = "none"; }, 2800);
  }

  function fetchWithTimeout(url, opts, ms) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tm = ctrl ? setTimeout(() => ctrl.abort(), ms || 45000) : null;
    return fetch(url, Object.assign({}, opts || {}, ctrl ? { signal: ctrl.signal } : {}))
      .finally(() => { if (tm) clearTimeout(tm); });
  }

  function injectStyles() {
    if (document.getElementById("ku-khatu-id-css")) return;
    const st = document.createElement("style");
    st.id = "ku-khatu-id-css";
    st.textContent = `
      .ku-id-card{background:linear-gradient(135deg,#ffffff 0%,#f0f9ff 100%);border:1.5px solid #bae6fd;border-radius:18px;padding:18px;margin:14px 0 16px;box-shadow:0 10px 28px rgba(2,132,199,0.08);color:#0f172a;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;}
      .ku-id-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:10px;}
      .ku-id-badge{display:inline-flex;align-items:center;gap:6px;background:#0284c7;color:#fff;font-size:0.72rem;font-weight:800;letter-spacing:0.06em;padding:4px 10px;border-radius:999px;text-transform:uppercase;}
      .ku-id-pill{display:inline-block;background:#0f172a;color:#38bdf8;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:1.25rem;font-weight:900;letter-spacing:0.1em;padding:10px 18px;border-radius:12px;margin:6px 0;}
      .ku-id-meta{font-size:0.82rem;color:#334155;font-weight:700;margin:4px 0 6px;}
      .ku-id-label{display:block;font-size:0.76rem;font-weight:800;color:#0369a1;text-transform:uppercase;letter-spacing:0.04em;margin:10px 0 4px;}
      .ku-id-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px;}
      .ku-id-input{flex:1;min-width:170px;width:100%;box-sizing:border-box;background:#fff;color:#0f172a;border:1.5px solid #94a3b8;border-radius:10px;padding:10px 12px;font-size:0.94rem;font-weight:700;letter-spacing:0.03em;}
      .ku-id-input:focus{outline:none;border-color:#0284c7;box-shadow:0 0 0 3px rgba(2,132,199,0.18);}
      .ku-id-btn{background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;border:0;border-radius:10px;padding:10px 16px;font-size:0.86rem;font-weight:800;cursor:pointer;}
      .ku-id-btn:disabled{opacity:0.6;cursor:wait;}
      .ku-id-btn-ghost{background:#fff;color:#0f172a;border:1.5px solid #cbd5e1;border-radius:10px;padding:9px 14px;font-size:0.84rem;font-weight:700;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:5px;}
      .ku-id-btn-danger{background:#fff;color:#dc2626;border:1.5px solid #fca5a5;}
      .ku-id-msg{margin-top:8px;font-size:0.82rem;font-weight:700;min-height:1.1em;}
      #ku-app-id-gate{position:fixed;inset:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(circle at 20% 20%,#0c2340 0%,#05070e 65%);font-family:system-ui,-apple-system,"Segoe UI",sans-serif;}
      .ku-gate-box{width:100%;max-width:420px;background:#0f172a;border:1.5px solid rgba(56,189,248,0.45);border-radius:22px;padding:26px 22px;color:#f8fafc;box-shadow:0 24px 64px rgba(0,0,0,0.6);text-align:center;}
      .ku-gate-logo{width:64px;height:64px;border-radius:16px;object-fit:cover;margin-bottom:10px;border:1px solid rgba(56,189,248,0.45);}
      .ku-gate-box h2{margin:6px 0 6px;font-size:1.25rem;color:#fff;}
      .ku-gate-box p{margin:0 0 14px;font-size:0.84rem;color:#cbd5e1;line-height:1.5;}
      .ku-gate-input{width:100%;box-sizing:border-box;background:#020617;color:#38bdf8;border:1.5px solid rgba(56,189,248,0.55);border-radius:12px;padding:13px 14px;font-size:1.08rem;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-weight:900;letter-spacing:0.12em;text-align:center;text-transform:uppercase;}
      .ku-gate-btn{width:100%;margin-top:12px;background:linear-gradient(135deg,#00e5ff,#2563eb);color:#05070e;border:0;border-radius:12px;padding:13px;font-size:0.95rem;font-weight:900;cursor:pointer;}
      .ku-gate-btn:disabled{opacity:0.65;cursor:wait;}
      .ku-gate-err{margin-top:10px;font-size:0.82rem;color:#fca5a5;font-weight:700;min-height:1.2em;}
      .ku-gate-link{display:inline-block;margin-top:14px;font-size:0.8rem;color:#7dd3fc;text-decoration:underline;}
    `;
    document.head.appendChild(st);
  }

  function hideGoogleSignInInApk() {
    if (!isMobileApp()) return;
    if (!document.getElementById("ku-apk-hide-google-css")) {
      const hs = document.createElement("style");
      hs.id = "ku-apk-hide-google-css";
      hs.textContent = `
        .g_id_signin, #entry-google-btn, #ku-google-btn, #ku-mt-goto-login, #ku-qz-goto-login,
        #ku-nudge-go-login, [data-google-signin], [id*="google-signin"], [class*="google-signin"],
        #gsi-btn, .google-btn, .ku-google-btn {
          display: none !important;
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `;
      document.head.appendChild(hs);
    }
    const sweep = () => {
      document.querySelectorAll("button, a").forEach((el) => {
        const txt = (el.textContent || "").trim();
        if (/sign\s*in\s*with\s*google/i.test(txt) || /continue\s*with\s*google/i.test(txt)) {
          el.style.setProperty("display", "none", "important");
        }
      });
    };
    sweep();
    setTimeout(sweep, 600);
    setTimeout(sweep, 1800);
  }

  function unlockMobileShell(savedAuth) {
    const gate = document.getElementById("ku-app-id-gate");
    if (gate) gate.remove();
    const entry = document.getElementById("entry-screen");
    if (entry) entry.style.setProperty("display", "none", "important");
    const app = document.getElementById("app-shell");
    if (app) app.classList.remove("hidden");
    const prof = readJson("khatu_universal_profile_v1") || {};
    writeJson("khatu_universal_profile_v1", Object.assign({}, prof, {
      authMode: "khatu_id",
      user: Object.assign({}, prof.user || {}, {
        name: savedAuth.displayName || (prof.user && prof.user.name) || "Member",
        khatuId: savedAuth.khatuId,
        appName: savedAuth.appName || ""
      })
    }));
  }

  function showMobileIdGate() {
    if (document.getElementById("ku-app-id-gate")) return;
    hideGoogleSignInInApk();

    const gate = document.createElement("div");
    gate.id = "ku-app-id-gate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-label", "Enter Your KHATU UNIVERSAL ID");

    const box = document.createElement("div");
    box.className = "ku-gate-box";

    const logo = document.createElement("img");
    logo.src = "/static/img/ku-asset-00e30b8d66.jpg";
    logo.alt = "KHATU UNIVERSAL";
    logo.className = "ku-gate-logo";

    const tag = document.createElement("div");
    tag.className = "ku-id-badge";
    tag.textContent = "KHATU UNIVERSAL MOBILE APP";

    const h2 = document.createElement("h2");
    h2.textContent = "Enter Your KHATU UNIVERSAL ID";

    const p = document.createElement("p");
    p.textContent = "Mobile app mein Sign in with Google nahi hai. Official website khatuuniversal.in ke Profile mein jakar apni KHATU UNIVERSAL ID banayein aur wahi ID yahan enter karein.";

    const inp = document.createElement("input");
    inp.type = "text";
    inp.id = "ku-app-id-input";
    inp.className = "ku-gate-input";
    inp.placeholder = "KU-XXXXXX";
    inp.autocomplete = "off";
    inp.setAttribute("aria-label", "KHATU UNIVERSAL ID");

    const err = document.createElement("div");
    err.id = "ku-app-id-err";
    err.className = "ku-gate-err";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "ku-app-id-submit";
    btn.className = "ku-gate-btn";
    btn.textContent = "Verify & Enter App";

    const link = document.createElement("a");
    link.href = "https://www.khatuuniversal.in/#profile";
    link.target = "_blank";
    link.rel = "noopener";
    link.className = "ku-gate-link";
    link.textContent = "ID nahi hai? khatuuniversal.in/Profile par banayein";

    const verify = async () => {
      const id = normalizeId(inp.value);
      inp.value = id;
      if (!ID_RE.test(id)) {
        err.style.color = "#fca5a5";
        err.textContent = "Sahi ID daalein (example: KU-RAHUL27 ya KU-482917).";
        return;
      }
      btn.disabled = true;
      btn.textContent = "Verifying...";
      err.style.color = "#7dd3fc";
      err.textContent = "Checking your KHATU UNIVERSAL ID...";
      try {
        const res = await fetchWithTimeout(apiBaseUrl("/api/khatu-id/verify?id=" + encodeURIComponent(id)), {}, 45000);
        const d = await res.json().catch(() => ({}));
        if (!res.ok || !d.valid) {
          err.style.color = "#fca5a5";
          err.textContent = d.error || "Ye ID nahi mili. Pehle khatuuniversal.in ke Profile mein jakar ID banayein.";
          return;
        }
        const saved = {
          khatuId: d.khatuId || id,
          displayName: d.displayName || "Member",
          appName: d.appName || "",
          verifiedAt: new Date().toISOString()
        };
        writeJson(APP_AUTH_KEY, saved);
        writeJson(ID_KEY, saved);
        unlockMobileShell(saved);
        toast("Welcome! Signed in with " + saved.khatuId);
        renderProfileCard();
      } catch (_) {
        err.style.color = "#fca5a5";
        err.textContent = "Server connect nahi ho paya. Internet check karein aur dubara try karein.";
      } finally {
        btn.disabled = false;
        btn.textContent = "Verify & Enter App";
      }
    };

    btn.addEventListener("click", verify);
    inp.addEventListener("keydown", (ev) => { if (ev.key === "Enter") verify(); });

    box.append(logo, document.createElement("br"), tag, h2, p, inp, btn, err, link);
    gate.appendChild(box);
    document.body.appendChild(gate);
    setTimeout(() => inp.focus(), 120);
  }

  function renderProfileCard() {
    const host = document.getElementById("ku-profile-id-mount");
    if (!host) return;
    host.innerHTML = "";

    const apkMode = isMobileApp();
    const acct = currentAccount();
    const saved = apkMode ? (readJson(APP_AUTH_KEY) || readJson(ID_KEY)) : readJson(ID_KEY);

    const card = document.createElement("div");
    card.className = "ku-id-card";

    const head = document.createElement("div");
    head.className = "ku-id-head";
    const title = document.createElement("strong");
    title.style.fontSize = "1rem";
    title.textContent = "KHATU UNIVERSAL ID (For Mobile Apps)";
    const badge = document.createElement("span");
    badge.className = "ku-id-badge";
    badge.textContent = apkMode ? "MOBILE APP ID" : (saved && saved.khatuId ? "READY" : "CREATE ID");
    head.append(title, badge);
    card.appendChild(head);

    if (saved && saved.khatuId) {
      const desc = document.createElement("p");
      desc.style.cssText = "margin:0 0 6px;font-size:0.84rem;color:#334155;";
      desc.textContent = apkMode
        ? "Aap apne KHATU UNIVERSAL ID se mobile app mein logged in hain."
        : "Apne mobile app mein login karne ke liye yehi ID daalein.";

      const pill = document.createElement("div");
      pill.className = "ku-id-pill";
      pill.id = "ku-profile-id-value";
      pill.textContent = saved.khatuId;

      const meta = document.createElement("div");
      meta.className = "ku-id-meta";
      const parts = [];
      if (saved.appName) parts.push("Your App: " + saved.appName);
      if (saved.displayName && saved.displayName !== "Member") parts.push("Username: " + saved.displayName);
      meta.textContent = parts.join(" · ");

      const row = document.createElement("div");
      row.className = "ku-id-row";

      const cpBtn = document.createElement("button");
      cpBtn.type = "button";
      cpBtn.className = "ku-id-btn";
      cpBtn.textContent = "Copy ID";
      cpBtn.addEventListener("click", () => copyStr(saved.khatuId, "KHATU UNIVERSAL ID copied!"));
      row.appendChild(cpBtn);

      if (apkMode) {
        const outBtn = document.createElement("button");
        outBtn.type = "button";
        outBtn.className = "ku-id-btn-ghost ku-id-btn-danger";
        outBtn.textContent = "Switch / Logout ID";
        outBtn.addEventListener("click", () => {
          try { localStorage.removeItem(APP_AUTH_KEY); } catch (_) {}
          showMobileIdGate();
        });
        row.appendChild(outBtn);
      } else {
        const regenBtn = document.createElement("button");
        regenBtn.type = "button";
        regenBtn.className = "ku-id-btn-ghost";
        regenBtn.textContent = "Create New ID";
        regenBtn.addEventListener("click", () => {
          try { localStorage.removeItem(ID_KEY); } catch (_) {}
          renderProfileCard();
        });
        row.appendChild(regenBtn);
      }

      card.append(desc, pill);
      if (meta.textContent) card.appendChild(meta);
      card.appendChild(row);
      host.appendChild(card);
      return;
    }

    // Create ID form on official website (Your App first, then Username pre-filled from logged-in user's first name)
    const desc = document.createElement("p");
    desc.style.cssText = "margin:0;font-size:0.84rem;color:#334155;line-height:1.48;";
    desc.textContent = "Apne mobile app mein login karne ke liye pehle Your App ka naam daalein, phir apne username se apni unique KHATU UNIVERSAL ID banayein:";

    const appLbl = document.createElement("label");
    appLbl.className = "ku-id-label";
    appLbl.setAttribute("for", "ku-create-id-app");
    appLbl.textContent = "Your App (Must be available in Khatu Store)";

    const appListId = "ku-store-apps-list";
    const appDataList = document.createElement("datalist");
    appDataList.id = appListId;

    const appInp = document.createElement("input");
    appInp.type = "text";
    appInp.id = "ku-create-id-app";
    appInp.className = "ku-id-input";
    appInp.setAttribute("list", appListId);
    appInp.placeholder = "Search app in Khatu Store (e.g. KHATU UNIVERSAL)";
    appInp.maxLength = 60;

    const userLbl = document.createElement("label");
    userLbl.className = "ku-id-label";
    userLbl.setAttribute("for", "ku-create-id-input");
    userLbl.textContent = "Username";

    const row = document.createElement("div");
    row.className = "ku-id-row";

    const inp = document.createElement("input");
    inp.type = "text";
    inp.id = "ku-create-id-input";
    inp.className = "ku-id-input";
    // Auto-fill from the logged-in user's first name (never hardcoded)
    if (acct.firstName) inp.value = acct.firstName;
    inp.placeholder = "Enter username (e.g. RAHUL27)";
    inp.maxLength = 18;

    const createBtn = document.createElement("button");
    createBtn.type = "button";
    createBtn.id = "ku-create-id-btn";
    createBtn.className = "ku-id-btn";
    createBtn.textContent = "Create My ID";

    const autoBtn = document.createElement("button");
    autoBtn.type = "button";
    autoBtn.id = "ku-auto-id-btn";
    autoBtn.className = "ku-id-btn-ghost";
    autoBtn.textContent = "Auto Generate";

    const msg = document.createElement("div");
    msg.id = "ku-create-id-msg";
    msg.className = "ku-id-msg";

    // Live Khatu Store catalog search & verification
    let storeApps = [];
    let catalogLoaded = false;

    const normalizeAppText = (s) => String(s || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const findStoreApp = (raw) => {
      const q = normalizeAppText(raw);
      if (!q) return null;
      return storeApps.find((a) => {
        const nm = normalizeAppText(a.name);
        const sl = normalizeAppText(a.slug);
        if (!nm && !sl) return false;
        if (nm === q || sl === q) return true;
        if (q.length >= 3 && (nm.includes(q) || sl.includes(q))) return true;
        return false;
      }) || null;
    };

    const setCreateBlockedState = (blocked, text) => {
      if (blocked) {
        createBtn.style.setProperty("background", "#dc2626", "important");
        createBtn.style.setProperty("background-image", "none", "important");
        createBtn.style.setProperty("border-color", "#dc2626", "important");
        createBtn.style.setProperty("color", "#ffffff", "important");
        createBtn.dataset.blocked = "1";
        msg.style.color = "#dc2626";
        if (text) msg.textContent = text;
      } else {
        createBtn.style.removeProperty("background");
        createBtn.style.removeProperty("background-image");
        createBtn.style.removeProperty("border-color");
        createBtn.style.removeProperty("color");
        createBtn.dataset.blocked = "";
        if (text) {
          msg.style.color = "#15803d";
          msg.textContent = text;
        }
      }
    };

    const validateAppInput = (forceMsg) => {
      const val = appInp.value.trim();
      if (!val) {
        if (forceMsg) {
          setCreateBlockedState(true, "Pehle 'Your App' mein apna app name daalein.");
        } else {
          setCreateBlockedState(false, "");
          msg.textContent = "";
        }
        return null;
      }
      if (!catalogLoaded) return null;
      const hit = findStoreApp(val);
      if (!hit) {
        setCreateBlockedState(true, "Ye app Khatu Store mein nahi hai — iske liye ID create nahi ho sakti.");
        return null;
      }
      setCreateBlockedState(false, "App verified in Khatu Store: " + hit.name);
      return hit;
    };

    const loadStoreApps = async () => {
      const map = new Map();
      const addList = (arr) => {
        if (!Array.isArray(arr)) return;
        arr.forEach((item) => {
          if (!item || typeof item !== "object") return;
          const slug = String(item.slug || item.id || item.name || "").trim();
          const name = String(item.name || item.title || slug).trim();
          if (!name) return;
          const k = normalizeAppText(slug || name);
          if (!map.has(k)) map.set(k, { slug, name });
        });
      };
      try {
        const r = await fetch("/downloads/catalog.json?v=2", { cache: "no-store" });
        if (r.ok) addList(await r.json());
      } catch (_) {}
      try {
        const r2 = await fetchWithTimeout(apiBaseUrl("/api/apps"), {}, 6000);
        if (r2.ok) {
          const d2 = await r2.json().catch(() => null);
          addList(Array.isArray(d2) ? d2 : (d2 && d2.apps));
        }
      } catch (_) {}
      storeApps = Array.from(map.values());
      catalogLoaded = true;
      appDataList.innerHTML = "";
      storeApps.forEach((a) => {
        const opt = document.createElement("option");
        opt.value = a.name;
        appDataList.appendChild(opt);
      });
      if (appInp.value.trim()) validateAppInput(false);
    };

    appInp.addEventListener("input", () => validateAppInput(false));
    loadStoreApps();

    const doCreate = async (customRaw) => {
      const appName = appInp.value.trim();
      if (!appName) {
        setCreateBlockedState(true, "Pehle 'Your App' mein apna app name daalein.");
        appInp.focus();
        return;
      }
      if (!catalogLoaded) await loadStoreApps();
      const matchedApp = findStoreApp(appName);
      if (!matchedApp) {
        setCreateBlockedState(true, "Ye app Khatu Store mein nahi hai — iske liye ID create nahi ho sakti.");
        appInp.focus();
        return;
      }
      setCreateBlockedState(false, "");
      const curAcct = currentAccount();
      const chosenHandle = customRaw || curAcct.firstName || "";
      createBtn.disabled = true;
      autoBtn.disabled = true;
      msg.style.color = "#0284c7";
      msg.textContent = "Creating your KHATU UNIVERSAL ID...";
      try {
        const res = await fetchWithTimeout(apiBaseUrl("/api/khatu-id/create"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            customId: chosenHandle ? normalizeId(chosenHandle) : "",
            displayName: curAcct.firstName || curAcct.displayName,
            appName: matchedApp.name,
            accountKey: curAcct.accountKey
          })
        }, 45000);
        const d = await res.json().catch(() => ({}));
        if (!res.ok || !d.ok || !d.khatuId) {
          msg.style.color = "#dc2626";
          msg.textContent = d.error || "ID create nahi ho payi. Doosra username try karein.";
          return;
        }
        const savedObj = {
          khatuId: d.khatuId,
          displayName: d.displayName || curAcct.firstName || curAcct.displayName,
          appName: d.appName || appName,
          createdAt: new Date().toISOString()
        };
        writeJson(ID_KEY, savedObj);
        toast("KHATU UNIVERSAL ID created: " + d.khatuId);
        renderProfileCard();
      } catch (_) {
        msg.style.color = "#dc2626";
        msg.textContent = "Server slow/busy hai. 10 seconds baad dubara try karein.";
      } finally {
        createBtn.disabled = false;
        autoBtn.disabled = false;
      }
    };

    createBtn.addEventListener("click", () => doCreate(inp.value.trim()));
    autoBtn.addEventListener("click", () => doCreate(""));

    row.append(inp, createBtn, autoBtn);
    card.append(desc, appLbl, appInp, appDataList, userLbl, row, msg);
    host.appendChild(card);

    // Sync existing ID if already created for this account
    if (acct.accountKey && acct.accountKey !== "guest") {
      fetchWithTimeout(apiBaseUrl("/api/khatu-id/me?accountKey=" + encodeURIComponent(acct.accountKey)), { credentials: "include" }, 15000)
        .then((r) => r.json())
        .then((d) => {
          if (d && d.ok && d.khatuId && !readJson(ID_KEY)) {
            writeJson(ID_KEY, { khatuId: d.khatuId, displayName: d.displayName || acct.displayName, appName: d.appName || "" });
            renderProfileCard();
          }
        })
        .catch(() => {});
    }
  }

  function init() {
    injectStyles();
    renderProfileCard();
    if (isMobileApp()) {
      hideGoogleSignInInApk();
      const savedAuth = readJson(APP_AUTH_KEY);
      if (savedAuth && savedAuth.khatuId && ID_RE.test(savedAuth.khatuId)) {
        unlockMobileShell(savedAuth);
      } else {
        showMobileIdGate();
      }
    }
    window.KUKhatuId = {
      isMobileApp,
      normalizeId,
      getId: () => (readJson(APP_AUTH_KEY) || readJson(ID_KEY) || {}).khatuId || "",
      showMobileIdGate,
      renderProfileCard
    };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
