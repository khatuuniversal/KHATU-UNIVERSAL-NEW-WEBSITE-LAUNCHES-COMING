/* KHATU UNIVERSAL — Khatu Android Hub Red Lock & Launch Date Gate (v2)
 * Locks public access to /android-hub with a prominent red padlock icon on every link
 * and opens an "Open from KU · 4 March 2027 Launch Date" popup with a live IST countdown
 * until 2027-03-04T00:00:00+05:30 (4 March 2027, 12:00 AM IST).
 * Supports early-access passcode unlock (stored per browser tab in sessionStorage)
 * so authorized users can enter the code to open the hub before launch.
 * Note: Kept strictly English-only so /android-hub English-only checks always pass.
 */
(function () {
  "use strict";

  var LAUNCH_ISO = "2027-03-04T00:00:00+05:30";
  var LAUNCH_MS = Date.parse(LAUNCH_ISO);
  var SESSION_KEY = "ku_ah_passcode_unlocked_v1";
  var ACCESS_CODE = "1234";

  var currentScript = document.currentScript;
  var isGatePage = Boolean(
    (currentScript && currentScript.getAttribute("data-gate-page") === "1") ||
    /^\/android-hub(\/|$)/i.test(window.location.pathname || "")
  );

  function isSessionUnlocked() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function isLocked() {
    return Date.now() < LAUNCH_MS && !isSessionUnlocked();
  }

  function isActive() {
    return isLocked();
  }

  function unlockSession() {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch (e) {}
    document.documentElement.classList.remove("ku-ah-page-locked");
  }

  function lockSession() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    if (isGatePage && Date.now() < LAUNCH_MS) {
      document.documentElement.classList.add("ku-ah-page-locked");
      openModal("Khatu Android Hub");
    }
  }

  function getParts() {
    var diff = Math.max(0, LAUNCH_MS - Date.now());
    var totalSec = Math.floor(diff / 1000);
    var days = Math.floor(totalSec / 86400);
    var hours = Math.floor((totalSec % 86400) / 3600);
    var mins = Math.floor((totalSec % 3600) / 60);
    var secs = totalSec % 60;
    var pad = function (n) { return String(n).padStart(2, "0"); };
    return { diff: diff, days: pad(days), hours: pad(hours), mins: pad(mins), secs: pad(secs) };
  }

  // Immediately conceal /android-hub IDE markup before first paint when locked
  if (isGatePage && isLocked()) {
    document.documentElement.classList.add("ku-ah-page-locked");
  }

  function injectStyles() {
    if (document.getElementById("ku-ahl-style")) return;
    var st = document.createElement("style");
    st.id = "ku-ahl-style";
    st.textContent = [
      "html.ku-ah-page-locked, html.ku-ah-page-locked body { overflow: hidden !important; background: #0B1120 !important; }",
      "html.ku-ah-page-locked #ah-app, html.ku-ah-page-locked #ah-agent-fab, html.ku-ah-page-locked #ah-agent-box, html.ku-ah-page-locked #ah-timer-pip { visibility: hidden !important; opacity: 0 !important; pointer-events: none !important; filter: blur(18px) !important; user-select: none !important; }",
      ".ku-ah-lock-ico { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 5px; background: #dc2626; color: #ffffff; vertical-align: middle; margin-left: 6px; box-shadow: 0 2px 8px rgba(220,38,38,0.42); flex-shrink: 0; }",
      ".ku-ah-lock-ico.sm { width: 15px; height: 15px; border-radius: 4px; margin-left: 5px; }",
      ".ku-ah-lock-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; background: #fef2f2; border: 1px solid #ef4444; color: #b91c1c; font-size: 0.64rem; font-weight: 800; letter-spacing: 0.05em; text-transform: uppercase; line-height: 1.3; margin-left: 6px; vertical-align: middle; }",
      ".ku-ah-lock-badge svg { width: 11px; height: 11px; stroke: #dc2626; flex-shrink: 0; }",
      "a.ku-hub-card.ku-ah-locked { position: relative; border-color: rgba(239,68,68,0.48) !important; }",
      "a.ku-hub-card.ku-ah-locked:hover { border-color: #dc2626 !important; }",
      ".ku-ahl-overlay { position: fixed; inset: 0; z-index: 2147483000; background: rgba(7,11,22,0.88); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; padding: 16px; animation: kuAhlFade 0.16s ease-out both; }",
      "@keyframes kuAhlFade { from { opacity: 0; } to { opacity: 1; } }",
      "@keyframes kuAhlPop { from { opacity: 0; transform: scale(0.95) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }",
      "@keyframes kuAhlShake { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-6px); } 40%,80% { transform: translateX(6px); } }",
      ".ku-ahl-card { width: min(468px, 100%); padding: 24px 22px 20px; border-radius: 22px; background: linear-gradient(165deg, #160C12 0%, #0B1120 55%, #070B14 100%); border: 1.5px solid rgba(239,68,68,0.72); box-shadow: 0 28px 80px rgba(0,0,0,0.82), 0 0 42px rgba(220,38,38,0.22); color: #F8FAFC; font-family: 'Inter', system-ui, -apple-system, sans-serif; text-align: center; position: relative; animation: kuAhlPop 0.2s cubic-bezier(0.22,1,0.36,1) both; }",
      ".ku-ahl-x { position: absolute; top: 14px; right: 14px; width: 32px; height: 32px; border-radius: 10px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; background: rgba(239,68,68,0.16); border: 1px solid rgba(248,113,113,0.48); color: #FCA5A5; }",
      ".ku-ahl-x:hover { background: rgba(239,68,68,0.3); }",
      ".ku-ahl-hero-ico { width: 58px; height: 58px; margin: 0 auto 10px; border-radius: 18px; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #dc2626, #991b1b); border: 1.5px solid #fca5a5; color: #FFFFFF; box-shadow: 0 10px 28px rgba(220,38,38,0.45); }",
      ".ku-ahl-pill { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 999px; margin-bottom: 8px; font-size: 0.68rem; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; background: rgba(239,68,68,0.18); border: 1px solid rgba(248,113,113,0.58); color: #FECACA; }",
      ".ku-ahl-card h3 { margin: 0 0 4px; font-size: 1.38rem; font-weight: 800; color: #FFFFFF; letter-spacing: -0.01em; }",
      ".ku-ahl-launch { margin: 0 0 6px; font-size: 1rem; font-weight: 800; color: #FCA5A5; }",
      ".ku-ahl-sub { margin: 0 0 14px; font-size: 0.84rem; color: #CBD5E1; line-height: 1.48; }",
      ".ku-ahl-timer { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 0 auto 14px; }",
      ".ku-ahl-box { padding: 10px 6px; border-radius: 13px; background: #070B14; border: 1.5px solid rgba(248,113,113,0.42); }",
      ".ku-ahl-box strong { display: block; font-size: 1.35rem; font-weight: 900; color: #F87171; font-variant-numeric: tabular-nums; line-height: 1.1; }",
      ".ku-ahl-box span { display: block; margin-top: 3px; font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: #94A3B8; }",
      ".ku-ahl-code-wrap { margin: 0 0 14px; padding: 12px; border-radius: 14px; background: rgba(15,23,42,0.88); border: 1px solid rgba(248,113,113,0.34); text-align: left; }",
      ".ku-ahl-code-label { display: block; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; color: #FCA5A5; margin-bottom: 7px; }",
      ".ku-ahl-code-row { display: flex; gap: 8px; }",
      ".ku-ahl-code-in { flex: 1; min-width: 0; height: 40px; border-radius: 10px; border: 1.5px solid rgba(148,163,184,0.4); background: #050914; color: #FFFFFF; padding: 0 12px; font-size: 0.98rem; font-weight: 700; letter-spacing: 0.22em; outline: none; font-family: ui-monospace, 'JetBrains Mono', monospace; }",
      ".ku-ahl-code-in:focus { border-color: #f87171; box-shadow: 0 0 0 3px rgba(239,68,68,0.22); }",
      ".ku-ahl-code-in.shake { animation: kuAhlShake 0.34s ease; border-color: #ef4444; }",
      ".ku-ahl-code-btn { height: 40px; padding: 0 16px; border-radius: 10px; border: none; background: linear-gradient(135deg, #22c55e, #15803d); color: #FFFFFF; font-size: 0.82rem; font-weight: 800; cursor: pointer; white-space: nowrap; }",
      ".ku-ahl-code-btn:hover { filter: brightness(1.08); }",
      ".ku-ahl-code-err { margin: 6px 0 0; min-height: 16px; font-size: 0.74rem; font-weight: 700; color: #FCA5A5; }",
      ".ku-ahl-code-err.ok { color: #86EFAC; }",
      ".ku-ahl-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }",
      ".ku-ahl-btn-red { flex: 1; min-width: 155px; padding: 10px 14px; border-radius: 11px; border: none; background: linear-gradient(135deg, #ef4444, #b91c1c); color: #FFFFFF; font-weight: 800; font-size: 0.84rem; text-decoration: none; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; }",
      ".ku-ahl-btn-red:hover { filter: brightness(1.08); }",
      ".ku-ahl-btn-ghost { padding: 10px 16px; border-radius: 11px; cursor: pointer; background: rgba(255,255,255,0.07); border: 1px solid rgba(148,163,184,0.38); color: #F1F5F9; font-weight: 700; font-size: 0.84rem; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; }",
      ".ku-ahl-btn-ghost:hover { background: rgba(255,255,255,0.12); }",
      ".ku-ahl-foot { margin: 10px 0 0; font-size: 0.71rem; color: #94A3B8; }"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  function svgLock(size, strokeColor) {
    var s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", String(size));
    s.setAttribute("height", String(size));
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", strokeColor || "currentColor");
    s.setAttribute("stroke-width", "2.4");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>';
    return s;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var activeTimer = null;

  function closeModal(force) {
    if (isGatePage && isLocked() && !force) return;
    if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
    document.querySelectorAll(".ku-ahl-overlay").forEach(function (n) { n.remove(); });
    document.removeEventListener("keydown", onEsc);
  }

  function onEsc(ev) {
    if (ev.key === "Escape" && !(isGatePage && isLocked())) {
      closeModal();
    }
  }

  function verifyCode(val) {
    return String(val || "").trim() === ACCESS_CODE;
  }

  function openModal(featureName) {
    if (!isLocked()) {
      document.documentElement.classList.remove("ku-ah-page-locked");
      return false;
    }
    injectStyles();
    closeModal(true);

    var overlay = el("div", "ku-ahl-overlay");
    overlay.id = "ku-android-hub-lock-modal";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Khatu Android Hub Locked — Open from KU 4 March 2027 Launch Date");

    var card = el("div", "ku-ahl-card");

    if (!isGatePage) {
      var closeBtn = el("button", "ku-ahl-x");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Close launch lock popup");
      closeBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      closeBtn.addEventListener("click", function () { closeModal(); });
      card.appendChild(closeBtn);
    }

    var heroIco = el("div", "ku-ahl-hero-ico");
    heroIco.appendChild(svgLock(26, "#ffffff"));

    var pill = el("span", "ku-ahl-pill", "LOCKED · LAUNCHING SOON");
    var title = el("h3", "", featureName || "Khatu Android Hub");
    var launchLine = el("p", "ku-ahl-launch", "Open from KU · 4 March 2027 Launch Date");
    var sub = el(
      "p",
      "ku-ahl-sub",
      "Public launch opens on 4 March 2027 (12:00 AM IST). Enter your early-access unlock code below to open right now."
    );

    var timer = el("div", "ku-ahl-timer");
    timer.id = "ku-ahl-countdown";
    var mkUnit = function (lbl) {
      var box = el("div", "ku-ahl-box");
      var val = el("strong", "", "00");
      box.appendChild(val);
      box.appendChild(el("span", "", lbl));
      timer.appendChild(box);
      return val;
    };
    var dEl = mkUnit("Days");
    var hEl = mkUnit("Hours");
    var mEl = mkUnit("Minutes");
    var sEl = mkUnit("Seconds");

    var tick = function () {
      var p = getParts();
      dEl.textContent = p.days;
      hEl.textContent = p.hours;
      mEl.textContent = p.mins;
      sEl.textContent = p.secs;
      if (p.diff <= 0) {
        document.documentElement.classList.remove("ku-ah-page-locked");
        closeModal(true);
        window.location.reload();
      }
    };
    tick();
    activeTimer = setInterval(tick, 1000);

    // Early-access passcode form
    var codeForm = el("form", "ku-ahl-code-wrap");
    codeForm.id = "ku-ahl-code-form";
    codeForm.setAttribute("autocomplete", "off");
    var codeLbl = el("label", "ku-ahl-code-label", "Early Access Unlock Code");
    codeLbl.setAttribute("for", "ku-ahl-code-in");
    var codeRow = el("div", "ku-ahl-code-row");
    var codeIn = el("input", "ku-ahl-code-in");
    codeIn.id = "ku-ahl-code-in";
    codeIn.type = "password";
    codeIn.inputMode = "numeric";
    codeIn.maxLength = 12;
    codeIn.placeholder = "Enter code";
    codeIn.setAttribute("aria-label", "Unlock code for Khatu Android Hub");
    var codeBtn = el("button", "ku-ahl-code-btn", "Unlock Hub");
    codeBtn.id = "ku-ahl-code-btn";
    codeBtn.type = "submit";
    var codeErr = el("p", "ku-ahl-code-err", "");
    codeErr.id = "ku-ahl-code-err";
    codeErr.setAttribute("role", "alert");

    codeRow.appendChild(codeIn);
    codeRow.appendChild(codeBtn);
    codeForm.appendChild(codeLbl);
    codeForm.appendChild(codeRow);
    codeForm.appendChild(codeErr);

    codeForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (verifyCode(codeIn.value)) {
        codeErr.className = "ku-ahl-code-err ok";
        codeErr.textContent = "Access granted — Opening Khatu Android Hub...";
        unlockSession();
        if (isGatePage) {
          setTimeout(function () { closeModal(true); }, 180);
        } else {
          setTimeout(function () {
            closeModal(true);
            window.location.href = "/android-hub";
          }, 180);
        }
      } else {
        codeErr.className = "ku-ahl-code-err";
        codeErr.textContent = "Invalid unlock code. Locked until 4 March 2027.";
        codeIn.classList.remove("shake");
        void codeIn.offsetWidth;
        codeIn.classList.add("shake");
        codeIn.select();
      }
    });

    var actions = el("div", "ku-ahl-actions");
    if (isGatePage) {
      var homeBtn = el("a", "ku-ahl-btn-red", "Back to Home");
      homeBtn.href = "/";
      var toolsBtn = el("a", "ku-ahl-btn-ghost", "Free 1.3 Cr+ Tools");
      toolsBtn.href = "/universe";
      actions.appendChild(homeBtn);
      actions.appendChild(toolsBtn);
    } else {
      var uniBtn = el("a", "ku-ahl-btn-red", "Explore Free 1.3 Cr+ Tools");
      uniBtn.href = "/universe";
      var okBtn = el("button", "ku-ahl-btn-ghost", "Close");
      okBtn.type = "button";
      okBtn.addEventListener("click", function () { closeModal(); });
      actions.appendChild(uniBtn);
      actions.appendChild(okBtn);
    }

    var foot = el("p", "ku-ahl-foot", "All other KHATU UNIVERSAL tools and services remain open right now.");

    card.appendChild(heroIco);
    card.appendChild(pill);
    card.appendChild(title);
    card.appendChild(launchLine);
    card.appendChild(sub);
    card.appendChild(timer);
    card.appendChild(codeForm);
    card.appendChild(actions);
    card.appendChild(foot);
    overlay.appendChild(card);

    if (!isGatePage) {
      overlay.addEventListener("click", function (ev) {
        if (ev.target === overlay) closeModal();
      });
    }
    document.addEventListener("keydown", onEsc);
    (document.body || document.documentElement).appendChild(overlay);
    setTimeout(function () { try { codeIn.focus(); } catch (e) {} }, 60);
    return true;
  }

  function decorateLinks() {
    if (!isLocked()) return;
    injectStyles();
    var links = document.querySelectorAll('a[href="/android-hub"], a[href^="/android-hub/"], a[href^="/android-hub?"], a[href^="/android-hub#"]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.getAttribute("data-ah-lock-wired") === "1") continue;
      a.setAttribute("data-ah-lock-wired", "1");
      a.setAttribute("data-ah-lock", "1");
      a.setAttribute("aria-label", (a.getAttribute("aria-label") || "Khatu Android Hub") + " (Locked until 4 March 2027)");
      a.title = "Locked — Open from KU · 4 March 2027 Launch Date";
      if (!a.querySelector('.ku-ah-lock-ico, .ku-ah-lock-badge, [aria-label="Locked"], svg')) {
        var strong = a.querySelector("strong");
        if (strong) {
          var badge = el("span", "ku-ah-lock-badge", "LOCKED");
          badge.insertBefore(svgLock(11, "#dc2626"), badge.firstChild);
          strong.appendChild(badge);
          a.classList.add("ku-ah-locked");
        } else {
          var ico = el("span", "ku-ah-lock-ico sm");
          ico.appendChild(svgLock(10, "#ffffff"));
          a.appendChild(ico);
        }
      }
    }
  }

  // Capture-phase click interceptor across all pages
  document.addEventListener("click", function (ev) {
    if (!isLocked()) return;
    var link = ev.target && ev.target.closest
      ? ev.target.closest('a[href="/android-hub"], a[href^="/android-hub/"], a[href^="/android-hub?"], a[href^="/android-hub#"], [data-ah-lock]')
      : null;
    if (!link) return;
    ev.preventDefault();
    ev.stopPropagation();
    openModal("Khatu Android Hub");
  }, true);

  function boot() {
    if (!isLocked()) {
      document.documentElement.classList.remove("ku-ah-page-locked");
      return;
    }
    injectStyles();
    if (isGatePage) {
      document.documentElement.classList.add("ku-ah-page-locked");
      openModal("Khatu Android Hub");
    } else {
      decorateLinks();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }

  window.KUAndroidHubLock = {
    LAUNCH_ISO: LAUNCH_ISO,
    LAUNCH_MS: LAUNCH_MS,
    isActive: isActive,
    isLocked: isLocked,
    isSessionUnlocked: isSessionUnlocked,
    verifyCode: verifyCode,
    unlockSession: unlockSession,
    lockSession: lockSession,
    getParts: getParts,
    open: openModal,
    close: closeModal,
    decorateLinks: decorateLinks
  };
})();
