/* KHATU UNIVERSAL — Real Free In-Browser AI Video & Sound Studio (v2)
 * Renders REAL playable & downloadable .webm/.mp4 videos directly on HTML5 Canvas
 * WITH rich, topic-matched synthesized Web Audio soundtrack (beats, chords, melody,
 * scene-transition whoosh/chimes) + optional custom audio mix + live AI Voiceover
 * narration (Hindi/Hinglish/English) + built-in AI Prompt Editor right next to Download!
 * Zero servers, zero watermarks, zero API keys, zero code-file downloads.
 */
(function () {
  "use strict";

  var THEMES = {
    "Ocean Glow":    ["#0EA5E9", "#0284C7", "#14B8A6", "#FFFFFF"],
    "Royal Sunset":  ["#F97316", "#EC4899", "#7C3AED", "#FFFFFF"],
    "Emerald Pulse": ["#10B981", "#059669", "#0D9488", "#FFFFFF"],
    "Warm Gold":     ["#FEF3C7", "#F59E0B", "#B45309", "#1E293B"],
    "Neon Cyber":    ["#0F172A", "#2563EB", "#06B6D4", "#FFFFFF"],
    "Crimson Fire":  ["#7F1D1D", "#DC2626", "#F97316", "#FFFFFF"],
    "Winter Snow":   ["#E0F2FE", "#BAE6FD", "#38BDF8", "#0F172A"],
    "Clean Studio":  ["#EFF6FF", "#DBEAFE", "#2563EB", "#0F172A"]
  };

  var SOUND_MOODS = {
    "auto":       { label: "Auto-Match Topic", bpm: 112, scale: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25], bass: [130.81, 146.83, 164.81, 196.00], kick: true,  hat: true,  arp: true,  pad: "triangle", lead: "sine",     tex: "none",  desc: "Smart auto-match" },
    "energetic":  { label: "Energetic / Swag Beat", bpm: 128, scale: [220.00, 261.63, 293.66, 329.63, 392.00, 440.00], bass: [110.00, 87.31, 98.00, 130.81], kick: true,  hat: true,  arp: true,  pad: "sawtooth", lead: "square",   tex: "none",  desc: "Punchy bass & hi-hats" },
    "upbeat":     { label: "Upbeat Pop / Funny", bpm: 118, scale: [293.66, 329.63, 369.99, 440.00, 493.88, 587.33], bass: [146.83, 110.00, 123.47, 164.81], kick: true,  hat: true,  arp: true,  pad: "triangle", lead: "triangle", tex: "none",  desc: "Bright playful groove" },
    "emotional":  { label: "Emotional Piano & Strings", bpm: 78, scale: [261.63, 293.66, 311.13, 392.00, 415.30, 523.25], bass: [130.81, 103.83, 116.54, 98.00], kick: false, hat: false, arp: true,  pad: "sine",     lead: "sine",     tex: "warm",  desc: "Soft heartfelt chords" },
    "devotional": { label: "Devotional / Flute Ambient", bpm: 72, scale: [261.63, 277.18, 329.63, 349.23, 392.00, 415.30, 493.88], bass: [130.81, 130.81, 196.00, 130.81], kick: false, hat: false, arp: true,  pad: "sine",     lead: "sine",     tex: "tanpura", desc: "Peaceful spiritual drone" },
    "corporate":  { label: "Tech / Informative Pulse", bpm: 108, scale: [246.94, 293.66, 329.63, 369.99, 440.00, 493.88], bass: [123.47, 146.83, 110.00, 164.81], kick: true,  hat: true,  arp: true,  pad: "triangle", lead: "triangle", tex: "none",  desc: "Clean modern tech pulse" },
    "lofi":       { label: "Lo-Fi Study / Calm", bpm: 84, scale: [220.00, 246.94, 261.63, 329.63, 392.00, 440.00], bass: [110.00, 130.81, 146.83, 98.00], kick: true,  hat: false, arp: true,  pad: "sine",     lead: "triangle", tex: "rain",  desc: "Cozy rain & mellow keys" },
    "cinematic":  { label: "Cinematic / Epic Trailer", bpm: 96, scale: [196.00, 220.00, 233.08, 293.66, 311.13, 392.00], bass: [98.00, 77.78, 87.31, 65.41], kick: true,  hat: true,  arp: false, pad: "sawtooth", lead: "triangle", tex: "warm",  desc: "Deep dramatic risers" },
    "nature":     { label: "Nature / Ocean Breeze", bpm: 68, scale: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25], bass: [130.81, 164.81, 146.83, 196.00], kick: false, hat: false, arp: true,  pad: "sine",     lead: "sine",     tex: "rain",  desc: "Breeze & soft bells" },
    "silent":     { label: "Silent (No Music)", bpm: 0, scale: [], bass: [], kick: false, hat: false, arp: false, pad: "sine", lead: "sine", tex: "none", desc: "Video only" }
  };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function detectMoodKey(text, tone) {
    var blob = (String(text || "") + " " + String(tone || "")).toLowerCase();
    if (/\b(bhakti|devotional|temple|mandir|khatu|shyam|krishna|ram|shiva|mahadev|hanuman|aarti|bhajan|puja|prayer|spiritual|mantra|diwali)\b|भक्ति|आरती|भजन|खाटू|श्याम|मंदिर|पूजा/.test(blob)) return "devotional";
    if (/\b(sad|emotional|heart|love|miss|cry|pain|dil|pyaar|yaad)\b|motivat|inspir|माँ|दिल|प्यार|रोमांटिक|भावुक|प्रेरणा/.test(blob)) return "emotional";
    if (/\b(funny|comedy|meme|joke|prank|laugh|fun|mazak)\b|मज़ेदार|कॉमेडी|हँसी|जोक/.test(blob)) return "upbeat";
    if (/\b(swag|bold|gym|workout|fitness|car|bike|gaming|game|money|crypto|rich|boss|power|fire|attitude)\b|धांसू|जिम|गेम/.test(blob)) return "energetic";
    if (/\b(rain|nature|ocean|beach|mountain|travel|peace|relax|sleep|barish|pahad)\b|meditat|प्रकृति|बारिश|शांत|यात्रा/.test(blob)) return "nature";
    if (/\b(study|lofi|exam|focus|book|chill|night|coding)\b|पढ़ाई|स्टडी|एग्जाम/.test(blob)) return "lofi";
    if (/\b(trailer|movie|film|epic|cinema|horror|mystery|hero|action)\b|सिनेमा|फिल्म|ट्रेलर/.test(blob)) return "cinematic";
    if (/\b(tech|ai|business|news|fact|guide|how|tutorial|science|finance|gst|informative|learn)\b|बिज़नेस|टेक|जानकारी/.test(blob)) return "corporate";
    return "upbeat";
  }

  function detectVoiceLang(text, preferred) {
    if (preferred === "Hindi" || /[\u0900-\u097F]/.test(String(text || ""))) return "hi-IN";
    if (preferred === "Hinglish") return "en-IN";
    return "en-US";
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
    return lines.slice(0, 6);
  }

  function splitScenes(raw, title) {
    var cleaned = String(raw || "")
      .split(/\n+/)
      .map(function (l) {
        return l.replace(/\[[^\]]*\]/g, "").replace(/^VO:\s*/i, "").replace(/^\d+\.\s*/, "").replace(/"/g, "").trim();
      })
      .filter(function (l) { return l.length > 4; });
    if (cleaned.length >= 1) return cleaned.slice(0, 8);
    var t = String(title || "KHATU UNIVERSAL").trim();
    return [
      "Stop Scrolling! " + t,
      "Save hours daily with smart, free browser tools.",
      "Zero API keys. Instant results right on your phone.",
      "Follow & Save for more daily upgrades!"
    ];
  }

  function pickMime(wantAudio) {
    if (typeof MediaRecorder === "undefined") return "";
    var candidates = wantAudio
      ? [
          "video/webm;codecs=vp9,opus",
          "video/webm;codecs=vp8,opus",
          "video/mp4;codecs=avc1,mp4a.40.2",
          "video/webm;codecs=vp9",
          "video/webm;codecs=vp8",
          "video/webm",
          "video/mp4"
        ]
      : [
          "video/mp4;codecs=avc1",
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

  /* ---------------- Realistic Procedural Soundtrack Engine ---------------- */
  function createNoiseBuffer(audioCtx, sec) {
    var sr = audioCtx.sampleRate || 44100;
    var len = Math.max(1, Math.floor(sr * sec));
    var buf = audioCtx.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = (last + 0.04 * w) / 1.04;
      data[i] = w * 0.55 + last * 1.4;
    }
    return buf;
  }

  function scheduleSoundtrack(audioCtx, durationSec, opts, targetNode, customAudioBuf) {
    var activeMoodKey = opts.mood === "auto" ? detectMoodKey(opts.title + " " + opts.scenes.join(" "), opts.tone) : opts.mood;
    var mood = SOUND_MOODS[activeMoodKey] || SOUND_MOODS.upbeat;
    var volScale = Math.max(0, Math.min(1.6, Number(opts.volume != null ? opts.volume : 0.9)));
    var nodes = [];

    var comp = audioCtx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-16, audioCtx.currentTime);
    comp.ratio.setValueAtTime(4, audioCtx.currentTime);
    var master = audioCtx.createGain();
    master.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    master.gain.linearRampToValueAtTime(0.55 * volScale, audioCtx.currentTime + 0.25);
    if (durationSec > 1) {
      master.gain.setValueAtTime(0.55 * volScale, audioCtx.currentTime + durationSec - 0.35);
      master.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + durationSec + 0.05);
    }
    master.connect(comp);
    comp.connect(targetNode);
    var startT = audioCtx.currentTime + 0.04;

    // 1. Mix uploaded custom audio track if provided
    if (customAudioBuf) {
      try {
        var src = audioCtx.createBufferSource();
        src.buffer = customAudioBuf;
        src.loop = customAudioBuf.duration < durationSec;
        var cg = audioCtx.createGain();
        cg.gain.setValueAtTime(0.85, startT);
        src.connect(cg);
        cg.connect(master);
        src.start(startT);
        src.stop(startT + durationSec + 0.1);
        nodes.push(src);
      } catch (_) {}
    }

    if (activeMoodKey === "silent" || volScale <= 0.001) {
      return { moodKey: activeMoodKey, nodes: nodes, stop: function () { nodes.forEach(function (n) { try { n.stop(); } catch (_) {} }); } };
    }

    var beatSec = 60 / Math.max(60, mood.bpm || 100);
    var noiseBuf = createNoiseBuffer(audioCtx, 2.0);
    var sceneDur = durationSec / Math.max(1, opts.scenes.length);
    var bgGainMult = customAudioBuf ? 0.32 : 1.0;

    // 2. Warm chord pad & bass progression
    var barSec = beatSec * 4;
    var numBars = Math.ceil(durationSec / barSec);
    for (var b = 0; b < numBars; b++) {
      var bt = startT + b * barSec;
      var stopAt = Math.min(startT + durationSec + 0.1, bt + barSec + 0.15);
      var root = mood.bass[b % mood.bass.length] || 130.81;

      // Sub/bass note
      var bo = audioCtx.createOscillator();
      var bf = audioCtx.createBiquadFilter();
      var bg = audioCtx.createGain();
      bo.type = mood.pad === "sawtooth" ? "sawtooth" : "triangle";
      bo.frequency.setValueAtTime(root, bt);
      bf.type = "lowpass";
      bf.frequency.setValueAtTime(mood.kick ? 280 : 210, bt);
      bg.gain.setValueAtTime(0.0001, bt);
      bg.gain.linearRampToValueAtTime(0.28 * bgGainMult, bt + 0.08);
      bg.gain.exponentialRampToValueAtTime(0.11 * bgGainMult, Math.max(bt + 0.2, stopAt - 0.1));
      bg.gain.linearRampToValueAtTime(0.0001, stopAt);
      bo.connect(bf); bf.connect(bg); bg.connect(master);
      bo.start(bt); bo.stop(stopAt); nodes.push(bo);

      // Rich triad pad
      [1, 1.25, 1.5].forEach(function (ratio, ri) {
        var po = audioCtx.createOscillator();
        var pf = audioCtx.createBiquadFilter();
        var pg = audioCtx.createGain();
        po.type = mood.pad;
        po.frequency.setValueAtTime(root * 2 * ratio, bt);
        po.detune.setValueAtTime((ri - 1) * 7, bt);
        pf.type = "lowpass";
        pf.frequency.setValueAtTime(mood.pad === "sawtooth" ? 950 : 1200, bt);
        pg.gain.setValueAtTime(0.0001, bt);
        pg.gain.linearRampToValueAtTime(0.075 * bgGainMult, bt + 0.35);
        pg.gain.linearRampToValueAtTime(0.055 * bgGainMult, Math.max(bt + 0.4, stopAt - 0.3));
        pg.gain.linearRampToValueAtTime(0.0001, stopAt);
        po.connect(pf); pf.connect(pg); pg.connect(master);
        po.start(bt); po.stop(stopAt); nodes.push(po);
      });
    }

    // 3. Ambient texture (rain / ocean breeze / devotional tanpura)
    if (mood.tex === "rain" || mood.tex === "warm") {
      var ts = audioCtx.createBufferSource();
      ts.buffer = noiseBuf;
      ts.loop = true;
      var tf = audioCtx.createBiquadFilter();
      tf.type = "bandpass";
      tf.frequency.setValueAtTime(mood.tex === "rain" ? 1300 : 480, startT);
      tf.Q.setValueAtTime(0.7, startT);
      var tg = audioCtx.createGain();
      tg.gain.setValueAtTime((mood.tex === "rain" ? 0.09 : 0.04) * bgGainMult, startT);
      ts.connect(tf); tf.connect(tg); tg.connect(master);
      ts.start(startT); ts.stop(startT + durationSec + 0.1);
      nodes.push(ts);
    }
    if (mood.tex === "tanpura") {
      [130.81, 196.00, 261.63].forEach(function (f, ti) {
        var to = audioCtx.createOscillator();
        var tg = audioCtx.createGain();
        var tl = audioCtx.createBiquadFilter();
        to.type = "sawtooth";
        to.frequency.setValueAtTime(f, startT);
        tl.type = "lowpass";
        tl.frequency.setValueAtTime(520 + ti * 120, startT);
        tg.gain.setValueAtTime(0.045 * bgGainMult, startT);
        to.connect(tl); tl.connect(tg); tg.connect(master);
        to.start(startT); to.stop(startT + durationSec + 0.1);
        nodes.push(to);
      });
    }

    // 4. Drums & melodic arpeggio
    var totalBeats = Math.ceil(durationSec / beatSec);
    var pattern = [0, 2, 4, 3, 1, 3, 5, 4];
    for (var i = 0; i < totalBeats; i++) {
      var t = startT + i * beatSec;
      if (t >= startT + durationSec) break;

      // Kick drum on beats 0, 2 (and syncopated punch on energetic)
      if (mood.kick && (i % 2 === 0 || (activeMoodKey === "energetic" && i % 4 === 3))) {
        var ko = audioCtx.createOscillator();
        var kg = audioCtx.createGain();
        ko.type = "sine";
        ko.frequency.setValueAtTime(145, t);
        ko.frequency.exponentialRampToValueAtTime(42, t + 0.14);
        kg.gain.setValueAtTime(0.45 * bgGainMult, t);
        kg.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        ko.connect(kg); kg.connect(master);
        ko.start(t); ko.stop(t + 0.24); nodes.push(ko);
      }

      // Crisp hi-hat / shaker on off-beats
      if (mood.hat) {
        var ht = t + beatSec * 0.5;
        if (ht < startT + durationSec) {
          var hs = audioCtx.createBufferSource();
          hs.buffer = noiseBuf;
          var hf = audioCtx.createBiquadFilter();
          hf.type = "highpass";
          hf.frequency.setValueAtTime(6200, ht);
          var hg = audioCtx.createGain();
          hg.gain.setValueAtTime(0.08 * bgGainMult, ht);
          hg.gain.exponentialRampToValueAtTime(0.0001, ht + 0.055);
          hs.connect(hf); hf.connect(hg); hg.connect(master);
          hs.start(ht); hs.stop(ht + 0.07); nodes.push(hs);
        }
      }

      // Subtle snare/clap on beat 1, 3
      if (mood.kick && (i % 4 === 1 || i % 4 === 3)) {
        var ss = audioCtx.createBufferSource();
        ss.buffer = noiseBuf;
        var sf = audioCtx.createBiquadFilter();
        sf.type = "bandpass";
        sf.frequency.setValueAtTime(1800, t);
        sf.Q.setValueAtTime(1.1, t);
        var sg = audioCtx.createGain();
        sg.gain.setValueAtTime(0.14 * bgGainMult, t);
        sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        ss.connect(sf); sf.connect(sg); sg.connect(master);
        ss.start(t); ss.stop(t + 0.13); nodes.push(ss);
      }

      // Melodic pluck / flute note
      if (mood.arp && mood.scale.length) {
        var nf = mood.scale[pattern[i % pattern.length] % mood.scale.length];
        var mo = audioCtx.createOscillator();
        var mf = audioCtx.createBiquadFilter();
        var mg = audioCtx.createGain();
        mo.type = mood.lead;
        mo.frequency.setValueAtTime(nf, t);
        mf.type = "lowpass";
        mf.frequency.setValueAtTime(activeMoodKey === "energetic" ? 1800 : 2200, t);
        mg.gain.setValueAtTime(0.0001, t);
        mg.gain.linearRampToValueAtTime((activeMoodKey === "devotional" ? 0.12 : 0.095) * bgGainMult, t + (activeMoodKey === "devotional" ? 0.09 : 0.015));
        mg.gain.exponentialRampToValueAtTime(0.0001, t + beatSec * 0.85);
        mo.connect(mf); mf.connect(mg); mg.connect(master);
        mo.start(t); mo.stop(t + beatSec * 0.9); nodes.push(mo);
      }
    }

    // 5. Realistic Scene-Transition Whoosh + Sparkle Chime SFX at every scene cut!
    for (var s = 0; s < opts.scenes.length; s++) {
      var st = startT + s * sceneDur;
      if (st >= startT + durationSec) break;
      // Whoosh sweep
      var ws = audioCtx.createBufferSource();
      ws.buffer = noiseBuf;
      var wf = audioCtx.createBiquadFilter();
      wf.type = "bandpass";
      wf.frequency.setValueAtTime(280, st);
      wf.frequency.exponentialRampToValueAtTime(2600, st + 0.24);
      wf.Q.setValueAtTime(2.0, st);
      var wg = audioCtx.createGain();
      wg.gain.setValueAtTime(0.0001, st);
      wg.gain.linearRampToValueAtTime(0.22, st + 0.08);
      wg.gain.exponentialRampToValueAtTime(0.0001, st + 0.34);
      ws.connect(wf); wf.connect(wg); wg.connect(master);
      ws.start(st); ws.stop(st + 0.36); nodes.push(ws);

      // Chime ping
      var co = audioCtx.createOscillator();
      var cg2 = audioCtx.createGain();
      co.type = "sine";
      co.frequency.setValueAtTime(s === 0 ? 523.25 : 659.25, st);
      co.frequency.exponentialRampToValueAtTime(s === 0 ? 783.99 : 880, st + 0.16);
      cg2.gain.setValueAtTime(0.11, st);
      cg2.gain.exponentialRampToValueAtTime(0.0001, st + 0.38);
      co.connect(cg2); cg2.connect(master);
      co.start(st); co.stop(st + 0.4); nodes.push(co);
    }

    return {
      moodKey: activeMoodKey,
      nodes: nodes,
      stop: function () {
        nodes.forEach(function (n) { try { n.stop(); } catch (_) {} });
      }
    };
  }

  /* ---------------- Optional Live AI Voiceover (Hindi / Hinglish / English) ---------------- */
  function speakScene(text, langPref, enabled) {
    if (!enabled || typeof window.speechSynthesis === "undefined") return;
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(String(text || ""));
      var code = detectVoiceLang(text, langPref);
      utter.lang = code;
      utter.rate = code === "hi-IN" ? 1.0 : 1.05;
      utter.pitch = 1.0;
      var voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      var match = voices.find(function (v) { return (v.lang || "").toLowerCase().indexOf(code.toLowerCase().slice(0, 2)) === 0; });
      if (match) utter.voice = match;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  /* ---------------- Canvas Renderer with FX, Filters & Audio Bars ---------------- */
  function renderFrame(ctx, W, H, t, totalSec, opts, bgImg) {
    var pal = THEMES[opts.theme] || THEMES["Ocean Glow"];
    var isLightText = pal[3] === "#FFFFFF";
    var scenes = opts.scenes;
    var segDur = totalSec / Math.max(1, scenes.length);
    var idx = Math.min(scenes.length - 1, Math.floor(t / segDur));
    var localP = (t - idx * segDur) / Math.max(0.01, segDur);
    var fade = localP < 0.1 ? localP / 0.1 : (localP > 0.9 ? (1 - localP) / 0.1 : 1);
    var spd = Number(opts.speed || 1);

    ctx.save();
    if (opts.filter === "bw") ctx.filter = "grayscale(100%) contrast(1.12)";
    else if (opts.filter === "warm") ctx.filter = "sepia(24%) saturate(1.2)";
    else if (opts.filter === "cool") ctx.filter = "hue-rotate(12deg) saturate(1.12)";
    else if (opts.filter === "vintage") ctx.filter = "sepia(42%) contrast(1.05) brightness(0.96)";
    else if (opts.filter === "vivid") ctx.filter = "saturate(1.38) contrast(1.08)";
    else ctx.filter = "none";

    // Animated gradient backdrop
    var gx = Math.cos(t * 0.65 * spd) * W * 0.28;
    var gy = Math.sin(t * 0.55 * spd) * H * 0.28;
    var grad = ctx.createLinearGradient(gx, gy, W - gx, H - gy);
    grad.addColorStop(0, pal[0]);
    grad.addColorStop(0.52, pal[1]);
    grad.addColorStop(1, pal[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Optional uploaded image with smooth Ken Burns zoom
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      var scale = 1.04 + localP * 0.12;
      var iw = bgImg.naturalWidth, ih = bgImg.naturalHeight;
      var cover = Math.max(W / iw, H / ih) * scale;
      var dw = iw * cover, dh = ih * cover;
      ctx.globalAlpha = 0.44;
      ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.restore();
      ctx.fillStyle = isLightText ? "rgba(15,23,42,0.42)" : "rgba(255,255,255,0.46)";
      ctx.fillRect(0, 0, W, H);
    }

    // Visual FX layer
    var fx = opts.fx || "orbs";
    if (fx === "orbs") {
      for (var k = 0; k < 8; k++) {
        var ox = ((k * 173 + t * spd * (28 + k * 5)) % (W + 140)) - 70;
        var oy = ((k * 239 + Math.sin(t * spd + k) * 60) % (H + 140)) - 70;
        var orad = 24 + (k % 3) * 24;
        ctx.beginPath();
        ctx.arc(ox, oy, orad, 0, Math.PI * 2);
        ctx.fillStyle = isLightText ? "rgba(255,255,255,0.09)" : "rgba(37,99,235,0.08)";
        ctx.fill();
      }
    } else if (fx === "snow") {
      for (var sn = 0; sn < 42; sn++) {
        var sx = (sn * 89 + Math.sin(t * 1.4 + sn) * 26) % W;
        if (sx < 0) sx += W;
        var sy = (sn * 67 + t * spd * (42 + (sn % 5) * 14)) % H;
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + (sn % 3) * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = isLightText ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.9)";
        ctx.fill();
      }
    } else if (fx === "sparkles") {
      for (var sp = 0; sp < 26; sp++) {
        var px = (sp * 113 + Math.cos(t * 0.7 + sp) * 20) % W;
        var py = (sp * 149 + Math.sin(t * 0.9 + sp) * 20) % H;
        var alpha = 0.25 + 0.65 * Math.abs(Math.sin(t * 2.5 * spd + sp));
        var rad = 2 + 4 * Math.abs(Math.sin(t * 3 + sp));
        ctx.fillStyle = isLightText ? "rgba(254,240,138," + alpha + ")" : "rgba(245,158,11," + alpha + ")";
        ctx.fillRect(px - rad, py - 1, rad * 2, 2);
        ctx.fillRect(px - 1, py - rad, 2, rad * 2);
      }
    } else if (fx === "pulse") {
      var pr = Math.min(W, H) * (0.28 + 0.08 * Math.sin(t * 5 * spd));
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, pr, 0, Math.PI * 2);
      ctx.strokeStyle = isLightText ? "rgba(255,255,255,0.22)" : "rgba(37,99,235,0.18)";
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Scene cut flash
    if (localP < 0.08 && idx > 0) {
      ctx.fillStyle = "rgba(255,255,255," + ((0.08 - localP) * 3.5) + ")";
      ctx.fillRect(0, 0, W, H);
    }

    // Top scene badge
    if (opts.showBadge !== false) {
      ctx.save();
      ctx.globalAlpha = 0.94;
      var badgeText = "SCENE " + (idx + 1) + " / " + scenes.length;
      ctx.font = "800 " + Math.round(W * 0.036) + "px system-ui, -apple-system, sans-serif";
      var bw = ctx.measureText(badgeText).width + 34;
      var bh = Math.round(W * 0.075);
      var bx = (W - bw) / 2, by = H * 0.1;
      ctx.fillStyle = isLightText ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.12)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 999);
      else ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.fillStyle = pal[3];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, W / 2, by + bh / 2);
      ctx.restore();
    }

    // Main title kicker
    ctx.save();
    ctx.fillStyle = pal[3];
    ctx.globalAlpha = 0.88;
    ctx.font = "900 " + Math.round(W * 0.046 * (opts.textScale || 1)) + "px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(opts.title || "KHATU VIDEO").toUpperCase().slice(0, 28), W / 2, H * 0.23);
    ctx.restore();

    // Animated scene caption card
    if (opts.showCaptions !== false) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, fade));
      var slideY = (1 - Math.min(1, localP * 4.5)) * 28;
      var fontSize = Math.round(W * (H > W ? 0.068 : 0.048) * (opts.textScale || 1));
      ctx.font = "800 " + fontSize + "px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var lines = wrapLines(ctx, scenes[idx], W * 0.82);
      var lh = fontSize * 1.28;
      var startY = H * 0.49 - ((lines.length - 1) * lh) / 2 + slideY;
      var cardPadY = lh * 0.62;
      var cardH = lines.length * lh + cardPadY * 2;
      ctx.fillStyle = isLightText ? "rgba(15,23,42,0.34)" : "rgba(255,255,255,0.74)";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(W * 0.06, H * 0.49 - cardH / 2 + slideY, W * 0.88, cardH, 24);
      else ctx.rect(W * 0.06, H * 0.49 - cardH / 2 + slideY, W * 0.88, cardH);
      ctx.fill();
      ctx.fillStyle = pal[3];
      lines.forEach(function (ln, li) {
        ctx.fillText(ln, W / 2, startY + li * lh);
      });
      ctx.restore();
    }

    // Live audio-reactive visualizer bars (synced to soundtrack mood & beat!)
    if (opts.audio !== false && opts.mood !== "silent") {
      ctx.save();
      var bars = 18;
      var visW = W * 0.56;
      var visX = (W - visW) / 2;
      var visY = H * 0.815;
      var barW = visW / bars - 3;
      var activeMood = SOUND_MOODS[opts.mood === "auto" ? detectMoodKey(opts.title + " " + scenes.join(" "), opts.tone) : opts.mood] || SOUND_MOODS.upbeat;
      var freqMult = Math.max(1.8, (activeMood.bpm || 108) / 28);
      for (var bi = 0; bi < bars; bi++) {
        var amp = Math.abs(Math.sin(t * freqMult + bi * 0.72) * Math.cos(t * 2.1 - bi * 0.31));
        var bh2 = 5 + amp * Math.round(H * 0.055) * Math.min(1.25, opts.volume || 0.9);
        ctx.fillStyle = isLightText ? "rgba(255,255,255,0.68)" : "rgba(15,23,42,0.45)";
        ctx.fillRect(visX + bi * (barW + 3), visY - bh2, barW, bh2);
      }
      ctx.restore();
    }

    // Bottom progress bar + footer label
    if (opts.showProgress !== false) {
      ctx.save();
      var pBarW = W * 0.82;
      var pBarX = W * 0.09;
      var pBarY = H * 0.855;
      ctx.fillStyle = isLightText ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.16)";
      ctx.fillRect(pBarX, pBarY, pBarW, 6);
      ctx.fillStyle = pal[3];
      ctx.fillRect(pBarX, pBarY, pBarW * Math.min(1, t / totalSec), 6);
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha = 0.84;
    ctx.font = "700 " + Math.round(W * 0.032) + "px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = pal[3];
    ctx.fillText(opts.brand || "Made Free on khatuuniversal.in", W / 2, H * 0.91);
    ctx.restore();

    ctx.restore();
  }

  /* ---------------- Natural-Language AI Prompt Editor (Hindi / Hinglish / English) ---------------- */
  function applyAiEditCommand(prompt, state) {
    var p = String(prompt || "").trim();
    var low = p.toLowerCase();
    var next = Object.assign({}, state);
    var changes = [];

    if (!p) return { next: next, changes: ["Type an edit instruction first (e.g. 'golden theme, energetic music, 15s, big bold text')."] };

    // Theme changes
    if (/\b(gold|golden|luxury|royal gold)\b|सोने|गोल्ड|सुनहरा/.test(low)) { next.theme = "Warm Gold"; changes.push("Theme → Warm Gold"); }
    else if (/\b(sunset|pink|purple|orange)\b|शाम|पिंक|ऑरेंज/.test(low)) { next.theme = "Royal Sunset"; changes.push("Theme → Royal Sunset"); }
    else if (/\b(neon|cyber|dark|futuristic|cyberpunk)\b|नियोन|डार्क|साइबर/.test(low)) { next.theme = "Neon Cyber"; changes.push("Theme → Neon Cyber"); }
    else if (/\b(fire|red|crimson|angry|intense)\b|लाल|आग/.test(low)) { next.theme = "Crimson Fire"; changes.push("Theme → Crimson Fire"); }
    else if (/\b(green|emerald|nature theme)\b|हरा/.test(low)) { next.theme = "Emerald Pulse"; changes.push("Theme → Emerald Pulse"); }
    else if (/\b(snow|winter|ice|white)\b|सर्द|बर्फ|सफेद/.test(low)) { next.theme = "Winter Snow"; changes.push("Theme → Winter Snow"); }
    else if (/\b(clean|bright|light|simple)\b|साफ़|ब्राइट/.test(low)) { next.theme = "Clean Studio"; changes.push("Theme → Clean Studio"); }
    else if (/\b(ocean|blue|aqua|water)\b|नीला|समुद्र/.test(low)) { next.theme = "Ocean Glow"; changes.push("Theme → Ocean Glow"); }

    // Sound mood & volume
    if (/\b(mute|no music|no sound|silent)\b|चुप|साउंड बंद|म्यूट/.test(low)) { next.audio = false; next.mood = "silent"; changes.push("Audio → Muted"); }
    else {
      if (/\b(bhakti|devotional|flute|temple|bhajan|khatu|shyam|krishna|ram|aarti)\b|भक्ति|बांसुरी|भजन|आरती/.test(low)) { next.audio = true; next.mood = "devotional"; changes.push("Sound → Devotional Flute"); }
      else if (/\b(sad|emotional|piano|soft|calm|romantic)\b|दिल|इमोशनल|पियानो/.test(low)) { next.audio = true; next.mood = "emotional"; changes.push("Sound → Emotional Piano"); }
      else if (/\b(energetic|swag|gym|bass|trap|hard|loud beat|energy)\b|तेज़|एनर्जी|बेस/.test(low)) { next.audio = true; next.mood = "energetic"; changes.push("Sound → Energetic Beat"); }
      else if (/\b(funny|happy|upbeat|pop|cheerful)\b|मज़ेदार|खुश/.test(low)) { next.audio = true; next.mood = "upbeat"; changes.push("Sound → Upbeat Pop"); }
      else if (/\b(lofi|study|chill|rain)\b|बारिश|लोफाई|स्टडी/.test(low)) { next.audio = true; next.mood = "lofi"; changes.push("Sound → Lo-Fi Rain"); }
      else if (/\b(cinematic|epic|trailer|dramatic)\b|सिनेमा|ट्रेलर/.test(low)) { next.audio = true; next.mood = "cinematic"; changes.push("Sound → Cinematic Epic"); }
      else if (/\b(corporate|tech sound|informative|modern)\b|बिज़नेस/.test(low)) { next.audio = true; next.mood = "corporate"; changes.push("Sound → Corporate Pulse"); }
      else if (/\b(nature|ocean sound|breeze)\b|शांति|प्रकृति/.test(low)) { next.audio = true; next.mood = "nature"; changes.push("Sound → Nature Breeze"); }
    }
    if (/\b(loud|boost|zyada sound|volume up)\b|तेज़ आवाज|आवाज़ बढ़ा/.test(low)) { next.audio = true; next.volume = Math.min(1.5, Math.round(((next.volume || 0.9) + 0.35) * 100) / 100); changes.push("Volume → " + Math.round(next.volume * 100) + "%"); }
    if (/\b(quiet|lower volume|soft sound|volume down)\b|धीमा|कम आवाज/.test(low)) { next.volume = Math.max(0.25, Math.round(((next.volume || 0.9) - 0.3) * 100) / 100); changes.push("Volume → " + Math.round(next.volume * 100) + "%"); }

    // Voiceover toggle
    if (/voiceover on|enable voice|\bspeak\b|narrat|आवाज़ जोड़|वॉइसओवर चालू/.test(low)) { next.voiceover = true; changes.push("AI Voiceover → ON"); }
    if (/voiceover off|no voice|वॉइसओवर बंद/.test(low)) { next.voiceover = false; changes.push("AI Voiceover → OFF"); }

    // Duration & ratio
    var durM = low.match(/(\d{1,2})\s*(?:s|sec|second|सेकंड)\b/);
    if (durM) {
      var dVal = Math.max(4, Math.min(30, Number(durM[1])));
      next.dur = dVal;
      changes.push("Duration → " + dVal + "s");
    } else if (/\b(short|quick|fast)\b|तेज़|छोटा/.test(low)) {
      next.dur = 6; next.speed = 1.35; changes.push("Pace → Fast (6s, 1.35x)");
    } else if (/\bslow\b|लंबा|धीरे/.test(low)) {
      next.speed = 0.75; changes.push("Animation Speed → Slow (0.75x)");
    }
    if (/16:9|\byoutube\b|\blandscape\b|\bwide\b|यूट्यूब/.test(low)) { next.ratio = "16:9"; changes.push("Ratio → 16:9 YouTube"); }
    else if (/1:1|\bsquare\b|\bpost\b|स्क्वायर/.test(low)) { next.ratio = "1:1"; changes.push("Ratio → 1:1 Square"); }
    else if (/9:16|\breel\b|\bvertical\b|\bportrait\b|रील|शॉर्ट/.test(low)) { next.ratio = "9:16"; changes.push("Ratio → 9:16 Reels"); }

    // Text size / captions / progress
    if (/big text|large text|bada text|text bada|\bbold\b|फ़ॉन्ट बड़ा|बड़ा टेक्स्ट|अक्षर बड़े/.test(low)) { next.textScale = Math.min(1.4, Math.round(((next.textScale || 1) + 0.18) * 100) / 100); changes.push("Text Size → Larger (" + Math.round(next.textScale * 100) + "%)"); }
    if (/small text|chhota text|छोटा टेक्स्ट/.test(low)) { next.textScale = Math.max(0.75, Math.round(((next.textScale || 1) - 0.16) * 100) / 100); changes.push("Text Size → Smaller (" + Math.round(next.textScale * 100) + "%)"); }
    if (/hide caption|no caption|remove text|टेक्स्ट हटाओ/.test(low)) { next.showCaptions = false; changes.push("Captions → Hidden"); }
    if (/show caption|टेक्स्ट दिखाओ/.test(low)) { next.showCaptions = true; changes.push("Captions → Visible"); }

    // Effects & color filters
    if (/\b(sparkle|sparkles|glitter|star)\b|चमक|स्पार्कल/.test(low)) { next.fx = "sparkles"; changes.push("FX → Sparkles"); }
    else if (/snow fx|snowfall|falling snow|बर्फबारी|स्नो/.test(low)) { next.fx = "snow"; changes.push("FX → Snowfall"); }
    else if (/\b(pulse|beat ring|circle)\b|पल्स/.test(low)) { next.fx = "pulse"; changes.push("FX → Beat Pulse"); }
    else if (/no fx|clean bg|no effect/.test(low)) { next.fx = "none"; changes.push("FX → None"); }
    else if (/\b(orb|orbs|bubble)\b/.test(low)) { next.fx = "orbs"; changes.push("FX → Floating Orbs"); }

    if (/\b(b&w|black and white|bw|grayscale)\b|ब्लैक एंड व्हाइट/.test(low)) { next.filter = "bw"; changes.push("Filter → B&W"); }
    else if (/\b(vintage|retro|old film)\b|विंटेज|रेट्रो/.test(low)) { next.filter = "vintage"; changes.push("Filter → Vintage"); }
    else if (/warm filter|warm tone|गर्म टोन/.test(low)) { next.filter = "warm"; changes.push("Filter → Warm"); }
    else if (/cool filter|cold tone|कूल टोन/.test(low)) { next.filter = "cool"; changes.push("Filter → Cool"); }
    else if (/\b(vivid|vibrant|pop color)\b/.test(low)) { next.filter = "vivid"; changes.push("Filter → Vivid"); }

    // Title / Brand / Scene edits
    var titleM = p.match(/(?:title|heading|hook|टाइटल)\s*(?::|=|to|बदलकर)?\s*["“']?([^"”'\n,]{3,60})/i);
    if (titleM && !/^(bada|chhota|big|small|change)/i.test(titleM[1].trim())) {
      next.title = titleM[1].trim();
      changes.push("Title → \"" + next.title + "\"");
    }
    var brandM = p.match(/(?:brand|handle|watermark|tag)\s*(?::|=|to)\s*["“']?([^"”'\n,]{2,40})/i);
    if (brandM) {
      next.brand = brandM[1].trim();
      changes.push("Footer Label → \"" + next.brand + "\"");
    }
    var addM = p.match(/(?:add scene|scene add(?: karo)?|add line|नया सीन|सीन जोड़ो)\s*(?::|=)?\s*(.+)/i);
    if (addM && addM[1].trim()) {
      var curLines = String(next.script || "").split(/\n+/).filter(Boolean);
      curLines.push(addM[1].trim());
      next.script = curLines.slice(0, 8).join("\n");
      changes.push("Added Scene → \"" + addM[1].trim().slice(0, 42) + "\"");
    } else if (/add cta|cta scene/.test(low)) {
      var ctaLines = String(next.script || "").split(/\n+/).filter(Boolean);
      ctaLines.push("Follow, Like & Save for more daily updates!");
      next.script = ctaLines.slice(0, 8).join("\n");
      changes.push("Added CTA Scene");
    }
    if (/remove last scene|delete last scene|last scene hatao/.test(low)) {
      var rmLines = String(next.script || "").split(/\n+/).filter(Boolean);
      if (rmLines.length > 1) {
        rmLines.pop();
        next.script = rmLines.join("\n");
        changes.push("Removed last scene");
      }
    }

    // Fallback smart polish if command wasn't an exact keyword
    if (!changes.length) {
      var extra = p.replace(/^please\s+/i, "").trim();
      var sc = String(next.script || "").split(/\n+/).filter(Boolean);
      if (sc.length < 7 && extra.length > 3) {
        sc.push(extra);
        next.script = sc.join("\n");
        changes.push("Added your instruction as new Scene " + sc.length + " & refreshed soundtrack.");
      } else {
        next.filter = "vivid";
        changes.push("Applied vivid AI visual polish to your reel.");
      }
    }

    return { next: next, changes: changes };
  }

  /* ---------------- Mount Studio Anywhere ---------------- */
  function mountVideoGenerator(container, initial) {
    if (!container) return;
    var init = initial || {};
    var defaultTitle = init.title || "My AI Reel Video";
    var defaultScript = init.script ||
      "Stop Scrolling! Here is the smartest free AI trick.\nSave 2 hours daily with instant browser tools.\nZero API keys needed — works on any phone.\nSave & Share with your friends today!";
    var defaultMood = init.mood || "auto";
    var initDur = 10;
    if (init.dur) {
      var pd = parseInt(String(init.dur), 10);
      if (!isNaN(pd)) initDur = pd >= 30 ? 30 : (pd >= 15 ? 15 : 10);
    }

    var moodOptionsHtml = Object.keys(SOUND_MOODS).map(function (k) {
      return '<option value="' + esc(k) + '"' + (k === defaultMood ? " selected" : "") + '>' + esc(SOUND_MOODS[k].label) + '</option>';
    }).join("");

    container.innerHTML =
      '<div class="ku-vg-wrap">' +
        '<div class="ku-vg-head">' +
          '<div><strong>Free AI Video &amp; Sound Studio (Download + AI Edit)</strong>' +
          '<small>Creates real .webm/.mp4 videos with topic-matched music, beat/SFX transitions, live AI voiceover &amp; instant AI editing — zero API keys!</small></div>' +
          '<span class="ku-vg-pill">Sound + Voiceover + AI Edit</span>' +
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
                '<option value="10"' + (initDur === 10 ? " selected" : "") + '>10 sec</option>' +
                '<option value="15"' + (initDur === 15 ? " selected" : "") + '>15 sec</option>' +
                '<option value="30"' + (initDur === 30 ? " selected" : "") + '>30 sec</option>' +
              '</select></div>' +
              '<div><label class="ku-vg-lbl">Theme</label><select class="ku-vg-inp" data-vg="theme">' +
                Object.keys(THEMES).map(function (t) { return '<option value="' + esc(t) + '">' + esc(t) + '</option>'; }).join("") +
              '</select></div>' +
            '</div>' +
            '<div class="ku-vg-row3">' +
              '<div><label class="ku-vg-lbl">Sound / Music Mood</label><select class="ku-vg-inp" data-vg="mood">' + moodOptionsHtml + '</select></div>' +
              '<div><label class="ku-vg-lbl">Visual FX</label><select class="ku-vg-inp" data-vg="fx">' +
                '<option value="orbs">Floating Orbs</option>' +
                '<option value="sparkles">Golden Sparkles</option>' +
                '<option value="snow">Real Snowfall</option>' +
                '<option value="pulse">Beat Pulse</option>' +
                '<option value="none">Clean Minimal</option>' +
              '</select></div>' +
              '<div><label class="ku-vg-lbl">Color Filter</label><select class="ku-vg-inp" data-vg="filter">' +
                '<option value="none">Natural</option>' +
                '<option value="vivid">Vivid Pop</option>' +
                '<option value="warm">Warm Cinema</option>' +
                '<option value="cool">Cool Tech</option>' +
                '<option value="vintage">Vintage</option>' +
                '<option value="bw">Black &amp; White</option>' +
              '</select></div>' +
            '</div>' +
            '<div class="ku-vg-row2">' +
              '<div><label class="ku-vg-lbl">Background Photo (optional)</label><input class="ku-vg-inp" type="file" accept="image/*" data-vg="bg"></div>' +
              '<div><label class="ku-vg-lbl">Custom Voiceover / Song (optional MP3/WAV)</label><input class="ku-vg-inp" type="file" accept="audio/*" data-vg="customAudio"></div>' +
            '</div>' +
            '<div class="ku-vg-sound-bar">' +
              '<label class="ku-vg-check"><input type="checkbox" data-vg="audio" checked> Real Music + SFX in Video</label>' +
              '<label class="ku-vg-check"><input type="checkbox" data-vg="voiceover" checked> Live AI Voiceover</label>' +
              '<label class="ku-vg-vol">Vol <input type="range" min="0" max="150" value="95" data-vg="vol"> <span data-vg="volTxt">95%</span></label>' +
            '</div>' +
            '<div class="ku-vg-actions">' +
              '<button type="button" class="ku-vg-btn-primary" data-vg="render">Generate Real Video + Sound</button>' +
              '<button type="button" class="ku-vg-btn-soft" data-vg="preview">Preview with Sound</button>' +
              '<a class="ku-vg-btn-dl" data-vg="dl" style="display:none;" download="khatu-ai-video.webm">Download Video</a>' +
              '<button type="button" class="ku-vg-btn-edit" data-vg="editToggle">Edit with AI</button>' +
            '</div>' +
            '<div class="ku-vg-edit-panel" data-vg="editPanel" style="display:none;">' +
              '<div class="ku-vg-edit-head"><strong>AI Instant Reel Editor</strong><small>Write in Hindi, Hinglish, or English — updates video &amp; sound immediately!</small></div>' +
              '<div class="ku-vg-edit-row">' +
                '<input class="ku-vg-inp" data-vg="editInput" placeholder="e.g. Golden theme, energetic beat, big bold text, 15s, add scene Subscribe!">' +
                '<button type="button" class="ku-vg-btn-primary" data-vg="editApply">Apply AI Edit</button>' +
                '<button type="button" class="ku-vg-btn-soft" data-vg="editUndo" disabled>Undo</button>' +
              '</div>' +
              '<div class="ku-vg-chips" data-vg="chips">' +
                '<button type="button" class="ku-vg-chip" data-cmd="golden theme with sparkles">Golden + Sparkles</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="neon cyber theme energetic beat bass boost">Neon + Bass Beat</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="emotional piano music warm filter">Emotional Piano</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="devotional flute sound warm gold">Devotional Flute</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="lofi rain music snow fx">Lo-Fi + Snow</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="big bold text">Bigger Text</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="fast speed 6s">Fast 6s</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="16:9 youtube">16:9 YouTube</button>' +
                '<button type="button" class="ku-vg-chip" data-cmd="add cta scene">Add CTA</button>' +
              '</div>' +
              '<div class="ku-vg-edit-log" data-vg="editLog"></div>' +
            '</div>' +
            '<div class="ku-vg-progress" data-vg="progwrap" style="display:none;"><div class="ku-vg-bar" data-vg="bar"></div></div>' +
            '<div class="ku-vg-status" data-vg="status">Ready — soundtrack auto-matches your topic. Press Preview with Sound or Generate Real Video + Sound!</div>' +
          '</div>' +
          '<div class="ku-vg-stage">' +
            '<canvas data-vg="canvas" width="360" height="640"></canvas>' +
            '<video data-vg="video" controls playsinline style="display:none;max-width:100%;max-height:360px;border-radius:14px;"></video>' +
            '<div class="ku-vg-audio-badge" data-vg="audioBadge">Audio: Auto-Match Topic</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var $ = function (k) { return container.querySelector('[data-vg="' + k + '"]'); };
    var cvs = $("canvas"), ctx = cvs.getContext("2d");
    var vid = $("video"), dl = $("dl"), status = $("status"), bar = $("bar"), progWrap = $("progwrap");
    var editPanel = $("editPanel"), editInput = $("editInput"), editUndo = $("editUndo"), editLog = $("editLog"), audioBadge = $("audioBadge");

    var bgImg = null;
    var customAudioBuf = null;
    var lastUrl = null;
    var rafPreview = null;
    var activeAudioCtx = null;
    var activeTrack = null;
    var recording = false;
    var hasRenderedOnce = false;
    var undoStack = [];
    var extraState = {
      speed: 1,
      textScale: 1,
      showCaptions: true,
      showProgress: true,
      showBadge: true,
      brand: init.brand || "Made Free on khatuuniversal.in",
      tone: init.tone || "",
      lang: init.lang || "Hinglish"
    };

    function getDims(ratio) {
      var r = ratio || $("ratio").value;
      if (r === "16:9") return [640, 360];
      if (r === "1:1") return [480, 480];
      return [360, 640];
    }

    function readState() {
      var title = ($("title").value || "My Video").trim();
      var script = $("script").value || "";
      return {
        title: title,
        script: script,
        scenes: splitScenes(script, title),
        ratio: $("ratio").value,
        dur: Math.min(30, Math.max(4, Number($("dur").value) || 10)),
        theme: $("theme").value || "Ocean Glow",
        mood: $("mood").value || "auto",
        fx: $("fx").value || "orbs",
        filter: $("filter").value || "none",
        audio: $("audio").checked,
        voiceover: $("voiceover").checked,
        volume: Math.max(0, Math.min(1.5, Number($("vol").value || 95) / 100)),
        speed: extraState.speed,
        textScale: extraState.textScale,
        showCaptions: extraState.showCaptions,
        showProgress: extraState.showProgress,
        showBadge: extraState.showBadge,
        brand: extraState.brand,
        tone: extraState.tone,
        lang: extraState.lang
      };
    }

    function applyState(st) {
      $("title").value = st.title;
      $("script").value = st.script;
      $("ratio").value = st.ratio || "9:16";
      var durStr = String(st.dur || 10);
      if (!Array.from($("dur").options).some(function (o) { return o.value === durStr; })) {
        var opt = document.createElement("option");
        opt.value = durStr;
        opt.textContent = durStr + " sec";
        $("dur").appendChild(opt);
      }
      $("dur").value = durStr;
      if (THEMES[st.theme]) $("theme").value = st.theme;
      if (SOUND_MOODS[st.mood]) $("mood").value = st.mood;
      $("fx").value = st.fx || "orbs";
      $("filter").value = st.filter || "none";
      $("audio").checked = st.audio !== false;
      $("voiceover").checked = st.voiceover !== false;
      $("vol").value = Math.round((st.volume != null ? st.volume : 0.95) * 100);
      $("volTxt").textContent = $("vol").value + "%";
      extraState.speed = st.speed || 1;
      extraState.textScale = st.textScale || 1;
      extraState.showCaptions = st.showCaptions !== false;
      extraState.showProgress = st.showProgress !== false;
      extraState.showBadge = st.showBadge !== false;
      if (st.brand) extraState.brand = st.brand;
      syncStatic();
    }

    function stopMedia() {
      if (rafPreview) { cancelAnimationFrame(rafPreview); rafPreview = null; }
      if (activeTrack) { try { activeTrack.stop(); } catch (_) {} activeTrack = null; }
      if (activeAudioCtx) { try { activeAudioCtx.close(); } catch (_) {} activeAudioCtx = null; }
      if (typeof window.speechSynthesis !== "undefined") { try { window.speechSynthesis.cancel(); } catch (_) {} }
    }

    function syncStatic() {
      var st = readState();
      var d = getDims(st.ratio);
      cvs.width = d[0]; cvs.height = d[1];
      renderFrame(ctx, d[0], d[1], 1.2, st.dur, st, bgImg);
      var effMood = st.audio ? (st.mood === "auto" ? detectMoodKey(st.title + " " + st.scenes.join(" "), st.tone) : st.mood) : "silent";
      var info = SOUND_MOODS[effMood] || SOUND_MOODS.upbeat;
      audioBadge.textContent = st.audio
        ? ("Sound: " + info.label + (customAudioBuf ? " + Custom Audio" : "") + (st.voiceover ? " + Voiceover" : ""))
        : "Sound: Muted";
    }

    ["ratio", "theme", "mood", "fx", "filter", "title", "script", "dur", "audio", "voiceover"].forEach(function (k) {
      var node = $(k);
      if (!node) return;
      node.addEventListener(node.tagName === "INPUT" && (node.type === "text") || node.tagName === "TEXTAREA" ? "input" : "change", syncStatic);
    });
    $("vol").addEventListener("input", function () {
      $("volTxt").textContent = $("vol").value + "%";
      syncStatic();
    });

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

    $("customAudio").addEventListener("change", function (ev) {
      var f = ev.target.files && ev.target.files[0];
      if (!f) { customAudioBuf = null; syncStatic(); return; }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { status.textContent = "Browser cannot decode custom audio."; return; }
      status.textContent = "Loading custom audio file...";
      var rd = new FileReader();
      rd.onload = function (e) {
        try {
          var tmp = new AC();
          tmp.decodeAudioData(e.target.result.slice(0), function (buf) {
            customAudioBuf = buf;
            try { tmp.close(); } catch (_) {}
            syncStatic();
            status.textContent = "Custom audio ready (" + buf.duration.toFixed(1) + "s) — will mix directly into downloaded video!";
          }, function () {
            try { tmp.close(); } catch (_) {}
            status.textContent = "Could not decode that audio file. Try MP3 or WAV.";
          });
        } catch (_) {}
      };
      rd.readAsArrayBuffer(f);
    });

    // Live preview WITH audible soundtrack + optional AI Voiceover!
    $("preview").addEventListener("click", function () {
      if (recording) return;
      stopMedia();
      vid.style.display = "none";
      cvs.style.display = "block";
      var opts = readState();
      var d = getDims(opts.ratio); cvs.width = d[0]; cvs.height = d[1];

      if (opts.audio && (window.AudioContext || window.webkitAudioContext)) {
        try {
          activeAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
          if (activeAudioCtx.state === "suspended") activeAudioCtx.resume().catch(function () {});
          activeTrack = scheduleSoundtrack(activeAudioCtx, opts.dur, opts, activeAudioCtx.destination, customAudioBuf);
        } catch (_) {}
      }

      var t0 = performance.now();
      var lastDraw = 0;
      var lastSceneIdx = -1;
      var segDur = opts.dur / Math.max(1, opts.scenes.length);
      status.textContent = "Playing live preview with sound" + (opts.voiceover ? " & AI voiceover..." : "...");
      function step(now) {
        var elapsed = (now - t0) / 1000;
        var sIdx = Math.min(opts.scenes.length - 1, Math.floor(elapsed / segDur));
        if (sIdx !== lastSceneIdx && elapsed < opts.dur) {
          lastSceneIdx = sIdx;
          if (opts.voiceover) speakScene(opts.scenes[sIdx], opts.lang, true);
        }
        if (elapsed >= opts.dur) {
          renderFrame(ctx, d[0], d[1], opts.dur, opts.dur, opts, bgImg);
          stopMedia();
          status.textContent = "Preview finished! Click Generate Real Video + Sound to download, or Edit with AI to customize.";
          return;
        }
        if (now - lastDraw >= 32) {
          lastDraw = now;
          renderFrame(ctx, d[0], d[1], elapsed, opts.dur, opts, bgImg);
        }
        rafPreview = requestAnimationFrame(step);
      }
      rafPreview = requestAnimationFrame(step);
    });

    function runRender() {
      if (recording) return;
      stopMedia();
      if (!cvs.captureStream || typeof MediaRecorder === "undefined") {
        status.textContent = "Your browser does not support video recording. Please try Chrome or Edge.";
        return;
      }
      var opts = readState();
      var mime = pickMime(opts.audio);
      if (!mime) {
        status.textContent = "No supported video encoder found in this browser.";
        return;
      }
      var isMp4 = mime.indexOf("mp4") >= 0;
      var ext = isMp4 ? "mp4" : "webm";
      var d = getDims(opts.ratio); cvs.width = d[0]; cvs.height = d[1];
      var stream = cvs.captureStream(30);
      var audioCtx = null;
      var usedMood = "silent";
      if (opts.audio && (window.AudioContext || window.webkitAudioContext)) {
        try {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
          var dest = audioCtx.createMediaStreamDestination();
          var info = scheduleSoundtrack(audioCtx, opts.dur, opts, dest, customAudioBuf);
          usedMood = info.moodKey;
          dest.stream.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); });
        } catch (_) {}
      }

      var chunks = [];
      var rec;
      try {
        rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2500000, audioBitsPerSecond: 128000 });
      } catch (_) {
        try { rec = new MediaRecorder(stream, { mimeType: mime }); }
        catch (_2) { rec = new MediaRecorder(stream); }
      }
      rec.ondataavailable = function (e) { if (e.data && e.data.size > 0) chunks.push(e.data); };
      rec.onstop = function () {
        recording = false;
        hasRenderedOnce = true;
        $("render").disabled = false;
        $("render").textContent = "Generate Real Video + Sound";
        progWrap.style.display = "none";
        if (audioCtx) { try { audioCtx.close(); } catch (_) {} }
        var blob = new Blob(chunks, { type: mime || "video/webm" });
        if (lastUrl) URL.revokeObjectURL(lastUrl);
        lastUrl = URL.createObjectURL(blob);
        vid.src = lastUrl;
        vid.muted = false;
        vid.style.display = "block";
        cvs.style.display = "none";
        var fname = (opts.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 30) || "khatu-video") + "." + ext;
        dl.href = lastUrl;
        dl.download = fname;
        dl.textContent = "Download Video (." + ext.toUpperCase() + ")";
        dl.style.display = "inline-flex";
        var kb = Math.max(1, Math.round(blob.size / 1024));
        var soundLabel = usedMood !== "silent" ? (" + " + (SOUND_MOODS[usedMood] ? SOUND_MOODS[usedMood].label : "Sound")) : " (Muted)";
        status.textContent = "Ready! " + fname + " (" + kb + " KB" + soundLabel + ") — tap Download Video or Edit with AI!";
      };

      recording = true;
      $("render").disabled = true;
      $("render").textContent = "Rendering with Sound...";
      dl.style.display = "none";
      vid.style.display = "none";
      cvs.style.display = "block";
      progWrap.style.display = "block";
      bar.style.width = "0%";
      rec.start(100);
      var t0 = performance.now();
      var lastDraw = 0;
      var lastUi = 0;
      function frameLoop(now) {
        if (!recording) return;
        var elapsed = (now - t0) / 1000;
        if (now - lastUi >= 160 || elapsed >= opts.dur) {
          lastUi = now;
          var pct = Math.min(100, Math.round((elapsed / opts.dur) * 100));
          bar.style.width = pct + "%";
          status.textContent = "Rendering video + soundtrack... " + pct + "% (" + Math.min(opts.dur, elapsed).toFixed(1) + "s / " + opts.dur + "s)";
        }
        if (now - lastDraw >= 32 || elapsed >= opts.dur) {
          lastDraw = now;
          renderFrame(ctx, d[0], d[1], Math.min(opts.dur, elapsed), opts.dur, opts, bgImg);
        }
        if (elapsed >= opts.dur) {
          setTimeout(function () { try { rec.stop(); } catch (_) {} }, 180);
          return;
        }
        requestAnimationFrame(frameLoop);
      }
      requestAnimationFrame(frameLoop);
    }

    $("render").addEventListener("click", runRender);

    // Edit with AI toggle & instant edit handler
    $("editToggle").addEventListener("click", function () {
      var open = editPanel.style.display === "none";
      editPanel.style.display = open ? "block" : "none";
      if (open) editInput.focus();
    });

    function runAiEdit(cmdText) {
      var cur = readState();
      var res = applyAiEditCommand(cmdText, cur);
      undoStack.push(cur);
      if (undoStack.length > 15) undoStack.shift();
      editUndo.disabled = false;
      applyState(res.next);
      editLog.innerHTML = '<strong>AI Applied:</strong> ' + res.changes.map(esc).join(" · ");
      editInput.value = "";
      if (hasRenderedOnce && !recording) {
        status.textContent = "AI edit applied! Re-rendering your updated video with sound...";
        runRender();
      } else {
        status.textContent = "AI edit applied (" + res.changes.join(", ") + ") — press Preview with Sound or Generate Real Video + Sound!";
      }
    }

    $("editApply").addEventListener("click", function () { runAiEdit(editInput.value); });
    editInput.addEventListener("keydown", function (e) { if (e.key === "Enter") runAiEdit(editInput.value); });
    $("editUndo").addEventListener("click", function () {
      if (!undoStack.length) return;
      var prev = undoStack.pop();
      editUndo.disabled = !undoStack.length;
      applyState(prev);
      editLog.textContent = "Undid last AI edit.";
      status.textContent = "Reverted to previous version.";
    });
    container.querySelectorAll(".ku-vg-chip").forEach(function (chip) {
      chip.addEventListener("click", function () { runAiEdit(chip.getAttribute("data-cmd")); });
    });

    syncStatic();
    return stopMedia;
  }

  window.KUVideoStudio = {
    mount: mountVideoGenerator,
    splitScenes: splitScenes,
    detectMoodKey: detectMoodKey,
    applyAiEditCommand: applyAiEditCommand,
    moods: SOUND_MOODS,
    themes: THEMES
  };
})();
