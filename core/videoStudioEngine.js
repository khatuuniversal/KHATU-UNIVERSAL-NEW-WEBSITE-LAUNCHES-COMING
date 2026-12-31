/* KHATU UNIVERSAL — Real Free In-Browser AI Video Generator (v1)
 * Renders REAL playable & downloadable .webm/.mp4 videos directly on HTML5 Canvas
 * using canvas.captureStream(30) + MediaRecorder (+ optional Web Audio ambient music).
 * Zero servers, zero watermarks, zero API keys, zero code-file downloads!
 */
(function () {
  "use strict";

  var THEMES = {
    "Ocean Glow":    ["#0EA5E9", "#0284C7", "#14B8A6", "#FFFFFF"],
    "Royal Sunset":  ["#F97316", "#EC4899", "#7C3AED", "#FFFFFF"],
    "Emerald Pulse": ["#10B981", "#059669", "#0D9488", "#FFFFFF"],
    "Clean Studio":  ["#EFF6FF", "#DBEAFE", "#2563EB", "#0F172A"],
    "Warm Gold":     ["#FEF3C7", "#F59E0B", "#B45309", "#1E293B"]
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function wrapLines(ctx, text, maxW) {
    var words = String(text || "").split(/\s+/).filter(Boolean);
    var lines = [];
    var cur = "";
    words.forEach(function (w) {
      var test = cur ? cur + " " + w : w;
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);
    return lines.slice(0, 5);
  }

  function splitScenes(raw, title) {
    var cleaned = String(raw || "")
      .split(/\n+/)
      .map(function (l) { return l.replace(/\[[^\]]*\]/g, "").replace(/^VO:\s*/i, "").replace(/^\d+\.\s*/, "").replace(/"/g, "").trim(); })
      .filter(function (l) { return l.length > 6; });
    if (cleaned.length >= 2) return cleaned.slice(0, 5);
    var t = String(title || "KHATU UNIVERSAL").trim();
    return [
      "Stop Scrolling! " + t,
      "Save hours daily with smart, free browser tools.",
      "Zero API keys. Instant results right on your phone.",
      "Follow & Save for more daily upgrades!"
    ];
  }

  function pickMime() {
    if (typeof MediaRecorder === "undefined") return "";
    var candidates = [
      "video/mp4;codecs=avc1",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ];
    for (var i = 0; i < candidates.length; i++) {
      try {
        if (MediaRecorder.isTypeSupported(candidates[i])) return candidates[i];
      } catch (_) {}
    }
    return "";
  }

  function renderFrame(ctx, W, H, t, totalSec, opts, bgImg) {
    var pal = THEMES[opts.theme] || THEMES["Ocean Glow"];
    var isLightText = pal[3] === "#FFFFFF";
    var scenes = opts.scenes;
    var segDur = totalSec / Math.max(1, scenes.length);
    var idx = Math.min(scenes.length - 1, Math.floor(t / segDur));
    var localP = (t - idx * segDur) / Math.max(0.01, segDur);
    var fade = localP < 0.12 ? localP / 0.12 : (localP > 0.88 ? (1 - localP) / 0.12 : 1);

    // Animated gradient backdrop
    var gx = Math.cos(t * 0.6) * W * 0.25;
    var gy = Math.sin(t * 0.5) * H * 0.25;
    var grad = ctx.createLinearGradient(gx, gy, W - gx, H - gy);
    grad.addColorStop(0, pal[0]);
    grad.addColorStop(0.55, pal[1]);
    grad.addColorStop(1, pal[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Optional uploaded image with smooth Ken Burns zoom
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      var scale = 1.04 + localP * 0.1;
      var iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
      var cover = Math.max(W / iw, H / ih) * scale;
      var dw = iw * cover, dh = ih * cover;
      ctx.globalAlpha = 0.42;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.restore();
      ctx.fillStyle = isLightText ? "rgba(15,23,42,0.42)" : "rgba(255,255,255,0.48)";
      ctx.fillRect(0, 0, W, H);
    }

    // Soft floating geometric orbs
    ctx.save();
    for (var k = 0; k < 7; k++) {
      var ox = ((k * 173 + t * (28 + k * 5)) % (W + 140)) - 70;
      var oy = ((k * 239 + Math.sin(t + k) * 60) % (H + 140)) - 70;
      var orad = 28 + (k % 3) * 26;
      ctx.beginPath();
      ctx.arc(ox, oy, orad, 0, Math.PI * 2);
      ctx.fillStyle = isLightText ? "rgba(255,255,255,0.09)" : "rgba(37,99,235,0.08)";
      ctx.fill();
    }
    ctx.restore();

    // Top brand badge
    ctx.save();
    ctx.globalAlpha = 0.92;
    var badgeText = "SCENE " + (idx + 1) + " / " + scenes.length;
    ctx.font = "700 " + Math.round(W * 0.036) + "px system-ui, -apple-system, sans-serif";
    var bw = ctx.measureText(badgeText).width + 34;
    var bh = Math.round(W * 0.075);
    var bx = (W - bw) / 2, by = H * 0.11;
    ctx.fillStyle = isLightText ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.1)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 999);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill();
    ctx.fillStyle = pal[3];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, W / 2, by + bh / 2);
    ctx.restore();

    // Main title kicker
    ctx.save();
    ctx.fillStyle = pal[3];
    ctx.globalAlpha = 0.85;
    ctx.font = "800 " + Math.round(W * 0.045) + "px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(opts.title || "KHATU VIDEO").toUpperCase().slice(0, 28), W / 2, H * 0.24);
    ctx.restore();

    // Animated scene caption card
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade));
    var slideY = (1 - Math.min(1, localP * 4)) * 28;
    var fontSize = Math.round(W * (H > W ? 0.068 : 0.048));
    ctx.font = "800 " + fontSize + "px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var lines = wrapLines(ctx, scenes[idx], W * 0.82);
    var lh = fontSize * 1.28;
    var startY = H * 0.5 - ((lines.length - 1) * lh) / 2 + slideY;
    var cardPadY = lh * 0.65;
    var cardH = lines.length * lh + cardPadY * 2;
    ctx.fillStyle = isLightText ? "rgba(15,23,42,0.28)" : "rgba(255,255,255,0.68)";
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(W * 0.06, H * 0.5 - cardH / 2 + slideY, W * 0.88, cardH, 24);
    else ctx.rect(W * 0.06, H * 0.5 - cardH / 2 + slideY, W * 0.88, cardH);
    ctx.fill();
    ctx.fillStyle = pal[3];
    lines.forEach(function (ln, li) {
      ctx.fillText(ln, W / 2, startY + li * lh);
    });
    ctx.restore();

    // Bottom progress bar + watermark-free footer label
    ctx.save();
    var pBarW = W * 0.82;
    var pBarX = W * 0.09;
    var pBarY = H * 0.85;
    ctx.fillStyle = isLightText ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.16)";
    ctx.fillRect(pBarX, pBarY, pBarW, 6);
    ctx.fillStyle = pal[3];
    ctx.fillRect(pBarX, pBarY, pBarW * Math.min(1, t / totalSec), 6);
    ctx.globalAlpha = 0.82;
    ctx.font = "700 " + Math.round(W * 0.032) + "px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(opts.brand || "Made Free on khatuuniversal.in", W / 2, H * 0.905);
    ctx.restore();
  }

  function createAmbientTrack(audioCtx, durationSec) {
    try {
      var dest = audioCtx.createMediaStreamDestination();
      var master = audioCtx.createGain();
      master.gain.setValueAtTime(0.06, audioCtx.currentTime);
      master.connect(dest);
      var freqs = [220, 277.18, 329.63, 440];
      freqs.forEach(function (f, i) {
        var osc = audioCtx.createOscillator();
        var g = audioCtx.createGain();
        osc.type = i % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(f, audioCtx.currentTime);
        g.gain.setValueAtTime(0.25 / freqs.length, audioCtx.currentTime);
        osc.connect(g);
        g.connect(master);
        osc.start();
        osc.stop(audioCtx.currentTime + durationSec + 0.1);
      });
      return dest.stream;
    } catch (_) {
      return null;
    }
  }

  function mountVideoGenerator(container, initial) {
    if (!container) return;
    var init = initial || {};
    var defaultTitle = init.title || "My AI Reel Video";
    var defaultScript = init.script ||
      "Stop Scrolling! Here is the smartest free AI trick.\nSave 2 hours daily with instant browser tools.\nZero API keys needed — works on any phone.\nSave & Share with your friends today!";

    container.innerHTML =
      '<div class="ku-vg-wrap">' +
        '<div class="ku-vg-head">' +
          '<div><strong>Free AI Video Generator (Real Video Download)</strong>' +
          '<small>Creates a real playable &amp; downloadable .webm/.mp4 video right in your browser — no code files, no watermarks!</small></div>' +
          '<span class="ku-vg-pill">100% Free · Live Canvas Render</span>' +
        '</div>' +
        '<div class="ku-vg-grid">' +
          '<div class="ku-vg-controls">' +
            '<label class="ku-vg-lbl">Video Title / Hook</label>' +
            '<input class="ku-vg-inp" data-vg="title" value="' + esc(defaultTitle) + '" placeholder="e.g. 3 Free AI Tools for Students">' +
            '<label class="ku-vg-lbl">Scenes / Captions (one scene per line)</label>' +
            '<textarea class="ku-vg-inp" data-vg="script" rows="4" placeholder="Line 1 = Scene 1&#10;Line 2 = Scene 2&#10;Line 3 = Scene 3">' + esc(defaultScript) + '</textarea>' +
            '<div class="ku-vg-row3">' +
              '<div><label class="ku-vg-lbl">Format</label><select class="ku-vg-inp" data-vg="ratio">' +
                '<option value="9:16">9:16 Reels/Shorts</option>' +
                '<option value="16:9">16:9 YouTube</option>' +
                '<option value="1:1">1:1 Square</option>' +
              '</select></div>' +
              '<div><label class="ku-vg-lbl">Duration</label><select class="ku-vg-inp" data-vg="dur">' +
                '<option value="6">6 sec (Fast)</option>' +
                '<option value="10" selected>10 sec</option>' +
                '<option value="15">15 sec</option>' +
                '<option value="30">30 sec</option>' +
              '</select></div>' +
              '<div><label class="ku-vg-lbl">Theme</label><select class="ku-vg-inp" data-vg="theme">' +
                Object.keys(THEMES).map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join("") +
              '</select></div>' +
            '</div>' +
            '<div class="ku-vg-row2">' +
              '<div><label class="ku-vg-lbl">Background Photo (optional)</label><input class="ku-vg-inp" type="file" accept="image/*" data-vg="bg"></div>' +
              '<label class="ku-vg-check"><input type="checkbox" data-vg="audio" checked> Include soft background music</label>' +
            '</div>' +
            '<div class="ku-vg-actions">' +
              '<button type="button" class="ku-vg-btn-primary" data-vg="render">Generate Real Video</button>' +
              '<button type="button" class="ku-vg-btn-soft" data-vg="preview">Preview Animation</button>' +
              '<a class="ku-vg-btn-dl" data-vg="dl" style="display:none;" download="khatu-ai-video.webm">Download Video</a>' +
            '</div>' +
            '<div class="ku-vg-progress" data-vg="progwrap" style="display:none;"><div class="ku-vg-bar" data-vg="bar"></div></div>' +
            '<div class="ku-vg-status" data-vg="status">Ready — press Preview or Generate Real Video.</div>' +
          '</div>' +
          '<div class="ku-vg-stage">' +
            '<canvas data-vg="canvas" width="360" height="640"></canvas>' +
            '<video data-vg="video" controls playsinline style="display:none;max-width:100%;max-height:360px;border-radius:14px;"></video>' +
          '</div>' +
        '</div>' +
      '</div>';

    var $ = function (k) { return container.querySelector('[data-vg="' + k + '"]'); };
    var cvs = $("canvas"), ctx = cvs.getContext("2d");
    var vid = $("video"), dl = $("dl"), status = $("status"), bar = $("bar"), progWrap = $("progwrap");
    var bgImg = null;
    var lastUrl = null;
    var rafPreview = null;
    var recording = false;

    function getDims() {
      var r = $("ratio").value;
      if (r === "16:9") return [640, 360];
      if (r === "1:1") return [480, 480];
      return [360, 640];
    }
    function getOpts() {
      var title = ($("title").value || "My Video").trim();
      return {
        title: title,
        scenes: splitScenes($("script").value, title),
        dur: Math.min(30, Math.max(4, Number($("dur").value) || 10)),
        theme: $("theme").value || "Ocean Glow",
        brand: init.brand || "Made Free on khatuuniversal.in"
      };
    }
    function syncStatic() {
      var d = getDims();
      cvs.width = d[0]; cvs.height = d[1];
      renderFrame(ctx, d[0], d[1], 1.2, getOpts().dur, getOpts(), bgImg);
    }

    $("ratio").addEventListener("change", syncStatic);
    $("theme").addEventListener("change", syncStatic);
    $("title").addEventListener("input", syncStatic);
    $("script").addEventListener("input", syncStatic);
    $("bg").addEventListener("change", function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) { bgImg = null; syncStatic(); return; }
      var rd = new FileReader();
      rd.onload = function (e) {
        var img = new Image();
        img.onload = function () { bgImg = img; syncStatic(); };
        img.src = e.target.result;
      };
      rd.readAsDataURL(f);
    });

    $("preview").addEventListener("click", function () {
      if (recording) return;
      if (rafPreview) { cancelAnimationFrame(rafPreview); rafPreview = null; }
      vid.style.display = "none";
      cvs.style.display = "block";
      var d = getDims(); cvs.width = d[0]; cvs.height = d[1];
      var opts = getOpts();
      var t0 = performance.now();
      status.textContent = "Playing live preview...";
      function step(now) {
        var elapsed = (now - t0) / 1000;
        if (elapsed >= opts.dur) {
          renderFrame(ctx, d[0], d[1], opts.dur, opts.dur, opts, bgImg);
          status.textContent = "Preview finished! Click Generate Real Video to download.";
          rafPreview = null;
          return;
        }
        renderFrame(ctx, d[0], d[1], elapsed, opts.dur, opts, bgImg);
        rafPreview = requestAnimationFrame(step);
      }
      rafPreview = requestAnimationFrame(step);
    });

    $("render").addEventListener("click", function () {
      if (recording) return;
      if (rafPreview) { cancelAnimationFrame(rafPreview); rafPreview = null; }
      if (!cvs.captureStream || typeof MediaRecorder === "undefined") {
        status.textContent = "Your browser does not support video recording. Please try Chrome or Edge.";
        return;
      }
      var mime = pickMime();
      if (!mime) {
        status.textContent = "No supported video encoder found in this browser.";
        return;
      }
      var isMp4 = mime.indexOf("mp4") >= 0;
      var ext = isMp4 ? "mp4" : "webm";
      var d = getDims(); cvs.width = d[0]; cvs.height = d[1];
      var opts = getOpts();
      var stream = cvs.captureStream(30);
      var audioCtx = null;
      if ($("audio").checked && (window.AudioContext || window.webkitAudioContext)) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          var aStream = createAmbientTrack(audioCtx, opts.dur);
          if (aStream) aStream.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
        } catch (_) {}
      }

      var chunks = [];
      var rec;
      try { rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2500000 }); }
      catch (_) { rec = new MediaRecorder(stream); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      rec.onstop = function () {
        recording = false;
        $("render").disabled = false;
        $("render").textContent = "Generate Real Video";
        progWrap.style.display = "none";
        if (audioCtx) { try { audioCtx.close(); } catch (_) {} }
        var blob = new Blob(chunks, { type: mime || "video/webm" });
        if (lastUrl) URL.revokeObjectURL(lastUrl);
        lastUrl = URL.createObjectURL(blob);
        vid.src = lastUrl;
        vid.style.display = "block";
        cvs.style.display = "none";
        var fname = (opts.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30) || "khatu-video") + "." + ext;
        dl.href = lastUrl;
        dl.download = fname;
        dl.textContent = "Download Video (." + ext.toUpperCase() + ")";
        dl.style.display = "inline-flex";
        var kb = Math.max(1, Math.round(blob.size / 1024));
        status.textContent = "Video ready! " + fname + " (" + kb + " KB) — play preview or tap Download Video.";
      };

      recording = true;
      $("render").disabled = true;
      $("render").textContent = "Rendering...";
      dl.style.display = "none";
      vid.style.display = "none";
      cvs.style.display = "block";
      progWrap.style.display = "block";
      bar.style.width = "0%";
      rec.start(100);
      var t0 = performance.now();
      function frameLoop(now) {
        var elapsed = (now - t0) / 1000;
        var pct = Math.min(100, Math.round((elapsed / opts.dur) * 100));
        bar.style.width = pct + "%";
        status.textContent = "Rendering video... " + pct + "% (" + Math.min(opts.dur, elapsed).toFixed(1) + "s / " + opts.dur + "s)";
        renderFrame(ctx, d[0], d[1], Math.min(opts.dur, elapsed), opts.dur, opts, bgImg);
        if (elapsed >= opts.dur) {
          setTimeout(function () { try { rec.stop(); } catch (_) {} }, 120);
          return;
        }
        requestAnimationFrame(frameLoop);
      }
      requestAnimationFrame(frameLoop);
    });

    syncStatic();
  }

  window.KUVideoStudio = { mount: mountVideoGenerator, splitScenes: splitScenes };
})();
