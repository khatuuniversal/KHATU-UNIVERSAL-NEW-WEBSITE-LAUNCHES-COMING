/* KHATU UNIVERSAL — 10 Lakh+ Pro Future Vault Scheduled Maintenance Gate
 * Blocks access with an "Under Maintenance · Open from 2 January" popup & live IST countdown timer
 * until 2027-01-02T00:00:00+05:30 (2 January 2027, 12:00 AM IST).
 * Automatically unlocks everything on/after that timestamp with zero redeploy needed.
 */
(function () {
  "use strict";

  const UNLOCK_ISO = "2027-01-02T00:00:00+05:30";
  const UNLOCK_MS = Date.parse(UNLOCK_ISO);

  function isActive() {
    return Date.now() < UNLOCK_MS;
  }

  function getParts() {
    const diff = Math.max(0, UNLOCK_MS - Date.now());
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return { diff, days: pad(days), hours: pad(hours), mins: pad(mins), secs: pad(secs) };
  }

  function injectStyles() {
    if (document.getElementById("ku-pm-style")) return;
    const st = document.createElement("style");
    st.id = "ku-pm-style";
    st.textContent = `
      .ku-pm-overlay {
        position: fixed; inset: 0; z-index: 14000;
        background: rgba(3, 6, 14, 0.86); backdrop-filter: blur(12px);
        display: flex; align-items: center; justify-content: center; padding: 16px;
        animation: kuPmFade 0.18s ease-out both;
      }
      @keyframes kuPmFade { from { opacity: 0; } to { opacity: 1; } }
      @keyframes kuPmPop { from { opacity: 0; transform: scale(0.93) translateY(12px); } to { opacity: 1; transform: scale(1) translateY(0); } }
      .ku-pm-card {
        width: min(470px, 100%); padding: 22px 20px; border-radius: 22px;
        background: linear-gradient(160deg, #101726 0%, #060912 72%);
        border: 1.5px solid rgba(255, 215, 0, 0.62);
        box-shadow: 0 28px 80px rgba(0, 0, 0, 0.82), 0 0 42px rgba(255, 215, 0, 0.18);
        color: #F8FAFC; font-family: "Inter", system-ui, -apple-system, sans-serif;
        text-align: center; position: relative;
        animation: kuPmPop 0.24s cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      .ku-pm-x {
        position: absolute; top: 14px; right: 14px; width: 32px; height: 32px; border-radius: 10px;
        display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
        background: rgba(239, 68, 68, 0.14); border: 1px solid rgba(248, 113, 113, 0.45); color: #FCA5A5;
      }
      .ku-pm-x:hover { background: rgba(239, 68, 68, 0.25); }
      .ku-pm-ico {
        width: 56px; height: 56px; margin: 4px auto 12px; border-radius: 16px;
        display: flex; align-items: center; justify-content: center;
        background: rgba(255, 215, 0, 0.14); border: 1.5px solid rgba(255, 215, 0, 0.52); color: #FFD700;
      }
      .ku-pm-pill {
        display: inline-block; padding: 4px 12px; border-radius: 999px; margin-bottom: 10px;
        font-size: 0.7rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase;
        background: rgba(255, 215, 0, 0.15); border: 1px solid rgba(255, 215, 0, 0.5); color: #FFD700;
      }
      .ku-pm-card h3 { margin: 0 0 6px; font-size: 1.38rem; font-weight: 800; color: #FFFFFF; }
      .ku-pm-sub { margin: 0 0 16px; font-size: 0.88rem; color: #CBD5E1; line-height: 1.5; }
      .ku-pm-sub strong { color: #FFD700; }
      .ku-pm-timer {
        display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 0 auto 16px;
      }
      .ku-pm-box {
        padding: 11px 6px; border-radius: 13px;
        background: #05070E; border: 1.5px solid rgba(0, 229, 255, 0.36);
      }
      .ku-pm-box strong {
        display: block; font-size: 1.45rem; font-weight: 900; color: #00E5FF;
        font-variant-numeric: tabular-nums; line-height: 1.1;
      }
      .ku-pm-box span {
        display: block; margin-top: 3px; font-size: 0.64rem; font-weight: 700;
        text-transform: uppercase; letter-spacing: 0.05em; color: #94A3B8;
      }
      .ku-pm-actions { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
      .ku-pm-btn-gold {
        flex: 1; min-width: 170px; padding: 10px 14px; border-radius: 11px; border: none;
        background: linear-gradient(135deg, #FFD700, #F59E0B); color: #05070E;
        font-weight: 800; font-size: 0.84rem; text-decoration: none; cursor: pointer;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .ku-pm-btn-ghost {
        padding: 10px 16px; border-radius: 11px; cursor: pointer;
        background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(148, 163, 184, 0.38);
        color: #F1F5F9; font-weight: 700; font-size: 0.84rem;
      }
      .ku-pm-banner {
        display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;
        padding: 12px 16px; border-radius: 15px; margin-bottom: 14px;
        background: linear-gradient(135deg, rgba(255, 215, 0, 0.14), rgba(0, 229, 255, 0.09));
        border: 1.5px solid rgba(255, 215, 0, 0.52); color: #F8FAFC;
      }
      .ku-pm-banner strong { display: block; font-size: 0.9rem; color: #FFD700; }
      .ku-pm-banner span { display: block; font-size: 0.76rem; color: #E2E8F0; }
      .ku-pm-inline-time {
        font-family: ui-monospace, "JetBrains Mono", monospace; font-size: 0.88rem; font-weight: 800;
        padding: 6px 12px; border-radius: 999px; background: #05070E;
        border: 1px solid rgba(0, 229, 255, 0.45); color: #00E5FF; font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(st);
  }

  function svgEl(pathMarkup, size) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", String(size || 24));
    s.setAttribute("height", String(size || 24));
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2.2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = pathMarkup;
    return s;
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  let activeTimer = null;

  function closeModal() {
    if (activeTimer) { clearInterval(activeTimer); activeTimer = null; }
    document.querySelectorAll(".ku-pm-overlay").forEach((n) => n.remove());
    document.removeEventListener("keydown", onEsc);
  }

  function onEsc(ev) {
    if (ev.key === "Escape") closeModal();
  }

  function openModal(featureName) {
    if (!isActive()) return false;
    injectStyles();
    closeModal();

    const overlay = el("div", "ku-pm-overlay");
    overlay.id = "ku-pro-maintenance-modal";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Under Maintenance — Open from 2 January");

    const card = el("div", "ku-pm-card");
    const closeBtn = el("button", "ku-pm-x");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", "Close maintenance popup");
    closeBtn.appendChild(svgEl('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 16));
    closeBtn.addEventListener("click", closeModal);

    const ico = el("div", "ku-pm-ico");
    ico.appendChild(svgEl('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>', 26));

    const pill = el("span", "ku-pm-pill", "Under Maintenance · 10 Lakh+ Pro Vault");
    const title = el("h3", "", "Under Maintenance");
    const sub = document.createElement("p");
    sub.className = "ku-pm-sub";
    const label = featureName ? `${featureName} is currently under maintenance. ` : "The 10 Lakh+ Pro Future Vault is currently under maintenance. ";
    sub.appendChild(document.createTextNode(label));
    const strong = document.createElement("strong");
    strong.textContent = "Open from 2 January";
    sub.appendChild(strong);
    sub.appendChild(document.createTextNode(" (2 January 2027 · 12:00 AM IST)."));

    const timer = el("div", "ku-pm-timer");
    timer.id = "ku-pm-countdown";
    const mkUnit = (lbl) => {
      const box = el("div", "ku-pm-box");
      const val = el("strong", "", "00");
      box.append(val, el("span", "", lbl));
      timer.appendChild(box);
      return val;
    };
    const dEl = mkUnit("Days");
    const hEl = mkUnit("Hours");
    const mEl = mkUnit("Minutes");
    const sEl = mkUnit("Seconds");

    const tick = () => {
      const p = getParts();
      dEl.textContent = p.days;
      hEl.textContent = p.hours;
      mEl.textContent = p.mins;
      sEl.textContent = p.secs;
      if (p.diff <= 0) {
        closeModal();
        window.location.reload();
      }
    };
    tick();
    activeTimer = setInterval(tick, 1000);

    const actions = el("div", "ku-pm-actions");
    const freeLink = el("a", "ku-pm-btn-gold", "Use Free 3.3 Cr+ Tools");
    freeLink.href = "/universe";
    const okBtn = el("button", "ku-pm-btn-ghost", "Close");
    okBtn.type = "button";
    okBtn.addEventListener("click", closeModal);
    actions.append(freeLink, okBtn);

    const foot = el("p", "", "All 3.3 Crore+ free tools & 1,200+ curated services remain 100% open right now.");
    foot.style.cssText = "margin:12px 0 0;font-size:0.72rem;color:#94A3B8;";

    card.append(closeBtn, ico, pill, title, sub, timer, actions, foot);
    overlay.appendChild(card);
    overlay.addEventListener("click", (ev) => { if (ev.target === overlay) closeModal(); });
    document.addEventListener("keydown", onEsc);
    document.body.appendChild(overlay);
    return true;
  }

  function createBanner() {
    if (!isActive()) return null;
    injectStyles();
    const wrap = el("div", "ku-pm-banner");
    wrap.id = "ku-pro-maintenance-banner";
    const left = el("div");
    left.append(
      el("strong", "", "Under Maintenance — Open from 2 January"),
      el("span", "", "10 Lakh+ Pro Future Vault opens automatically on 2 January 2027 at 12:00 AM IST.")
    );
    const chip = el("div", "ku-pm-inline-time");
    chip.id = "ku-pm-banner-time";
    const update = () => {
      const p = getParts();
      chip.textContent = `${p.days}d : ${p.hours}h : ${p.mins}m : ${p.secs}s`;
    };
    update();
    const tm = setInterval(() => {
      if (!chip.isConnected) { clearInterval(tm); return; }
      if (!isActive()) { clearInterval(tm); wrap.remove(); return; }
      update();
    }, 1000);
    wrap.append(left, chip);
    return wrap;
  }

  // Intercept clicks on any /pro link across /, /services, and /universe while maintenance is active
  document.addEventListener("click", (ev) => {
    if (!isActive()) return;
    const link = ev.target && ev.target.closest ? ev.target.closest('a[href="/pro"], a[href^="/pro#"], a[href^="/pro/"], a[href^="/pro?"]') : null;
    if (!link) return;
    ev.preventDefault();
    ev.stopPropagation();
    openModal("10 Lakh+ Pro Future Vault");
  }, true);

  window.KUProMaintenance = {
    UNLOCK_ISO,
    UNLOCK_MS,
    isActive,
    getParts,
    open: openModal,
    close: closeModal,
    createBanner
  };
})();
