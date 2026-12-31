/* KHATU UNIVERSAL — Flagship AI Suite (Top 5 Tools) — Lazy-Loaded Module
 * 1. Khatu Build AI (One-Click Web-to-App Studio)
 * 2. Khatu Auto-Reel & Script Studio
 * 3. Khatu AI Site Doctor (Live URL Auditor)
 * 4. Khatu Smart Workflow Router (Universal AI Tool Finder)
 * 5. Khatu One-Click Brand Kit Generator
 */
(function () {
  "use strict";

  var STORAGE_PREFIX = "ku_flagship_suite_";
  var catalogPromise = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function savePreset(name, obj) {
    var k = STORAGE_PREFIX + name;
    var s = JSON.stringify(obj);
    try { localStorage.setItem(k, s); } catch (_) {}
    try { if (typeof window.kuSyncWorkspaceKey === "function") window.kuSyncWorkspaceKey(k, s); } catch (_) {}
  }
  function loadPreset(name, fb) {
    try {
      var raw = localStorage.getItem(STORAGE_PREFIX + name);
      return raw ? JSON.parse(raw) : fb;
    } catch (_) { return fb; }
  }
  function downloadText(filename, content, mime) {
    var blob = new Blob([content], { type: mime || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }
  function copyText(text, btn) {
    var val = String(text || "");
    if (!val) return;
    function mark(ok) {
      if (!btn) return;
      var orig = btn.textContent;
      btn.textContent = ok ? "Copied!" : "Copy failed";
      setTimeout(function () { btn.textContent = orig; }, 1300);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(function () { mark(true); }).catch(fallback);
    } else {
      fallback();
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = val;
        ta.style.cssText = "position:fixed;left:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        mark(document.execCommand("copy"));
        ta.remove();
      } catch (_) { mark(false); }
    }
  }
  function bindCopyButtons(root) {
    root.querySelectorAll("[data-fs-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-fs-copy");
        var src = id ? root.querySelector("#" + id) : null;
        copyText(src ? (src.value || src.textContent || "") : btn.getAttribute("data-fs-val"), btn);
      });
    });
  }

  /* ================= 1. KHATU BUILD AI (Web-to-App Studio) ================= */
  function renderBuildAI(stage) {
    var saved = loadPreset("build_ai", {
      name: "My Khatu App",
      shortName: "KhatuApp",
      url: "https://www.khatuuniversal.in",
      theme: "#0ea5e9",
      splash: "#0f172a",
      icon: "KU",
    });
    stage.innerHTML =
      '<div class="ku-fs-grid2">' +
        '<div>' +
          '<div class="ku-fs-field"><label>Website URL (optional — or upload HTML/CSS/JS below)</label>' +
            '<input id="fs-b-url" class="ku-fs-input" type="url" placeholder="https://yourwebsite.com" value="' + esc(saved.url) + '"></div>' +
          '<div class="ku-fs-form-grid">' +
            '<div class="ku-fs-field"><label>App Name</label><input id="fs-b-name" class="ku-fs-input" value="' + esc(saved.name) + '"></div>' +
            '<div class="ku-fs-field"><label>Short Name</label><input id="fs-b-short" class="ku-fs-input" maxlength="14" value="' + esc(saved.shortName) + '"></div>' +
            '<div class="ku-fs-field"><label>Theme Color</label><input id="fs-b-theme" class="ku-fs-input" type="color" style="height:40px;padding:3px;" value="' + esc(saved.theme) + '"></div>' +
            '<div class="ku-fs-field"><label>Splash Color</label><input id="fs-b-splash" class="ku-fs-input" type="color" style="height:40px;padding:3px;" value="' + esc(saved.splash) + '"></div>' +
          '</div>' +
          '<div class="ku-fs-form-grid">' +
            '<div class="ku-fs-field"><label>Icon Label (2 chars)</label><input id="fs-b-icon" class="ku-fs-input" maxlength="3" value="' + esc(saved.icon) + '"></div>' +
            '<div class="ku-fs-field"><label>Upload HTML / CSS / JS</label><input id="fs-b-file" class="ku-fs-input" type="file" accept=".html,.htm,.css,.js" multiple></div>' +
          '</div>' +
          '<div class="ku-fs-btn-row">' +
            '<button type="button" class="ku-fs-btn" id="fs-b-dl-manifest">Download manifest.json</button>' +
            '<button type="button" class="ku-fs-btn ku-fs-btn-ghost" id="fs-b-dl-sw">Download service-worker.js</button>' +
            '<button type="button" class="ku-fs-btn ku-fs-btn-ghost" id="fs-b-dl-guide">Offline Fallback + APK Guide</button>' +
          '</div>' +
          '<div class="ku-fs-card" style="margin-top:12px;">' +
            '<div class="ku-fs-card-head"><strong>Android APK Wrapping Steps (PWA → TWA)</strong>' +
              '<button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-b-apk-txt">Copy</button></div>' +
            '<pre id="fs-b-apk-txt" class="ku-fs-pre">1. Host manifest.json, service-worker.js &amp; offline.html on HTTPS.\n2. Run: npx @bubblewrap/cli init --manifest https://YOUR_SITE/manifest.json\n3. Build signed APK/AAB: npx @bubblewrap/cli build\n4. Alternative (No-CLI): Open pwabuilder.com → paste your URL → Package for Android.</pre>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;align-items:center;gap:10px;">' +
          '<small>Live Mobile App Preview</small>' +
          '<div class="ku-fs-phone">' +
            '<div class="ku-fs-phone-bar" id="fs-b-pbar">' +
              '<span class="ku-fs-phone-ico" id="fs-b-pico"></span>' +
              '<span id="fs-b-pname"></span>' +
            '</div>' +
            '<div class="ku-fs-phone-body" id="fs-b-pbody"></div>' +
          '</div>' +
          '<small id="fs-b-fileinfo">Ready to export PWA package (100% browser-side).</small>' +
        '</div>' +
      '</div>';

    var uploadedHtml = "";
    function readState() {
      return {
        name: (stage.querySelector("#fs-b-name").value || "My App").trim().slice(0, 50),
        shortName: (stage.querySelector("#fs-b-short").value || "App").trim().slice(0, 14),
        url: (stage.querySelector("#fs-b-url").value || "https://www.khatuuniversal.in").trim(),
        theme: stage.querySelector("#fs-b-theme").value || "#0ea5e9",
        splash: stage.querySelector("#fs-b-splash").value || "#0f172a",
        icon: (stage.querySelector("#fs-b-icon").value || "KU").trim().slice(0, 3),
      };
    }
    function paint() {
      var st = readState();
      savePreset("build_ai", st);
      stage.querySelector("#fs-b-pbar").style.background = st.theme;
      stage.querySelector("#fs-b-pico").textContent = st.icon;
      stage.querySelector("#fs-b-pname").textContent = st.name;
      var body = stage.querySelector("#fs-b-pbody");
      body.style.background = st.splash;
      if (uploadedHtml) {
        body.innerHTML = '<iframe sandbox="allow-scripts" title="Uploaded App Preview"></iframe>';
        body.querySelector("iframe").srcdoc = uploadedHtml;
      } else {
        body.innerHTML =
          '<div style="width:54px;height:54px;border-radius:16px;background:' + esc(st.theme) + ';color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.2rem;box-shadow:0 10px 24px rgba(0,0,0,.28);">' + esc(st.icon) + '</div>' +
          '<strong style="color:#fff !important;font-size:0.95rem;">' + esc(st.name) + '</strong>' +
          '<small style="color:#cbd5e1 !important;word-break:break-all;font-size:0.7rem;">' + esc(st.url) + '</small>' +
          '<span style="margin-top:8px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;font-size:0.68rem;font-weight:700;">PWA · Installable</span>';
      }
    }
    ["#fs-b-url", "#fs-b-name", "#fs-b-short", "#fs-b-theme", "#fs-b-splash", "#fs-b-icon"].forEach(function (sel) {
      stage.querySelector(sel).addEventListener("input", paint);
    });
    stage.querySelector("#fs-b-file").addEventListener("change", function (ev) {
      var files = Array.from(ev.target.files || []);
      if (!files.length) return;
      stage.querySelector("#fs-b-fileinfo").textContent = files.length + " file(s) loaded locally.";
      var htmlFile = files.find(function (f) { return /\.html?$/i.test(f.name); });
      if (htmlFile) {
        var r = new FileReader();
        r.onload = function (e) { uploadedHtml = String(e.target.result || ""); paint(); };
        r.readAsText(htmlFile);
      }
    });
    stage.querySelector("#fs-b-dl-manifest").addEventListener("click", function () {
      var st = readState();
      var manifest = {
        name: st.name,
        short_name: st.shortName,
        start_url: "/",
        display: "standalone",
        background_color: st.splash,
        theme_color: st.theme,
        description: st.name + " — PWA built with Khatu Build AI",
        icons: [
          { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icon-512.png", sizes: "512x512", type: "image/png" }
        ]
      };
      downloadText("manifest.json", JSON.stringify(manifest, null, 2), "application/json");
    });
    stage.querySelector("#fs-b-dl-sw").addEventListener("click", function () {
      var sw =
        "const CACHE='khatu-pwa-v1';\n" +
        "const OFFLINE='/offline.html';\n" +
        "self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/',OFFLINE])));self.skipWaiting();});\n" +
        "self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim());});\n" +
        "self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match(OFFLINE)));}});\n";
      downloadText("service-worker.js", sw, "application/javascript");
    });
    stage.querySelector("#fs-b-dl-guide").addEventListener("click", function () {
      var st = readState();
      var txt =
        "OFFLINE FALLBACK & ANDROID APK GUIDE — " + st.name + "\n" +
        "Target URL: " + st.url + "\n\n" +
        "1. Save offline page as offline.html alongside manifest.json and service-worker.js.\n" +
        "2. Add <link rel=\"manifest\" href=\"/manifest.json\"> inside <head>.\n" +
        "3. Register SW: if('serviceWorker' in navigator) navigator.serviceWorker.register('/service-worker.js');\n" +
        "4. Wrap to Android APK/AAB with Bubblewrap:\n" +
        "   npx @bubblewrap/cli init --manifest " + st.url.replace(/\/+$/, "") + "/manifest.json\n" +
        "   npx @bubblewrap/cli build\n" +
        "5. Or upload URL to https://www.pwabuilder.com and download signed Android package.\n";
      downloadText(st.shortName.toLowerCase() + "-apk-guide.txt", txt, "text/plain");
    });
    bindCopyButtons(stage);
    paint();
  }

  /* ================= 2. KHATU AUTO-REEL & SCRIPT STUDIO ================= */
  function renderAutoReel(stage) {
    var saved = loadPreset("auto_reel", { topic: "3 free AI tools that save 2 hours daily", lang: "Hinglish", tone: "Bold/Swag", dur: "30s" });
    stage.innerHTML =
      '<div class="ku-fs-form-grid">' +
        '<div class="ku-fs-field" style="grid-column:1 / -1;"><label>Reel / Short Topic</label>' +
          '<input id="fs-r-topic" class="ku-fs-input" placeholder="e.g. Best free AI websites for students" value="' + esc(saved.topic) + '"></div>' +
        '<div class="ku-fs-field"><label>Language</label><select id="fs-r-lang" class="ku-fs-select">' +
          ["Hinglish", "Hindi", "English"].map(function (x) { return '<option' + (x === saved.lang ? " selected" : "") + ">" + x + "</option>"; }).join("") +
        '</select></div>' +
        '<div class="ku-fs-field"><label>Tone &amp; Energy</label><select id="fs-r-tone" class="ku-fs-select">' +
          ["Bold/Swag", "Funny", "Informative", "Emotional"].map(function (x) { return '<option' + (x === saved.tone ? " selected" : "") + ">" + x + "</option>"; }).join("") +
        '</select></div>' +
      '</div>' +
      '<div class="ku-fs-btn-row" style="align-items:center;margin-bottom:14px;">' +
        '<select id="fs-r-dur" class="ku-fs-select" style="width:auto;">' +
          ["15s", "30s", "60s"].map(function (x) { return '<option' + (x === saved.dur ? " selected" : "") + ">" + x + "</option>"; }).join("") +
        '</select>' +
        '<button type="button" class="ku-fs-btn" id="fs-r-gen">Generate Reel Pack</button>' +
      '</div>' +
      '<div id="fs-r-out"></div>';

    function generate() {
      var topic = (stage.querySelector("#fs-r-topic").value || "smart AI productivity").trim();
      var lang = stage.querySelector("#fs-r-lang").value;
      var tone = stage.querySelector("#fs-r-tone").value;
      var dur = stage.querySelector("#fs-r-dur").value;
      savePreset("auto_reel", { topic: topic, lang: lang, tone: tone, dur: dur });

      var hooks, scenes, caption;
      var slugTag = topic.replace(/[^a-zA-Z0-9]+/g, "").slice(0, 18) || "AITools";
      var secs = dur === "15s" ? [3, 9, 15] : (dur === "60s" ? [3, 20, 45, 60] : [3, 14, 24, 30]);

      if (lang === "Hindi") {
        hooks = [
          "1. रुकिए! " + topic + " के बारे में 99% लोग ये सीक्रेट नहीं जानते।",
          "2. अगर आप आज भी पुराना तरीका यूज़ कर रहे हैं, तो " + topic + " तुरंत देख लें।",
          "3. सिर्फ " + dur + " में " + topic + " का पूरा मास्टर प्लान!"
        ];
        scenes = [
          "[0-" + secs[0] + "s | Hook - " + tone + "] VO: \"रुकिए! " + topic + " आपका घंटों का काम मिनटों में कर देगा।\" [Text Overlay: STOP SCROLLING]",
          "[" + secs[0] + "-" + secs[1] + "s | Core Point] VO: \"सबसे पहले स्टेप पर फोकस करें — सही टूल चुनें और स्मार्ट वर्कफ़्लो सेट करें।\"",
          "[" + secs[1] + "-" + secs[2] + "s | Proof / Demo] VO: \"रिज़ल्ट देखिए — बिल्कुल साफ़, तेज़ और 100% फ्री।\"",
          (secs[3] ? "[" + secs[2] + "-" + secs[3] + "s | CTA] VO: \"सेव कर लें ताकि भूलें नहीं, और अभी शेयर करें!\"" : "")
        ].filter(Boolean);
        caption = topic + " — पूरा स्टेप-बाय-स्टेप गाइड " + dur + " में! सेव और शेयर ज़रूर करें।\n#" + slugTag + " #HindiReels #TechIndia #KhatuUniversal #ShortsIndia";
      } else if (lang === "Hinglish") {
        hooks = [
          "1. Ruko bhai! " + topic + " ka yeh hack 99% log miss kar rahe hain.",
          "2. Stop scrolling — " + topic + " sirf " + dur + " mein game change kar dega!",
          "3. " + (tone === "Funny" ? "Mera dimaag phat gaya jab maine " : "Sach bolu toh ") + topic + " try kiya!"
        ];
        scenes = [
          "[0-" + secs[0] + "s | Hook - " + tone + "] VO: \"Bhai agar " + topic + " nahi pata, toh time waste ho raha hai!\" [Quick zoom-in + bass drop]",
          "[" + secs[0] + "-" + secs[1] + "s | Step 1] VO: \"Simple rule follow karo — smart setup karo aur manual kaam automate karo.\"",
          "[" + secs[1] + "-" + secs[2] + "s | Demo] VO: \"Look at that output — crystal clear, zero tension, 100% free.\"",
          (secs[3] ? "[" + secs[2] + "-" + secs[3] + "s | CTA] VO: \"Abhi Save karo aur comment mein 'SEND' likho!\"" : "")
        ].filter(Boolean);
        caption = topic + " (" + dur + " guide) — save this Reel before you forget!\n#" + slugTag + " #Hinglish #ReelsIndia #CreatorTools #KhatuUniversal";
      } else {
        hooks = [
          "1. Stop scrolling — 99% of people get " + topic + " completely wrong.",
          "2. Give me " + dur + " and I'll upgrade how you do " + topic + " forever.",
          "3. The smartest shortcut for " + topic + " (no paid tools needed)."
        ];
        scenes = [
          "[0-" + secs[0] + "s | Hook - " + tone + "] VO: \"Here is the fastest way to master " + topic + ".\" [Kinetic title pop]",
          "[" + secs[0] + "-" + secs[1] + "s | Value] VO: \"Focus on the single workflow that removes 80% of manual steps.\"",
          "[" + secs[1] + "-" + secs[2] + "s | Proof] VO: \"Notice how fast, clean, and repeatable the final output is.\"",
          (secs[3] ? "[" + secs[2] + "-" + secs[3] + "s | CTA] VO: \"Save this video for later and follow for daily upgrades!\"" : "")
        ].filter(Boolean);
        caption = "Master " + topic + " in just " + dur + ". Save this for your next project!\n#" + slugTag + " #YouTubeShorts #ReelsCreator #Productivity #KhatuUniversal";
      }

      var prompts = [
        "Scene 1 (0-" + secs[0] + "s): Vertical 9:16 cinematic shot, neon cyan rim light, expressive creator reacting to glowing screen about \"" + topic + "\", ultra-sharp 4K.",
        "Scene 2 (Mid): Dynamic overhead B-roll of sleek laptop UI showing fast workflow cards, smooth camera push-in, dark obsidian studio.",
        "Scene 3 (Outro): Crisp before-vs-after split frame, bold typography callout, teal & electric blue lens flare, 9:16 vertical."
      ];

      var out = stage.querySelector("#fs-r-out");
      out.innerHTML =
        '<div class="ku-fs-grid2">' +
          '<div class="ku-fs-card"><div class="ku-fs-card-head"><strong>3 Scroll-Stopping Hooks</strong><button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-r-h">Copy</button></div><pre id="fs-r-h" class="ku-fs-pre">' + esc(hooks.join("\n")) + '</pre></div>' +
          '<div class="ku-fs-card"><div class="ku-fs-card-head"><strong>SEO Caption &amp; Hashtags</strong><button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-r-c">Copy</button></div><pre id="fs-r-c" class="ku-fs-pre">' + esc(caption) + '</pre></div>' +
        '</div>' +
        '<div class="ku-fs-card"><div class="ku-fs-card-head"><strong>Scene-by-Scene Script (' + esc(dur) + ' · ' + esc(tone) + ')</strong><button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-r-s">Copy</button></div><pre id="fs-r-s" class="ku-fs-pre">' + esc(scenes.join("\n\n")) + '</pre></div>' +
        '<div class="ku-fs-card"><div class="ku-fs-card-head"><strong>AI Visual Prompts (9:16)</strong><button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-r-p">Copy</button></div><pre id="fs-r-p" class="ku-fs-pre">' + esc(prompts.join("\n")) + '</pre></div>' +
        '<div id="fs-r-vid-studio" style="margin-top:12px;"></div>';
      bindCopyButtons(out);
      var vMount = out.querySelector("#fs-r-vid-studio");
      if (vMount) {
        var doMount = function () {
          if (window.KUVideoStudio && typeof window.KUVideoStudio.mount === "function") {
            window.KUVideoStudio.mount(vMount, { title: topic, script: scenes.join("\n"), tone: tone, lang: lang, dur: dur });
          }
        };
        if (window.KUVideoStudio && window.KUVideoStudio.applyAiEditCommand) doMount();
        else {
          var vs = document.createElement("script");
          vs.src = "/core/videoStudioEngine.js?v=2";
          vs.onload = doMount;
          document.head.appendChild(vs);
        }
      }
    }
    stage.querySelector("#fs-r-gen").addEventListener("click", generate);
    generate();
  }

  /* ================= 3. KHATU AI SITE DOCTOR ================= */
  function renderSiteDoctor(stage) {
    stage.innerHTML =
      '<div class="ku-fs-btn-row" style="margin-top:0;margin-bottom:14px;">' +
        '<input id="fs-d-url" class="ku-fs-input" style="flex:1;min-width:200px;" placeholder="Enter ANY domain or URL (e.g. arunenterprisespryg.in, google.com)" value="https://www.khatuuniversal.in">' +
        '<button type="button" class="ku-fs-btn" id="fs-d-run">Run Live Audit</button>' +
      '</div>' +
      '<div id="fs-d-out"><small>Enter any public website URL to run a live SEO, Mobile, AEO/JSON-LD, Performance &amp; Security scorecard.</small></div>';

    function clsFor(n) { return n >= 80 ? "ku-fs-s-ok" : (n >= 55 ? "ku-fs-s-mid" : "ku-fs-s-bad"); }

    function parseHtmlAudit(urlStr, html, ms) {
      var getAttr = function (tagName, attrVal) {
        var r1 = new RegExp('<meta[^>]+' + tagName + '\\s*=\\s*["\']' + attrVal + '["\'][^>]+content\\s*=\\s*["\']([^"\']*)["\']', "i");
        var r2 = new RegExp('<meta[^>]+content\\s*=\\s*["\']([^"\']*)["\'][^>]+' + tagName + '\\s*=\\s*["\']' + attrVal + '["\']', "i");
        var m = html.match(r1) || html.match(r2);
        return m ? m[1].trim().slice(0, 220) : "";
      };
      var tm = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      var title = tm ? tm[1].replace(/\s+/g, " ").trim().slice(0, 140) : "";
      var desc = getAttr("name", "description");
      var ogTitle = getAttr("property", "og:title");
      var ogImage = getAttr("property", "og:image");
      var twitterCard = getAttr("name", "twitter:card");
      var canonical = /<link[^>]+rel\s*=\s*["']canonical["']/i.test(html);
      var viewport = /<meta[^>]+name\s*=\s*["']viewport["']/i.test(html);
      var hasH1 = /<h1[\s>]/i.test(html);
      var jsonLdCount = (html.match(/type\s*=\s*["']application\/ld\+json["']/gi) || []).length;
      var hasFaqSchema = /FAQPage/i.test(html);
      var isHttps = /^https:\/\//i.test(urlStr);
      var seo = (title ? 22 : 0) + (desc ? 22 : 0) + (ogTitle ? 14 : 0) + (ogImage ? 14 : 0) + (canonical ? 14 : 0) + (hasH1 ? 7 : 0) + (twitterCard ? 7 : 0);
      var aeo = (jsonLdCount > 0 ? 55 : 0) + (hasFaqSchema ? 25 : 0) + (desc ? 20 : 0);
      var mobile = viewport ? 85 : 25;
      var perf = ms < 800 ? 92 : (ms < 1800 ? 78 : 58);
      var sec = isHttps ? 50 : 10;
      return {
        ok: true,
        url: urlStr,
        status: 200,
        responseMs: ms,
        scores: { overall: Math.round((seo + aeo + mobile + perf + sec) / 5), seo: seo, aeo: aeo, mobile: mobile, performance: perf, security: sec },
        details: { title: title, desc: desc, ogTitle: !!ogTitle, ogImage: !!ogImage, canonical: canonical, viewport: viewport, hasH1: hasH1, jsonLdCount: jsonLdCount, hasFaqSchema: hasFaqSchema, sec: { https: isHttps, hsts: false, csp: false } },
        checks: [
          { label: "Page Title", ok: !!title, val: title || "Missing <title>" },
          { label: "Meta Description", ok: !!desc, val: desc ? desc.slice(0, 68) : "Missing meta description" },
          { label: "Open Graph Title", ok: !!ogTitle, val: ogTitle ? "Present" : "Missing og:title" },
          { label: "Open Graph Image", ok: !!ogImage, val: ogImage ? "Present" : "Missing og:image" },
          { label: "Canonical URL", ok: canonical, val: canonical ? "Configured" : "Missing rel=canonical" },
          { label: "Mobile Viewport", ok: viewport, val: viewport ? "Responsive" : "Missing viewport meta" },
          { label: "Main H1 Heading", ok: hasH1, val: hasH1 ? "Found" : "Missing <h1>" },
          { label: "JSON-LD Schema (AEO)", ok: jsonLdCount > 0, val: jsonLdCount > 0 ? jsonLdCount + " block(s)" : "Missing JSON-LD" },
          { label: "FAQ Schema", ok: hasFaqSchema, val: hasFaqSchema ? "Present" : "Missing FAQPage" },
          { label: "HTTPS Encryption", ok: isHttps, val: isHttps ? "Secure" : "Not HTTPS" }
        ],
        fallback: true,
        source: "Direct Public HTML Scan"
      };
    }

    async function fetchWithTimeout(url, opts, ms) {
      var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var tm = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
      try {
        var o = Object.assign({}, opts || {});
        if (ctrl) o.signal = ctrl.signal;
        return await fetch(url, o);
      } finally {
        if (tm) clearTimeout(tm);
      }
    }

    async function runAudit() {
      var raw = (stage.querySelector("#fs-d-url").value || "").trim();
      if (!raw) return;
      var normalized = /^https?:\/\//i.test(raw) ? raw : ("https://" + raw);
      var out = stage.querySelector("#fs-d-out");
      out.innerHTML = '<div class="ku-fs-loading">Auditing live headers, SEO meta, JSON-LD &amp; speed for ' + esc(normalized) + '...</div>';

      var data = null;
      var lastErrMsg = "";
      var api = typeof window.kuApiUrl === "function" ? window.kuApiUrl("/api/site-audit") : "/api/site-audit";

      // 1. Primary live backend auditor with automatic retry (handles Render cold-start wake-up)
      for (var attempt = 1; attempt <= 2; attempt++) {
        try {
          if (attempt === 2) out.innerHTML = '<div class="ku-fs-loading">Live auditor waking up — retrying (' + attempt + '/2)...</div>';
          var res = await fetchWithTimeout(api, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: normalized }),
          }, 15000);
          var j = null;
          try { j = await res.json(); } catch (_) {}
          if (res.ok && j && j.ok) { data = j; break; }
          if (j && j.error) lastErrMsg = j.error;
          if (res.status === 400) break; // Invalid URL — don't retry
        } catch (_) {
          lastErrMsg = "Network timeout while reaching live auditor.";
        }
        await new Promise(function (r) { setTimeout(r, 900); });
      }

      // 2. Fallback: CORS-safe public HTML fetch so ANY domain still gets audited even if Render sleeps
      if (!data || !data.ok) {
        try {
          out.innerHTML = '<div class="ku-fs-loading">Running backup HTML audit on ' + esc(normalized) + '...</div>';
          var t0 = Date.now();
          var pr = await fetchWithTimeout("https://api.allorigins.win/raw?url=" + encodeURIComponent(normalized), {}, 10000);
          if (pr.ok) {
            var html = await pr.text();
            if (html && /<html|<head|<title/i.test(html)) {
              data = parseHtmlAudit(normalized, html.slice(0, 220000), Date.now() - t0);
            }
          }
        } catch (_) {}
      }

      if (!data || !data.ok) {
        out.innerHTML =
          '<div class="ku-fs-card">' +
            '<strong style="color:#F87171 !important;">Could Not Audit This Domain Right Now</strong>' +
            '<p style="margin:6px 0 0;font-size:0.84rem;">' + esc(lastErrMsg || "Target site blocked automated checks or took too long to respond.") + ' Please double-check the URL (e.g. https://example.com) and tap Run Live Audit again.</p>' +
          '</div>';
        return;
      }

      var sc = data.scores;
      var det = data.details || {};
      var fixes = [];
      if (!det.title) fixes.push("Add a concise 50–60 char <title> tag with your primary keyword.");
      if (!det.desc) fixes.push("Add a clear 140–160 char <meta name=\"description\"> tag.");
      if (!det.ogTitle || !det.ogImage) fixes.push("Add absolute Open Graph og:title and og:image tags for WhatsApp/X previews.");
      if (!det.canonical) fixes.push("Add <link rel=\"canonical\"> to prevent duplicate URL indexing.");
      if (!det.viewport) fixes.push("Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"> for mobile.");
      if (!det.jsonLdCount) fixes.push("Add JSON-LD Schema (Organization, WebSite, FAQPage) for AI Answer Engines (AEO/GEO).");
      if (det.sec && !det.sec.https) fixes.push("Enable HTTPS/SSL redirect across the entire domain.");
      if (det.sec && !det.sec.hsts) fixes.push("Enable Strict-Transport-Security (HSTS) header.");
      if (det.sec && !det.sec.csp) fixes.push("Add a Content-Security-Policy (CSP) header.");
      var fixPrompt = fixes.length
        ? "Audit & fix my website (" + data.url + "). Resolve these issues cleanly:\n- " + fixes.join("\n- ")
        : "Great job! " + data.url + " passed core SEO, Mobile, AEO/JSON-LD, and Security checks. Optional upgrade: add WebP hero images and preconnect hints for sub-1s LCP.";

      var checksList = Array.isArray(data.checks) ? data.checks : [
        { label: "Page Title", ok: !!det.title, val: det.title || "Missing" },
        { label: "Meta Description", ok: !!det.desc, val: det.desc ? "Present" : "Missing" },
        { label: "Open Graph Tags", ok: !!(det.ogTitle && det.ogImage), val: det.ogTitle && det.ogImage ? "Present" : "Incomplete" },
        { label: "Mobile Viewport", ok: !!det.viewport, val: det.viewport ? "Responsive" : "Missing" },
        { label: "JSON-LD Schema", ok: !!det.jsonLdCount, val: det.jsonLdCount ? det.jsonLdCount + " block(s)" : "Missing" },
        { label: "Canonical Tag", ok: !!det.canonical, val: det.canonical ? "Present" : "Missing" }
      ];

      var checksHtml = checksList.map(function (c) {
        var badgeBg = c.ok ? "rgba(16,185,129,0.18)" : "rgba(248,113,113,0.18)";
        var badgeCol = c.ok ? "#34D399" : "#FCA5A5";
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:9px;background:rgba(15,23,42,0.65);border:1px solid rgba(148,163,184,0.16);font-size:0.78rem;">' +
          '<div><strong style="color:#F8FAFC !important;">' + esc(c.label) + '</strong> <small style="color:#94A3B8 !important;">· ' + esc(c.val) + '</small></div>' +
          '<span style="padding:2px 8px;border-radius:999px;font-weight:800;font-size:0.68rem;background:' + badgeBg + ';color:' + badgeCol + ' !important;">' + (c.ok ? "PASS" : "FIX") + '</span>' +
        '</div>';
      }).join("");

      out.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">' +
          '<small style="color:#99F6E4 !important;font-weight:700;">Audited: ' + esc(data.url) + ' · HTTP ' + esc(data.status) + (data.source ? ' · ' + esc(data.source) : ' · Live Header Scan') + '</small>' +
        '</div>' +
        '<div class="ku-fs-scores">' +
          '<div class="ku-fs-score"><strong class="' + clsFor(sc.overall) + '">' + sc.overall + '/100</strong><span>Overall Score</span></div>' +
          '<div class="ku-fs-score"><strong class="' + clsFor(sc.seo) + '">' + sc.seo + '</strong><span>SEO &amp; OG</span></div>' +
          '<div class="ku-fs-score"><strong class="' + clsFor(sc.aeo) + '">' + sc.aeo + '</strong><span>AEO / JSON-LD</span></div>' +
          '<div class="ku-fs-score"><strong class="' + clsFor(sc.mobile) + '">' + sc.mobile + '</strong><span>Mobile Ready</span></div>' +
          '<div class="ku-fs-score"><strong class="' + clsFor(sc.performance) + '">' + sc.performance + '</strong><span>Speed (' + esc(data.responseMs) + 'ms)</span></div>' +
          '<div class="ku-fs-score"><strong class="' + clsFor(sc.security) + '">' + sc.security + '</strong><span>Security Headers</span></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:6px;margin-bottom:12px;">' + checksHtml + '</div>' +
        '<div class="ku-fs-card">' +
          '<div class="ku-fs-card-head"><strong>One-Click Fix Prompt</strong>' +
            '<button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-d-fix">Copy Fix Prompt</button></div>' +
          '<pre id="fs-d-fix" class="ku-fs-pre">' + esc(fixPrompt) + '</pre>' +
        '</div>';
      bindCopyButtons(out);
    }
    stage.querySelector("#fs-d-run").addEventListener("click", runAudit);
    stage.querySelector("#fs-d-url").addEventListener("keydown", function (e) { if (e.key === "Enter") runAudit(); });
  }

  /* ================= 4. KHATU SMART WORKFLOW ROUTER ================= */
  function loadCatalog() {
    if (catalogPromise) return catalogPromise;
    catalogPromise = fetch("/data/catalog/search-index.json?v=1").then(function (r) { return r.json(); }).catch(function () { return []; });
    return catalogPromise;
  }
  function renderSmartRouter(stage) {
    var FEATURED = [
      { n: "AI Video Studio Lite", d: "Shot lists, hooks, captions & Reels/YouTube planning.", href: "/software/ai-video-studio-lite", k: "video reels youtube cartoon 3d script short", badges: ["Free", "Fast", "Creator"] },
      { n: "Script & Storyboard Generator", d: "Timed scenes, dialogues & Hindi/English storyboards.", href: "/software/script-storyboard-generator", k: "script storyboard hindi cartoon story video", badges: ["Free", "Best for Hindi"] },
      { n: "Image Background & Resizer", d: "Resize, compress & edit photos privately in browser.", href: "/services#img-resizer", k: "remove background photo image resize compress passport", badges: ["Free", "Fast"] },
      { n: "UPI Payment QR Builder", d: "Create scannable UPI QR codes locally.", href: "/services#upi-qr-builder", k: "upi qr payment paytm phonepe gpay", badges: ["Free", "Fast"] },
      { n: "Document & PDF Master", d: "Merge images, GST invoices & clean PDF reports.", href: "/software/document-pdf-master", k: "pdf invoice gst merge document report", badges: ["Free", "Offline"] },
      { n: "Voice-to-Text (Hindi & English)", d: "Instant hands-free browser dictation.", href: "/tools", k: "hindi voice text typing audio dictate", badges: ["Free", "Best for Hindi"] }
    ];
    stage.innerHTML =
      '<div class="ku-fs-btn-row" style="margin-top:0;">' +
        '<input id="fs-w-q" class="ku-fs-input" style="flex:1;min-width:200px;" placeholder="Describe your goal (e.g. Make a 3D Hindi cartoon, Remove background free, GST PDF)">' +
        '<button type="button" class="ku-fs-btn" id="fs-w-go">Find Best 3 Tools</button>' +
      '</div>' +
      '<div class="ku-fs-btn-row" style="margin-top:8px;">' +
        ["Make a 3D Hindi cartoon", "Remove background free", "GST invoice PDF", "UPI payment QR"].map(function (ex) {
          return '<button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-ex="' + esc(ex) + '">' + esc(ex) + '</button>';
        }).join("") +
      '</div>' +
      '<div id="fs-w-out" class="ku-fs-router-list"></div>';

    async function route() {
      var q = (stage.querySelector("#fs-w-q").value || "").trim().toLowerCase();
      var out = stage.querySelector("#fs-w-out");
      if (!q) {
        paintMatches(FEATURED.slice(0, 3), "Popular starting tools");
        return;
      }
      var toks = q.split(/\s+/).filter(function (w) { return w.length > 1; });
      var pool = FEATURED.slice();
      var catalog = await loadCatalog();
      if (Array.isArray(catalog)) {
        catalog.slice(0, 1200).forEach(function (it) {
          pool.push({
            n: it.n,
            d: it.d,
            href: "/services#" + it.s,
            k: String(it.k || "") + " " + String(it.n || "").toLowerCase(),
            badges: ["Free", "Fast"].concat(/hindi|india|upi|gst|bigha|ssc/i.test(it.n + " " + it.d) ? ["Best for Hindi"] : [])
          });
        });
      }
      var scored = pool.map(function (item) {
        var score = 0;
        toks.forEach(function (t) {
          if (item.n.toLowerCase().includes(t)) score += 6;
          if (item.k.includes(t)) score += 3;
        });
        if (/hindi|hinglish/.test(q) && item.badges.indexOf("Best for Hindi") >= 0) score += 4;
        return { item: item, score: score };
      }).sort(function (a, b) { return b.score - a.score; });

      var top = scored.slice(0, 3).map(function (x) { return x.item; });
      paintMatches(top, 'Top 3 matches for "' + q + '"');
    }
    function paintMatches(items, note) {
      var out = stage.querySelector("#fs-w-out");
      out.innerHTML = '<small>' + esc(note) + '</small>' + items.map(function (it) {
        return (
          '<div class="ku-fs-match">' +
            '<div>' +
              '<strong>' + esc(it.n) + '</strong>' +
              '<p style="margin:3px 0 0;font-size:0.82rem;">' + esc(it.d) + '</p>' +
              '<div class="ku-fs-badges">' + it.badges.slice(0, 3).map(function (b) { return '<span class="ku-fs-badge">' + esc(b) + '</span>'; }).join("") + '</div>' +
            '</div>' +
            '<a class="ku-fs-btn ku-fs-btn-sm" href="' + esc(it.href) + '">Launch →</a>' +
          '</div>'
        );
      }).join("");
    }
    stage.querySelector("#fs-w-go").addEventListener("click", route);
    stage.querySelector("#fs-w-q").addEventListener("keydown", function (e) { if (e.key === "Enter") route(); });
    stage.querySelectorAll("[data-fs-ex]").forEach(function (b) {
      b.addEventListener("click", function () {
        stage.querySelector("#fs-w-q").value = b.getAttribute("data-fs-ex");
        route();
      });
    });
    paintMatches(FEATURED.slice(0, 3), "Type any goal above or tap a quick prompt:");
  }

  /* ================= 5. KHATU ONE-CLICK BRAND KIT GENERATOR ================= */
  function renderBrandKit(stage) {
    var VIBES = {
      Futuristic: { colors: ["#0EA5E9", "#22D3EE", "#6366F1", "#0F172A"], fonts: "Space Grotesk + Inter" },
      Minimal:    { colors: ["#0F172A", "#475569", "#CBD5E1", "#F8FAFC"], fonts: "Plus Jakarta Sans + Inter" },
      Luxury:     { colors: ["#1C1917", "#D4AF37", "#92400E", "#FAF8F5"], fonts: "Playfair Display + Lato" },
      Playful:    { colors: ["#EC4899", "#F59E0B", "#10B981", "#3B82F6"], fonts: "Outfit + Nunito" }
    };
    var saved = loadPreset("brand_kit", { name: "Khatu Studio", industry: "AI & Digital Tools", vibe: "Futuristic" });
    stage.innerHTML =
      '<div class="ku-fs-form-grid3">' +
        '<div class="ku-fs-field"><label>Brand Name</label><input id="fs-k-name" class="ku-fs-input" value="' + esc(saved.name) + '"></div>' +
        '<div class="ku-fs-field"><label>Industry</label><input id="fs-k-ind" class="ku-fs-input" value="' + esc(saved.industry) + '"></div>' +
        '<div class="ku-fs-field"><label>Vibe</label><select id="fs-k-vibe" class="ku-fs-select">' +
          Object.keys(VIBES).map(function (v) { return '<option' + (v === saved.vibe ? " selected" : "") + ">" + v + "</option>"; }).join("") +
        '</select></div>' +
      '</div>' +
      '<div class="ku-fs-btn-row" style="margin-bottom:12px;">' +
        '<button type="button" class="ku-fs-btn" id="fs-k-gen">Generate Brand Kit</button>' +
        '<button type="button" class="ku-fs-btn ku-fs-btn-ghost" id="fs-k-json">Download JSON</button>' +
        '<button type="button" class="ku-fs-btn ku-fs-btn-ghost" id="fs-k-txt">Download TXT</button>' +
      '</div>' +
      '<div id="fs-k-out"></div>';

    var currentKit = null;
    function generate() {
      var name = (stage.querySelector("#fs-k-name").value || "Brand").trim();
      var ind = (stage.querySelector("#fs-k-ind").value || "Digital").trim();
      var vibe = stage.querySelector("#fs-k-vibe").value || "Futuristic";
      var spec = VIBES[vibe] || VIBES.Futuristic;
      savePreset("brand_kit", { name: name, industry: ind, vibe: vibe });

      var taglines = [
        name + " — Built for the future of " + ind + ".",
        "Simple, fast, unmistakably " + name + ".",
        "Where " + ind + " meets effortless craft."
      ];
      var bio = name + " | " + ind + " · " + vibe + " craft & daily ideas. DM or tap below to launch.";
      var logoPrompt = "Clean geometric vector logo mark for \"" + name + "\" (" + ind + "), " + vibe.toLowerCase() + " style, primary color " + spec.colors[0] + " and accent " + spec.colors[1] + ", flat background, no text clutter, 4K brand sheet.";
      currentKit = { brandName: name, industry: ind, vibe: vibe, palette: spec.colors, fonts: spec.fonts, taglines: taglines, instagramBio: bio, aiLogoPrompt: logoPrompt };

      var out = stage.querySelector("#fs-k-out");
      out.innerHTML =
        '<div class="ku-fs-card">' +
          '<div class="ku-fs-card-head"><strong>' + esc(name) + ' · ' + esc(vibe) + ' Palette (click to copy hex)</strong><small>Fonts: ' + esc(spec.fonts) + '</small></div>' +
          '<div class="ku-fs-swatches">' +
            spec.colors.map(function (c) {
              return '<button type="button" class="ku-fs-swatch" style="background:' + esc(c) + ';" data-fs-copy="" data-fs-val="' + esc(c) + '">' + esc(c) + '</button>';
            }).join("") +
          '</div>' +
        '</div>' +
        '<div class="ku-fs-grid2">' +
          '<div class="ku-fs-card"><div class="ku-fs-card-head"><strong>3 Taglines &amp; IG Bio</strong><button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-k-tag">Copy</button></div><pre id="fs-k-tag" class="ku-fs-pre">' + esc(taglines.map(function (t, i) { return (i + 1) + ". " + t; }).join("\n") + "\n\nIG Bio:\n" + bio) + '</pre></div>' +
          '<div class="ku-fs-card"><div class="ku-fs-card-head"><strong>AI Logo Prompt</strong><button type="button" class="ku-fs-btn ku-fs-btn-sm ku-fs-btn-ghost" data-fs-copy="fs-k-lp">Copy</button></div><pre id="fs-k-lp" class="ku-fs-pre">' + esc(logoPrompt) + '</pre></div>' +
        '</div>';
      bindCopyButtons(out);
    }
    stage.querySelector("#fs-k-gen").addEventListener("click", generate);
    stage.querySelector("#fs-k-json").addEventListener("click", function () {
      if (currentKit) downloadText(currentKit.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-brand-kit.json", JSON.stringify(currentKit, null, 2), "application/json");
    });
    stage.querySelector("#fs-k-txt").addEventListener("click", function () {
      if (!currentKit) return;
      var txt =
        "BRAND KIT: " + currentKit.brandName + " (" + currentKit.industry + " · " + currentKit.vibe + ")\n" +
        "Palette: " + currentKit.palette.join(", ") + "\n" +
        "Fonts: " + currentKit.fonts + "\n\nTaglines:\n- " + currentKit.taglines.join("\n- ") +
        "\n\nInstagram Bio:\n" + currentKit.instagramBio +
        "\n\nAI Logo Prompt:\n" + currentKit.aiLogoPrompt + "\n";
      downloadText(currentKit.brandName.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-brand-kit.txt", txt, "text/plain");
    });
    generate();
  }

  var RENDERERS = {
    build: renderBuildAI,
    reel: renderAutoReel,
    doctor: renderSiteDoctor,
    router: renderSmartRouter,
    brand: renderBrandKit
  };

  function mount(activeKey) {
    var root = document.getElementById("ku-flagship-suite");
    var stage = document.getElementById("ku-fs-stage");
    if (!root || !stage) return;
    var key = RENDERERS[activeKey] ? activeKey : "build";
    root.querySelectorAll(".ku-fs-tab").forEach(function (t) {
      var on = t.getAttribute("data-fs-tab") === key;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    RENDERERS[key](stage);
  }

  window.KUFlagshipSuite = { mount: mount };
  var initial = document.getElementById("ku-flagship-suite")?.getAttribute("data-fs-pending") || "build";
  mount(initial);
})();
