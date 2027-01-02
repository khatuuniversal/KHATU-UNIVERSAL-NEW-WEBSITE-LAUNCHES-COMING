/* KHATU STORE — Easy App Submission (No URLs!) + 2-Stage Automated Review Tracker */
(function () {
  "use strict";

  const LOCAL_SUBS_KEY = "ku_store_submissions_v1";
  let logoDataUrl = "";
  let bannerDataUrl = "";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function apiUrl(p) {
    return typeof window.kuApiUrl === "function" ? window.kuApiUrl(p) : p;
  }

  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg);
  }

  function loadLocalSubs() {
    try {
      const a = JSON.parse(localStorage.getItem(LOCAL_SUBS_KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalSubs(arr) {
    try {
      localStorage.setItem(LOCAL_SUBS_KEY, JSON.stringify(arr.slice(0, 25)));
    } catch (_) {}
  }

  function readImagePreview(input, maxBytes, onDone) {
    const file = input && input.files && input.files[0];
    if (!file) { onDone(""); return; }
    if (!file.type || !file.type.startsWith("image/")) {
      toast("Please choose an image file (PNG/JPG/WebP).");
      input.value = "";
      onDone("");
      return;
    }
    if (file.size > maxBytes) {
      toast("Image too large (max " + Math.round(maxBytes / 1024) + " KB).");
      input.value = "";
      onDone("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => onDone(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  function pillClass(st) {
    if (st === "passed" || st === "approved_live") return "ks-rpill ok";
    if (st === "rejected") return "ks-rpill bad";
    return "ks-rpill wait";
  }

  function statusLabel(st) {
    if (st === "approved_live") return "Passed Both Agents · Ready / Live (1–2 hr ETA)";
    if (st === "rejected") return "Rejected — Fix Issues & Resubmit";
    if (st === "passed") return "Passed";
    if (st === "skipped") return "Skipped";
    return "In Review (1–2 hrs)";
  }

  function renderReceipt(sub) {
    const box = document.getElementById("ks-easy-receipt");
    if (!box) return;
    box.style.display = "block";
    box.innerHTML = `
      <div class="ks-receipt-head">
        <strong>Submission ${esc(sub.submissionId)} · ${esc(sub.appName)}</strong>
        <span class="${pillClass(sub.status)}">${esc(statusLabel(sub.status))}</span>
      </div>
      <div class="ks-receipt-eta">Estimated Live Time: <strong>${esc(sub.etaText || "1–2 hours in review")}</strong></div>
      <div class="ks-agent-grid">
        <div class="ks-agent-box">
          <div class="ks-agent-top"><strong>Agent 1 · Initial Check</strong><span class="${pillClass(sub.agent1Status)}">${esc(sub.agent1Status)}</span></div>
          <p>${esc(sub.agent1Notes || "Waiting...")}</p>
        </div>
        <div class="ks-agent-box">
          <div class="ks-agent-top"><strong>Agent 2 · Strict Security Audit</strong><span class="${pillClass(sub.agent2Status)}">${esc(sub.agent2Status)}</span></div>
          <p>${esc(sub.agent2Notes || "Waiting...")}</p>
        </div>
      </div>`;
    try { box.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch (_) {}
  }

  function renderTracker(items) {
    const wrap = document.getElementById("ks-submissions-list");
    if (!wrap) return;
    if (!items.length) {
      wrap.innerHTML = `<div style="padding:12px;border-radius:12px;border:1px dashed var(--ku-ice-border-strong);font-size:0.84rem;color:var(--ku-ice-muted);">No app submissions yet. Click <strong>+ Submit App</strong> above to upload your <code>.apk</code> or <code>.aab</code> file.</div>`;
      return;
    }
    wrap.innerHTML = items.map((sub) => `
      <div class="ks-sub-row">
        <div class="ks-sub-row-top">
          <div>
            <strong>${esc(sub.appName)}</strong>
            <span class="ks-sub-meta">${esc(sub.submissionId)} · ${esc(sub.fileName || "")} (${esc(String((sub.fileType || "").toUpperCase()))}) · ${esc(sub.category || "Apps")}</span>
          </div>
          <span class="${pillClass(sub.status)}">${esc(statusLabel(sub.status))}</span>
        </div>
        <div class="ks-sub-stages">
          <span>Agent 1: <b class="${sub.agent1Status === "passed" ? "ok" : sub.agent1Status === "rejected" ? "bad" : ""}">${esc(sub.agent1Status)}</b> — ${esc(sub.agent1Notes || "")}</span>
          <span>Agent 2: <b class="${sub.agent2Status === "passed" ? "ok" : sub.agent2Status === "rejected" ? "bad" : ""}">${esc(sub.agent2Status)}</b> — ${esc(sub.agent2Notes || "")}</span>
        </div>
        <div class="ks-sub-eta">${esc(sub.etaText || "1–2 hours in review")}</div>
      </div>`).join("");
  }

  const DEPLOYED_KEY = "ku_my_deployed_apps_v1";
  const PENDING_STORE_KEY = "ku_pending_store_deploy_v1";

  function loadDeployedApps() {
    try {
      const a = JSON.parse(localStorage.getItem(DEPLOYED_KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch (_) { return []; }
  }

  function bumpPatch(ver) {
    const m = String(ver || "1.0.0").match(/^(\d+)\.(\d+)\.(\d+)$/);
    return m ? `${m[1]}.${m[2]}.${Number(m[3]) + 1}` : "1.0.1";
  }

  function saveDeployedApp(entry) {
    const list = loadDeployedApps();
    const k = `${entry.type}:${entry.slug}`;
    const idx = list.findIndex((x) => `${x.type}:${x.slug}` === k);
    if (idx >= 0) {
      const prev = list[idx];
      list.splice(idx, 1);
      list.unshift({
        ...prev,
        ...entry,
        version: entry.version || bumpPatch(prev.version),
        updates: (prev.updates || 0) + 1,
        updatedAt: new Date().toISOString()
      });
    } else {
      list.unshift({
        ...entry,
        version: entry.version || "1.0.0",
        updates: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    }
    try { localStorage.setItem(DEPLOYED_KEY, JSON.stringify(list.slice(0, 40))); } catch (_) {}
  }

  function openPrefilledStoreModal(draft) {
    const modal = document.getElementById("ks-easy-modal");
    if (!modal) return;
    if (draft) {
      const nameEl = document.getElementById("kse-name");
      const catEl = document.getElementById("kse-cat");
      const descEl = document.getElementById("kse-desc");
      if (nameEl && draft.appName) nameEl.value = draft.appName;
      if (catEl && draft.category) catEl.value = draft.category;
      if (descEl && draft.description) descEl.value = draft.description;
    }
    if (typeof window.goToPage === "function") {
      try { window.goToPage("store"); } catch (_) {}
    }
    modal.classList.remove("hidden");
  }

  function renderProfileHistory(items) {
    const listEl = document.getElementById("ku-prof-history-list");
    const cTotal = document.getElementById("ku-ph-total");
    const cReady = document.getElementById("ku-ph-ready");
    const cUpd = document.getElementById("ku-ph-updates");
    const cRej = document.getElementById("ku-ph-rejected");
    const arr = Array.isArray(items) ? items : [];
    const deployed = loadDeployedApps();

    const seenSlugs = new Map();
    let updatesCount = 0;
    arr.forEach((x) => {
      const k = String(x.slug || x.appName || "").toLowerCase();
      if (!k) return;
      seenSlugs.set(k, (seenSlugs.get(k) || 0) + 1);
    });
    seenSlugs.forEach((cnt) => { if (cnt > 1) updatesCount += (cnt - 1); });
    deployed.forEach((d) => { updatesCount += Number(d.updates || 0); });

    const readyCount = arr.filter((x) => x.status === "approved_live").length
      + deployed.filter((d) => d.status === "live" || d.status === "approved_live").length;
    const rejCount = arr.filter((x) => x.status === "rejected").length;
    if (cTotal) cTotal.textContent = String(arr.length + deployed.length);
    if (cReady) cReady.textContent = String(readyCount);
    if (cUpd) cUpd.textContent = String(updatesCount);
    if (cRej) cRej.textContent = String(rejCount);

    if (!listEl) return;
    if (!arr.length && !deployed.length) {
      listEl.innerHTML = `<div style="padding:12px 14px;border-radius:12px;border:1px dashed var(--ku-ice-border-strong);font-size:0.84rem;color:var(--ku-ice-muted);">You haven't deployed or updated any apps yet. Deploy from <strong>Khatu Android Hub</strong> or submit your <code>.apk</code> / <code>.aab</code> from KHATU STORE to see &amp; update it here.</div>`;
      return;
    }

    const deployedHtml = deployed.map((d, idx) => {
      const when = d.updatedAt ? new Date(d.updatedAt).toLocaleString("en-IN") : "Recently";
      const isWeb = d.type === "web";
      const openHref = isWeb ? (d.url || `https://www.khatuuniversal.in/apps/${encodeURIComponent(d.slug)}`) : "/#store";
      const badgeText = isWeb ? "WEB APP" : "ANDROID APP";
      const statusTxt = d.status === "live" ? "Live" : d.status === "approved_live" ? "Live on Store" : d.status === "pending_store" ? "Draft → Store" : "Submitted";
      return `<div class="ku-ph-row" style="border-left:3px solid ${isWeb ? "#2563eb" : "#16a34a"};">
        <div class="ku-ph-main">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong>${esc(d.appName)}</strong>
            <span class="ks-rpill ${isWeb ? "ok" : "wait"}" style="font-size:0.62rem;">${badgeText}</span>
            <span class="ks-sub-meta" style="font-weight:700;">v${esc(d.version || "1.0.0")}</span>
          </div>
          <span class="ks-sub-meta">${esc(d.slug)} · ${esc(d.category || "Apps")} · ${esc(statusTxt)} · ${esc(when)}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <a href="${esc(openHref)}" ${isWeb ? 'target="_blank" rel="noopener"' : ""} class="btn btn-ghost btn-sm" style="text-decoration:none;padding:5px 10px;font-size:0.74rem;">Open</a>
          <button type="button" class="btn btn-accent btn-sm" data-dep-upd="${idx}" style="padding:5px 10px;font-size:0.74rem;">Update</button>
        </div>
      </div>`;
    }).join("");

    const slugSeenOrder = new Map();
    const subsHtml = arr.slice(0, 15).map((sub) => {
      const k = String(sub.slug || sub.appName || "").toLowerCase();
      const totalForSlug = seenSlugs.get(k) || 1;
      const seenSoFar = (slugSeenOrder.get(k) || 0) + 1;
      slugSeenOrder.set(k, seenSoFar);
      const isUpdate = totalForSlug > 1 && seenSoFar < totalForSlug;
      const when = sub.createdAt ? new Date(sub.createdAt).toLocaleString("en-IN") : "Recently";
      return `<div class="ku-ph-row">
        <div class="ku-ph-main">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong>${esc(sub.appName)}</strong>
            <span class="ks-rpill ${isUpdate ? "wait" : "ok"}" style="font-size:0.64rem;">${isUpdate ? "UPDATE" : "UPLOAD"}</span>
          </div>
          <span class="ks-sub-meta">${esc(sub.submissionId)} · ${esc(String(sub.fileType || "").toUpperCase())} · ${esc(sub.category || "Apps")} · ${esc(when)}</span>
          <span class="ks-sub-meta">${esc(sub.etaText || "1–2 hours review window")}</span>
        </div>
        <span class="${pillClass(sub.status)}">${esc(statusLabel(sub.status))}</span>
      </div>`;
    }).join("");

    listEl.innerHTML = deployedHtml + subsHtml;
    listEl.querySelectorAll("[data-dep-upd]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = deployed[Number(btn.getAttribute("data-dep-upd"))];
        if (!d) return;
        if (d.type === "web") {
          if (window.KUAndroidHubLock && window.KUAndroidHubLock.isActive()) {
            window.KUAndroidHubLock.open("Khatu Android Hub");
            return;
          }
          window.location.href = "/android-hub?update=" + encodeURIComponent(d.slug);
        } else {
          openPrefilledStoreModal({
            appName: d.appName,
            category: d.category || "Apps",
            description: d.description || `Updated release v${bumpPatch(d.version)} of ${d.appName}`
          });
          toast(`Loaded ${d.appName} — upload new .apk/.aab to update!`);
        }
      });
    });
  }

  async function refreshTracker(filterId) {
    const q = filterId ? "?id=" + encodeURIComponent(filterId.trim().toUpperCase()) : "";
    try {
      const r = await fetch(apiUrl("/api/store/submissions" + q));
      if (r.ok) {
        const d = await r.json();
        if (d && Array.isArray(d.submissions)) {
          if (!filterId) {
            saveLocalSubs(d.submissions);
            renderProfileHistory(d.submissions);
          }
          renderTracker(d.submissions);
          return;
        }
      }
    } catch (_) {}
    let local = loadLocalSubs();
    if (!filterId) renderProfileHistory(local);
    if (filterId) local = local.filter((x) => x.submissionId === filterId.trim().toUpperCase());
    renderTracker(local);
  }
  window.kuRefreshProfileAppHistory = function () { refreshTracker(""); };

  function init() {
    const modal = document.getElementById("ks-easy-modal");
    const openBtn = document.getElementById("ks-open-easy-btn");
    const closeBtn = document.getElementById("ks-easy-close");
    const form = document.getElementById("ks-easy-form");
    if (!modal || !form) return;

    openBtn?.addEventListener("click", () => {
      modal.classList.remove("hidden");
    });
    closeBtn?.addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.add("hidden");
    });

    // Show selected APK/AAB filename immediately
    document.getElementById("kse-file")?.addEventListener("change", (e) => {
      const f = e.target.files && e.target.files[0];
      const lbl = document.getElementById("kse-file-label");
      if (lbl) {
        lbl.textContent = f ? `Selected: ${f.name} (${(f.size / 1024).toFixed(1)} KB)` : "No file selected (.apk or .aab)";
      }
    });

    // Logo & Banner image preview (zero URLs!)
    document.getElementById("kse-logo")?.addEventListener("change", (e) => {
      readImagePreview(e.target, 220 * 1024, (data) => {
        logoDataUrl = data;
        const prev = document.getElementById("kse-logo-prev");
        if (prev) prev.innerHTML = data ? `<img src="${esc(data)}" alt="Logo preview">` : "Logo";
      });
    });
    document.getElementById("kse-banner")?.addEventListener("change", (e) => {
      readImagePreview(e.target, 320 * 1024, (data) => {
        bannerDataUrl = data;
        const prev = document.getElementById("kse-banner-prev");
        if (prev) prev.style.backgroundImage = data ? `url('${data.replace(/'/g, "")}')` : "";
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById("kse-submit-btn");
      const name = (document.getElementById("kse-name")?.value || "").trim();
      const cat = document.getElementById("kse-cat")?.value || "Apps";
      const desc = (document.getElementById("kse-desc")?.value || "").trim();
      const disc = (document.getElementById("kse-disclaimer")?.value || "").trim();
      const accepted = Boolean(document.getElementById("kse-accept")?.checked);
      const fileInput = document.getElementById("kse-file");
      const file = fileInput && fileInput.files && fileInput.files[0];

      if (!file) { toast("Please select an .apk or .aab file."); return; }
      if (!accepted) { toast("Please accept the review & rejection disclaimer."); return; }

      const fd = new FormData();
      fd.append("appName", name);
      fd.append("category", cat);
      fd.append("description", desc);
      fd.append("disclaimer", disc);
      fd.append("disclaimerAccepted", "true");
      fd.append("logoData", logoDataUrl);
      fd.append("bannerData", bannerDataUrl);
      fd.append("appFile", file);

      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Running Agent 1 & Agent 2 Checks..."; }

      try {
        const res = await fetch(apiUrl("/api/store/submissions"), { method: "POST", body: fd });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok || !data.submission) {
          toast(data.detail || data.error || "Submission failed. Please check your file.");
          return;
        }
        const sub = data.submission;
        const prev = loadLocalSubs();
        prev.unshift(sub);
        saveLocalSubs(prev);
        const slugVal = String(sub.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "khatu-app");
        saveDeployedApp({
          slug: slugVal,
          appName: name || sub.appName,
          type: "app",
          category: cat,
          description: desc,
          status: sub.status || "in_review",
          url: "/#store"
        });
        renderReceipt(sub);
        renderTracker(prev);
        renderProfileHistory(prev);
        toast(sub.status === "approved_live" ? "Deployed & saved to Profile! ETA: 1–2 hrs." : "Submission saved to Profile — check Agent notes.");
      } catch (_) {
        toast("Network error sending submission. Try again.");
      } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Submit for 2-Stage Review"; }
      }
    });

    document.getElementById("ks-track-refresh")?.addEventListener("click", () => {
      const id = (document.getElementById("ks-track-id")?.value || "").trim();
      refreshTracker(id);
    });
    document.getElementById("ku-ph-refresh-btn")?.addEventListener("click", () => refreshTracker(""));
    document.getElementById("ku-ph-submit-btn")?.addEventListener("click", () => {
      modal.classList.remove("hidden");
    });
    document.querySelectorAll('[data-go="profile"]').forEach((el) => {
      el.addEventListener("click", () => setTimeout(() => refreshTracker(""), 180));
    });

    // Auto-open prefilled Khatu Store deploy modal when coming from Khatu Android Hub -> App Deploy
    try {
      const rawDraft = localStorage.getItem(PENDING_STORE_KEY);
      if (rawDraft) {
        const draft = JSON.parse(rawDraft);
        localStorage.removeItem(PENDING_STORE_KEY);
        if (draft && draft.appName) {
          setTimeout(() => {
            openPrefilledStoreModal(draft);
            toast("Khatu Android Hub app loaded! Select your .apk / .aab to deploy.");
          }, 320);
        }
      }
    } catch (_) {}

    refreshTracker("");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
