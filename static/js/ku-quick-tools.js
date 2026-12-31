/* KHATU UNIVERSAL — Home Quick Tools Interactive Popup Modal (v1)
 * Opens every Home Quick Tool inside a crisp Bright Porcelain popup modal
 * instead of navigating away to a full separate page.
 */
(function () {
  "use strict";

  var SW_APPS = [
    { name: "AI Video Studio Lite", desc: "Script-to-scene storyboard, shot timing & video workflows.", href: "/software/ai-video-studio-lite", color: "#0EA5E9" },
    { name: "Script & Storyboard Generator", desc: "Hooks, dialogues, camera cues & structured video scripts.", href: "/software/script-storyboard-generator", color: "#7C3AED" },
    { name: "Legacy PC Booster", desc: "Bottleneck checks & lightweight cleanup optimization.", href: "/software/legacy-pc-booster", color: "#16A34A" },
    { name: "Document / PDF Master", desc: "Merge, format, convert & organize documents locally.", href: "/software/document-pdf-master", color: "#EF4444" },
    { name: "Audio / Voice Studio", desc: "Mic test, pure tone generator & voiceover script desk.", href: "/software/audio-voice-studio", color: "#F59E0B" },
    { name: "Code Assistant", desc: "Smart developer helper for snippets, debugging & refactoring.", href: "/software/code-assistant", color: "#2563EB" }
  ];

  var UNIVERSE_QUICK = [
    { label: "Quantum Circuit Lab", desc: "2-qubit gates, Bloch sphere & probabilities", href: "/universe#quantum-sim", color: "#0EA5E9" },
    { label: "DNA Helix & Mutation Lab", desc: "Interactive sequence diff & codon view", href: "/universe#dna-helix", color: "#10B981" },
    { label: "Exam Pace Calculator", desc: "Seconds per question & section splits", href: "/universe#pace-calc", color: "#7C3AED" },
    { label: "1,200+ Services Hub", desc: "12 categories of instant browser tools", href: "/services", color: "#2563EB" },
    { label: "Top 20 Free Tools", desc: "Most-used PDF, image, QR & creator utilities", href: "/tools", color: "#0D9488" },
    { label: "10L+ Pro Future Vault", desc: "Next-gen creator & enterprise directory", href: "/pro", color: "#D97706" }
  ];

  var TOOL_META = {
    "password": { title: "Password Generator", sub: "Generate strong random passwords locally in your browser.", fullHref: "/services#password-generator", fullLabel: "Open Full Tool" },
    "upi-qr": { title: "UPI QR Builder", sub: "Create an instant scannable UPI payment QR code.", fullHref: "/services#upi-qr-builder", fullLabel: "Open Full Tool" },
    "gst": { title: "GST Calculator", sub: "Instant inclusive & exclusive GST math with CGST/SGST split.", fullHref: "/services#gst-calculator", fullLabel: "Open Full Tool" },
    "image-resizer": { title: "Image Resizer & Compressor", sub: "Resize & convert JPG/PNG/WebP privately on your device.", fullHref: "/services#img-resizer", fullLabel: "Open Full Tool" },
    "word-counter": { title: "Word Counter", sub: "Live words, characters, sentences & reading time.", fullHref: "/services#word-char-counter", fullLabel: "Open Full Tool" },
    "age": { title: "Age Calculator", sub: "Exact age in years, months, days & next birthday.", fullHref: "/services#age-calculator", fullLabel: "Open Full Tool" },
    "software": { title: "Software Hub (Top 6)", sub: "Pick a flagship app to open instantly — zero API keys needed.", fullHref: "/software", fullLabel: "Open Software Hub" },
    "universe": { title: "3.3 Cr+ Free Tools", sub: "Quick jump into futuristic labs, calculators & hubs.", fullHref: "/universe", fullLabel: "Open Full Universe" }
  };

  var modal = null;
  var titleEl = null;
  var subEl = null;
  var bodyEl = null;
  var fullLink = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function copyText(text, btn) {
    var val = String(text || "");
    if (!val) return;
    function mark(ok) {
      if (btn) {
        var orig = btn.textContent;
        btn.textContent = ok ? "Copied!" : "Copy failed";
        setTimeout(function () { btn.textContent = orig; }, 1400);
      }
      if (typeof window.showToast === "function") window.showToast(ok ? "Copied!" : "Could not copy — select text manually.");
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = val;
        ta.style.cssText = "position:fixed;left:-9999px;opacity:0;";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        ta.remove();
        mark(ok);
      } catch (_) { mark(false); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(function () { mark(true); }).catch(fallback);
    } else {
      fallback();
    }
  }

  function ensureModal() {
    if (modal && modal.isConnected) return;
    modal = document.getElementById("ku-qt-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ku-qt-modal";
      modal.className = "ku-qt-modal hidden";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.innerHTML =
        '<div class="ku-qt-card">' +
          '<div class="ku-qt-modal-head">' +
            '<div><h3 id="ku-qt-title">Quick Tool</h3><p id="ku-qt-sub"></p></div>' +
            '<div class="ku-qt-head-actions">' +
              '<a id="ku-qt-full-link" href="/tools" class="ku-qt-full-btn">Open Full Tool →</a>' +
              '<button type="button" id="ku-qt-close" class="ku-qt-close" aria-label="Close popup">×</button>' +
            '</div>' +
          '</div>' +
          '<div id="ku-qt-body" class="ku-qt-body"></div>' +
        '</div>';
      document.body.appendChild(modal);
    }
    titleEl = document.getElementById("ku-qt-title");
    subEl = document.getElementById("ku-qt-sub");
    bodyEl = document.getElementById("ku-qt-body");
    fullLink = document.getElementById("ku-qt-full-link");

    document.getElementById("ku-qt-close")?.addEventListener("click", closeQuickTool);
    modal.addEventListener("click", function (ev) {
      if (ev.target === modal) closeQuickTool();
    });
  }

  function closeQuickTool() {
    if (!modal) return;
    modal.classList.add("hidden");
    document.body.classList.remove("ku-qt-open");
  }

  function renderPasswordTool() {
    bodyEl.innerHTML =
      '<div class="ku-qtp-out-row">' +
        '<input id="qt-pw-out" class="ku-qtp-input ku-qtp-mono" type="text" readonly>' +
        '<button type="button" id="qt-pw-copy" class="ku-qtp-btn-primary">Copy</button>' +
      '</div>' +
      '<div class="ku-qtp-row">' +
        '<label>Length: <strong id="qt-pw-len-val">16</strong></label>' +
        '<input id="qt-pw-len" type="range" min="6" max="40" value="16" style="flex:1;">' +
        '<span id="qt-pw-strength" class="ku-qtp-badge">Strong</span>' +
      '</div>' +
      '<div class="ku-qtp-checks">' +
        '<label><input type="checkbox" id="qt-pw-up" checked> Uppercase (A-Z)</label>' +
        '<label><input type="checkbox" id="qt-pw-lo" checked> Lowercase (a-z)</label>' +
        '<label><input type="checkbox" id="qt-pw-num" checked> Numbers (0-9)</label>' +
        '<label><input type="checkbox" id="qt-pw-sym" checked> Symbols (!@#$)</label>' +
      '</div>' +
      '<button type="button" id="qt-pw-gen" class="ku-qtp-btn-primary" style="width:100%;">Generate New Password</button>';

    var out = document.getElementById("qt-pw-out");
    var lenEl = document.getElementById("qt-pw-len");
    var lenVal = document.getElementById("qt-pw-len-val");
    var stEl = document.getElementById("qt-pw-strength");

    function generate() {
      var len = Number(lenEl.value) || 16;
      lenVal.textContent = String(len);
      var pool = "";
      if (document.getElementById("qt-pw-up").checked) pool += "ABCDEFGHJKLMNPQRSTUVWXYZ";
      if (document.getElementById("qt-pw-lo").checked) pool += "abcdefghijkmnopqrstuvwxyz";
      if (document.getElementById("qt-pw-num").checked) pool += "23456789";
      if (document.getElementById("qt-pw-sym").checked) pool += "!@#$%^&*_-+=";
      if (!pool) pool = "abcdefghijkmnopqrstuvwxyz23456789";
      var arr = new Uint32Array(len);
      if (window.crypto && window.crypto.getRandomValues) {
        window.crypto.getRandomValues(arr);
      } else {
        for (var i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 4294967295);
      }
      var res = "";
      for (var j = 0; j < len; j++) res += pool[arr[j] % pool.length];
      out.value = res;
      var sets = 0;
      if (document.getElementById("qt-pw-up").checked) sets++;
      if (document.getElementById("qt-pw-lo").checked) sets++;
      if (document.getElementById("qt-pw-num").checked) sets++;
      if (document.getElementById("qt-pw-sym").checked) sets++;
      var entropy = len * Math.log2(Math.max(2, pool.length));
      var strength = entropy >= 85 && sets >= 3 ? "Very Strong" : (entropy >= 60 && sets >= 2 ? "Strong" : (entropy >= 40 ? "Medium" : "Weak"));
      stEl.textContent = strength;
    }

    lenEl.addEventListener("input", generate);
    ["qt-pw-up", "qt-pw-lo", "qt-pw-num", "qt-pw-sym"].forEach(function (id) {
      document.getElementById(id).addEventListener("change", generate);
    });
    document.getElementById("qt-pw-gen").addEventListener("click", generate);
    document.getElementById("qt-pw-copy").addEventListener("click", function () {
      copyText(out.value, this);
    });
    generate();
  }

  function renderUpiQrTool() {
    bodyEl.innerHTML =
      '<div class="ku-qtp-grid2">' +
        '<div>' +
          '<label class="ku-qtp-lbl">UPI ID *</label>' +
          '<input id="qt-upi-id" class="ku-qtp-input" type="text" placeholder="yourname@upi" value="">' +
          '<label class="ku-qtp-lbl">Payee Name</label>' +
          '<input id="qt-upi-name" class="ku-qtp-input" type="text" placeholder="KHATU UNIVERSAL" value="KHATU UNIVERSAL">' +
          '<label class="ku-qtp-lbl">Amount (₹ optional)</label>' +
          '<input id="qt-upi-amt" class="ku-qtp-input" type="number" min="0" step="1" placeholder="e.g. 100">' +
          '<label class="ku-qtp-lbl">Note (optional)</label>' +
          '<input id="qt-upi-note" class="ku-qtp-input" type="text" placeholder="Payment note">' +
          '<button type="button" id="qt-upi-copy" class="ku-qtp-btn-soft" style="width:100%;margin-top:8px;">Copy UPI Link</button>' +
        '</div>' +
        '<div class="ku-qtp-qr-box">' +
          '<canvas id="qt-upi-canvas" width="220" height="220" style="border-radius:12px;background:#fff;max-width:100%;height:auto;"></canvas>' +
          '<img id="qt-upi-img" alt="UPI Payment QR Code" width="210" height="210" style="display:none;border-radius:12px;">' +
          '<small id="qt-upi-caption">Ready to scan with GPay, PhonePe, Paytm or BHIM</small>' +
        '</div>' +
      '</div>';

    var idEl = document.getElementById("qt-upi-id");
    var nmEl = document.getElementById("qt-upi-name");
    var amEl = document.getElementById("qt-upi-amt");
    var ntEl = document.getElementById("qt-upi-note");
    var cvsEl = document.getElementById("qt-upi-canvas");
    var imgEl = document.getElementById("qt-upi-img");
    var capEl = document.getElementById("qt-upi-caption");

    function buildLink() {
      var pa = idEl.value.trim() || "name@upi";
      var pn = nmEl.value.trim() || "KHATU UNIVERSAL";
      var url = "upi://pay?pa=" + encodeURIComponent(pa) + "&pn=" + encodeURIComponent(pn) + "&cu=INR";
      if (amEl.value && Number(amEl.value) > 0) url += "&am=" + encodeURIComponent(Number(amEl.value).toFixed(2));
      if (ntEl.value.trim()) url += "&tn=" + encodeURIComponent(ntEl.value.trim());
      return url;
    }

    function update() {
      var link = buildLink();
      var renderedLocal = false;
      if (typeof window.kuCreateQRMatrix === "function" && cvsEl) {
        try {
          var qr = window.kuCreateQRMatrix(link);
          var quiet = 3;
          var totalMods = qr.size + quiet * 2;
          var cell = Math.max(3, Math.floor(240 / totalMods));
          var px = cell * totalMods;
          cvsEl.width = px;
          cvsEl.height = px;
          var ctx = cvsEl.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, px, px);
          ctx.fillStyle = "#0f172a";
          for (var r = 0; r < qr.size; r++) {
            for (var c = 0; c < qr.size; c++) {
              if (qr.matrix[r][c] === 1) ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
            }
          }
          cvsEl.style.display = "block";
          imgEl.style.display = "none";
          renderedLocal = true;
        } catch (_) {}
      }
      if (!renderedLocal) {
        cvsEl.style.display = "none";
        imgEl.style.display = "block";
        imgEl.src = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=" + encodeURIComponent(link);
      }
      capEl.textContent = amEl.value && Number(amEl.value) > 0
        ? "₹" + Number(amEl.value).toFixed(2) + " → " + (idEl.value.trim() || "name@upi")
        : "Scan with GPay, PhonePe, Paytm or BHIM";
    }

    [idEl, nmEl, amEl, ntEl].forEach(function (el) { el.addEventListener("input", update); });
    imgEl.addEventListener("error", function () {
      capEl.textContent = "QR preview unavailable offline — tap Copy UPI Link.";
    });
    document.getElementById("qt-upi-copy").addEventListener("click", function () {
      copyText(buildLink(), this);
    });
    update();
  }

  function renderGstTool() {
    bodyEl.innerHTML =
      '<div class="ku-qtp-grid2">' +
        '<div>' +
          '<label class="ku-qtp-lbl">Amount (₹)</label>' +
          '<input id="qt-gst-amt" class="ku-qtp-input" type="number" min="0" value="1000">' +
          '<label class="ku-qtp-lbl">GST Rate (%)</label>' +
          '<div class="ku-qtp-pills" id="qt-gst-rates">' +
            [5, 12, 18, 28].map(function (r) {
              return '<button type="button" class="ku-qtp-pill' + (r === 18 ? " active" : "") + '" data-rate="' + r + '">' + r + '%</button>';
            }).join("") +
          '</div>' +
          '<label class="ku-qtp-lbl">Calculation Mode</label>' +
          '<div class="ku-qtp-pills" id="qt-gst-modes">' +
            '<button type="button" class="ku-qtp-pill active" data-mode="add">Add GST (Exclusive)</button>' +
            '<button type="button" class="ku-qtp-pill" data-mode="rem">Remove GST (Inclusive)</button>' +
          '</div>' +
        '</div>' +
        '<div class="ku-qtp-stats">' +
          '<div class="ku-qtp-stat"><span>Base Amount</span><strong id="qt-gst-base">₹1,000.00</strong></div>' +
          '<div class="ku-qtp-stat"><span>CGST (Half)</span><strong id="qt-gst-cgst">₹90.00</strong></div>' +
          '<div class="ku-qtp-stat"><span>SGST (Half)</span><strong id="qt-gst-sgst">₹90.00</strong></div>' +
          '<div class="ku-qtp-stat"><span>Total GST</span><strong id="qt-gst-tax">₹180.00</strong></div>' +
          '<div class="ku-qtp-stat total"><span>Final Total</span><strong id="qt-gst-tot">₹1,180.00</strong></div>' +
        '</div>' +
      '</div>';

    var rate = 18;
    var mode = "add";
    var amtEl = document.getElementById("qt-gst-amt");
    var fmt = function (n) { return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

    function calc() {
      var amt = Math.max(0, Number(amtEl.value) || 0);
      var base, tax, total;
      if (mode === "add") {
        base = amt;
        tax = base * (rate / 100);
        total = base + tax;
      } else {
        total = amt;
        base = total / (1 + rate / 100);
        tax = total - base;
      }
      document.getElementById("qt-gst-base").textContent = fmt(base);
      document.getElementById("qt-gst-cgst").textContent = fmt(tax / 2);
      document.getElementById("qt-gst-sgst").textContent = fmt(tax / 2);
      document.getElementById("qt-gst-tax").textContent = fmt(tax);
      document.getElementById("qt-gst-tot").textContent = fmt(total);
    }

    amtEl.addEventListener("input", calc);
    document.querySelectorAll("#qt-gst-rates [data-rate]").forEach(function (b) {
      b.addEventListener("click", function () {
        rate = Number(b.getAttribute("data-rate"));
        document.querySelectorAll("#qt-gst-rates .ku-qtp-pill").forEach(function (x) { x.classList.toggle("active", x === b); });
        calc();
      });
    });
    document.querySelectorAll("#qt-gst-modes [data-mode]").forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.getAttribute("data-mode");
        document.querySelectorAll("#qt-gst-modes .ku-qtp-pill").forEach(function (x) { x.classList.toggle("active", x === b); });
        calc();
      });
    });
    calc();
  }

  function renderImageResizerTool() {
    bodyEl.innerHTML =
      '<div class="ku-qtp-stack">' +
        '<input id="qt-img-file" class="ku-qtp-input" type="file" accept="image/jpeg,image/png,image/webp">' +
        '<div class="ku-qtp-grid3">' +
          '<div><label class="ku-qtp-lbl">Width (px)</label><input id="qt-img-w" class="ku-qtp-input" type="number" min="16" value="800"></div>' +
          '<div><label class="ku-qtp-lbl">Height (px)</label><input id="qt-img-h" class="ku-qtp-input" type="number" min="16" value="600"></div>' +
          '<div><label class="ku-qtp-lbl">Format</label><select id="qt-img-fmt" class="ku-qtp-input"><option value="image/jpeg">JPG</option><option value="image/webp">WEBP</option><option value="image/png">PNG</option></select></div>' +
        '</div>' +
        '<div class="ku-qtp-row">' +
          '<label>Quality: <strong id="qt-img-qv">82%</strong></label>' +
          '<input id="qt-img-q" type="range" min="10" max="100" value="82" style="flex:1;">' +
        '</div>' +
        '<div id="qt-img-info" class="ku-qtp-note">Upload any JPG, PNG, or WebP photo (100% processed locally).</div>' +
        '<button type="button" id="qt-img-dl" class="ku-qtp-btn-primary" disabled style="width:100%;">Resize &amp; Download Image</button>' +
      '</div>';

    var loadedImg = null;
    var ratio = 1;
    var origKB = 0;
    var fileEl = document.getElementById("qt-img-file");
    var wEl = document.getElementById("qt-img-w");
    var hEl = document.getElementById("qt-img-h");
    var fmtEl = document.getElementById("qt-img-fmt");
    var qEl = document.getElementById("qt-img-q");
    var qvEl = document.getElementById("qt-img-qv");
    var infoEl = document.getElementById("qt-img-info");
    var dlBtn = document.getElementById("qt-img-dl");

    qEl.addEventListener("input", function () { qvEl.textContent = qEl.value + "%"; });
    var updatingDim = false;
    wEl.addEventListener("input", function () {
      if (updatingDim || !loadedImg || ratio <= 0) return;
      updatingDim = true;
      var nw = Math.min(4096, Math.max(16, Number(wEl.value) || loadedImg.width));
      hEl.value = String(Math.min(4096, Math.max(16, Math.round(nw / ratio))));
      updatingDim = false;
    });
    hEl.addEventListener("input", function () {
      if (updatingDim || !loadedImg || ratio <= 0) return;
      updatingDim = true;
      var nh = Math.min(4096, Math.max(16, Number(hEl.value) || loadedImg.height));
      wEl.value = String(Math.min(4096, Math.max(16, Math.round(nh * ratio))));
      updatingDim = false;
    });
    fileEl.addEventListener("change", function () {
      var f = fileEl.files && fileEl.files[0];
      if (!f) return;
      origKB = Math.max(1, Math.round(f.size / 1024));
      var rd = new FileReader();
      rd.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          loadedImg = img;
          ratio = img.width / Math.max(1, img.height);
          wEl.value = String(img.width);
          hEl.value = String(img.height);
          infoEl.textContent = "Original: " + img.width + "×" + img.height + "px · " + origKB + " KB";
          dlBtn.disabled = false;
        };
        img.onerror = function () { infoEl.textContent = "Could not decode image — try JPG, PNG, or WebP."; };
        img.src = ev.target.result;
      };
      rd.readAsDataURL(f);
    });
    dlBtn.addEventListener("click", function () {
      if (!loadedImg) return;
      var w = Math.min(4096, Math.max(16, Number(wEl.value) || loadedImg.width));
      var h = Math.min(4096, Math.max(16, Number(hEl.value) || loadedImg.height));
      var c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d").drawImage(loadedImg, 0, 0, w, h);
      var mime = fmtEl.value;
      var ext = mime === "image/png" ? "png" : (mime === "image/webp" ? "webp" : "jpg");
      c.toBlob(function (blob) {
        if (!blob) return;
        var newKB = Math.max(1, Math.round(blob.size / 1024));
        infoEl.textContent = "Done! " + origKB + " KB → " + newKB + " KB (" + w + "×" + h + "px " + ext.toUpperCase() + ")";
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "khatu-resized." + ext;
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      }, mime, Number(qEl.value) / 100);
    });
  }

  function renderWordCounterTool() {
    bodyEl.innerHTML =
      '<textarea id="qt-wc-text" class="ku-qtp-input" rows="5" placeholder="Paste or type your text here..."></textarea>' +
      '<div class="ku-qtp-stats-grid">' +
        '<div class="ku-qtp-stat-box"><strong id="qt-wc-w">0</strong><span>Words</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-wc-c">0</strong><span>Characters</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-wc-ns">0</strong><span>No Spaces</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-wc-s">0</strong><span>Sentences</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-wc-rt">0s</strong><span>Read Time</span></div>' +
      '</div>' +
      '<div class="ku-qtp-row">' +
        '<button type="button" id="qt-wc-copy" class="ku-qtp-btn-primary">Copy Text</button>' +
        '<button type="button" id="qt-wc-clear" class="ku-qtp-btn-soft">Clear</button>' +
      '</div>';

    var ta = document.getElementById("qt-wc-text");
    function update() {
      var t = ta.value;
      var words = t.trim() ? t.trim().split(/\s+/).length : 0;
      var chars = t.length;
      var noSp = t.replace(/\s+/g, "").length;
      var sents = t.trim() ? (t.match(/[.!?]+(\s|$)/g) || []).length || 1 : 0;
      var secs = Math.round((words / 200) * 60);
      document.getElementById("qt-wc-w").textContent = String(words);
      document.getElementById("qt-wc-c").textContent = String(chars);
      document.getElementById("qt-wc-ns").textContent = String(noSp);
      document.getElementById("qt-wc-s").textContent = String(sents);
      document.getElementById("qt-wc-rt").textContent = secs >= 60 ? Math.round(secs / 60) + " min" : secs + "s";
    }
    ta.addEventListener("input", update);
    document.getElementById("qt-wc-copy").addEventListener("click", function () { copyText(ta.value, this); });
    document.getElementById("qt-wc-clear").addEventListener("click", function () { ta.value = ""; update(); ta.focus(); });
  }

  function renderAgeTool() {
    var today = new Date().toISOString().slice(0, 10);
    bodyEl.innerHTML =
      '<div class="ku-qtp-grid2">' +
        '<div><label class="ku-qtp-lbl">Date of Birth</label><input id="qt-age-dob" class="ku-qtp-input" type="date" value="2005-01-01"></div>' +
        '<div><label class="ku-qtp-lbl">Calculate As Of</label><input id="qt-age-ref" class="ku-qtp-input" type="date" value="' + today + '"></div>' +
      '</div>' +
      '<div class="ku-qtp-stats-grid" style="margin-top:12px;">' +
        '<div class="ku-qtp-stat-box"><strong id="qt-age-y">-</strong><span>Years</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-age-m">-</strong><span>Months</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-age-d">-</strong><span>Days</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-age-tot">-</strong><span>Total Days</span></div>' +
        '<div class="ku-qtp-stat-box"><strong id="qt-age-nb">-</strong><span>Next B&#39;day</span></div>' +
      '</div>';

    var dobEl = document.getElementById("qt-age-dob");
    var refEl = document.getElementById("qt-age-ref");
    function calc() {
      var dob = new Date(dobEl.value + "T00:00:00");
      var ref = new Date(refEl.value + "T00:00:00");
      if (isNaN(dob.getTime()) || isNaN(ref.getTime()) || dob > ref) {
        ["qt-age-y", "qt-age-m", "qt-age-d", "qt-age-tot", "qt-age-nb"].forEach(function (id) {
          document.getElementById(id).textContent = "-";
        });
        return;
      }
      var y = ref.getFullYear() - dob.getFullYear();
      var m = ref.getMonth() - dob.getMonth();
      var d = ref.getDate() - dob.getDate();
      if (d < 0) {
        m -= 1;
        d += new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
      }
      if (m < 0) {
        y -= 1;
        m += 12;
      }
      var totDays = Math.floor((ref.getTime() - dob.getTime()) / 86400000);
      function birthdayInYear(yr) {
        var bm = dob.getMonth(), bd = dob.getDate();
        if (bm === 1 && bd === 29) {
          var isLeap = (yr % 4 === 0 && yr % 100 !== 0) || (yr % 400 === 0);
          if (!isLeap) return new Date(yr, 1, 28);
        }
        return new Date(yr, bm, bd);
      }
      var nextBd = birthdayInYear(ref.getFullYear());
      if (nextBd < ref) nextBd = birthdayInYear(ref.getFullYear() + 1);
      var nbDays = Math.ceil((nextBd.getTime() - ref.getTime()) / 86400000);
      document.getElementById("qt-age-y").textContent = String(y);
      document.getElementById("qt-age-m").textContent = String(m);
      document.getElementById("qt-age-d").textContent = String(d);
      document.getElementById("qt-age-tot").textContent = totDays.toLocaleString("en-IN");
      document.getElementById("qt-age-nb").textContent = nbDays === 0 ? "Today!" : nbDays + "d";
    }
    dobEl.addEventListener("input", calc);
    dobEl.addEventListener("change", calc);
    refEl.addEventListener("input", calc);
    refEl.addEventListener("change", calc);
    calc();
  }

  function renderListTool(items) {
    bodyEl.innerHTML =
      '<div class="ku-qtp-list">' +
      items.map(function (it) {
        return (
          '<a class="ku-qtp-list-item" href="' + esc(it.href) + '">' +
            '<span class="ku-qtp-dot" style="background:' + esc(it.color) + ';"></span>' +
            '<div><strong>' + esc(it.name || it.label) + '</strong><span>' + esc(it.desc) + '</span></div>' +
            '<span class="ku-qtp-go">Open →</span>' +
          '</a>'
        );
      }).join("") +
      '</div>';
  }

  function openQuickTool(key) {
    ensureModal();
    var meta = TOOL_META[key];
    if (!meta) return;
    titleEl.textContent = meta.title;
    subEl.textContent = meta.sub;
    fullLink.href = meta.fullHref;
    fullLink.textContent = meta.fullLabel + " →";

    if (key === "password") renderPasswordTool();
    else if (key === "upi-qr") renderUpiQrTool();
    else if (key === "gst") renderGstTool();
    else if (key === "image-resizer") renderImageResizerTool();
    else if (key === "word-counter") renderWordCounterTool();
    else if (key === "age") renderAgeTool();
    else if (key === "software") renderListTool(SW_APPS);
    else if (key === "universe") renderListTool(UNIVERSE_QUICK);

    modal.classList.remove("hidden");
    document.body.classList.add("ku-qt-open");
  }

  function bind() {
    ensureModal();
    document.addEventListener("click", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest("[data-qt]") : null;
      if (!btn) return;
      ev.preventDefault();
      openQuickTool(btn.getAttribute("data-qt"));
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && modal && !modal.classList.contains("hidden")) {
        closeQuickTool();
      }
    });
  }

  window.openQuickTool = openQuickTool;
  window.closeQuickTool = closeQuickTool;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind, { once: true });
  } else {
    bind();
  }
})();
