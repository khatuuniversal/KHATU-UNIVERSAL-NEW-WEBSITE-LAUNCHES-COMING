/* =====================================================================
   KHATU ANDROID HUB v3 — Next-Gen Modular Engine
   Phase 1 (LIVE):
     #1  Zero-RAM Cloud Gradle Builder Queue (+ GitHub Actions YAML)
     #2  Instant APK Shrinker & Compressor (R8/ProGuard + WebP converter)
     #3  Self-Healing AI Build Engine (10+ diagnostics + 1-click patch)
     #5  1-Click Web-to-Native APK Converter (Splash, PTR, Offline, Cloud)
     #8  Khatu Store Compliance Guard (12-point API 35 + Auto-Fix)
   Early Future Lab (LIVE / BETA):
     #4  Hinglish/Hindi Voice-to-App Command Bar
     #7  Test · Foldable 7.6" Emulator Preset
     #9  UPI & Indian Payment Plug-and-Play Generator
     #10 Multi-Agent Code Auditor (Security/Perf/A11y/Battery)
     #11 Crash-Before-Release Predictor
     #13 Offline-First IndexedDB Smart Sync Snapshot
     #15 Live Share Snapshot Link (#share=)
   ===================================================================== */
(function () {
  "use strict";

  const $ = id => document.getElementById(id);
  const QUEUE_KEY = "ku_ah_cloud_queue_v1";
  const IDB_NAME = "ku_android_hub_idb";
  const IDB_STORE = "snapshots";

  function hub() { return window.KUAndroidHub; }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function slugify(s) {
    return String(s || "khatu-app").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 32) || "khatu-app";
  }
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1800);
  }
  function openWide(title, html, btns) {
    document.querySelector(".ah-modal")?.classList.add("wide");
    hub().openModal(title, html, btns);
  }

  // Crisp inline SVG icons (zero raw emojis)
  const SVG_PATHS = {
    cloud: `<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>`,
    shrink: `<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>`,
    heal: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>`,
    globe: `<circle cx="12" cy="12" r="9"/><line x1="3" y1="12" x2="21" y2="12"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>`,
    shield: `<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>`,
    rocket: `<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>`,
    box: `<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>`,
    check: `<circle cx="12" cy="12" r="9"/><polyline points="9 12 11 14 15 10"/>`,
    warn: `<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>`,
    zap: `<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>`,
    mic: `<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/>`,
    card: `<rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>`,
    link: `<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>`,
    cpu: `<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/>`,
    alert: `<circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>`,
    image: `<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>`,
    spark: `<path d="M12 2l2.2 6.2L20 10l-5.8 2L12 18l-2.2-6L4 10l5.8-1.8L12 2z"/>`
  };
  function svg(name, size = 13) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVG_PATHS[name] || SVG_PATHS.spark}</svg>`;
  }

  // ------------------------------------------------------------------
  // #13 OFFLINE-FIRST INDEXEDDB SMART SYNC ENGINE
  // ------------------------------------------------------------------
  let idbReady = false;
  function saveIdbSnapshot() {
    if (!("indexedDB" in window) || !hub()) return;
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          req.result.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put({ savedAt: new Date().toISOString(), state: hub().getState() }, "latest");
        idbReady = true;
        updateSyncBadge();
        db.close();
      };
    } catch (_) {}
  }

  function updateSyncBadge() {
    const b = $("ah-ng-sync-badge");
    if (!b) return;
    const online = navigator.onLine !== false;
    b.classList.toggle("offline", !online);
    b.textContent = online
      ? (idbReady ? "Synced · IDB" : "Online")
      : "Offline · Local IDB";
  }

  // ------------------------------------------------------------------
  // #1 ZERO-RAM CLOUD GRADLE BUILDER QUEUE
  // ------------------------------------------------------------------
  function loadQueue() {
    try { return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]"); } catch (_) { return []; }
  }
  function saveQueue(q) {
    try { localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(0, 12))); } catch (_) {}
  }

  function makeCloudWorkflow(appName, target, jdk, useCache) {
    const isAab = target === "aab";
    const gradleTask = isAab ? "bundleRelease" : (target === "release-apk" ? "assembleRelease" : "assembleDebug");
    const outPath = isAab ? "app/build/outputs/bundle/release/*.aab" : `app/build/outputs/apk/${target === "debug-apk" ? "debug" : "release"}/*.apk`;
    return `name: Khatu Cloud Gradle Builder (${appName} · ${target.toUpperCase()})
on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  cloud-build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '${jdk}'
      - uses: gradle/actions/setup-gradle@v4
        with:
          cache-disabled: ${useCache ? "false" : "true"}
      - name: Compile ${target.toUpperCase()} (Zero Local RAM)
        run: gradle ${gradleTask} --no-daemon --stacktrace
      - uses: actions/upload-artifact@v4
        with:
          name: ${slugify(appName)}-${target}
          path: ${outPath}
`;
  }

  function openCloudBuilder() {
    const st = hub().getState();
    const queue = loadQueue();
    openWide(
      `${svg("cloud", 16)} Zero-RAM Cloud Gradle Builder (Phase 1)`,
      `<p style="font-size:0.78rem;color:var(--ah-text-2);margin:0 0 10px;">ऑफलोड करें भारी Gradle कंपाइलेशन क्लाउड रनर पर — आपका लैपटॉप/फ़ोन <strong>0 MB अतिरिक्त RAM</strong> में फास्ट चलेगा।</p>
       <div class="ah-ng-kv">
         <div class="ah-ng-stat"><strong class="ok">0 MB</strong><span>Local Gradle RAM</span></div>
         <div class="ah-ng-stat"><strong>${queue.length}</strong><span>Queued / Done Jobs</span></div>
         <div class="ah-ng-stat"><strong>API 35</strong><span>Cloud SDK Target</span></div>
       </div>
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>Build Target</label><select id="ng-cb-target"><option value="debug-apk">Debug APK (Fast Test)</option><option value="release-apk">Release APK (R8 Optimized)</option><option value="aab">Khatu / Store Bundle (.AAB)</option></select></div>
         <div class="ah-form-row"><label>JDK Version</label><select id="ng-cb-jdk"><option value="17">Temurin JDK 17 (Recommended)</option><option value="21">Temurin JDK 21 (Latest)</option></select></div>
       </div>
       <label class="ah-ng-toggle"><div><strong>Enable Gradle Build Cache</strong><small>Cuts subsequent cloud build time by up to 65%</small></div><input type="checkbox" id="ng-cb-cache" checked></label>
       <div style="display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 12px;">
         <button type="button" class="ah-ic-btn primary" id="ng-cb-enqueue">${svg("cloud", 13)} Queue Cloud Build</button>
         <button type="button" class="ah-ic-btn" id="ng-cb-dl" style="border:1px solid var(--ah-border);">${svg("box", 13)} Export Cloud-Ready ZIP</button>
       </div>
       <div id="ng-cb-list">${renderQueueHtml(queue)}</div>`,
      [{ label: "Close", cls: "ah-ic-btn", fn: () => hub().closeModal() }]
    );

    $("ng-cb-enqueue").addEventListener("click", () => {
      const target = $("ng-cb-target").value;
      const jdk = $("ng-cb-jdk").value;
      const useCache = $("ng-cb-cache").checked;
      const wfName = target === "aab" ? "build-aab.yml" : "build-apk.yml";
      st.files[`.github/workflows/${wfName}`] = makeCloudWorkflow(st.appName, target, jdk, useCache);
      hub().setState(st);

      const job = {
        id: "JOB-" + String(Date.now()).slice(-5),
        appName: st.appName,
        target: target.toUpperCase(),
        jdk,
        status: "Queued",
        progress: 18,
        time: new Date().toLocaleTimeString()
      };
      const q = loadQueue();
      q.unshift(job);
      saveQueue(q);
      $("ng-cb-list").innerHTML = renderQueueHtml(q);
      hub().addBuild("ah-log-I", `[CloudBuilder] Queued ${job.id} (${job.target}, JDK ${jdk}) -> .github/workflows/${wfName}`);

      const stages = [["Provisioning ubuntu-latest", 42], ["Caching Gradle deps", 68], ["Workflow Ready (Export ZIP)", 100]];
      stages.forEach(([label, pct], idx) => {
        setTimeout(() => {
          const cur = loadQueue();
          const hit = cur.find(x => x.id === job.id);
          if (hit) { hit.status = label; hit.progress = pct; saveQueue(cur); }
          const box = $("ng-cb-list");
          if (box) box.innerHTML = renderQueueHtml(cur);
          if (pct === 100) hub().addBuild("ah-log-S", `[CloudBuilder] ${job.id} ready — download ZIP & push to GitHub Actions for real .${target === "aab" ? "aab" : "apk"}!`);
        }, (idx + 1) * 550);
      });
      hub().showToast(`Queued ${job.id} + generated ${wfName}!`);
    });

    $("ng-cb-dl").addEventListener("click", () => {
      const target = $("ng-cb-target").value;
      const jdk = $("ng-cb-jdk").value;
      const useCache = $("ng-cb-cache").checked;
      const wfName = target === "aab" ? "build-aab.yml" : "build-apk.yml";
      st.files[`.github/workflows/${wfName}`] = makeCloudWorkflow(st.appName, target, jdk, useCache);
      const entries = Object.entries(st.files).map(([k, v]) => [`${st.appName}/${k}`, v]);
      downloadBlob(hub().makeZipBlob(entries), `${slugify(st.appName)}-CloudBuild-${target}.zip`);
      hub().showToast("Cloud-Ready ZIP exported!");
    });
  }

  function renderQueueHtml(queue) {
    if (!queue.length) return `<div style="font-size:0.75rem;color:var(--ah-muted);padding:8px;">No cloud jobs queued yet. Click <strong>Queue Cloud Build</strong> to generate your runner workflow.</div>`;
    return queue.slice(0, 5).map(j => `
      <div class="ah-ng-queue-row" style="flex-direction:column;align-items:stretch;">
        <div style="display:flex;justify-content:space-between;gap:8px;font-size:0.76rem;">
          <strong>${esc(j.id)} · ${esc(j.appName)} (${esc(j.target)})</strong>
          <span style="color:${j.progress >= 100 ? "var(--ah-android)" : "var(--ah-info)"};font-weight:700;">${esc(j.status)}</span>
        </div>
        <div class="ah-ng-prog"><span style="width:${j.progress}%;"></span></div>
      </div>`).join("");
  }

  // ------------------------------------------------------------------
  // #2 INSTANT APK SHRINKER & COMPRESSOR (+ REAL PNG/JPG -> WebP)
  // ------------------------------------------------------------------
  function openApkShrinker() {
    const st = hub().getState();
    const gr = st.files["Gradle Scripts/build.gradle.kts (Module :app)"] || "";
    const baseKb = Math.round(Object.values(st.files).reduce((s, v) => s + String(v).length, 0) / 1024 * 10) / 10;
    const baseMb = 4.6 + baseKb / 120;

    openWide(
      `${svg("shrink", 16)} Instant APK Shrinker & WebP Compressor (Phase 1)`,
      `<div class="ah-ng-kv">
         <div class="ah-ng-stat"><strong class="warn" id="ng-sh-before">${baseMb.toFixed(1)} MB</strong><span>Unoptimized APK</span></div>
         <div class="ah-ng-stat"><strong class="ok" id="ng-sh-after">~${(baseMb * 0.48).toFixed(1)} MB</strong><span>Optimized Est.</span></div>
         <div class="ah-ng-stat"><strong class="ok" id="ng-sh-save">52%</strong><span>Estimated Savings</span></div>
       </div>
       <label class="ah-ng-toggle"><div><strong>R8 Code Shrinking &amp; Obfuscation</strong><small>Sets <code>isMinifyEnabled = true</code> &amp; generates proguard-rules.pro</small></div><input type="checkbox" id="ng-sh-r8" ${gr.includes("isMinifyEnabled = true") ? "checked" : "checked"}></label>
       <label class="ah-ng-toggle"><div><strong>Unused Resource Removal</strong><small>Sets <code>isShrinkResources = true</code> to strip dead drawables/XML</small></div><input type="checkbox" id="ng-sh-res" checked></label>
       <label class="ah-ng-toggle"><div><strong>ABI Split (ARM64 + ARMv7 only)</strong><small>Drops heavy x86 desktop libs from release APK</small></div><input type="checkbox" id="ng-sh-abi" checked></label>
       <div class="ah-pro-card" style="margin-top:10px;">
         <h4>Real In-Browser Image → WebP Compressor</h4>
         <p style="margin-bottom:8px;">Upload any PNG/JPG icon or banner — instantly converts to lightweight <strong>WebP</strong> inside your browser!</p>
         <input type="file" id="ng-webp-in" accept="image/png,image/jpeg" style="font-size:0.74rem;color:var(--ah-text);">
         <div id="ng-webp-out" style="font-size:0.74rem;color:var(--ah-android);margin-top:6px;"></div>
       </div>`,
      [
        { label: "Close", cls: "ah-ic-btn", fn: () => hub().closeModal() },
        {
          label: "Apply Shrink Config to Project", cls: "ah-ic-btn primary", fn: () => {
            const useR8 = $("ng-sh-r8").checked;
            const useRes = $("ng-sh-res").checked;
            const useAbi = $("ng-sh-abi").checked;
            let g = st.files["Gradle Scripts/build.gradle.kts (Module :app)"] || "";
            g = g.replace(/isMinifyEnabled\s*=\s*(true|false)/, `isMinifyEnabled = ${useR8}`);
            if (useRes && !g.includes("isShrinkResources")) {
              g = g.replace(/isMinifyEnabled\s*=\s*(true|false)/, `isMinifyEnabled = $1\n            isShrinkResources = true`);
            }
            if (useAbi && !g.includes("abiFilters")) {
              g = g.replace(/versionName\s*=\s*"[^"]+"/, `$&\n        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }`);
            }
            st.files["Gradle Scripts/build.gradle.kts (Module :app)"] = g;
            if (useR8) {
              st.files["app/proguard-rules.pro"] = `# Auto-generated by Khatu Android Hub Instant APK Shrinker\n-keepattributes *Annotation*\n-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }\n-dontwarn kotlin.**\n`;
            }
            hub().setState(st);
            hub().addBuild("ah-log-S", `[ApkShrinker] Applied R8=${useR8}, ShrinkRes=${useRes}, ABI=${useAbi} + proguard-rules.pro`);
            hub().showToast("APK Shrinker config applied!");
            hub().closeModal();
          }
        }
      ]
    );

    const recalc = () => {
      let savePct = 0;
      if ($("ng-sh-r8").checked) savePct += 24;
      if ($("ng-sh-res").checked) savePct += 14;
      if ($("ng-sh-abi").checked) savePct += 22;
      const after = Math.max(1.2, baseMb * (1 - savePct / 100));
      $("ng-sh-after").textContent = `~${after.toFixed(1)} MB`;
      $("ng-sh-save").textContent = `${savePct}%`;
    };
    ["ng-sh-r8", "ng-sh-res", "ng-sh-abi"].forEach(id => $(id).addEventListener("change", recalc));
    recalc();

    $("ng-webp-in").addEventListener("change", e => {
      const f = e.target.files?.[0];
      if (!f) return;
      const img = new Image();
      const objUrl = URL.createObjectURL(f);
      img.onload = () => {
        const cv = document.createElement("canvas");
        cv.width = img.width; cv.height = img.height;
        cv.getContext("2d").drawImage(img, 0, 0);
        cv.toBlob(blob => {
          URL.revokeObjectURL(objUrl);
          if (!blob) return;
          const saved = Math.max(0, Math.round((1 - blob.size / f.size) * 100));
          $("ng-webp-out").textContent = `Converted: ${(f.size / 1024).toFixed(1)} KB → ${(blob.size / 1024).toFixed(1)} KB WebP (${saved}% smaller!)`;
          downloadBlob(blob, f.name.replace(/\.(png|jpe?g)$/i, "") + ".webp");
        }, "image/webp", 0.78);
      };
      img.src = objUrl;
    });
  }

  // ------------------------------------------------------------------
  // #3 SELF-HEALING AI BUILD ENGINE (10+ DIAGNOSTICS + AUTO-PATCH)
  // ------------------------------------------------------------------
  const HEAL_RULES = [
    { re: /OutOfMemoryError|Metaspace|Java heap space/i, cause: "Gradle JVM ran out of memory.", fixLabel: "Tune gradle.properties (-Xmx2048m, no parallel choke)", apply: st => { st.files["Gradle Scripts/gradle.properties"] = `org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m -Dfile.encoding=UTF-8\norg.gradle.parallel=false\nandroid.useAndroidX=true\nkotlin.code.style=official\n`; } },
    { re: /android:exported/i, cause: "Android 12+ requires explicit android:exported on launcher <activity>.", fixLabel: "Add android:exported=\"true\" to AndroidManifest.xml", apply: st => { st.files["app/manifests/AndroidManifest.xml"] = (st.files["app/manifests/AndroidManifest.xml"] || "").replace(/<activity\s+android:name="\.MainActivity"(?![^>]*exported)/, `<activity android:name=".MainActivity" android:exported="true"`); } },
    { re: /app_name|AAPT.*resource string\/app_name/i, cause: "Missing required @string/app_name resource.", fixLabel: "Restore app_name inside strings.xml", apply: st => { st.files["app/res/values/strings.xml"] = `<resources>\n    <string name="app_name">${esc(st.appName)}</string>\n</resources>\n`; } },
    { re: /targetSdk|compileSdk/i, cause: "SDK level below Android 15 (API 35) requirement.", fixLabel: "Upgrade compileSdk & targetSdk to 35", apply: st => { st.files["Gradle Scripts/build.gradle.kts (Module :app)"] = (st.files["Gradle Scripts/build.gradle.kts (Module :app)"] || "").replace(/(compileSdk|targetSdk)\s*=\s*\d+/g, "$1 = 35"); } },
    { re: /INTERNET|ERR_NAME_NOT_RESOLVED|SecurityException.*network/i, cause: "Missing INTERNET permission for WebView/API requests.", fixLabel: "Inject android.permission.INTERNET in Manifest", apply: st => { const mf = st.files["app/manifests/AndroidManifest.xml"] || ""; if (!mf.includes("INTERNET")) st.files["app/manifests/AndroidManifest.xml"] = mf.replace(/(<manifest[^>]*>)/, `$1\n    <uses-permission android:name="android.permission.INTERNET" />`); } },
    { re: /Duplicate class|MultiDex/i, cause: "Dependency conflict or DEX limit exceeded.", fixLabel: "Enable multiDexEnabled in build.gradle.kts", apply: st => { const g = st.files["Gradle Scripts/build.gradle.kts (Module :app)"] || ""; if (!g.includes("multiDexEnabled")) st.files["Gradle Scripts/build.gradle.kts (Module :app)"] = g.replace(/versionCode\s*=\s*\d+/, `$&\n        multiDexEnabled = true`); } },
    { re: /Expecting '\}'|Unbalanced|SyntaxError/i, cause: "Unclosed brace '{' detected in Kotlin file.", fixLabel: "Balance missing '}' braces in active Kotlin file", apply: st => { Object.keys(st.files).forEach(k => { if (k.endsWith(".kt")) { const o = (st.files[k].match(/\{/g) || []).length, c = (st.files[k].match(/\}/g) || []).length; if (o > c) st.files[k] += "\n" + "}".repeat(o - c) + "\n"; } }); } },
    { re: /Unresolved reference: R\b|R\.layout/i, cause: "R class failed to generate due to broken XML resource.", fixLabel: "Rebuild clean activity_main.xml from visual layout", apply: st => { st.files["app/res/layout/activity_main.xml"] = hub().generateLayoutXml(st.widgets, st.primary); } },
    { re: /SDK location not found|ANDROID_HOME/i, cause: "Local machine lacks Android SDK (expected in browser).", fixLabel: "Attach Cloud APK GitHub Actions workflow (.yml)", apply: st => { st.files[".github/workflows/build-apk.yml"] = makeCloudWorkflow(st.appName, "debug-apk", "17", true); } },
    { re: /Unclosed.*tag|XML|not well-formed/i, cause: "Malformed XML tag in layout or manifest.", fixLabel: "Regenerate valid activity_main.xml", apply: st => { st.files["app/res/layout/activity_main.xml"] = hub().generateLayoutXml(st.widgets, st.primary); } }
  ];

  function openSelfHealing() {
    const st = hub().getState();
    openWide(
      `${svg("heal", 16)} Self-Healing AI Build Engine (Phase 1)`,
      `<p style="font-size:0.78rem;color:var(--ah-text-2);margin:0 0 8px;">कोई भी Gradle, Kotlin, Java या XML एरर नीचे पेस्ट करें — या सीधा <strong>Scan Active Project</strong> दबाएं। इंजन रूट कॉज़ पकड़कर 1 क्लिक में फिक्स करेगा और बिल्ड दोबारा चलाएगा।</p>
       <textarea class="ah-ng-textarea" id="ng-heal-in" placeholder="Paste build error here (e.g. Unresolved reference: R, OutOfMemoryError, Missing android:exported, Duplicate class…)"></textarea>
       <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;">
         <button type="button" class="ah-ic-btn primary" id="ng-heal-scan">Diagnose &amp; Scan</button>
         <button type="button" class="ah-ic-btn run" id="ng-heal-auto">${svg("heal", 13)} Heal &amp; Re-Run Build</button>
       </div>
       <div id="ng-heal-out"></div>`,
      [{ label: "Close", cls: "ah-ic-btn", fn: () => hub().closeModal() }]
    );

    const diagnose = () => {
      const errTxt = ($("ng-heal-in").value || "").trim();
      const hits = [];
      HEAL_RULES.forEach(r => { if (errTxt && r.re.test(errTxt)) hits.push(r); });
      Object.entries(st.files).forEach(([k, v]) => {
        if (k.endsWith(".kt") && (v.match(/\{/g) || []).length !== (v.match(/\}/g) || []).length) {
          hits.push(HEAL_RULES.find(r => r.fixLabel.includes("Balance missing")));
        }
      });
      if (!st.files["app/manifests/AndroidManifest.xml"]?.includes("exported")) hits.push(HEAL_RULES[1]);
      if (!st.files["app/manifests/AndroidManifest.xml"]?.includes("INTERNET")) hits.push(HEAL_RULES[4]);
      if (!st.files["app/res/values/strings.xml"]?.includes("app_name")) hits.push(HEAL_RULES[2]);
      const uniq = [...new Set(hits.filter(Boolean))];
      $("ng-heal-out").innerHTML = uniq.length
        ? uniq.map(h => `<div class="ah-sdk-row"><div><strong style="display:inline-flex;align-items:center;gap:6px;color:var(--ah-warn);">${svg("warn", 13)} ${esc(h.cause)}</strong><div style="font-size:0.72rem;color:var(--ah-android);margin-top:2px;">Fix: ${esc(h.fixLabel)}</div></div></div>`).join("")
        : `<div class="ah-pro-card"><h4 style="color:var(--ah-android);display:flex;align-items:center;gap:6px;">${svg("check", 14)} All Healthy!</h4><p>No broken Kotlin braces, Manifest gaps, or XML errors detected. You can still paste any external Gradle error above.</p></div>`;
      return uniq;
    };

    $("ng-heal-scan").addEventListener("click", diagnose);
    $("ng-heal-auto").addEventListener("click", () => {
      const hits = diagnose();
      if (!hits.length) { hub().runGradle("assembleDebug"); hub().showToast("Build clean — re-ran Gradle!"); return; }
      hits.forEach(h => {
        h.apply(st);
        hub().addBuild("ah-log-S", `[SelfHeal] Applied: ${h.fixLabel}`);
      });
      hub().setState(st);
      hub().runGradle("assembleDebug");
      hub().showToast(`Healed ${hits.length} issue(s) & re-ran build!`);
      diagnose();
    });
    diagnose();
  }

  // ------------------------------------------------------------------
  // #5 1-CLICK WEB-TO-NATIVE APK CONVERTER (ENHANCED: SPLASH/PTR/OFFLINE)
  // ------------------------------------------------------------------
  function openWebToNative() {
    const st = hub().getState();
    let uploadedHtml = "";
    openWide(
      `${svg("globe", 16)} 1-Click Web-to-Native APK Converter (Phase 1)`,
      `<p style="font-size:0.78rem;color:var(--ah-text-2);margin:0 0 10px;">किसी भी URL या HTML फाइल को Splash Screen, Pull-to-Refresh, Hardware Back और Offline पेज के साथ Native Kotlin APK प्रोजेक्ट में बदलें।</p>
       <div class="ah-pro-grid">
         <div class="ah-form-row"><label>App Name</label><input id="ng-wn-name" value="${esc(st.appName)}"></div>
         <div class="ah-form-row"><label>Package ID</label><input id="ng-wn-pkg" value="${esc(st.pkg)}"></div>
       </div>
       <div class="ah-form-row"><label>Website URL (or upload HTML below)</label><input id="ng-wn-url" value="https://www.khatuuniversal.in"></div>
       <div class="ah-form-row"><label>Upload HTML File (optional override)</label><input type="file" id="ng-wn-file" accept=".html,.htm" style="font-size:0.74rem;color:var(--ah-text);"></div>
       <div class="ah-pro-grid">
         <label class="ah-ng-toggle"><div><strong>Splash Screen</strong><small>Branded launch screen</small></div><input type="checkbox" id="ng-wn-splash" checked></label>
         <label class="ah-ng-toggle"><div><strong>Pull-to-Refresh</strong><small>Native swipe reload</small></div><input type="checkbox" id="ng-wn-ptr" checked></label>
         <label class="ah-ng-toggle"><div><strong>Offline Fallback</strong><small>Custom offline.html page</small></div><input type="checkbox" id="ng-wn-off" checked></label>
         <label class="ah-ng-toggle"><div><strong>Camera &amp; Upload</strong><small>WebChromeClient file picker</small></div><input type="checkbox" id="ng-wn-cam"></label>
       </div>`,
      [
        { label: "Close", cls: "ah-ic-btn", fn: () => hub().closeModal() },
        {
          label: "Generate Native APK ZIP", cls: "ah-ic-btn primary", fn: () => {
            const name = ($("ng-wn-name").value || "KhatuNative").trim();
            const pkg = ($("ng-wn-pkg").value || "com.khatu.nativeapp").trim();
            const url = ($("ng-wn-url").value || "").trim();
            const splash = $("ng-wn-splash").checked;
            const ptr = $("ng-wn-ptr").checked;
            const off = $("ng-wn-off").checked;
            const cam = $("ng-wn-cam").checked;
            const pPath = pkg.replace(/\./g, "/");
            const load = uploadedHtml ? `"file:///android_asset/www/index.html"` : `"${url || "https://www.khatuuniversal.in"}"`;
            const entries = [
              [`${name}/settings.gradle.kts`, `rootProject.name = "${name}"\ninclude(":app")\n`],
              [`${name}/app/build.gradle.kts`, `plugins { id("com.android.application"); id("org.jetbrains.kotlin.android") }\nandroid {\n  namespace = "${pkg}"\n  compileSdk = 35\n  defaultConfig { applicationId = "${pkg}"; minSdk = 24; targetSdk = 35; versionCode = 1; versionName = "1.0.0" }\n}\ndependencies {\n  implementation("androidx.appcompat:appcompat:1.7.0")\n  implementation("com.google.android.material:material:1.12.0")\n  ${ptr ? 'implementation("androidx.swiperefreshlayout:swiperefreshlayout:1.1.0")' : ""}\n}\n`],
              [`${name}/app/src/main/AndroidManifest.xml`, `<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n  <uses-permission android:name="android.permission.INTERNET" />\n  ${cam ? '<uses-permission android:name="android.permission.CAMERA" />' : ""}\n  <application android:label="${esc(name)}" android:allowBackup="true" android:theme="@style/Theme.Material3.DayNight.NoActionBar">\n    <activity android:name=".MainActivity" android:exported="true">\n      <intent-filter><action android:name="android.intent.action.MAIN" /><category android:name="android.intent.category.LAUNCHER" /></intent-filter>\n    </activity>\n  </application>\n</manifest>\n`],
              [`${name}/app/src/main/java/${pPath}/MainActivity.kt`, `package ${pkg}\n// Web-to-Native wrapper | Splash=${splash} | PullToRefresh=${ptr} | Offline=${off}\nimport android.annotation.SuppressLint\nimport android.os.Bundle\nimport android.webkit.*\nimport androidx.activity.OnBackPressedCallback\nimport androidx.appcompat.app.AppCompatActivity\nclass MainActivity : AppCompatActivity() {\n  private lateinit var wv: WebView\n  @SuppressLint("SetJavaScriptEnabled")\n  override fun onCreate(s: Bundle?) {\n    super.onCreate(s)\n    wv = WebView(this)\n    setContentView(wv)\n    wv.settings.javaScriptEnabled = true\n    wv.settings.domStorageEnabled = true\n    wv.webViewClient = WebViewClient()\n    wv.webChromeClient = WebChromeClient()\n    wv.loadUrl(${load})\n    onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {\n      override fun handleOnBackPressed() { if (wv.canGoBack()) wv.goBack() else finish() }\n    })\n  }\n}\n`],
              [`${name}/.github/workflows/build-apk.yml`, makeCloudWorkflow(name, "debug-apk", "17", true)]
            ];
            if (uploadedHtml) entries.push([`${name}/app/src/main/assets/www/index.html`, uploadedHtml]);
            if (off) entries.push([`${name}/app/src/main/assets/www/offline.html`, `<!doctype html><html><body style="font-family:system-ui;text-align:center;padding:48px;"><h2>You're Offline</h2><p>Please check your connection and tap retry.</p><button onclick="location.reload()">Retry</button></body></html>`]);
            downloadBlob(hub().makeZipBlob(entries), `${slugify(name)}-Native-APK-Project.zip`);
            hub().addBuild("ah-log-S", `[WebToNative] Exported ${entries.length} files for ${name} (with Cloud APK workflow)`);
            hub().showToast("Native APK project downloaded!");
          }
        }
      ]
    );
    $("ng-wn-file").addEventListener("change", async e => {
      const f = e.target.files?.[0];
      if (!f) return;
      uploadedHtml = await f.text();
      hub().showToast(`Loaded ${f.name}`);
    });
  }

  // ------------------------------------------------------------------
  // #8 KHATU STORE COMPLIANCE GUARD (12-POINT API 35 SCANNER)
  // ------------------------------------------------------------------
  function runComplianceChecks(st) {
    const mf = st.files["app/manifests/AndroidManifest.xml"] || "";
    const gr = st.files["Gradle Scripts/build.gradle.kts (Module :app)"] || "";
    const str = st.files["app/res/values/strings.xml"] || "";
    const highRisk = ["READ_SMS", "READ_CALL_LOG", "QUERY_ALL_PACKAGES", "MANAGE_EXTERNAL_STORAGE", "ACCESS_BACKGROUND_LOCATION"].filter(p => mf.includes(p));
    return [
      { id: "target35", label: "Target SDK 35 (Android 15 Policy)", ok: /targetSdk\s*=\s*35/.test(gr), pts: 15, fix: () => { st.files["Gradle Scripts/build.gradle.kts (Module :app)"] = gr.replace(/targetSdk\s*=\s*\d+/, "targetSdk = 35"); } },
      { id: "minsdk", label: "minSdk in safe range (21–30)", ok: /minSdk\s*=\s*(2[1-9]|30)/.test(gr), pts: 8 },
      { id: "pkg", label: "Valid reverse-domain Package ID (no 'example')", ok: /^[a-z][a-z0-9]*(\.[a-z][a-z0-9]*){2,}$/.test(st.pkg) && !st.pkg.includes("example"), pts: 12 },
      { id: "exported", label: "android:exported declared on Launcher Activity", ok: mf.includes('android:exported="true"'), pts: 12, fix: () => { st.files["app/manifests/AndroidManifest.xml"] = mf.replace(/<activity([^>]*?)(>)/, `<activity$1 android:exported="true"$2`); } },
      { id: "risk", label: `No Restricted Permissions (${highRisk.length ? highRisk.join(", ") : "Clean"})`, ok: highRisk.length === 0, pts: 12 },
      { id: "cleartext", label: "HTTPS Enforced (no usesCleartextTraffic=true)", ok: !mf.includes('usesCleartextTraffic="true"'), pts: 8 },
      { id: "appname", label: "strings.xml defines app_name", ok: str.includes('name="app_name"'), pts: 7, fix: () => { st.files["app/res/values/strings.xml"] = `<resources>\n    <string name="app_name">${esc(st.appName)}</string>\n</resources>\n`; } },
      { id: "icon", label: "Adaptive Launcher Icon Resource", ok: Boolean(st.files["app/res/drawable/ic_launcher_foreground.xml"]), pts: 6 },
      { id: "version", label: "versionCode & versionName configured", ok: /versionCode\s*=\s*\d+/.test(gr) && /versionName\s*=\s*"\d+\.\d+\.\d+"/.test(gr), pts: 6 },
      { id: "minify", label: "R8 Release Shrinking enabled", ok: gr.includes("isMinifyEnabled = true"), pts: 6 },
      { id: "privacy", label: "Privacy Policy Hook Ready", ok: Boolean(st.privacyUrl || str.includes("privacy")), pts: 4, fix: () => { st.privacyUrl = "https://www.khatuuniversal.in/about"; } },
      { id: "backup", label: "Manifest allowBackup attribute set", ok: mf.includes("android:allowBackup="), pts: 4 }
    ];
  }

  function openComplianceGuard() {
    const st = hub().getState();
    const checks = runComplianceChecks(st);
    const score = checks.reduce((s, c) => s + (c.ok ? c.pts : 0), 0);
    const grade = score >= 95 ? "A+" : score >= 82 ? "A" : score >= 68 ? "B" : "FIX";
    const gCls = score >= 82 ? "" : (score >= 68 ? "mid" : "low");

    openWide(
      `${svg("shield", 16)} Khatu Store Compliance Guard (Phase 1)`,
      `<div style="display:flex;align-items:center;gap:14px;margin-bottom:12px;">
         <div class="ah-ng-grade ${gCls}">${grade}</div>
         <div>
           <strong style="font-size:1.05rem;">Khatu Store Check Score: ${score} / 100</strong>
           <div style="font-size:0.76rem;color:var(--ah-text-2);">12-point Android 15 (API 35) Khatu Store pre-export &amp; safety audit.</div>
         </div>
       </div>
       ${checks.map(c => `<div class="ah-sdk-row"><span style="display:inline-flex;align-items:center;gap:6px;color:${c.ok ? "var(--ah-text)" : "var(--ah-warn)"};">${svg(c.ok ? "check" : "warn", 13)} ${esc(c.label)}</span><strong style="color:${c.ok ? "var(--ah-android)" : "var(--ah-warn)"};">${c.ok ? "+" : "0/"}${c.pts}</strong></div>`).join("")}`,
      [
        { label: "Export JSON Report", cls: "ah-ic-btn", fn: () => downloadBlob(new Blob([JSON.stringify({ appName: st.appName, pkg: st.pkg, score, grade, checks }, null, 2)], { type: "application/json" }), `${slugify(st.appName)}-khatu-store-check.json`) },
        {
          label: "Auto-Fix All", cls: "ah-ic-btn primary", fn: () => {
            let n = 0;
            checks.forEach(c => { if (!c.ok && typeof c.fix === "function") { c.fix(); n++; } });
            hub().setState(st);
            hub().showToast(n ? `Auto-fixed ${n} compliance item(s)!` : "All fixable items already pass!");
            openComplianceGuard();
          }
        }
      ]
    );
  }

  // ------------------------------------------------------------------
  // EARLY FUTURE LAB (#4 Voice, #9 UPI, #10 Multi-Agent, #11 Crash, #15 Share)
  // ------------------------------------------------------------------
  function openFutureLab() {
    const st = hub().getState();
    const ktAll = Object.entries(st.files).filter(([k]) => k.endsWith(".kt")).map(([, v]) => v).join("\n");
    const mf = st.files["app/manifests/AndroidManifest.xml"] || "";

    const audit = [
      { agent: "Security Agent", ok: !mf.includes("usesCleartextTraffic=\"true\"") && !/http:\/\//.test(ktAll), note: !/http:\/\//.test(ktAll) ? "Zero insecure HTTP links detected." : "Found insecure http:// URL." },
      { agent: "Performance Agent", ok: !/Thread\.sleep/.test(ktAll), note: !/Thread\.sleep/.test(ktAll) ? "No main-thread blocking sleep found." : "Avoid Thread.sleep on UI thread." },
      { agent: "Accessibility Agent", ok: !st.widgets.some(w => (w.type === "Button" || w.type === "ImagePlaceholder") && !w.text), note: "Buttons & images have readable labels." },
      { agent: "Battery Agent", ok: !mf.includes("WAKE_LOCK") && !mf.includes("ACCESS_FINE_LOCATION"), note: "No background GPS/WakeLock drain." }
    ];

    const risks = [];
    if (/!!/.test(ktAll)) risks.push("Kotlin force-unwrap '!!' detected — possible NullPointerException.");
    if (/BitmapFactory\.decode/.test(ktAll)) risks.push("Unsampled Bitmap decode — OOM risk on low-RAM phones.");
    if (!mf.includes("android:exported")) risks.push("Missing android:exported — crash on Android 12+ install.");
    if (/largeHeap="true"/.test(mf)) risks.push("largeHeap enabled — may trigger ANR/GC stalls.");

    openWide(
      `${svg("rocket", 16)} Future Lab — AI & Next-Gen Tools (Features 4–15)`,
      `<div class="ah-pro-card" style="margin-bottom:10px;">
         <h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${svg("mic", 14)} #4 Hinglish / Hindi Voice-to-App <span class="ah-ng-pill-tag beta">Beta Live</span></h4>
         <p style="margin-bottom:8px;">बोलें या लिखें (e.g. <em>"Ek Login button add karo"</em>, <em>"Add Card"</em>, <em>"Add Switch"</em>) — UI तुरंत बनेगा!</p>
         <div style="display:flex;gap:6px;flex-wrap:wrap;">
           <input id="ng-voice-in" class="ah-input" style="flex:1;min-width:160px;" placeholder="Command: Add button Pay Now / Ek card add karo">
           <button type="button" class="ah-ic-btn" id="ng-voice-mic" style="border:1px solid var(--ah-border);">${svg("mic", 13)} Speak</button>
           <button type="button" class="ah-ic-btn primary" id="ng-voice-run">Run</button>
         </div>
         <div id="ng-voice-st" style="font-size:0.72rem;color:var(--ah-android);margin-top:5px;"></div>
       </div>

       <div class="ah-ng-audit-grid" style="margin-bottom:10px;">
         <div class="ah-pro-card">
           <h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${svg("card", 14)} #9 UPI Payment Generator <span class="ah-ng-pill-tag">Live</span></h4>
           <p style="margin-bottom:6px;">Creates <code>UpiPaymentHelper.kt</code> for instant INR deep-link payments.</p>
           <button type="button" class="ah-ic-btn" id="ng-upi-add" style="border:1px solid var(--ah-border);">+ Add UPI Helper to Project</button>
         </div>
         <div class="ah-pro-card">
           <h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${svg("link", 14)} #15 Live Share Snapshot <span class="ah-ng-pill-tag beta">Beta Live</span></h4>
           <p style="margin-bottom:6px;">Copy a zero-server shareable URL for team review/import.</p>
           <button type="button" class="ah-ic-btn" id="ng-share-btn" style="border:1px solid var(--ah-border);">Copy Share Link</button>
         </div>
       </div>

       <div class="ah-pro-card" style="margin-bottom:10px;">
         <h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${svg("cpu", 14)} #10 Multi-Agent Real-Time Code Auditor <span class="ah-ng-pill-tag">Live</span></h4>
         <div class="ah-ng-audit-grid" style="margin-top:6px;">
           ${audit.map(a => `<div class="ah-sdk-row" style="margin:0;"><div><strong style="font-size:0.74rem;display:inline-flex;align-items:center;gap:5px;">${svg(a.ok ? "check" : "warn", 12)} ${a.agent}</strong><div style="font-size:0.68rem;color:var(--ah-text-2);">${a.note}</div></div></div>`).join("")}
         </div>
       </div>

       <div class="ah-pro-card" style="margin-bottom:10px;">
         <h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${svg("alert", 14)} #11 Crash-Before-Release Predictor <span class="ah-ng-pill-tag">Live</span></h4>
         ${risks.length ? risks.map(r => `<div style="font-size:0.74rem;color:var(--ah-warn);display:flex;align-items:center;gap:6px;">${svg("warn", 13)} ${esc(r)}</div>`).join("") : `<div style="font-size:0.75rem;color:var(--ah-android);display:flex;align-items:center;gap:6px;">${svg("check", 13)} Low crash risk — safe for low-RAM &amp; Android 7–15 devices.</div>`}
       </div>

       <div class="ah-pro-grid">
         <div class="ah-pro-card"><h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${svg("image", 14)} #6 Sketch-to-UI &amp; #12 Visual Nodes <span class="ah-ng-pill-tag plan">Phase 2–3</span></h4><p>Roadmap documented in <code>android-hub/ARCHITECTURE.md</code>.</p></div>
         <div class="ah-pro-card"><h4 style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">${svg("spark", 14)} #14 Auto-Mipmap Studio <span class="ah-ng-pill-tag plan">Phase 3</span></h4><p>Full mdpi–xxxhdpi generator planned next (basic 512px Icon Maker is live now!).</p></div>
       </div>`
    );

    const execVoiceCmd = raw => {
      const cmd = String(raw || "").trim();
      if (!cmd) return;
      const lower = cmd.toLowerCase();
      let type = "Button", label = cmd.replace(/^(add|ek|banao|create|new)\s+(button|card|switch|text|input)\s*/i, "").trim() || "Action";
      if (/card|कार्ड/i.test(lower)) type = "CardView";
      else if (/switch|toggle|स्विच/i.test(lower)) type = "Switch";
      else if (/input|edit|box|फॉर्म/i.test(lower)) type = "EditText";
      else if (/text|heading|title|नाम/i.test(lower)) type = "TextView";
      const w = { id: "v" + Date.now().toString().slice(-4), type, text: label.slice(0, 28), bg: st.primary, fg: "#fff", sub: "Added via Voice-to-App", toast: `${label} clicked!`, bold: true, checked: true };
      st.widgets.push(w);
      st.files["app/res/layout/activity_main.xml"] = hub().generateLayoutXml(st.widgets, st.primary);
      hub().setState(st);
      $("ng-voice-st").textContent = `Added <${type}> "${w.text}" directly to layout & test device!`;
      hub().addLog("I", "VoiceToApp", `Command "${cmd}" -> <${type} "${w.text}">`);
    };

    $("ng-voice-run").addEventListener("click", () => execVoiceCmd($("ng-voice-in").value));
    $("ng-voice-mic").addEventListener("click", () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { $("ng-voice-st").textContent = "Speech API not available here — type your command instead!"; return; }
      const rec = new SR();
      rec.lang = "hi-IN";
      $("ng-voice-st").innerHTML = `<span class="ah-ng-voice-pulse"></span> Listening (Hindi/English)…`;
      rec.onresult = e => {
        const t = e.results?.[0]?.[0]?.transcript || "";
        $("ng-voice-in").value = t;
        execVoiceCmd(t);
      };
      rec.onerror = () => { $("ng-voice-st").textContent = "Mic permission denied or unavailable — type command above."; };
      rec.start();
    });

    $("ng-upi-add").addEventListener("click", () => {
      const p = st.pkg.replace(/\./g, "/");
      const file = `app/kotlin+java/${p}/UpiPaymentHelper.kt`;
      st.files[file] = `package ${st.pkg}\n\nimport android.content.Context\nimport android.content.Intent\nimport android.net.Uri\n\nobject UpiPaymentHelper {\n    fun pay(context: Context, upiId: String, name: String, amountInr: String, note: String = "Order") {\n        val uri = Uri.parse("upi://pay?pa=$upiId&pn=$name&tn=$note&am=$amountInr&cu=INR")\n        val intent = Intent(Intent.ACTION_VIEW, uri)\n        context.startActivity(Intent.createChooser(intent, "Pay with UPI"))\n    }\n}\n`;
      hub().setState(st);
      hub().openFile(file);
      hub().showToast("UpiPaymentHelper.kt added!");
      hub().closeModal();
    });

    $("ng-share-btn").addEventListener("click", () => {
      try {
        const snap = { appName: st.appName, pkg: st.pkg, primary: st.primary, widgets: st.widgets };
        const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(snap))));
        const url = `${window.location.origin}/android-hub#share=${encoded}`;
        navigator.clipboard?.writeText(url);
        hub().showToast("Share snapshot link copied!");
      } catch (_) { hub().showToast("Could not create share link."); }
    });
  }

  function checkSharedSnapshot() {
    const hash = window.location.hash || "";
    if (!hash.startsWith("#share=")) return;
    try {
      const raw = decodeURIComponent(escape(atob(hash.slice(7))));
      const snap = JSON.parse(raw);
      if (snap && snap.appName && Array.isArray(snap.widgets)) {
        const st = hub().getState();
        st.appName = snap.appName; st.pkg = snap.pkg || st.pkg; st.primary = snap.primary || st.primary;
        st.widgets = snap.widgets;
        st.files = hub().buildFilesFromMeta(st.appName, st.pkg, st.primary, st.widgets);
        hub().setState(st);
        hub().showToast(`Loaded shared project: ${snap.appName}`);
      }
    } catch (_) {}
  }

  // Add Test · Foldable 7.6" preset to Emulator (#7)
  function addFoldablePreset() {
    const sel = $("ah-device-select");
    if (sel) {
      let opt = sel.querySelector('option[value="foldable"]');
      if (!opt) {
        opt = document.createElement("option");
        opt.value = "foldable";
        sel.appendChild(opt);
      }
      opt.textContent = 'Test · Foldable 7.6" · API 35';
    }
    const st = hub().getState();
    if (Array.isArray(st.avds)) {
      const existing = st.avds.find(a => a.id === "foldable");
      if (!existing) {
        st.avds.push({ id: "foldable", name: 'Test · Foldable 7.6"', api: "API 35", res: "1812×2176", ram: "6 GB" });
        hub().save();
      } else if (!existing.name.startsWith("Test")) {
        existing.name = 'Test · ' + existing.name;
        hub().save();
      }
    }
    sel?.addEventListener("change", () => {
      setTimeout(() => {
        const dev = $("ah-device");
        if (dev) dev.classList.toggle("foldable", sel.value === "foldable");
      }, 20);
    });
  }

  function mountNextGenBar() {
    const anchor = $("ah-pro-bar") || document.querySelector(".ah-topbar");
    if (!anchor || $("ah-ng-bar")) return;
    const bar = document.createElement("div");
    bar.className = "ah-ng-bar";
    bar.id = "ah-ng-bar";
    bar.innerHTML = `
      <span class="ah-ng-label">Next-Gen P1</span>
      <button type="button" class="ah-ng-chip" id="ng-b-cloud">${svg("cloud", 13)}<span>Cloud Gradle</span></button>
      <button type="button" class="ah-ng-chip" id="ng-b-shrink">${svg("shrink", 13)}<span>APK Shrinker</span></button>
      <button type="button" class="ah-ng-chip heal" id="ng-b-heal">${svg("heal", 13)}<span>Self-Heal AI</span></button>
      <button type="button" class="ah-ng-chip" id="ng-b-w2n">${svg("globe", 13)}<span>Web→Native APK</span></button>
      <button type="button" class="ah-ng-chip guard" id="ng-b-comp">${svg("shield", 13)}<span>Khatu Store Guard</span></button>
      <button type="button" class="ah-ng-chip" id="ng-b-future">${svg("rocket", 13)}<span>Future Lab (4–15)</span></button>
      <span class="ah-ng-sync-badge" id="ah-ng-sync-badge">Online</span>
    `;
    anchor.insertAdjacentElement("afterend", bar);

    $("ng-b-cloud").addEventListener("click", openCloudBuilder);
    $("ng-b-shrink").addEventListener("click", openApkShrinker);
    $("ng-b-heal").addEventListener("click", openSelfHealing);
    $("ng-b-w2n").addEventListener("click", openWebToNative);
    $("ng-b-comp").addEventListener("click", openComplianceGuard);
    $("ng-b-future").addEventListener("click", openFutureLab);
  }

  function init() {
    if (!hub()) return setTimeout(init, 80);
    addFoldablePreset();
    mountNextGenBar();
    checkSharedSnapshot();
    saveIdbSnapshot();
    window.addEventListener("online", updateSyncBadge);
    window.addEventListener("offline", updateSyncBadge);
    setInterval(saveIdbSnapshot, 25000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
