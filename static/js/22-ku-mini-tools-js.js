(function(){
  const MAX_HISTORY = 40;
  let lastImgBlob = null;
  let lastImgName = "resized-image.jpg";
  let lastImgMetaText = "";
  let origImg = null;
  let origFileSize = 0;

  // Reuse existing authenticated session cleanly (no duplicate auth UI)
  function getAcct(){
    try {
      if(typeof window.getKuAccountKey === "function"){
        const k = String(window.getKuAccountKey() || "guest").trim();
        return k || "guest";
      }
    } catch(e){}
    return "guest";
  }
  function isLoggedIn(){
    const a = getAcct();
    return Boolean(a && a.toLowerCase() !== "guest");
  }
  function histKey(){ return "ku_mini_tools_history_" + getAcct(); }
  function notesKey(){ return "ku_mini_notes_" + getAcct(); }

  function readLocal(k, fallback){
    try {
      const raw = localStorage.getItem(k);
      if(!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null ? fallback : parsed;
    } catch(e){ return fallback; }
  }
  function writeAndSync(k, val){
    const s = JSON.stringify(val);
    try { localStorage.setItem(k, s); } catch(e){}
    try {
      if(typeof window.kuSyncWorkspaceKey === "function" && isLoggedIn()){
        window.kuSyncWorkspaceKey(k, s);
      }
    } catch(e){}
  }

  function showGuestPrompt(){
    const el = document.getElementById("ku-mt-guest-note");
    if(el) el.classList.add("show");
  }
  function hideGuestPrompt(){
    const el = document.getElementById("ku-mt-guest-note");
    if(el) el.classList.remove("show");
  }
  function cleanStr(s, maxLen){
    return String(s || "").replace(/[\x00-\x1f\x7f]/g, " ").trim().slice(0, maxLen || 200);
  }
  function fmtBytes(b){
    if(b < 1024) return b + " B";
    if(b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
    return (b / (1024 * 1024)).toFixed(2) + " MB";
  }

  function getHistory(){
    if(!isLoggedIn()) return [];
    const list = readLocal(histKey(), []);
    return Array.isArray(list) ? list : [];
  }
  function saveHistoryRecord(toolType, title, summary){
    if(!isLoggedIn()){
      showGuestPrompt();
      return false;
    }
    hideGuestPrompt();
    const list = getHistory();
    const rec = {
      id: "mt_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
      toolType: cleanStr(toolType, 32),
      title: cleanStr(title, 90),
      summary: cleanStr(summary, 240),
      createdAt: new Date().toISOString()
    };
    list.unshift(rec);
    writeAndSync(histKey(), list.slice(0, MAX_HISTORY));
    renderHistory();
    return true;
  }
  function deleteHistoryRecord(id){
    if(!isLoggedIn()) return;
    const next = getHistory().filter(function(r){ return r && r.id !== id; });
    writeAndSync(histKey(), next);
    renderHistory();
  }

  // XSS-safe rendering using strictly textContent
  function renderHistory(){
    const list = getHistory();
    const cnt = document.getElementById("ku-mt-hist-count");
    if(cnt) cnt.textContent = String(list.length);
    const wrap = document.getElementById("ku-mt-hist-list");
    if(!wrap) return;
    wrap.textContent = "";
    if(!isLoggedIn()){
      const msg = document.createElement("p");
      msg.className = "ku-mt-meta";
      msg.textContent = "Sign in on the main website to view, copy, or delete your saved tool history.";
      wrap.appendChild(msg);
      return;
    }
    if(!list.length){
      const empty = document.createElement("p");
      empty.className = "ku-mt-meta";
      empty.textContent = "No saved history yet. Use any tool and click Save to History.";
      wrap.appendChild(empty);
      return;
    }
    list.forEach(function(rec){
      const card = document.createElement("div");
      card.className = "ku-mt-hist-item";

      const top = document.createElement("div");
      top.className = "ku-mt-hist-top";
      const badge = document.createElement("span");
      badge.className = "ku-mt-hist-badge";
      badge.textContent = rec.toolType || "TOOL";
      const time = document.createElement("span");
      time.className = "ku-mt-hist-time";
      try { time.textContent = new Date(rec.createdAt).toLocaleString(); }
      catch(e){ time.textContent = ""; }
      top.appendChild(badge);
      top.appendChild(time);

      const title = document.createElement("div");
      title.className = "ku-mt-hist-title";
      title.textContent = rec.title || "Saved item";

      const summary = document.createElement("div");
      summary.className = "ku-mt-hist-summary";
      summary.textContent = rec.summary || "";

      const actions = document.createElement("div");
      actions.className = "ku-mt-hist-actions";
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "ku-mt-btn";
      copyBtn.style.padding = "5px 10px";
      copyBtn.style.fontSize = "0.74rem";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", function(){
        const txt = (rec.title || "") + " — " + (rec.summary || "");
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(txt).then(function(){
            copyBtn.textContent = "Copied";
            setTimeout(function(){ copyBtn.textContent = "Copy"; }, 1200);
          }).catch(function(){});
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "ku-mt-icon-del";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", function(){ deleteHistoryRecord(rec.id); });

      actions.appendChild(copyBtn);
      actions.appendChild(delBtn);

      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(summary);
      card.appendChild(actions);
      wrap.appendChild(card);
    });
  }

  // === TOOL 1: SELF-CONTAINED ISO/IEC 18004 QR GENERATOR (Byte mode, EC L, v1-v6) ===
  function createQRMatrix(text){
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
    const spec = SPECS.find(function(s){ return s[3] >= needBytes; });
    if(!spec) throw new Error("Maximum 134 bytes supported for offline QR code.");
    const ver = spec[0], ecCW = spec[2], dataCW = spec[3], align = spec[4];
    const size = 17 + ver * 4;

    const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
    let x = 1;
    for(let i = 0; i < 255; i++){ EXP[i] = x; LOG[x] = i; x <<= 1; if(x & 0x100) x ^= 0x11d; }
    for(let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
    const gfMul = function(a, b){ return (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]]; };
    function rsGenPoly(deg){
      let p = [1];
      for(let i = 0; i < deg; i++){
        const next = new Array(p.length + 1).fill(0);
        for(let j = 0; j < p.length; j++){ next[j] ^= p[j]; next[j + 1] ^= gfMul(p[j], EXP[i]); }
        p = next;
      }
      return p;
    }
    function rsEncode(data, nsym){
      const gen = rsGenPoly(nsym);
      const out = new Uint8Array(data.length + nsym);
      out.set(data, 0);
      for(let i = 0; i < data.length; i++){
        const coef = out[i];
        if(coef !== 0) for(let j = 0; j < gen.length; j++) out[i + j] ^= gfMul(gen[j], coef);
      }
      return out.slice(data.length);
    }
    const bits = [];
    const pushBits = function(val, n){ for(let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(4, 4);
    pushBits(utf8.length, 8);
    utf8.forEach(function(b){ pushBits(b, 8); });
    pushBits(0, Math.min(4, dataCW * 8 - bits.length));
    while(bits.length % 8 !== 0) bits.push(0);
    const data = [];
    for(let i = 0; i < bits.length; i += 8){
      let b = 0; for(let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      data.push(b);
    }
    const pads = [0xEC, 0x11];
    for(let p = 0; data.length < dataCW; p++) data.push(pads[p & 1]);

    let finalBytes = [];
    if(ver === 6){
      const b1 = data.slice(0, 68), b2 = data.slice(68, 136);
      const e1 = rsEncode(b1, ecCW), e2 = rsEncode(b2, ecCW);
      for(let i = 0; i < 68; i++) finalBytes.push(b1[i], b2[i]);
      for(let i = 0; i < ecCW; i++) finalBytes.push(e1[i], e2[i]);
    } else {
      finalBytes = data.concat(Array.from(rsEncode(data, ecCW)));
    }

    const mat = Array.from({ length: size }, function(){ return new Int8Array(size).fill(-1); });
    const isFree = function(r, c){ return mat[r][c] === -1; };
    function placeFinder(r0, c0){
      for(let r = -1; r <= 7; r++) for(let c = -1; c <= 7; c++){
        const rr = r0 + r, cc = c0 + c;
        if(rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        if(r === -1 || r === 7 || c === -1 || c === 7) mat[rr][cc] = 0;
        else if(r === 0 || r === 6 || c === 0 || c === 6) mat[rr][cc] = 1;
        else if(r >= 2 && r <= 4 && c >= 2 && c <= 4) mat[rr][cc] = 1;
        else mat[rr][cc] = 0;
      }
    }
    placeFinder(0, 0); placeFinder(0, size - 7); placeFinder(size - 7, 0);
    if(align.length){
      align.forEach(function(r0){ align.forEach(function(c0){
        if(!isFree(r0, c0)) return;
        for(let dr = -2; dr <= 2; dr++) for(let dc = -2; dc <= 2; dc++){
          mat[r0 + dr][c0 + dc] = Math.max(Math.abs(dr), Math.abs(dc)) !== 1 ? 1 : 0;
        }
      }); });
    }
    for(let i = 8; i < size - 8; i++){
      if(isFree(6, i)) mat[6][i] = (i % 2 === 0) ? 1 : 0;
      if(isFree(i, 6)) mat[i][6] = (i % 2 === 0) ? 1 : 0;
    }
    mat[size - 8][8] = 1;
    for(let i = 0; i < 9; i++){ if(isFree(8, i)) mat[8][i] = 0; if(isFree(i, 8)) mat[i][8] = 0; }
    for(let i = 0; i < 8; i++){ if(isFree(8, size - 1 - i)) mat[8][size - 1 - i] = 0; if(isFree(size - 1 - i, 8)) mat[size - 1 - i][8] = 0; }

    const bitStream = [];
    finalBytes.forEach(function(b){ for(let i = 7; i >= 0; i--) bitStream.push((b >> i) & 1); });
    let bi = 0, dir = -1;
    for(let c = size - 1; c > 0; c -= 2){
      if(c === 6) c--;
      for(let k = 0; k < size; k++){
        const r = dir === -1 ? (size - 1 - k) : k;
        for(let dc = 0; dc < 2; dc++){
          const cc = c - dc;
          if(mat[r][cc] === -1){
            const bit = bi < bitStream.length ? bitStream[bi++] : 0;
            mat[r][cc] = (bit ^ ((r + cc) % 2 === 0 ? 1 : 0));
          }
        }
      }
      dir = -dir;
    }
    const fmt = 0x77C4;
    for(let i = 0; i < 15; i++){
      const bit = (fmt >> i) & 1;
      if(i < 6) mat[i][8] = bit; else if(i < 8) mat[i + 1][8] = bit; else mat[size - 15 + i][8] = bit;
      if(i < 8) mat[8][size - 1 - i] = bit; else if(i < 9) mat[8][15 - i] = bit; else mat[8][14 - i] = bit;
    }
    return { size: size, version: ver, matrix: mat };
  }
  window.kuCreateQRMatrix = createQRMatrix;

  function drawQR(){
    const inp = document.getElementById("ku-mt-qr-input");
    const sizeSel = document.getElementById("ku-mt-qr-size");
    const colSel = document.getElementById("ku-mt-qr-color");
    const canvas = document.getElementById("ku-mt-qr-canvas");
    const status = document.getElementById("ku-mt-qr-status");
    const meta = document.getElementById("ku-mt-qr-meta");
    if(!inp || !canvas) return;
    const val = (inp.value || "").trim();
    if(!val){ if(status) status.textContent = "Enter a URL or text first."; return; }
    try {
      const qr = createQRMatrix(val);
      const pxSize = Math.max(128, parseInt(sizeSel.value, 10) || 384);
      const quiet = 4;
      const totalMods = qr.size + quiet * 2;
      const cell = Math.max(2, Math.floor(pxSize / totalMods));
      const realPx = cell * totalMods;
      canvas.width = realPx;
      canvas.height = realPx;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, realPx, realPx);
      ctx.fillStyle = colSel.value || "#0f172a";
      for(let r = 0; r < qr.size; r++){
        for(let c = 0; c < qr.size; c++){
          if(qr.matrix[r][c] === 1){
            ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
          }
        }
      }
      if(status) status.textContent = "";
      if(meta) meta.textContent = "Version " + qr.version + " (" + realPx + "x" + realPx + " PNG)";
    } catch(err){
      if(status) status.textContent = err.message || "Could not generate QR.";
    }
  }

  // === TOOL 2: IMAGE RESIZER & COMPRESSOR (Local HTML5 Canvas) ===
  function processImage(){
    if(!origImg) return;
    const wEl = document.getElementById("ku-mt-img-w");
    const hEl = document.getElementById("ku-mt-img-h");
    const fmtEl = document.getElementById("ku-mt-img-fmt");
    const qEl = document.getElementById("ku-mt-img-q");
    const prev = document.getElementById("ku-mt-img-preview");
    const meta = document.getElementById("ku-mt-img-meta");
    const status = document.getElementById("ku-mt-img-status");
    const dlBtn = document.getElementById("ku-mt-img-dl");
    const saveBtn = document.getElementById("ku-mt-img-save");

    const tw = Math.min(4096, Math.max(16, parseInt(wEl.value, 10) || origImg.naturalWidth));
    const th = Math.min(4096, Math.max(16, parseInt(hEl.value, 10) || origImg.naturalHeight));
    const fmt = fmtEl.value || "image/jpeg";
    const quality = Math.min(1, Math.max(0.1, (parseInt(qEl.value, 10) || 80) / 100));

    const cv = document.createElement("canvas");
    cv.width = tw;
    cv.height = th;
    const ctx = cv.getContext("2d");
    if(fmt === "image/jpeg"){ ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, tw, th); }
    ctx.drawImage(origImg, 0, 0, tw, th);

    cv.toBlob(function(blob){
      if(!blob){ if(status) status.textContent = "Compression failed."; return; }
      lastImgBlob = blob;
      const ext = fmt === "image/webp" ? "webp" : (fmt === "image/png" ? "png" : "jpg");
      lastImgName = "khatu-resized-" + tw + "x" + th + "." + ext;
      lastImgMetaText = origImg.naturalWidth + "x" + origImg.naturalHeight + " (" + fmtBytes(origFileSize) + ") -> " + tw + "x" + th + " (" + fmtBytes(blob.size) + ", " + ext.toUpperCase() + " " + Math.round(quality * 100) + "%)";
      if(prev){
        if(prev.dataset.objUrl) URL.revokeObjectURL(prev.dataset.objUrl);
        const url = URL.createObjectURL(blob);
        prev.dataset.objUrl = url;
        prev.src = url;
        prev.style.display = "block";
      }
      if(meta) meta.textContent = lastImgMetaText;
      if(dlBtn) dlBtn.disabled = false;
      if(saveBtn) saveBtn.disabled = false;
      if(status) status.textContent = "Ready to download.";
    }, fmt, quality);
  }

  // === TOOL 3: QUICK NOTES & CHECKLIST ===
  function loadNotesState(){
    const data = readLocal(notesKey(), { title: "", body: "", items: [] });
    const t = document.getElementById("ku-mt-note-title");
    const b = document.getElementById("ku-mt-note-body");
    if(t && !t.value) t.value = data.title || "";
    if(b && !b.value) b.value = data.body || "";
    renderChecklist(Array.isArray(data.items) ? data.items : []);
  }
  function saveNotesState(itemsOverride){
    const cur = readLocal(notesKey(), { title: "", body: "", items: [] });
    const t = document.getElementById("ku-mt-note-title");
    const b = document.getElementById("ku-mt-note-body");
    const next = {
      title: t ? cleanStr(t.value, 80) : (cur.title || ""),
      body: b ? String(b.value || "").slice(0, 2000) : (cur.body || ""),
      items: Array.isArray(itemsOverride) ? itemsOverride : (Array.isArray(cur.items) ? cur.items : [])
    };
    writeAndSync(notesKey(), next);
    return next;
  }
  function renderChecklist(items){
    const ul = document.getElementById("ku-mt-cl-list");
    if(!ul) return;
    ul.textContent = "";
    items.forEach(function(it, idx){
      const li = document.createElement("li");
      li.className = "ku-mt-cl-item" + (it.done ? " done" : "");

      const left = document.createElement("label");
      left.className = "ku-mt-cl-left";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(it.done);
      cb.addEventListener("change", function(){
        const cur = readLocal(notesKey(), { title: "", body: "", items: [] });
        const list = Array.isArray(cur.items) ? cur.items : [];
        if(list[idx]) list[idx].done = cb.checked;
        saveNotesState(list);
        renderChecklist(list);
      });
      const span = document.createElement("span");
      span.className = "ku-mt-cl-text";
      span.textContent = cleanStr(it.text, 120);
      left.appendChild(cb);
      left.appendChild(span);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "ku-mt-icon-del";
      del.textContent = "Remove";
      del.addEventListener("click", function(){
        const cur = readLocal(notesKey(), { title: "", body: "", items: [] });
        const list = (Array.isArray(cur.items) ? cur.items : []).filter(function(_, i){ return i !== idx; });
        saveNotesState(list);
        renderChecklist(list);
      });

      li.appendChild(left);
      li.appendChild(del);
      ul.appendChild(li);
    });
  }

  function openDrawer(){
    renderHistory();
    document.getElementById("ku-mt-drawer-backdrop")?.classList.add("open");
    document.getElementById("ku-mt-drawer")?.classList.add("open");
  }
  function closeDrawer(){
    document.getElementById("ku-mt-drawer-backdrop")?.classList.remove("open");
    document.getElementById("ku-mt-drawer")?.classList.remove("open");
  }

  document.addEventListener("DOMContentLoaded", function(){
    // Tabs
    document.querySelectorAll("[data-kumt-tab]").forEach(function(btn){
      btn.addEventListener("click", function(){
        const target = btn.getAttribute("data-kumt-tab");
        document.querySelectorAll("[data-kumt-tab]").forEach(function(b){
          const on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        document.querySelectorAll(".ku-mt-panel").forEach(function(p){
          p.classList.toggle("active", p.id === "ku-mt-panel-" + target);
        });
      });
    });

    // History drawer
    document.getElementById("ku-mt-open-history")?.addEventListener("click", openDrawer);
    document.getElementById("ku-mt-close-history")?.addEventListener("click", closeDrawer);
    document.getElementById("ku-mt-drawer-backdrop")?.addEventListener("click", closeDrawer);
    document.getElementById("ku-mt-goto-login")?.addEventListener("click", function(){
      const entryBtn = document.getElementById("btn-signout") || document.getElementById("logout-btn") || document.querySelector("[data-action=signout]");
      if(entryBtn){ entryBtn.click(); } else { window.location.reload(); }
    });

    // QR wiring
    drawQR();
    document.getElementById("ku-mt-qr-gen")?.addEventListener("click", drawQR);
    document.getElementById("ku-mt-qr-size")?.addEventListener("change", drawQR);
    document.getElementById("ku-mt-qr-color")?.addEventListener("change", drawQR);
    document.getElementById("ku-mt-qr-dl")?.addEventListener("click", function(){
      drawQR();
      const cv = document.getElementById("ku-mt-qr-canvas");
      if(!cv) return;
      const a = document.createElement("a");
      a.href = cv.toDataURL("image/png");
      a.download = "khatu-universal-qr.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
    document.getElementById("ku-mt-qr-save")?.addEventListener("click", function(){
      const val = cleanStr(document.getElementById("ku-mt-qr-input")?.value || "", 134);
      if(!val) return;
      const st = document.getElementById("ku-mt-qr-status");
      if(saveHistoryRecord("QR CODE", val.slice(0, 50), "Generated QR code for: " + val)){
        if(st) st.textContent = "Saved to your Recent History.";
      }
    });

    // Image resizer wiring
    const fileEl = document.getElementById("ku-mt-img-file");
    const wEl = document.getElementById("ku-mt-img-w");
    const hEl = document.getElementById("ku-mt-img-h");
    const lockEl = document.getElementById("ku-mt-img-lock");
    const qEl = document.getElementById("ku-mt-img-q");
    const qVal = document.getElementById("ku-mt-img-qval");
    if(qEl && qVal) qEl.addEventListener("input", function(){ qVal.textContent = qEl.value; });
    if(wEl) wEl.addEventListener("input", function(){
      if(origImg && lockEl && lockEl.checked && wEl.value){
        hEl.value = String(Math.max(16, Math.round((parseInt(wEl.value, 10) / origImg.naturalWidth) * origImg.naturalHeight)));
      }
    });
    if(hEl) hEl.addEventListener("input", function(){
      if(origImg && lockEl && lockEl.checked && hEl.value){
        wEl.value = String(Math.max(16, Math.round((parseInt(hEl.value, 10) / origImg.naturalHeight) * origImg.naturalWidth)));
      }
    });
    if(fileEl) fileEl.addEventListener("change", function(){
      const f = fileEl.files && fileEl.files[0];
      if(!f) return;
      origFileSize = f.size;
      const reader = new FileReader();
      reader.onload = function(ev){
        const img = new Image();
        img.onload = function(){
          origImg = img;
          if(wEl) wEl.value = String(img.naturalWidth);
          if(hEl) hEl.value = String(img.naturalHeight);
          const applyBtn = document.getElementById("ku-mt-img-apply");
          if(applyBtn) applyBtn.disabled = false;
          processImage();
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(f);
    });
    document.getElementById("ku-mt-img-apply")?.addEventListener("click", processImage);
    document.getElementById("ku-mt-img-dl")?.addEventListener("click", function(){
      if(!lastImgBlob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(lastImgBlob);
      a.download = lastImgName;
      document.body.appendChild(a);
      a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 300);
    });
    document.getElementById("ku-mt-img-save")?.addEventListener("click", function(){
      if(!lastImgMetaText) return;
      const st = document.getElementById("ku-mt-img-status");
      if(saveHistoryRecord("IMAGE", lastImgName, lastImgMetaText)){
        if(st) st.textContent = "Metadata saved to Recent History (no raw image stored).";
      }
    });

    // Notes & Checklist wiring
    loadNotesState();
    document.getElementById("ku-mt-note-title")?.addEventListener("input", function(){ saveNotesState(); });
    document.getElementById("ku-mt-note-body")?.addEventListener("input", function(){ saveNotesState(); });
    document.getElementById("ku-mt-note-copy")?.addEventListener("click", function(){
      const b = document.getElementById("ku-mt-note-body");
      const st = document.getElementById("ku-mt-note-status");
      if(b && navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(b.value || "").then(function(){
          if(st) st.textContent = "Note copied to clipboard.";
        }).catch(function(){});
      }
    });
    document.getElementById("ku-mt-note-save")?.addEventListener("click", function(){
      const t = cleanStr(document.getElementById("ku-mt-note-title")?.value || "Daily Note", 80);
      const b = cleanStr(document.getElementById("ku-mt-note-body")?.value || "", 220);
      const st = document.getElementById("ku-mt-note-status");
      if(!b){ if(st) st.textContent = "Write a short note before saving."; return; }
      if(saveHistoryRecord("NOTE", t, b)){
        if(st) st.textContent = "Saved to your Recent History.";
      }
    });
    const addTask = function(){
      const inp = document.getElementById("ku-mt-cl-input");
      if(!inp) return;
      const txt = cleanStr(inp.value, 120);
      if(!txt) return;
      const cur = readLocal(notesKey(), { title: "", body: "", items: [] });
      const list = Array.isArray(cur.items) ? cur.items : [];
      list.unshift({ text: txt, done: false });
      saveNotesState(list.slice(0, 50));
      inp.value = "";
      renderChecklist(list.slice(0, 50));
    };
    document.getElementById("ku-mt-cl-add")?.addEventListener("click", addTask);
    document.getElementById("ku-mt-cl-input")?.addEventListener("keydown", function(e){
      if(e.key === "Enter"){ e.preventDefault(); addTask(); }
    });

    // Sync count whenever user enters Tools page
    document.querySelectorAll('[data-go="tools"]').forEach(function(el){
      el.addEventListener("click", function(){
        if(isLoggedIn()) hideGuestPrompt();
        loadNotesState();
        renderHistory();
      });
    });
    renderHistory();
  });
})();
