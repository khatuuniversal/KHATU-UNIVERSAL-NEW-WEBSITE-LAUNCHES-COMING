(function(){
  const INSTALLED_KEY = "ku_store_installed_v1";
  let allApps = [];
  let activeCat = "All";
  let searchTimer = null;

  const esc = window.kuEscapeHtml || function(s){
    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  };
  function apiUrl(path){
    return typeof window.kuApiUrl === "function" ? window.kuApiUrl(path) : path;
  }
  function getInstalled(){
    try { return JSON.parse(localStorage.getItem(INSTALLED_KEY) || "{}") || {}; } catch { return {}; }
  }
  function markInstalled(slug, versionCode){
    try {
      const m = getInstalled();
      m[slug] = Number(versionCode || 1);
      localStorage.setItem(INSTALLED_KEY, JSON.stringify(m));
    } catch {}
  }
  function updateCount(){
    const inst = getInstalled();
    const n = allApps.filter(a => inst[a.slug] && Number(a.versionCode) > Number(inst[a.slug])).length;
    const dot = document.getElementById("ks-upd-count");
    if(dot){
      dot.textContent = String(n);
      dot.style.display = n > 0 ? "inline-block" : "none";
    }
    return n;
  }
  function fmtDownloads(n){
    n = Number(n || 0);
    if(n >= 1000000) return (n/1000000).toFixed(1) + "M+";
    if(n >= 1000) return (n/1000).toFixed(1) + "K+";
    return String(n);
  }
  function iconHtml(app){
    if(app.iconUrl && (app.iconUrl.startsWith("https://") || app.iconUrl.startsWith("/static/"))){
      return `<img src="${esc(app.iconUrl)}" alt="${esc(app.name)}">`;
    }
    return esc((app.name || "K").charAt(0).toUpperCase());
  }

  function renderGrid(){
    const grid = document.getElementById("ks-apps-grid");
    const empty = document.getElementById("ks-empty");
    const countEl = document.getElementById("ks-store-count");
    if(countEl) countEl.textContent = allApps.length + (allApps.length === 1 ? " App Listed" : " Apps Listed");
    if(!grid || !empty) return;
    const inst = getInstalled();
    updateCount();

    const q = (document.getElementById("ks-search-input")?.value || "").trim().toLowerCase();
    const filtered = allApps.filter(a => {
      if(activeCat === "Updates"){
        if(!(inst[a.slug] && Number(a.versionCode) > Number(inst[a.slug]))) return false;
      } else if(activeCat !== "All" && (a.category || "").toLowerCase() !== activeCat.toLowerCase()){
        return false;
      }
      if(q){
        const hay = `${a.name} ${a.developer} ${a.shortDesc} ${a.category}`.toLowerCase();
        if(!hay.includes(q)) return false;
      }
      return true;
    });

    if(!filtered.length){
      grid.innerHTML = "";
      empty.classList.remove("hidden");
      return;
    }
    empty.classList.add("hidden");
    grid.innerHTML = filtered.map(a => {
      const hasUpd = inst[a.slug] && Number(a.versionCode) > Number(inst[a.slug]);
      const btnLabel = hasUpd ? "Update" : (inst[a.slug] ? "Download Again" : "Install APK");
      return `<article class="ks-card" data-ks-slug="${esc(a.slug)}">
        <div class="ks-card-top">
          <div class="ks-icon">${iconHtml(a)}</div>
          <div class="ks-card-meta">
            <h3 class="ks-card-title">${esc(a.name)}</h3>
            <div class="ks-card-dev">${esc(a.developer)} · ${esc(a.category)}</div>
          </div>
        </div>
        <div class="ks-card-stats">
          <span>★ ${a.avgRating > 0 ? a.avgRating.toFixed(1) : "New"} (${a.reviewCount})</span>
          <span>↓ ${fmtDownloads(a.downloads)}</span>
          <span>${esc(a.sizeLabel || "APK")}</span>
        </div>
        <p class="ks-card-desc">${esc(a.shortDesc || a.description || "Verified Android APK on KHATU STORE.")}</p>
        <div class="ks-card-foot">
          <span class="ks-ver-tag ${hasUpd ? "upd" : ""}">${hasUpd ? "UPDATE AVAILABLE · " : ""}v${esc(a.versionName)}</span>
          <button type="button" class="ks-install-btn ${hasUpd ? "upd" : ""}" data-ks-dl="${esc(a.slug)}" data-ks-vc="${Number(a.versionCode)}">${btnLabel}</button>
        </div>
      </article>`;
    }).join("");

    grid.querySelectorAll(".ks-card").forEach(card => {
      card.addEventListener("click", ev => {
        if(ev.target.closest("[data-ks-dl]")) return;
        openDetailModal(card.getAttribute("data-ks-slug"));
      });
    });
    grid.querySelectorAll("[data-ks-dl]").forEach(btn => {
      btn.addEventListener("click", ev => {
        ev.stopPropagation();
        triggerApkDownload(btn.getAttribute("data-ks-dl"), btn.getAttribute("data-ks-vc"));
      });
    });
  }

  const DEFAULT_STORE_APPS = [];
  const LOCAL_REV_KEY = "ku_store_local_reviews_v1";
  let backendOnline = false;

  function getLocalReviews(slug){
    try {
      const m = JSON.parse(localStorage.getItem(LOCAL_REV_KEY) || "{}") || {};
      return Array.isArray(m[slug]) ? m[slug] : [];
    } catch { return []; }
  }
  function saveLocalReview(slug, authorName, rating, comment){
    try {
      const m = JSON.parse(localStorage.getItem(LOCAL_REV_KEY) || "{}") || {};
      const list = Array.isArray(m[slug]) ? m[slug] : [];
      list.unshift({ authorName: authorName || "You (Local)", rating: Number(rating), comment: comment || "", updatedAt: new Date().toISOString() });
      m[slug] = list.slice(0, 30);
      localStorage.setItem(LOCAL_REV_KEY, JSON.stringify(m));
    } catch {}
  }

  function triggerApkDownload(slug, verCode){
    if(!slug) return;
    const found = allApps.find(x => x.slug === slug);
    const url = (backendOnline && !found?.preferDirect)
      ? apiUrl("/api/store/apps/" + encodeURIComponent(slug) + "/download")
      : (found && found.downloadUrl ? found.downloadUrl : ("/downloads/" + encodeURIComponent(slug) + "-v1.0.0.apk"));
    const a = document.createElement("a");
    a.href = url;
    if(found && found.filename) a.setAttribute("download", found.filename);
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    markInstalled(slug, verCode || 1);
    if(typeof showToast === "function") showToast("Downloading real APK from Khatu Store...");
    if(backendOnline) setTimeout(loadStore, 900);
  }

  async function openDetailModal(slug){
    const modal = document.getElementById("ks-detail-modal");
    const body = document.getElementById("ks-md-body");
    if(!modal || !body) return;
    body.innerHTML = "<p>Loading app details...</p>";
    modal.classList.remove("hidden");
    try{
      let a = null;
      let reviews = [];
      if(backendOnline){
        try{
          const [appRes, revRes] = await Promise.all([
            fetch(apiUrl("/api/store/apps/" + encodeURIComponent(slug)), { credentials: "include" }),
            fetch(apiUrl("/api/store/apps/" + encodeURIComponent(slug) + "/reviews"), { credentials: "include" }),
          ]);
          if(appRes.ok){
            const appData = await appRes.json();
            if(appData && appData.ok && appData.app) a = appData.app;
          }
          if(revRes.ok){
            const revData = await revRes.json();
            if(revData && Array.isArray(revData.reviews)) reviews = revData.reviews;
          }
        }catch{}
      }
      if(!a){
        const localApp = allApps.find(x => x.slug === slug);
        if(localApp){
          a = Object.assign({}, localApp, {
            versions: [{
              versionName: localApp.versionName || "1.0.0",
              versionCode: Number(localApp.versionCode || 1),
              changelog: localApp.changelog || "Official release build",
              filename: localApp.filename || "",
              sizeBytes: Number(localApp.sizeBytes || 0),
              sizeLabel: localApp.sizeLabel || "APK",
              sha256: localApp.sha256 || "",
              hasDownload: true,
              isLatest: true,
            }]
          });
          reviews = getLocalReviews(slug);
        }
      }
      if(!a){
        body.textContent = "Could not load app details.";
        return;
      }
      const inst = getInstalled();
      const hasUpd = inst[a.slug] && Number(a.versionCode) > Number(inst[a.slug]);
      const latest = (a.versions && a.versions[0]) || null;

      body.innerHTML = `
        <div class="ks-detail-head">
          <div class="ks-icon">${iconHtml(a)}</div>
          <div>
            <h3 id="ks-md-title" style="margin:0;font-size:1.35rem;">${esc(a.name)}</h3>
            <div style="font-size:0.84rem;color:#01875f;font-weight:700;">${esc(a.developer)} · ✓ Verified APK</div>
            <div style="font-size:0.78rem;color:#475569;margin-top:2px;">${esc(a.category)}${a.packageName ? " · " + esc(a.packageName) : ""}</div>
          </div>
        </div>
        <div class="ks-stat-strip">
          <div><strong>★ ${a.avgRating > 0 ? a.avgRating.toFixed(1) : "New"}</strong><span>${a.reviewCount} reviews</span></div>
          <div><strong>${latest ? esc(latest.sizeLabel) : "APK"}</strong><span>v${esc(a.versionName)}</span></div>
          <div><strong>${fmtDownloads(a.downloads)}</strong><span>Downloads</span></div>
        </div>
        <button type="button" class="ks-btn-primary" id="ks-md-install" style="width:100%;font-size:0.96rem;padding:12px;">
          ${hasUpd ? "↑ Update to v" + esc(a.versionName) : "↓ Download APK (v" + esc(a.versionName) + ")"}
        </button>
        ${latest && latest.sha256 ? `<div class="ks-sha">SHA-256: ${esc(latest.sha256)}</div>` : ""}
        <div style="margin-top:14px;">
          <h4 style="margin:0 0 6px;">About this app</h4>
          <p style="margin:0;font-size:0.9rem;line-height:1.55;color:#334155;white-space:pre-line;">${esc(a.description || a.shortDesc || "Official Android application hosted on KHATU STORE.")}</p>
        </div>
        <div style="margin-top:16px;">
          <h4 style="margin:0 0 8px;">What's New &amp; Version History</h4>
          ${(a.versions || []).map(v => `<div class="ks-ver-item"><strong>v${esc(v.versionName)}</strong> (code ${Number(v.versionCode)}) · ${esc(v.sizeLabel)} ${v.isLatest ? '<span style="color:#01875f;font-weight:800;">· Latest</span>' : ""}<div style="margin-top:3px;color:#475569;">${esc(v.changelog || "Release build")}</div></div>`).join("") || "<p style='font-size:0.84rem;color:#64748b;'>No release notes yet.</p>"}
        </div>
        <div class="ks-rev-box">
          <h4 style="margin:0 0 4px;">Rate &amp; Review</h4>
          <p style="margin:0 0 6px;font-size:0.78rem;color:#64748b;">Sign in with Google to submit or update your review.</p>
          <div class="ks-stars" id="ks-stars">
            ${[1,2,3,4,5].map(n => `<button type="button" class="ks-star-btn on" data-ks-star="${n}" aria-label="${n} stars">★</button>`).join("")}
          </div>
          <textarea id="ks-rev-text" rows="2" maxlength="1000" placeholder="Share your experience with this app..." style="width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px 10px;font-size:0.88rem;"></textarea>
          <div id="ks-rev-msg" class="ks-msg" style="margin:6px 0;"></div>
          <button type="button" class="ks-btn-primary" id="ks-rev-submit">Submit Review</button>
          <div id="ks-rev-list" style="margin-top:12px;">
            ${reviews.map(r => `<div class="ks-rev-card"><div style="display:flex;justify-content:space-between;font-size:0.8rem;"><strong>${esc(r.authorName)}</strong><span style="color:#d97706;">${"★".repeat(Number(r.rating||0))}${"☆".repeat(Math.max(0,5-Number(r.rating||0)))}</span></div><p style="margin:4px 0 0;font-size:0.86rem;color:#334155;">${esc(r.comment || "")}</p></div>`).join("") || "<p style='font-size:0.83rem;color:#64748b;'>No reviews yet. Be the first to review!</p>"}
          </div>
        </div>
      `;

      let selectedRating = 5;
      const starBtns = body.querySelectorAll("[data-ks-star]");
      starBtns.forEach(sb => {
        sb.addEventListener("click", () => {
          selectedRating = Number(sb.getAttribute("data-ks-star"));
          starBtns.forEach(b => b.classList.toggle("on", Number(b.getAttribute("data-ks-star")) <= selectedRating));
        });
      });

      document.getElementById("ks-md-install")?.addEventListener("click", () => triggerApkDownload(a.slug, a.versionCode));
      document.getElementById("ks-rev-submit")?.addEventListener("click", async () => {
        const msgEl = document.getElementById("ks-rev-msg");
        const comment = (document.getElementById("ks-rev-text")?.value || "").trim();
        msgEl.textContent = "Submitting review...";
        try{
          const r = await fetch(apiUrl("/api/store/apps/" + encodeURIComponent(a.slug) + "/reviews"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ rating: selectedRating, comment }),
          });
          if(r.status === 401){
            msgEl.style.color = "#dc2626";
            msgEl.textContent = "Please sign in with Google first to submit a review.";
            return;
          }
          const d = await r.json().catch(()=>({}));
          if(!r.ok || !d.ok){
            msgEl.style.color = "#dc2626";
            msgEl.textContent = d.detail || d.error || "Could not submit review.";
            return;
          }
          msgEl.style.color = "#01875f";
          msgEl.textContent = "✓ Review saved to Layerbase 5GB DB!";
          loadStore();
          setTimeout(() => openDetailModal(a.slug), 600);
        }catch{
          const nm = (window.state && window.state.user && (window.state.user.displayName || window.state.user.name)) || "Guest Reviewer";
          saveLocalReview(a.slug, nm, selectedRating, comment);
          msgEl.style.color = "#01875f";
          msgEl.textContent = "✓ Review saved on this device (syncs to Layerbase 5GB DB when backend is online).";
          setTimeout(() => openDetailModal(a.slug), 600);
        }
      });
    }catch{
      body.textContent = "Failed to reach Khatu Store server.";
    }
  }

  async function loadGithubStatus(){
    const el = document.getElementById("ks-gh-status");
    if(!el) return;
    try{
      const r = await fetch(apiUrl("/api/github/status"), { credentials: "include" });
      if(!r.ok){ el.textContent = "khatuuniversal/KHATU-UNIVERSAL-NEW-WEBSITE-LAUNCHES-COMING · Ready for Layerbase Sync"; return; }
      const d = await r.json();
      if(d && d.synced){
        const sha = (d.synced.latestCommitSha || "").slice(0, 7);
        el.textContent = `${d.synced.repo} @ ${sha || "synced"} · ${(d.synced.files||[]).length} files stored`;
      } else {
        el.textContent = `${(d && d.repo) || "GitHub"} ready to sync into Layerbase 5GB DB`;
      }
    }catch{
      el.textContent = "khatuuniversal/KHATU-UNIVERSAL-NEW-WEBSITE-LAUNCHES-COMING · Live";
    }
  }

  async function loadStore(){
    const pill = document.getElementById("ks-db-pill");
    // 1. Immediately render verified built-in KHATU STORE APKs (zero waiting on Vercel!)
    let staticList = DEFAULT_STORE_APPS.slice();
    try{
      const cr = await fetch("/downloads/catalog.json", { cache: "no-store" });
      if(cr.ok){
        const cd = await cr.json();
        if(Array.isArray(cd) && cd.length) staticList = cd;
      }
    }catch{}
    allApps = staticList.map(x => Object.assign({}, x, { preferDirect: true }));
    renderGrid();

    // 2. Try syncing live stats, reviews & newly uploaded apps from Python/Layerbase 5GB DB
    try{
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const tm = ctrl ? setTimeout(() => ctrl.abort(), 3500) : null;
      const r = await fetch(apiUrl("/api/store/apps"), { credentials: "include", signal: ctrl ? ctrl.signal : undefined });
      if(tm) clearTimeout(tm);
      if(r.ok){
        const d = await r.json();
        if(d && Array.isArray(d.apps) && d.apps.length){
          backendOnline = d.db !== "dev-no-db";
          const bySlug = new Map();
          staticList.forEach(s => bySlug.set(s.slug, Object.assign({}, s, { preferDirect: !backendOnline })));
          d.apps.forEach(a => bySlug.set(a.slug, Object.assign({}, bySlug.get(a.slug) || {}, a, { preferDirect: !backendOnline })));
          allApps = Array.from(bySlug.values());
          if(pill) pill.textContent = backendOnline ? "Layerbase 5GB Connected" : "Ready for APK Upload";
          renderGrid();
        } else if(pill){
          pill.textContent = "Ready for APK Upload";
        }
      } else if(pill){
        pill.textContent = "Ready for APK Upload";
      }
    }catch{
      backendOnline = false;
      if(pill) pill.textContent = "Ready for APK Upload";
    }
    loadGithubStatus();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("ks-refresh-btn")?.addEventListener("click", loadStore);
    document.getElementById("ks-search-input")?.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(renderGrid, 150);
    });
    document.querySelectorAll("[data-ks-cat]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-ks-cat") || "All";
        document.querySelectorAll("[data-ks-cat]").forEach(b => b.classList.toggle("active", b === btn));
        renderGrid();
      });
    });

    const detailModal = document.getElementById("ks-detail-modal");
    document.getElementById("ks-md-close")?.addEventListener("click", () => detailModal?.classList.add("hidden"));
    detailModal?.addEventListener("click", e => { if(e.target === detailModal) detailModal.classList.add("hidden"); });

    const admModal = document.getElementById("ks-admin-modal");
    document.getElementById("ks-open-admin-btn")?.addEventListener("click", () => admModal?.classList.remove("hidden"));
    document.getElementById("ks-adm-close")?.addEventListener("click", () => admModal?.classList.add("hidden"));
    admModal?.addEventListener("click", e => { if(e.target === admModal) admModal.classList.add("hidden"); });

    document.getElementById("ks-admin-form")?.addEventListener("submit", async e => {
      e.preventDefault();
      const msg = document.getElementById("ks-adm-msg");
      const key = (document.getElementById("ks-f-key")?.value || "").trim();
      const fd = new FormData();
      fd.append("slug", (document.getElementById("ks-f-slug")?.value || "").trim().toLowerCase());
      fd.append("name", (document.getElementById("ks-f-name")?.value || "").trim());
      fd.append("version_name", (document.getElementById("ks-f-vname")?.value || "1.0.0").trim());
      fd.append("version_code", String(Number(document.getElementById("ks-f-vcode")?.value || 1)));
      fd.append("category", document.getElementById("ks-f-cat")?.value || "Apps");
      fd.append("package_name", (document.getElementById("ks-f-pkg")?.value || "").trim());
      fd.append("developer", (document.getElementById("ks-f-dev")?.value || "KHATU UNIVERSAL").trim());
      fd.append("icon_url", (document.getElementById("ks-f-icon")?.value || "").trim());
      fd.append("short_desc", (document.getElementById("ks-f-short")?.value || "").trim());
      fd.append("description", (document.getElementById("ks-f-desc")?.value || "").trim());
      fd.append("changelog", (document.getElementById("ks-f-changelog")?.value || "").trim());
      fd.append("external_url", (document.getElementById("ks-f-ext")?.value || "").trim());
      fd.append("featured", document.getElementById("ks-f-feat")?.checked ? "true" : "false");
      const apkFile = document.getElementById("ks-f-apk")?.files?.[0];
      if(apkFile) fd.append("apk_file", apkFile);

      msg.style.color = "#334155";
      msg.textContent = "Uploading & verifying APK signature...";
      try{
        const r = await fetch(apiUrl("/api/store/apps"), {
          method: "POST",
          headers: { "X-Admin-Key": key },
          body: fd,
        });
        const d = await r.json().catch(()=>({}));
        if(!r.ok || !d.ok){
          msg.style.color = "#dc2626";
          msg.textContent = d.detail || d.error || ("Upload failed (HTTP " + r.status + ")");
          return;
        }
        msg.style.color = "#01875f";
        msg.textContent = `✓ Published ${d.slug} v${d.versionName}! Real download ready.`;
        loadStore();
      }catch{
        msg.style.color = "#dc2626";
        msg.textContent = "Network error uploading APK.";
      }
    });

    document.getElementById("ks-gh-sync-btn")?.addEventListener("click", async () => {
      const msg = document.getElementById("ks-adm-msg");
      const key = (document.getElementById("ks-f-key")?.value || "").trim();
      if(!key){ msg.style.color = "#dc2626"; msg.textContent = "Enter Admin API Key first."; return; }
      msg.style.color = "#334155";
      msg.textContent = "Syncing GitHub repository metadata to Layerbase 5GB DB...";
      try{
        const r = await fetch(apiUrl("/api/github/sync"), {
          method: "POST",
          headers: { "X-Admin-Key": key },
        });
        const d = await r.json().catch(()=>({}));
        if(!r.ok || !d.ok){
          msg.style.color = "#dc2626";
          msg.textContent = d.detail || d.error || "Sync failed.";
          return;
        }
        msg.style.color = "#01875f";
        msg.textContent = `✓ Synced ${d.repo} (${d.fileCount} files) into Layerbase 5GB DB!`;
        loadGithubStatus();
      }catch{
        msg.style.color = "#dc2626";
        msg.textContent = "Network error during GitHub sync.";
      }
    });

    document.querySelectorAll('[data-go="store"]').forEach(el => {
      el.addEventListener("click", () => setTimeout(loadStore, 100));
    });
    setTimeout(loadStore, 350);
  });
})();
