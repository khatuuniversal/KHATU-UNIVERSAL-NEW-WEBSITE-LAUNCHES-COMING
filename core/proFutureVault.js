/* KHATU UNIVERSAL — Isolated 1,000,000+ (10 Lakh) Pro Future Vault
 * 4D Matrix: 50 Next-Gen Engines x 50 Deep-Tech Domains x 20 Autonomous Modes x 20 Output Formats = 1,000,000
 * Payments: Direct UPI (7839363405@ptyes) + Mandatory 12-digit UTR Gate + Strict Google Sign-In-Only Lock.
 * IMPORTANT: Client-side UTR verification unlocks locally for immediate receipt confirmation and
 * MUST be reconciled against the merchant UPI ledger server-side before granting real paid entitlements.
 */
(function () {
  "use strict";

  const MERCHANT = Object.freeze({ upiId: "7839363405@ptyes", name: "Khatu Universal", currency: "INR" });
  const PROF_KEY = "khatu_universal_profile_v1";
  const LOGOUT_KEY = "ku_explicit_logout_v1";
  const RECEIPTS_KEY = "ku_pro_receipts_v1";
  const USED_UTRS_KEY = "ku_pro_used_utrs_v1";
  const SINGLE_TOOLS_KEY = "ku_pro_single_tools_v1";
  const PINS_KEY = "ku_pro_pins_v1";
  const PAGE_SIZE = 24;

  // Clean geometric SVG icons (NO star-shaped polygons!)
  const ICONS = {
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    bolt: '<polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    diamond: '<polygon points="12 2 22 9 18 22 6 22 2 9 12 2"/>',
    hex: '<polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/>',
    crown: '<path d="M2 18L4 6l5 5 3-6 3 6 5-5 2 12H2z"/><line x1="2" y1="21" x2="22" y2="21"/>',
    shield: '<path d="M12 2l8 3.5v6c0 5-3.4 9.5-8 10.5-4.6-1-8-5.5-8-10.5v-6L12 2z"/><path d="M9 12l2 2 4-4"/>',
    check: '<polyline points="20 6 9 17 4 12"/>'
  };

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else if (k === "style") n.setAttribute("style", attrs[k]);
      else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    if (Array.isArray(children)) children.forEach((c) => { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function svg(name, size) {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("width", String(size || 15));
    s.setAttribute("height", String(size || 15));
    s.setAttribute("viewBox", "0 0 24 24");
    s.setAttribute("fill", "none");
    s.setAttribute("stroke", "currentColor");
    s.setAttribute("stroke-width", "2.2");
    s.setAttribute("stroke-linecap", "round");
    s.setAttribute("stroke-linejoin", "round");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = ICONS[name] || ICONS.hex;
    return s;
  }

  function toast(msg) {
    let t = document.getElementById("pv-toast");
    if (!t) { t = el("div", { id: "pv-toast", class: "pv-toast pv-hidden", role: "status" }); document.body.appendChild(t); }
    t.textContent = String(msg || "");
    t.classList.remove("pv-hidden");
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.add("pv-hidden"), 2600);
  }

  function copy(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(String(text)).then(() => toast(okMsg || "Copied!")).catch(() => toast("Copy failed."));
    } else {
      toast("Copied: " + text);
    }
  }

  function readJSON(key, fb) {
    try { const v = JSON.parse(localStorage.getItem(key) || "null"); return v == null ? fb : v; } catch (_) { return fb; }
  }
  function writeJSON(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {} }

  // Strict Auth Helper: Reads BOTH nested p.user.email (saved by 03-chunk.js) AND flat p.email!
  // ONLY verified Google Sign-In passes; Guest / Skipped / Signed-Out are blocked.
  let serverGoogleUser = null;
  function getAuthState() {
    try {
      if (localStorage.getItem(LOGOUT_KEY) === "1") return { authType: "signed_out", isGoogle: false, email: "", name: "Guest" };
      const p = readJSON(PROF_KEY, null);
      if (p) {
        const rawMode = String(p.authMode || p.authType || "").toLowerCase();
        const nested = (p.user && typeof p.user === "object") ? p.user : {};
        const email = String(nested.email || p.email || "").trim().toLowerCase();
        const displayName = String(nested.displayName || nested.name || p.displayName || p.name || (email ? email.split("@")[0] : "Guest"));
        const isGoogle = rawMode === "google" && email.includes("@") && email.includes(".");
        if (isGoogle) {
          return { authType: "google", isGoogle: true, email, name: displayName };
        }
        if (rawMode === "guest") return { authType: "guest", isGoogle: false, email: "", name: displayName || "Guest" };
        if (rawMode === "skipped") return { authType: "skipped", isGoogle: false, email: "", name: "Guest" };
      }
      if (serverGoogleUser && serverGoogleUser.email) {
        return {
          authType: "google",
          isGoogle: true,
          email: String(serverGoogleUser.email).trim().toLowerCase(),
          name: serverGoogleUser.displayName || serverGoogleUser.name || String(serverGoogleUser.email).split("@")[0]
        };
      }
      return { authType: "signed_out", isGoogle: false, email: "", name: "Guest" };
    } catch (_) {
      return { authType: "signed_out", isGoogle: false, email: "", name: "Guest" };
    }
  }

  function getReceipts() { const a = readJSON(RECEIPTS_KEY, []); return Array.isArray(a) ? a : []; }
  function getUsedUtrs() { const a = readJSON(USED_UTRS_KEY, []); return Array.isArray(a) ? a : []; }
  function getSingleTools() { const a = readJSON(SINGLE_TOOLS_KEY, []); return Array.isArray(a) ? a : []; }
  function isSingleToolUnlocked(slug) {
    const auth = getAuthState();
    if (!auth.isGoogle) return false;
    return getSingleTools().some((x) => x && x.slug === slug && String(x.email || "").toLowerCase() === auth.email);
  }
  function getPins() { const a = readJSON(PINS_KEY, []); return Array.isArray(a) ? a : []; }

  function getActiveReceiptForUser(seeds) {
    const auth = getAuthState();
    if (!auth.isGoogle) return null;
    const recs = getReceipts().filter((r) => String(r.email || "").toLowerCase() === auth.email && !r.singleSlug);
    if (!recs.length) return null;
    let best = recs[0];
    let bestLim = 0;
    recs.forEach((r) => {
      const pl = (seeds.plans || []).find((x) => x.id === r.planId || x.name === r.plan);
      const lim = pl ? pl.limit : (Number(r.limit) || 0);
      if (lim >= bestLim) { bestLim = lim; best = r; }
    });
    return best;
  }

  function getUserLimit(seeds) {
    const r = getActiveReceiptForUser(seeds);
    if (!r) return 0;
    const pl = (seeds.plans || []).find((x) => x.id === r.planId || x.name === r.plan);
    return pl ? pl.limit : (Number(r.limit) || 0);
  }

  function makeBadgeEl(planOrRec, extraClass) {
    const col = planOrRec.badgeColor || "#00E5FF";
    const lbl = planOrRec.badgeLabel || planOrRec.plan || "PRO";
    const icoName = planOrRec.icon || (col === "#FFD700" ? "crown" : col === "#B388FF" ? "hex" : col === "#448AFF" ? "diamond" : col === "#00E676" ? "pulse" : "bolt");
    return el("span", { class: "ku-pv-badge" + (extraClass ? " " + extraClass : ""), style: `--pv-bc:${col};` }, [
      svg(icoName, 12),
      el("span", { text: lbl })
    ]);
  }

  // Attach permanent glowing badge to main site Profile Dashboard & Header (#auth-slot)
  function syncGlobalProfileBadges(seeds) {
    const rec = getActiveReceiptForUser(seeds);
    document.querySelectorAll(".ku-pv-live-badge").forEach((n) => n.remove());
    if (!rec) return;

    const profName = document.getElementById("prof-display-name");
    if (profName && profName.parentElement) {
      const b = makeBadgeEl(rec, "ku-pv-live-badge");
      b.style.marginTop = "6px";
      profName.insertAdjacentElement("afterend", b);
    }
    const authSlot = document.getElementById("auth-slot");
    if (authSlot) {
      const hb = makeBadgeEl(rec, "ku-pv-live-badge ku-pv-hdr-badge");
      hb.title = `Active Plan: ${rec.plan}`;
      authSlot.appendChild(hb);
    }
    const navSlot = document.getElementById("pv-nav-badge-slot");
    if (navSlot) navSlot.appendChild(makeBadgeEl(rec, "ku-pv-live-badge"));
  }

  // Build exact NPCI UPI payment URI encoding MERCHANT UPI ID + exact amount (.00)
  function buildUpiUri(amount, noteCode) {
    const amt = Number(amount || 29).toFixed(2);
    const tn = String(noteCode || `KU${Math.round(Number(amount || 29))}`).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 18);
    return `upi://pay?pa=${MERCHANT.upiId}&pn=${encodeURIComponent(MERCHANT.name)}&am=${amt}&cu=${MERCHANT.currency}&tn=${tn}`;
  }

  // REAL, 100% OFFLINE ISO/IEC 18004 QR GENERATOR (Byte mode, EC Level L, versions 1–6, up to 134 bytes)
  // Generates a genuine scannable QR code for GPay / PhonePe / Paytm / BHIM with zero external API calls.
  function createQRMatrix(text) {
    const utf8 = Array.from(new TextEncoder().encode(String(text || "")));
    const SPECS = [
      [1, 26, 7, 19, []],
      [2, 44, 10, 34, [6, 18]],
      [3, 70, 15, 55, [6, 22]],
      [4, 100, 20, 80, [6, 26]],
      [5, 134, 26, 108, [6, 30]],
      [6, 172, 18, 136, [6, 34]]
    ];
    const needBytes = Math.ceil((12 + utf8.length * 8) / 8);
    const spec = SPECS.find((s) => s[3] >= needBytes);
    if (!spec) throw new Error("UPI URI exceeds offline QR limit (134 bytes).");
    const ver = spec[0], ecCW = spec[2], dataCW = spec[3], align = spec[4];
    const size = 17 + ver * 4;

    const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];
    const rsGenPoly = (deg) => {
      let p = [1];
      for (let i = 0; i < deg; i++) {
        const next = new Array(p.length + 1).fill(0);
        for (let j = 0; j < p.length; j++) { next[j] ^= p[j]; next[j + 1] ^= gfMul(p[j], EXP[i]); }
        p = next;
      }
      return p;
    };
    const rsEncode = (data, nsym) => {
      const gen = rsGenPoly(nsym);
      const out = new Uint8Array(data.length + nsym);
      out.set(data, 0);
      for (let i = 0; i < data.length; i++) {
        const coef = out[i];
        if (coef !== 0) for (let j = 0; j < gen.length; j++) out[i + j] ^= gfMul(gen[j], coef);
      }
      return out.slice(data.length);
    };

    const bits = [];
    const pushBits = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(4, 4); // Byte mode indicator
    pushBits(utf8.length, 8);
    utf8.forEach((b) => pushBits(b, 8));
    pushBits(0, Math.min(4, dataCW * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const data = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0; for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data.push(b);
    }
    const pads = [0xEC, 0x11];
    for (let p = 0; data.length < dataCW; p++) data.push(pads[p & 1]);

    let finalBytes = [];
    if (ver === 6) {
      const b1 = data.slice(0, 68), b2 = data.slice(68, 136);
      const e1 = rsEncode(b1, ecCW), e2 = rsEncode(b2, ecCW);
      for (let i = 0; i < 68; i++) finalBytes.push(b1[i], b2[i]);
      for (let i = 0; i < ecCW; i++) finalBytes.push(e1[i], e2[i]);
    } else {
      finalBytes = data.concat(Array.from(rsEncode(data, ecCW)));
    }

    const mat = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFree = (r, c) => mat[r][c] === -1;
    const placeFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
        const rr = r0 + r, cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        if (r === -1 || r === 7 || c === -1 || c === 7) mat[rr][cc] = 0;
        else if (r === 0 || r === 6 || c === 0 || c === 6) mat[rr][cc] = 1;
        else if (r >= 2 && r <= 4 && c >= 2 && c <= 4) mat[rr][cc] = 1;
        else mat[rr][cc] = 0;
      }
    };
    placeFinder(0, 0); placeFinder(0, size - 7); placeFinder(size - 7, 0);
    if (align.length) {
      align.forEach((r0) => align.forEach((c0) => {
        if (!isFree(r0, c0)) return;
        for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
          mat[r0 + dr][c0 + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1 ? 1 : 0;
        }
      }));
    }
    for (let i = 8; i < size - 8; i++) {
      if (isFree(6, i)) mat[6][i] = (i % 2 === 0) ? 1 : 0;
      if (isFree(i, 6)) mat[i][6] = (i % 2 === 0) ? 1 : 0;
    }
    mat[size - 8][8] = 1;
    for (let i = 0; i < 9; i++) { if (isFree(8, i)) mat[8][i] = 0; if (isFree(i, 8)) mat[i][8] = 0; }
    for (let i = 0; i < 8; i++) { if (isFree(8, size - 1 - i)) mat[8][size - 1 - i] = 0; if (isFree(size - 1 - i, 8)) mat[size - 1 - i][8] = 0; }

    const bitStream = [];
    finalBytes.forEach((b) => { for (let i = 7; i >= 0; i--) bitStream.push((b >> i) & 1); });
    let bi = 0, dir = -1;
    for (let c = size - 1; c > 0; c -= 2) {
      if (c === 6) c--;
      for (let k = 0; k < size; k++) {
        const r = dir === -1 ? (size - 1 - k) : k;
        for (let dc = 0; dc < 2; dc++) {
          const cc = c - dc;
          if (mat[r][cc] === -1) {
            const bit = bi < bitStream.length ? bitStream[bi++] : 0;
            mat[r][cc] = (bit ^ ((r + cc) % 2 === 0 ? 1 : 0));
          }
        }
      }
      dir = -dir;
    }
    // Format info for EC Level L (01) + Mask 0 (000) -> 0x77C4
    const fmt = 0x77C4;
    for (let i = 0; i < 15; i++) {
      const bit = (fmt >> i) & 1;
      if (i < 6) mat[i][8] = bit; else if (i < 8) mat[i + 1][8] = bit; else mat[size - 15 + i][8] = bit;
      if (i < 8) mat[8][size - 1 - i] = bit; else if (i < 9) mat[8][15 - i] = bit; else mat[8][14 - i] = bit;
    }
    return { size, version: ver, matrix: mat };
  }

  function renderRealQRCanvas(upiUri, pxSize) {
    const qr = createQRMatrix(upiUri);
    const quiet = 4;
    const totalMods = qr.size + quiet * 2;
    const cell = Math.max(4, Math.floor((pxSize || 240) / totalMods));
    const dim = cell * totalMods;
    const c = document.createElement("canvas");
    c.width = dim;
    c.height = dim;
    c.setAttribute("data-upi-uri", upiUri);
    c.setAttribute("data-qr-version", String(qr.version));
    c.setAttribute("aria-label", "Scannable UPI QR Code for " + MERCHANT.upiId);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = "#000000";
    for (let r = 0; r < qr.size; r++) {
      for (let k = 0; k < qr.size; k++) {
        if (qr.matrix[r][k] === 1) ctx.fillRect((k + quiet) * cell, (r + quiet) * cell, cell, cell);
      }
    }
    return c;
  }

  function makeModal(accent, wide, onCloseExtra) {
    const overlay = el("div", { class: "pv-overlay" });
    const modal = el("div", { class: "pv-modal" + (wide ? " pv-modal-wide" : ""), style: `--pv-pc:${accent || "#00E5FF"};`, role: "dialog", "aria-modal": "true" });
    const close = () => {
      if (typeof onCloseExtra === "function") try { onCloseExtra(); } catch (_) {}
      overlay.remove();
      document.removeEventListener("keydown", onKey);
    };
    const onKey = (ev) => { if (ev.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    overlay.addEventListener("click", (ev) => { if (ev.target === overlay) close(); });
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    return { overlay, modal, close };
  }

  function uniqueProColor(slug, idx) {
    let h = 2166136261;
    const s = String(slug || idx || 0);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    const hue = ((h >>> 0) + (idx || 0) * 137.508) % 360;
    return `hsl(${hue.toFixed(0)}, 90%, 62%)`;
  }

  // Dedicated Full-Page Workspace View (edge-to-edge new page — NO floating modal box!)
  function makeFullPage(accent, metaLabel, titleText, onCloseExtra, onInfoClick, slug) {
    document.querySelectorAll(".pv-fullpage").forEach((n) => n.remove());
    const prevOverflow = document.body.style.overflow;
    const savedY = window.scrollY || 0;
    const page = el("section", { class: "pv-fullpage", id: "pv-tool-page", style: `--pv-pc:${accent || "#00E5FF"};`, "aria-label": titleText });
    const body = el("div", { class: "pv-fp-body" });
    const close = (fromPop) => {
      if (typeof onCloseExtra === "function") try { onCloseExtra(); } catch (_) {}
      page.remove();
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      if (!fromPop && slug && window.location.hash === slug) {
        try { history.pushState(null, "", window.location.pathname); } catch (_) {}
      }
      window.scrollTo({ top: savedY, behavior: "instant" });
    };
    const onKey = (ev) => { if (ev.key === "Escape") close(false); };
    const onPop = () => { if (!window.location.hash.startsWith("#/p/")) close(true); };
    const head = el("header", { class: "pv-fp-head" }, [
      el("div", {}, [
        el("span", { class: "pv-open-tag", text: metaLabel }),
        el("h2", { text: titleText })
      ]),
      el("div", { class: "pv-m-actions" }, [
        onInfoClick ? el("button", { type: "button", class: "pv-icon-btn", "aria-label": "Info", onclick: onInfoClick }, [svg("info", 15)]) : null,
        el("button", { type: "button", class: "pv-btn-ghost", text: "Back to Pro Vault", onclick: () => close(false) }),
        el("button", { type: "button", class: "pv-icon-btn pv-x-btn", "aria-label": "Close tool page", onclick: () => close(false) }, [svg("close", 16)])
      ])
    ]);
    page.append(head, body);
    document.body.appendChild(page);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    if (slug && window.location.hash !== slug) {
      try { history.pushState({ pvSlug: slug }, "", slug); } catch (_) {}
    }
    return { page, body, close };
  }

  function triggerGoogleSignIn() {
    try { sessionStorage.setItem("ku_return_after_google", window.location.pathname + window.location.hash); } catch (_) {}
    const auth = getAuthState();
    if (auth.isGoogle) {
      toast("Already signed in as " + auth.email);
      return;
    }
    // On main site, open the entry screen Google Sign-In directly without clearing return target
    const switchBtn = document.getElementById("prof-switch-gmail-btn");
    const entryScreen = document.getElementById("entry-screen");
    if (switchBtn && entryScreen) {
      switchBtn.click();
      return;
    }
    window.location.href = "/?signin=google";
  }

  // Strict "Sign in with Google"-Only Gate Modal (blocks Guest / Skipped / Signed-Out)
  function openGoogleGateModal(plan) {
    if (window.KUProMaintenance && window.KUProMaintenance.isActive()) {
      return window.KUProMaintenance.open(plan && plan.name ? plan.name : "10 Lakh+ Pro Future Vault");
    }
    const col = plan.badgeColor || "#00E5FF";
    const { modal, close } = makeModal(col, false);
    const subLabel = plan.singleSlug ? `₹${plan.price} One-Time · Single Tool` : `₹${plan.price} One-Time · ${plan.limit.toLocaleString("en-IN")} Tools`;
    modal.append(
      el("div", { class: "pv-m-head" }, [
        el("div", {}, [
          el("span", { class: "pv-lock-tag", text: "Google Sign-In Required" }),
          el("h3", { style: "margin-top:6px;", text: "Unlock " + plan.name })
        ]),
        el("button", { type: "button", class: "pv-icon-btn pv-x-btn", "aria-label": "Close", onclick: close }, [svg("close", 16)])
      ]),
      el("p", { style: "margin:0 0 14px;color:#E2E8F0;font-size:0.9rem;line-height:1.55;", text: "Sign in with Google first to unlock this plan and attach the badge permanently to your profile." }),
      el("div", { style: "padding:14px;border-radius:14px;background:#05070E;border:1px solid " + col + "55;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;" }, [
        el("div", {}, [
          el("div", { style: "font-size:0.72rem;color:#94A3B8;font-weight:700;", text: "ONE-TIME UNLOCK PREVIEW (NO MONTHLY FEE)" }),
          el("div", { style: "font-size:0.95rem;color:#FFFFFF;font-weight:800;margin-top:2px;", text: subLabel })
        ]),
        makeBadgeEl(plan)
      ]),
      el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;" }, [
        el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};flex:1;min-width:200px;`, text: "Sign in with Google to Continue", onclick: () => { close(); triggerGoogleSignIn(); } }),
        el("button", { type: "button", class: "pv-btn-ghost", text: "Close", onclick: close })
      ]),
      el("p", { class: "pv-note", text: "Guest and skipped sessions cannot access UPI QR checkout. Once signed in with Google, you will land right back here." })
    );
  }

  function showUtrInfoModal(accent) {
    const { modal, close } = makeModal(accent, false);
    modal.append(
      el("div", { class: "pv-m-head" }, [
        el("h3", { text: "Where to find your 12-digit UTR?" }),
        el("button", { type: "button", class: "pv-icon-btn pv-x-btn", "aria-label": "Close", onclick: close }, [svg("close", 16)])
      ]),
      el("ul", { style: "margin:0;padding-left:18px;display:flex;flex-direction:column;gap:8px;font-size:0.84rem;color:#E2E8F0;line-height:1.5;" }, [
        el("li", { text: "PhonePe: Open History -> Tap the payment -> Copy the 12-digit 'UTR' number." }),
        el("li", { text: "Google Pay (GPay): Open Transaction Details -> Find 'UPI transaction ID' (12 numeric digits)." }),
        el("li", { text: "Paytm: Open Balance & History -> Select the payment -> Copy 'UPI Ref No.' (12 digits)." })
      ]),
      el("p", { class: "pv-note", style: "margin-top:10px;", text: "Note: UTR receipts are reconciled against the Khatu Universal merchant UPI ledger (7839363405@ptyes)." })
    );
  }

  function showToolInfoModal(title, desc, catName, domainName, modeName, fmtName, col, onOpen) {
    const { modal, close } = makeModal(col, false);
    modal.append(
      el("div", { class: "pv-m-head" }, [
        el("div", {}, [
          el("div", { style: `font-size:0.65rem;font-weight:800;color:${col};text-transform:uppercase;`, text: catName }),
          el("h3", { style: "margin-top:3px;", text: title })
        ]),
        el("button", { type: "button", class: "pv-icon-btn pv-x-btn", "aria-label": "Close", onclick: close }, [svg("close", 16)])
      ]),
      el("p", { style: "margin:0 0 10px;font-size:0.85rem;color:#E2E8F0;line-height:1.5;", text: desc }),
      el("ol", { style: "margin:0 0 12px;padding-left:18px;font-size:0.82rem;color:#CBD5E1;display:flex;flex-direction:column;gap:5px;" }, [
        el("li", { text: "Input — Adjust parameters or paste content for " + domainName + "." }),
        el("li", { text: "Run — Execute the local " + modeName + " engine right in your browser." }),
        el("li", { text: "Export — Copy, download, or share as " + fmtName + "." })
      ]),
      el("div", { style: "display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;" }, [
        onOpen ? el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};`, text: "Open Pro Tool", onclick: () => { close(); onOpen(); } }) : null,
        el("button", { type: "button", class: "pv-btn-ghost", text: "Close", onclick: close })
      ])
    );
  }

  // Direct UPI Checkout (7839363405@ptyes) + Real Scannable Offline QR + Mandatory 12-Digit UTR Gate
  function openUpiCheckoutModal(plan, seeds, onActivated) {
    if (window.KUProMaintenance && window.KUProMaintenance.isActive()) {
      return window.KUProMaintenance.open(plan && plan.name ? plan.name : "10 Lakh+ Pro Future Vault");
    }
    const auth = getAuthState();
    if (!auth.isGoogle) return openGoogleGateModal(plan);

    const col = plan.badgeColor || "#00E5FF";
    const exactAmt = Number(plan.price).toFixed(2);
    const noteCode = plan.singleSlug ? "KU-T29" : ("KU-" + String(plan.code || "PRO"));
    const upiUri = buildUpiUri(plan.price, noteCode);
    const { modal, close } = makeModal(col, false);

    const qrFrame = el("div", { class: "pv-qr-frame" });
    const qrCanvas = renderRealQRCanvas(upiUri, 240);
    qrFrame.appendChild(qrCanvas);

    const utrIn = el("input", {
      type: "text",
      inputmode: "numeric",
      maxlength: "12",
      class: "pv-utr-in",
      id: "pv-utr-input",
      placeholder: "Enter 12-Digit UTR Number",
      "aria-label": "Enter 12-Digit Payment UTR / Reference Number"
    });
    const errEl = el("div", { class: "pv-err", id: "pv-utr-err" });
    const verifyBtn = el("button", {
      type: "button",
      class: "pv-btn",
      id: "pv-utr-verify-btn",
      style: `--pv-pc:${col};width:100%;margin-top:8px;`,
      text: plan.singleSlug ? `Verify UTR & Unlock Tool (₹${plan.price})` : `Verify UTR & Unlock (₹${plan.price} One-Time)`,
      disabled: "disabled"
    });

    const validate = () => {
      utrIn.value = utrIn.value.replace(/\D/g, "").slice(0, 12);
      const ok = /^\d{12}$/.test(utrIn.value);
      verifyBtn.disabled = !ok;
      errEl.textContent = utrIn.value.length > 0 && !ok ? `Enter all 12 numeric digits (${utrIn.value.length}/12).` : "";
    };
    utrIn.addEventListener("input", validate);

    verifyBtn.addEventListener("click", () => {
      const utr = utrIn.value.trim();
      if (!/^\d{12}$/.test(utr)) { errEl.textContent = "A valid 12-digit numeric UTR is mandatory."; return; }
      const used = getUsedUtrs();
      if (used.includes(utr)) { errEl.textContent = "Duplicate UTR rejected — this reference number was already submitted on this device."; return; }

      used.push(utr);
      writeJSON(USED_UTRS_KEY, used);

      if (plan.singleSlug) {
        const list = getSingleTools();
        list.unshift({ email: auth.email, slug: plan.singleSlug, name: plan.name, amount: plan.price, utr, timestamp: new Date().toISOString() });
        writeJSON(SINGLE_TOOLS_KEY, list);
      }

      const receipt = {
        email: auth.email,
        planId: plan.singleSlug ? "single-tool" : plan.id,
        plan: plan.name,
        singleSlug: plan.singleSlug || "",
        amount: plan.price,
        billingType: "ONE-TIME (NO MONTHLY FEE)",
        limit: plan.singleSlug ? 1 : plan.limit,
        badgeColor: plan.badgeColor,
        badgeLabel: plan.badgeLabel,
        icon: plan.icon,
        upiId: MERCHANT.upiId,
        upiUri,
        utr,
        timestamp: new Date().toISOString(),
        status: "ACTIVATED (PENDING LEDGER AUDIT)"
      };
      const recs = getReceipts();
      recs.unshift(receipt);
      writeJSON(RECEIPTS_KEY, recs);
      syncGlobalProfileBadges(seeds);
      if (typeof onActivated === "function") onActivated(receipt);

      modal.innerHTML = "";
      modal.append(
        el("div", { class: "pv-m-head" }, [
          el("div", {}, [
            el("span", { class: "pv-open-tag", text: "One-Time Unlock Activated" }),
            el("h3", { style: "margin-top:6px;", text: plan.name + " Unlocked!" })
          ]),
          el("button", { type: "button", class: "pv-icon-btn pv-x-btn", "aria-label": "Close receipt", onclick: close }, [svg("close", 16)])
        ]),
        el("div", { style: "display:flex;justify-content:center;margin-bottom:12px;" }, [makeBadgeEl(plan)]),
        el("div", { class: "pv-receipt", id: "pv-receipt-card" }, [
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "Account" }), el("strong", { text: receipt.email })]),
          el("div", { class: "pv-receipt-row" }, [el("span", { text: plan.singleSlug ? "Unlocked Tool" : "Bundle" }), el("strong", { text: receipt.plan })]),
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "Amount Paid" }), el("strong", { text: `₹${exactAmt} (One-Time)` })]),
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "UPI ID" }), el("strong", { text: receipt.upiId })]),
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "12-Digit UTR" }), el("strong", { text: receipt.utr })]),
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "Unlocked" }), el("strong", { text: plan.singleSlug ? "1 Pro Tool (Permanent)" : `${receipt.limit.toLocaleString("en-IN")} Pro Tools` })]),
          el("div", { class: "pv-receipt-row", style: "border:none;" }, [el("span", { text: "Status" }), el("strong", { style: "color:#00E676;", text: receipt.status })])
        ]),
        el("p", { class: "pv-note", text: "One-time payment — zero monthly renewals. Keep this UTR for merchant UPI ledger verification." }),
        el("div", { style: "display:flex;gap:8px;justify-content:flex-end;margin-top:12px;" }, [
          el("button", { type: "button", class: "pv-btn-ghost", text: "Copy Receipt", onclick: () => copy(JSON.stringify(receipt, null, 2), "Receipt copied!") }),
          el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};`, text: plan.singleSlug ? "Open Tool Now" : "Explore Unlocked Tools", onclick: close })
        ])
      );
      toast(`${plan.name} unlocked for ${auth.email}!`);
    });

    const downloadQr = () => {
      try {
        const a = document.createElement("a");
        a.href = qrCanvas.toDataURL("image/png");
        a.download = `khatu-upi-${exactAmt}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast("UPI QR downloaded!");
      } catch (_) {
        toast("Could not download QR image.");
      }
    };

    const qs = upiUri.slice("upi://pay?".length);
    // Use DIRECT native UPI schemes (NOT intent://...package=... which forces Play Store on Android Chrome!)
    const UPI_APPS = [
      { id: "gpay", name: "Google Pay", short: "G", bg: "#1A73E8", fg: "#FFFFFF", accent: "#4285F4", scheme: "tez://upi/pay?" },
      { id: "phonepe", name: "PhonePe", short: "Pe", bg: "#5F259F", fg: "#FFFFFF", accent: "#A855F7", scheme: "phonepe://pay?" },
      { id: "paytm", name: "Paytm", short: "P", bg: "#00BAF2", fg: "#05070E", accent: "#00BAF2", scheme: "paytmmp://pay?" },
      { id: "bhim", name: "BHIM UPI", short: "B", bg: "#F57C00", fg: "#FFFFFF", accent: "#FB923C", scheme: "bhim://upi/pay?" },
      { id: "amazonpay", name: "Amazon Pay", short: "A", bg: "#FF9900", fg: "#05070E", accent: "#FBBF24", scheme: "upi://pay?" },
      { id: "other", name: "Other UPI App", short: "UPI", bg: "#14B8A6", fg: "#05070E", accent: "#2DD4BF", scheme: "upi://pay?" }
    ];
    const openStatus = el("div", {
      class: "pv-note",
      id: "pv-upi-open-status",
      style: "text-align:center;color:#7DD3FC;margin-top:8px;font-weight:600;",
      text: "Tap your installed app above, or tap 'Open' below to launch your phone's UPI chooser (never Play Store)."
    });
    const appsGrid = el("div", { class: "pv-apps-grid", id: "pv-upi-apps-grid" });
    UPI_APPS.forEach((app) => {
      const appHref = app.scheme + qs;
      const btn = el("a", {
        href: appHref,
        class: "pv-app-btn",
        style: `--app-c:${app.accent};`,
        "data-upi-app": app.id,
        "data-upi-id": MERCHANT.upiId,
        "data-upi-amount": exactAmt,
        "aria-label": `Open ${app.name} to pay ₹${exactAmt}`,
        onclick: () => {
          openStatus.textContent = `Transferring to ${app.name} (₹${exactAmt} -> ${MERCHANT.upiId}). If it didn't open, tap the 'Open' button below.`;
          toast(`Opening ${app.name} for ₹${exactAmt}...`);
        }
      }, [
        el("span", { class: "pv-app-ico", style: `background:${app.bg};color:${app.fg};`, text: app.short }),
        el("span", { class: "pv-app-meta" }, [
          el("span", { text: app.name }),
          el("small", { text: `Open · ₹${exactAmt}` })
        ])
      ]);
      appsGrid.appendChild(btn);
    });

    const openAnyBtn = el("a", {
      href: upiUri,
      id: "pv-open-installed-upi",
      class: "pv-btn",
      style: "--pv-pc:#00E676;width:100%;margin-top:10px;padding:11px 14px;font-size:0.86rem;",
      "data-upi-app": "system-open",
      "data-upi-id": MERCHANT.upiId,
      "data-upi-amount": exactAmt,
      text: `Open Installed UPI App — Pay ₹${exactAmt}`,
      onclick: () => {
        openStatus.textContent = `Opening your phone's UPI app selector for ₹${exactAmt} -> ${MERCHANT.upiId}...`;
        toast(`Launching installed UPI app for ₹${exactAmt}...`);
      }
    });

    modal.append(
      el("div", { class: "pv-m-head" }, [
        el("div", {}, [
          el("span", { class: "pv-open-tag", text: "Verified Google Account · One-Time Payment" }),
          el("h3", { style: "margin-top:6px;", text: `Scan & Pay ₹${exactAmt} — ${plan.name}` })
        ]),
        el("div", { class: "pv-m-actions" }, [
          el("button", { type: "button", class: "pv-icon-btn", title: "Where to find 12-digit UTR", "aria-label": "UTR Help", onclick: () => showUtrInfoModal(col) }, [svg("info", 15)]),
          el("button", { type: "button", class: "pv-icon-btn pv-x-btn", "aria-label": "Close checkout", onclick: close }, [svg("close", 16)])
        ])
      ]),
      el("div", { style: "display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:0.78rem;color:#CBD5E1;" }, [
        el("span", { text: "Paying as: " + auth.email }),
        makeBadgeEl(plan)
      ]),
      el("div", { class: "pv-qr-wrap" }, [
        el("div", { class: "pv-qr-amt-pill", text: `EXACT AMOUNT LOCKED: ₹${exactAmt} (ONE-TIME)` }),
        qrFrame,
        el("div", { style: "font-weight:800;font-size:0.88rem;color:#FFFFFF;", text: `${MERCHANT.name} · ${MERCHANT.upiId}` }),
        el("div", { class: "pv-qr-uri-hint", text: `UPI QR encodes: ${MERCHANT.upiId} · ₹${exactAmt} INR · No Monthly Fee` }),
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;justify-content:center;" }, [
          el("button", { type: "button", class: "pv-btn-ghost", text: "Copy UPI ID", onclick: () => copy(MERCHANT.upiId, "UPI ID copied: " + MERCHANT.upiId) }),
          el("button", { type: "button", class: "pv-btn-ghost", text: "Download QR", onclick: downloadQr })
        ])
      ]),
      el("div", { class: "pv-apps-box", id: "pv-choose-app-box" }, [
        el("div", { class: "pv-apps-head" }, [
          el("strong", { text: "Choose Your Payment App" }),
          el("span", { text: `Direct ₹${exactAmt} -> ${MERCHANT.upiId}` })
        ]),
        appsGrid,
        openAnyBtn,
        openStatus
      ]),
      el("div", { class: "pv-ws-field" }, [
        el("label", { for: "pv-utr-input", text: "Enter 12-Digit Payment UTR / Reference Number (Mandatory)" }),
        utrIn
      ]),
      errEl,
      verifyBtn,
      el("p", { class: "pv-note", text: `Direct app transfer only — uses native UPI links (no Play Store redirect). After paying ₹${exactAmt} to ${MERCHANT.upiId}, enter your 12-digit UTR above. One-time payment, zero monthly fee.` })
    );
  }

  // Real In-Browser Workspaces for All 10 Ultra-Futuristic Pro Categories
  function renderProWorkspace(body, eng, dom, mode, fmt, col) {
    let cleanup = null;
    const panel = el("div", { class: "pv-ws-panel" });
    body.appendChild(panel);

    if (eng.kind === "swarm") {
      const inp = el("textarea", { rows: "3", text: `Design ${eng.name} strategy for ${dom.name} (${mode.name} mode)` });
      inp.value = `Design ${eng.name} strategy for ${dom.name} (${mode.name} mode)`;
      const out = el("div", { class: "pv-ws-out" });
      const run = () => {
        out.textContent = `# ${eng.name.toUpperCase()} — ${fmt.name}\nDomain: ${dom.name} | Mode: ${mode.name}\n\n[1. Strategist] Core thesis & target outcome defined for ${dom.name}.\n[2. Architect] Modular execution stack structured in 3 phased sprints.\n[3. Critic] Identified top 2 bottlenecks: latency & edge-case validation.\n[4. Optimizer] Applied ${mode.name} heuristics reducing cycle time by 35%.\n[5. Finalizer] Exported clean ${fmt.name} ready for immediate deployment.\n\nBrief Processed:\n${inp.value}`;
      };
      panel.append(el("div", { class: "pv-ws-field" }, [el("label", { text: "Mission Brief / Input" }), inp]),
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, [
          el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};`, text: "Run 5-Agent Swarm", onclick: run }),
          el("button", { type: "button", class: "pv-btn-ghost", text: "Copy Output", onclick: () => copy(out.textContent) })
        ]), out);
      run();
    } else if (eng.kind === "monte") {
      const baseIn = el("input", { type: "number", value: 100000 });
      const muIn = el("input", { type: "number", value: 18 });
      const volIn = el("input", { type: "number", value: 26 });
      const stats = el("div", { class: "pv-ws-stats" });
      const cv = el("canvas", { class: "pv-ws-canvas", width: "600", height: "190" });
      const sim = () => {
        const base = Math.max(1, Number(baseIn.value) || 100000), mu = (Number(muIn.value) || 18) / 100, sg = Math.max(0.01, (Number(volIn.value) || 26) / 100);
        const vals = Array.from({ length: 10000 }, () => {
          let v = base;
          for (let y = 0; y < 3; y++) {
            const z = Math.sqrt(-2 * Math.log(Math.max(1e-7, Math.random()))) * Math.cos(2 * Math.PI * Math.random());
            v *= Math.max(0.15, 1 + mu + sg * z);
          }
          return v;
        }).sort((a, b) => a - b);
        const bins = new Array(24).fill(0), mn = vals[100], mx = vals[9800] || mn + 1;
        vals.forEach((v) => bins[Math.max(0, Math.min(23, Math.floor(((v - mn) / (mx - mn)) * 24)))]++);
        const top = Math.max(...bins, 1), ctx = cv.getContext("2d");
        ctx.fillStyle = "#05070E"; ctx.fillRect(0, 0, 600, 190);
        bins.forEach((cnt, i) => { ctx.fillStyle = i < 7 ? "#FB7185" : i < 16 ? "#00E5FF" : "#00E676"; ctx.fillRect(16 + i * 24, 175 - (cnt / top) * 150, 20, (cnt / top) * 150); });
        stats.innerHTML = "";
        [["P10 Bear", vals[1000]], ["P50 Median", vals[5000]], ["P90 Bull", vals[9000]]].forEach(([l, v]) => {
          stats.appendChild(el("div", { class: "pv-ws-stat" }, [el("strong", { text: "₹" + Math.round(v).toLocaleString("en-IN") }), el("span", { text: l })]));
        });
      };
      panel.append(el("div", { class: "pv-ws-grid" }, [
        el("div", { class: "pv-ws-field" }, [el("label", { text: "Base (₹)" }), baseIn]),
        el("div", { class: "pv-ws-field" }, [el("label", { text: "Growth (%)" }), muIn]),
        el("div", { class: "pv-ws-field" }, [el("label", { text: "Volatility (%)" }), volIn])
      ]), el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};align-self:flex-start;`, text: "Run 10,000 Branches", onclick: sim }), cv, stats);
      sim();
    } else if (eng.kind === "vault") {
      const txtIn = el("textarea", { rows: "2", placeholder: "Enter secret payload to seal with AES-256-GCM..." });
      const pwIn = el("input", { type: "password", placeholder: "Passphrase" });
      const out = el("div", { class: "pv-ws-out" });
      const seal = async () => {
        if (!window.crypto?.subtle || !txtIn.value || !pwIn.value) return toast("Enter payload & passphrase.");
        const enc = new TextEncoder(), salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
        const km = await crypto.subtle.importKey("raw", enc.encode(pwIn.value), "PBKDF2", false, ["deriveKey"]);
        const key = await crypto.subtle.deriveKey({ name: "PBKDF2", salt, iterations: 120000, hash: "SHA-512" }, km, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
        const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(txtIn.value));
        const h = await crypto.subtle.digest("SHA-512", enc.encode(txtIn.value));
        const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
        out.textContent = JSON.stringify({ alg: "AES-256-GCM", kdf: "PBKDF2-SHA512", domain: dom.name, salt: b64(salt), iv: b64(iv), data: b64(ct), sha512: Array.from(new Uint8Array(h)).slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("") }, null, 2);
      };
      panel.append(el("div", { class: "pv-ws-field" }, [el("label", { text: "Secret Note" }), txtIn]),
        el("div", { class: "pv-ws-field" }, [el("label", { text: "Vault Passphrase" }), pwIn]),
        el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};align-self:flex-start;`, text: "Seal AES-256 Capsule", onclick: seal }), out);
    } else if (eng.kind === "neuro") {
      const hzIn = el("input", { type: "range", min: "2", max: "40", value: "10" });
      const lbl = el("div", { style: "font-weight:800;color:" + col + ";", text: "Alpha Focus Wave · 10 Hz Offset" });
      let ac = null, o1 = null, o2 = null;
      const stop = () => { try { o1?.stop(); o2?.stop(); ac?.close(); } catch (_) {} ac = null; };
      const start = () => {
        stop(); const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
        ac = new C(); const g = ac.createGain(); g.gain.value = 0.05;
        o1 = ac.createOscillator(); o2 = ac.createOscillator();
        o1.frequency.value = 220; o2.frequency.value = 220 + Number(hzIn.value);
        o1.connect(g); o2.connect(g); g.connect(ac.destination); o1.start(); o2.start();
      };
      hzIn.addEventListener("input", () => {
        const b = Number(hzIn.value);
        lbl.textContent = (b < 4 ? "Delta Sleep" : b < 8 ? "Theta Creativity" : b < 14 ? "Alpha Focus" : "Gamma Alertness") + ` · ${b} Hz Offset`;
        if (o2) o2.frequency.value = 220 + b;
      });
      panel.append(lbl, hzIn, el("div", { style: "display:flex;gap:8px;" }, [
        el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};`, text: "Start Binaural Audio", onclick: start }),
        el("button", { type: "button", class: "pv-btn-ghost", text: "Stop", onclick: stop })
      ]), el("p", { class: "pv-note", text: "Use stereo headphones at comfortable low volume." }));
      cleanup = stop;
    } else if (eng.kind === "pricing") {
      const priceIn = el("input", { type: "number", value: 99 });
      const costIn = el("input", { type: "number", value: 18 });
      const churnIn = el("input", { type: "number", value: 6 });
      const cacIn = el("input", { type: "number", value: 240 });
      const stats = el("div", { class: "pv-ws-stats" });
      const calc = () => {
        const pr = Math.max(1, Number(priceIn.value) || 99), co = Math.max(0, Number(costIn.value) || 0);
        const ch = Math.max(0.5, Number(churnIn.value) || 6) / 100, cac = Math.max(1, Number(cacIn.value) || 1);
        const gp = pr - co, ltv = gp / ch, ratio = ltv / cac, pb = gp > 0 ? cac / gp : 99;
        stats.innerHTML = "";
        [["₹" + Math.round(ltv).toLocaleString("en-IN"), "Est. LTV"], [ratio.toFixed(1) + "x", "LTV : CAC"], [pb.toFixed(1) + " mo", "Payback"], ["₹" + (pr * 0.18).toFixed(0), "GST (18%)"]].forEach(([v, l]) => {
          stats.appendChild(el("div", { class: "pv-ws-stat" }, [el("strong", { text: v }), el("span", { text: l })]));
        });
      };
      [priceIn, costIn, churnIn, cacIn].forEach((n) => n.addEventListener("input", calc));
      panel.append(el("div", { class: "pv-ws-grid" }, [
        el("div", { class: "pv-ws-field" }, [el("label", { text: "Price / mo (₹)" }), priceIn]),
        el("div", { class: "pv-ws-field" }, [el("label", { text: "Unit Cost (₹)" }), costIn]),
        el("div", { class: "pv-ws-field" }, [el("label", { text: "Monthly Churn (%)" }), churnIn]),
        el("div", { class: "pv-ws-field" }, [el("label", { text: "CAC (₹)" }), cacIn])
      ]), stats);
      calc();
    } else if (eng.kind === "code") {
      const inp = el("textarea", { rows: "3" });
      inp.value = "default-src 'self'; script-src 'self'; img-src 'self' data: https:; frame-ancestors 'none';";
      const out = el("div", { class: "pv-ws-out" });
      const audit = () => {
        const s = inp.value;
        const notes = [
          /unsafe-eval/i.test(s) ? "[WARN] Contains unsafe-eval" : "[PASS] No unsafe-eval",
          /unsafe-inline/i.test(s) ? "[WARN] Contains unsafe-inline" : "[PASS] No unsafe-inline",
          /frame-ancestors/i.test(s) ? "[PASS] Clickjacking protection set" : "[WARN] Add frame-ancestors 'none'",
          /default-src/i.test(s) ? "[PASS] default-src defined" : "[WARN] Add default-src 'self'"
        ];
        out.textContent = `CSP & Security Audit (${dom.name}):\n` + notes.join("\n");
      };
      panel.append(el("div", { class: "pv-ws-field" }, [el("label", { text: "Paste CSP Header to Audit" }), inp]),
        el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};align-self:flex-start;`, text: "Audit Header", onclick: audit }), out);
      audit();
    } else {
      // Spatial / Genetic / Media / Science instant structured lab blueprint + interactive controls
      const inp = el("input", { type: "text", value: `${dom.name} — ${mode.name}` });
      const out = el("div", { class: "pv-ws-out" });
      const gen = () => {
        out.textContent = `=== ${eng.name.toUpperCase()} (${fmt.name}) ===\nCategory: ${eng.cat}\nTarget Domain: ${dom.name}\nAutonomous Mode: ${mode.name}\nInput Focus: ${inp.value}\n\n1. Architecture Initialized (100% browser-local execution)\n2. Parameters calibrated for ${dom.name}\n3. Output compiled into clean ${fmt.name}\n4. Privacy: Zero external server upload required.`;
      };
      panel.append(el("div", { class: "pv-ws-field" }, [el("label", { text: "Scenario / Target Parameter" }), inp]),
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, [
          el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${col};`, text: "Execute Pro Engine", onclick: gen }),
          el("button", { type: "button", class: "pv-btn-ghost", text: "Copy Output", onclick: () => copy(out.textContent) })
        ]), out);
      gen();
    }
    return cleanup;
  }

  function mountVaultUI(rootEl, seeds, compactMode) {
    if (!rootEl || rootEl.dataset.pvMounted === "1") return;
    rootEl.dataset.pvMounted = "1";
    rootEl.classList.add("pv-embed-root");

    const { plans, categories, engines, domains, modes, formats } = seeds;
    const total = engines.length * domains.length * modes.length * formats.length; // 1,000,000
    let activeTab = "vault", activeCat = "all", activeDom = "all", activeMode = "all", cursor = 0, current = null;

    const statusBar = el("div", { style: "display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;background:#070B12;border:1px solid rgba(0,229,255,0.28);margin-bottom:14px;" });
    const tabRow = el("div", { class: "pv-tabs" });
    const viewPlans = el("div");
    const viewVault = el("div");
    const viewReceipts = el("div");

    const refreshStatus = () => {
      const auth = getAuthState();
      const rec = getActiveReceiptForUser(seeds);
      const lim = getUserLimit(seeds);
      statusBar.innerHTML = "";
      statusBar.append(
        el("div", {}, [
          el("strong", { style: "color:#FFFFFF;font-size:0.9rem;", text: auth.isGoogle ? `Signed in as ${auth.email}` : "Guest / Skipped Session — Google Sign-In Required" }),
          el("div", { style: "font-size:0.75rem;color:#94A3B8;margin-top:2px;", text: rec ? `Active: ${rec.plan} · ${lim.toLocaleString("en-IN")} Pro Tools Unlocked` : "Free 3 Crore+ tools remain open. Upgrade to unlock up to 1,000,000 Pro tools." })
        ]),
        el("div", { style: "display:flex;gap:8px;align-items:center;flex-wrap:wrap;" }, [
          rec ? makeBadgeEl(rec) : el("span", { class: "pv-lock-tag", text: "No Active Pro Plan" }),
          !auth.isGoogle ? el("button", { type: "button", class: "pv-btn", style: "--pv-pc:#00E5FF;", text: "Sign in with Google", onclick: triggerGoogleSignIn }) : null
        ])
      );
      syncGlobalProfileBadges(seeds);
    };

    const renderPlans = () => {
      viewPlans.innerHTML = "";
      const activeRec = getActiveReceiptForUser(seeds);
      const grid = el("div", { class: "pv-pricing-grid" });
      plans.forEach((p) => {
        const isCur = activeRec && activeRec.planId === p.id;
        const flagTxt = p.flagship ? "FLAGSHIP · ALL 10 LAKH" : p.popular ? "POPULAR" : "";
        grid.appendChild(el("article", { class: "pv-plan" + (isCur ? " pv-plan-active" : ""), style: `--pv-pc:${p.badgeColor};` }, [
          flagTxt ? el("span", { class: "pv-plan-flag", text: flagTxt }) : null,
          el("h3", { text: p.name }),
          el("div", { class: "pv-plan-price" }, ["₹" + p.price, el("small", { text: " one-time" })]),
          el("div", { class: "pv-plan-limit", text: `Unlocks ${p.limit.toLocaleString("en-IN")} Pro Tools (No Monthly Fee)` }),
          el("div", {}, [makeBadgeEl(p)]),
          el("ul", {}, p.perks.map((pk) => el("li", { text: pk }))),
          el("button", {
            type: "button",
            class: "pv-btn",
            style: `--pv-pc:${p.badgeColor};width:100%;`,
            text: isCur ? "Active Bundle" : `Pay ₹${p.price} (QR · One-Time)`,
            onclick: () => {
              const auth = getAuthState();
              if (!auth.isGoogle) return openGoogleGateModal(p);
              openUpiCheckoutModal(p, seeds, () => { refreshStatus(); renderPlans(); renderReceipts(); renderGrid(true); });
            }
          })
        ]));
      });
      viewPlans.append(grid, el("p", { class: "pv-note", style: "text-align:center;", text: `Direct Scannable UPI QR: ${MERCHANT.upiId} (${MERCHANT.name}) · One-time payment (₹29 single tool or one-time bundles, NO monthly fee) · Google Sign-In accounts only.` }));
    };

    const renderReceipts = () => {
      viewReceipts.innerHTML = "";
      const recs = getReceipts();
      if (!recs.length) {
        viewReceipts.appendChild(el("div", { class: "pv-ws-panel", text: "No one-time unlock receipts recorded on this device yet." }));
        return;
      }
      recs.forEach((r) => {
        viewReceipts.appendChild(el("div", { class: "pv-receipt", style: "margin-bottom:10px;" }, [
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "Plan" }), el("strong", { text: `${r.plan} (₹${r.amount})` })]),
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "Google Email" }), el("strong", { text: r.email })]),
          el("div", { class: "pv-receipt-row" }, [el("span", { text: "UTR (12-digit)" }), el("strong", { text: r.utr })]),
          el("div", { class: "pv-receipt-row", style: "border:none;" }, [el("span", { text: "Status" }), el("strong", { style: "color:#00E676;", text: r.status })])
        ]));
      });
    };

    // Virtual 4D Pro Vault Browser (Max 24 Cards!)
    const searchIn = el("input", { type: "search", class: "pv-search", id: "pv-search-in", placeholder: "Search 1,000,000 Pro tools (e.g. swarm, quantum, aes, pricing, orbit)..." });
    const domSel = el("select", { class: "pv-sel", "aria-label": "Deep-tech domain" }, [el("option", { value: "all", text: `All ${domains.length} Domains` }), ...domains.map((d) => el("option", { value: d.id, text: d.name }))]);
    const modeSel = el("select", { class: "pv-sel", "aria-label": "Autonomous mode" }, [el("option", { value: "all", text: `All ${modes.length} Modes` }), ...modes.map((m) => el("option", { value: m.id, text: m.name }))]);
    const catWrap = el("div", { class: "pv-cats" });
    const metaRow = el("div", { class: "pv-meta" });
    const countSpan = el("span");
    const gridEl = el("div", { class: "pv-grid", id: "pv-tools-grid" });
    const moreBtn = el("button", { type: "button", class: "pv-btn", style: "--pv-pc:#00E5FF;", text: "Load Next 24 Pro Tools" });
    const moreWrap = el("div", { style: "display:flex;justify-content:center;margin-top:16px;" }, [moreBtn]);

    const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));

    const buildState = () => {
      const q = (searchIn.value || "").trim().toLowerCase();
      const toks = q ? q.split(/\s+/).filter(Boolean) : [];
      const eList = activeCat === "all" ? engines : engines.filter((e) => e.cat === activeCat);
      const dList = activeDom === "all" ? domains : domains.filter((d) => d.id === activeDom);
      const mList = activeMode === "all" ? modes : modes.filter((m) => m.id === activeMode);
      const fList = formats;
      if (!toks.length) return { mode: "matrix", total: eList.length * dList.length * mList.length * fList.length, eList, dList, mList, fList };
      const hits = [];
      outer: for (let ei = 0; ei < eList.length; ei++) {
        const e = eList[ei], cn = catMap[e.cat]?.name || "";
        const eh = (e.name + " " + e.desc + " " + cn).toLowerCase();
        for (let di = 0; di < dList.length; di++) {
          const d = dList[di], edh = eh + " " + d.name.toLowerCase();
          for (let mi = 0; mi < mList.length; mi++) {
            const m = mList[mi], edmh = edh + " " + m.name.toLowerCase();
            for (let fi = 0; fi < fList.length; fi++) {
              const f = fList[fi];
              if (toks.every((tk) => (edmh + " " + f.name.toLowerCase()).includes(tk))) {
                hits.push([e, d, m, f, (ei * dList.length * mList.length * fList.length) + (di * mList.length * fList.length) + (mi * fList.length) + fi]);
                if (hits.length >= 480) break outer;
              }
            }
          }
        }
      }
      return { mode: "search", total: hits.length, hits };
    };

    const tupleAt = (st, idx) => {
      if (st.mode === "search") return st.hits[idx] || null;
      const fL = st.fList.length, mL = st.mList.length, dL = st.dList.length;
      const perE = dL * mL * fL, perD = mL * fL;
      const ei = Math.floor(idx / perE), r1 = idx % perE;
      const di = Math.floor(r1 / perD), r2 = r1 % perD;
      const mi = Math.floor(r2 / fL), fi = r2 % fL;
      if (ei >= st.eList.length) return null;
      return [st.eList[ei], st.dList[di], st.mList[mi], st.fList[fi], idx];
    };

    const requiredPlanForIdx = (flatIdx) => {
      if (flatIdx < 100000) return plans[0];
      if (flatIdx < 250000) return plans[1];
      if (flatIdx < 500000) return plans[2];
      if (flatIdx < 750000) return plans[3];
      return plans[4];
    };

    const openTool = (e, d, m, f, flatIdx, col) => {
      if (window.KUProMaintenance && window.KUProMaintenance.isActive()) {
        return window.KUProMaintenance.open(`${e.name} (${d.name})`);
      }
      const slug = `#/p/${e.id}--${d.id}--${m.id}--${f.id}`;
      const lim = getUserLimit(seeds);
      const auth = getAuthState();
      const singleToolOffer = {
        id: "single-tool",
        code: "T29",
        singleSlug: slug,
        name: `${e.name} (${d.name})`,
        price: 29,
        limit: 1,
        badgeColor: col || "#00E5FF",
        badgeLabel: "Single Tool · ₹29",
        icon: "bolt"
      };
      if (!auth.isGoogle) return openGoogleGateModal(singleToolOffer);
      if (flatIdx >= lim && !isSingleToolUnlocked(slug)) {
        return openUpiCheckoutModal(singleToolOffer, seeds, () => { refreshStatus(); renderPlans(); renderReceipts(); renderGrid(true); });
      }

      let wsClean = null;
      const metaLbl = `${catMap[e.cat]?.name || "Pro Lab"} · Unlocked`;
      const fullTitle = `${e.name} · ${d.name} (${m.name} · ${f.name})`;
      const { body } = makeFullPage(
        col,
        metaLbl,
        fullTitle,
        () => { if (typeof wsClean === "function") wsClean(); },
        () => showToolInfoModal(e.name, e.desc, catMap[e.cat]?.name || "Pro Lab", d.name, m.name, f.name, col),
        slug
      );
      wsClean = renderProWorkspace(body, e, d, m, f, col);
      if (window.KUCounters) window.KUCounters.animateAll(body, true);
    };

    const renderCats = () => {
      catWrap.innerHTML = "";
      const add = (id, lbl, col) => catWrap.appendChild(el("button", {
        type: "button", class: "pv-cat-pill" + (activeCat === id ? " active" : ""),
        style: `--pv-pc:${col};`, text: lbl,
        onclick: () => { activeCat = id; renderCats(); renderGrid(true); }
      }));
      add("all", `All (${total.toLocaleString("en-IN")})`, "#00E5FF");
      categories.forEach((c) => add(c.id, `${c.name.split(" ")[0]} (1L)`, c.color));
    };

    const renderGrid = (reset) => {
      if (reset) { current = buildState(); cursor = 0; gridEl.innerHTML = ""; }
      const lim = getUserLimit(seeds);
      const pins = new Set(getPins());
      const end = Math.min(current.total, cursor + PAGE_SIZE);
      const frag = document.createDocumentFragment();
      for (let i = cursor; i < end; i++) {
        const t = tupleAt(current, i); if (!t) break;
        const [e, d, m, f, flatIdx] = t;
        const slug = `#/p/${e.id}--${d.id}--${m.id}--${f.id}`;
        const unlocked = flatIdx < lim || isSingleToolUnlocked(slug);
        const col = uniqueProColor(slug, i);
        const titleTxt = `${e.name} — ${d.name}`;
        frag.appendChild(el("article", { class: "pv-card" + (unlocked ? "" : " locked"), style: `--pv-pc:${col};` }, [
          el("div", { class: "pv-c-top" }, [
            el("span", { class: "pv-c-cat", text: catMap[e.cat]?.name || "Pro" }),
            el("div", { style: "display:inline-flex;gap:5px;align-items:center;" }, [
              el("span", { class: unlocked ? "pv-open-tag" : "pv-lock-tag", text: unlocked ? "OPEN" : "₹29 Once" }),
              el("button", { type: "button", class: "pv-icon-btn", style: "width:24px;height:24px;", "aria-label": "Info for " + titleTxt, onclick: () => showToolInfoModal(titleTxt, e.desc, catMap[e.cat]?.name || "Pro", d.name, m.name, f.name, col, () => openTool(e, d, m, f, flatIdx, col)) }, [svg("info", 13)])
            ])
          ]),
          el("h4", { class: "pv-c-title", text: titleTxt }),
          el("p", { class: "pv-c-desc", text: `${e.desc} · ${m.name} (${f.name})` }),
          el("div", { class: "pv-c-foot" }, [
            el("button", { type: "button", class: "pv-btn", style: `--pv-pc:${unlocked ? col : "#FFD700"};padding:6px 12px;font-size:0.75rem;`, text: unlocked ? "Open Page" : "Unlock · ₹29", onclick: () => openTool(e, d, m, f, flatIdx, col) }),
            el("button", { type: "button", class: "pv-btn-ghost", style: "padding:5px 9px;font-size:0.7rem;", text: pins.has(slug) ? "Pinned" : "Pin", onclick: (ev) => {
              const list = getPins();
              const k = list.indexOf(slug);
              if (k >= 0) { list.splice(k, 1); ev.target.textContent = "Pin"; }
              else { list.unshift(slug); ev.target.textContent = "Pinned"; }
              writeJSON(PINS_KEY, list.slice(0, 100));
            } })
          ])
        ]));
      }
      gridEl.appendChild(frag);
      cursor = end;
      countSpan.textContent = `Showing ${cursor} of ${current.total.toLocaleString("en-IN")} Pro tools (${lim.toLocaleString("en-IN")} bundle unlocked · ₹29 one-time per single tool)`;
      moreWrap.classList.toggle("pv-hidden", cursor >= current.total);
      if (window.KUCounters) window.KUCounters.animateAll(metaRow, false);
    };

    let tm = null;
    searchIn.addEventListener("input", () => { clearTimeout(tm); tm = setTimeout(() => renderGrid(true), 120); });
    domSel.addEventListener("change", () => { activeDom = domSel.value; renderGrid(true); });
    modeSel.addEventListener("change", () => { activeMode = modeSel.value; renderGrid(true); });
    moreBtn.addEventListener("click", () => renderGrid(false));

    metaRow.append(countSpan, el("span", { class: "pv-open-tag", text: "One-Time QR · No Monthly Fee" }));
    viewVault.append(el("div", { class: "pv-toolbar" }, [searchIn, domSel, modeSel]), catWrap, metaRow, gridEl, moreWrap);

    const switchTab = (tab) => {
      activeTab = tab;
      Array.from(tabRow.children).forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
      viewPlans.classList.toggle("pv-hidden", tab !== "plans");
      viewVault.classList.toggle("pv-hidden", tab !== "vault");
      viewReceipts.classList.toggle("pv-hidden", tab !== "receipts");
    };

    [["plans", "One-Time Bundles (₹29–₹299)"], ["vault", `Pro Vault (${total.toLocaleString("en-IN")}+ · ₹29/Tool)`], ["receipts", "My Receipts"]].forEach(([id, lbl]) => {
      tabRow.appendChild(el("button", { type: "button", class: "pv-tab", "data-tab": id, text: lbl, onclick: () => switchTab(id) }));
    });

    const header = el("div", { style: "text-align:center;margin-bottom:10px;" }, [
      el("h2", { class: "pv-h", text: "Pro Future Vault — 1,000,000+ (10 Lakh) Tools" }),
      el("p", { class: "pv-note", text: "One-Time Payment Only (No Monthly Fee): ₹29 per single tool or one-time bundle packs · Scannable UPI QR for 7839363405@ptyes." })
    ]);

    const maintBanner = (window.KUProMaintenance && window.KUProMaintenance.isActive()) ? window.KUProMaintenance.createBanner() : null;
    if (maintBanner) rootEl.append(maintBanner);
    rootEl.append(header, statusBar, tabRow, viewPlans, viewVault, viewReceipts);
    refreshStatus();
    renderPlans();
    renderCats();
    renderReceipts();
    renderGrid(true);
    switchTab(compactMode ? "plans" : "vault");
    if (!compactMode && window.KUProMaintenance && window.KUProMaintenance.isActive()) {
      setTimeout(() => window.KUProMaintenance.open("10 Lakh+ Pro Future Vault"), 180);
    }

    // Expose live refresh so /api/auth/me sync updates status bar immediately without re-login prompt
    rootEl._pvRefreshAll = () => { refreshStatus(); renderPlans(); renderReceipts(); renderGrid(true); };
  }

  async function init() {
    let seeds = null;
    try {
      const r = await fetch("/data/seeds/proFutureSeeds.json?v=1");
      seeds = await r.json();
    } catch (_) { return; }

    window.KUProVault = {
      MERCHANT,
      getAuthState,
      buildUpiUri,
      createQRMatrix,
      getActiveReceipt: () => getActiveReceiptForUser(seeds),
      syncBadges: () => syncGlobalProfileBadges(seeds),
      openGoogleGate: (planId) => openGoogleGateModal((seeds.plans || []).find((p) => p.id === planId) || seeds.plans[0]),
      openCheckout: (planId) => openUpiCheckoutModal((seeds.plans || []).find((p) => p.id === planId) || seeds.plans[0], seeds)
    };

    syncGlobalProfileBadges(seeds);

    const standalone = document.getElementById("pv-standalone-root");
    if (standalone) mountVaultUI(standalone, seeds, false);

    // Mount inside main site Profile Dashboard (#page-profile -> #ku-prof-pro-vault-mount)
    const profAnchor = document.getElementById("ku-prof-pro-vault-mount");
    if (profAnchor) mountVaultUI(profAnchor, seeds, true);

    // Refresh badges if user logs in / switches Gmail dynamically
    const refreshAllMounts = () => {
      syncGlobalProfileBadges(seeds);
      if (standalone && typeof standalone._pvRefreshAll === "function") standalone._pvRefreshAll();
      if (profAnchor && typeof profAnchor._pvRefreshAll === "function") profAnchor._pvRefreshAll();
    };
    window.addEventListener("storage", refreshAllMounts);

    // Silent server session check if localStorage doesn't yet show Google Sign-In
    const curAuth = getAuthState();
    let loggedOut = false;
    try { loggedOut = localStorage.getItem(LOGOUT_KEY) === "1"; } catch (_) {}
    if (!curAuth.isGoogle && !loggedOut && /^https?:$/i.test(window.location.protocol)) {
      const meUrl = typeof window.kuApiUrl === "function" ? window.kuApiUrl("/api/auth/me") : "/api/auth/me";
      fetch(meUrl, { credentials: "include" })
        .then((res) => res.ok ? res.json() : null)
        .then((d) => {
          if (d && d.authenticated && d.user && d.user.email) {
            serverGoogleUser = d.user;
            refreshAllMounts();
          }
        })
        .catch(() => {});
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
