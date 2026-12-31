/* KHATU UNIVERSAL — Engine 4: Canvas, Image, Passport Photo, PDF, Favicon & Media Studio */
(function () {
  "use strict";

  const MAX_BYTES = 15 * 1024 * 1024;

  function loadImg(file) {
    return new Promise((resolve, reject) => {
      if (!file) return reject(new Error("No file chosen."));
      if (!/^image\//i.test(file.type || "")) return reject(new Error("Please upload a valid image (JPG, PNG, WebP, GIF)."));
      if (file.size > MAX_BYTES) return reject(new Error("File exceeds 15 MB limit."));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Could not decode image.")); };
      img.src = url;
    });
  }

  function makeDemoCanvas(w, h, label) {
    const c = document.createElement("canvas");
    c.width = w || 800; c.height = h || 500;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, "#1E3A8A"); g.addColorStop(0.5, "#0284C7"); g.addColorStop(1, "#0D9488");
    ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath(); ctx.arc(c.width * 0.78, c.height * 0.28, Math.min(w, h) * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(250,204,21,0.22)";
    ctx.beginPath(); ctx.arc(c.width * 0.22, c.height * 0.74, Math.min(w, h) * 0.2, 0, Math.PI * 2); ctx.fill();
    const title = String(label || "KHATU STUDIO");
    const fSize = Math.max(20, Math.round(Math.min(w, h) * (title.length > 22 ? 0.068 : 0.082)));
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 " + fSize + "px Outfit, Inter, sans-serif";
    ctx.textAlign = "center";
    const words = title.split(/\s+/);
    const lines = [];
    let cur = "";
    const maxW = c.width * 0.82;
    words.forEach((wd) => {
      const test = cur ? cur + " " + wd : wd;
      if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = wd; }
      else cur = test;
    });
    if (cur) lines.push(cur);
    const startY = c.height / 2 - ((lines.length - 1) * fSize * 1.18) / 2;
    lines.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, c.width / 2, startY + i * fSize * 1.18));
    ctx.font = "600 " + Math.max(14, Math.round(Math.min(w, h) * 0.04)) + "px Inter, sans-serif";
    ctx.fillStyle = "#E0F2FE";
    ctx.fillText("Upload your own image above", c.width / 2, startY + Math.min(lines.length, 3) * fSize * 1.18 + 8);
    return c;
  }

  // Real pure-JS multi-image JPEG-to-PDF 1.4 binary writer
  function buildPdfFromJpegs(pages) {
    const enc = new TextEncoder();
    const parts = [];
    let offset = 0;
    const offsets = [0];
    const push = (strOrBytes) => {
      const b = typeof strOrBytes === "string" ? enc.encode(strOrBytes) : strOrBytes;
      parts.push(b); offset += b.length;
    };
    const objStart = () => offsets.push(offset);
    push("%PDF-1.4\n");
    const pageIds = [];
    // Reserve ids: 1 catalog, 2 pages, then per page: imgObj, contentObj, pageObj
    const catalogId = 1, pagesId = 2;
    let nextId = 3;
    const pageMeta = pages.map((p) => {
      const imgId = nextId++, cId = nextId++, pId = nextId++;
      pageIds.push(pId);
      return { ...p, imgId, cId, pId };
    });
    objStart(); push(`${catalogId} 0 obj << /Type /Catalog /Pages ${pagesId} 0 R >> endobj\n`);
    objStart(); push(`${pagesId} 0 obj << /Type /Pages /Kids [${pageIds.map((i) => i + " 0 R").join(" ")}] /Count ${pageIds.length} >> endobj\n`);

    pageMeta.forEach((m) => {
      objStart();
      push(`${m.imgId} 0 obj << /Type /XObject /Subtype /Image /Width ${m.w} /Height ${m.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${m.bytes.length} >> stream\n`);
      push(m.bytes);
      push("\nendstream endobj\n");

      const pw = m.land ? 842 : 595, ph = m.land ? 595 : 842;
      const mg = m.margin || 24;
      const maxW = pw - mg * 2, maxH = ph - mg * 2;
      const scale = Math.min(maxW / m.w, maxH / m.h);
      const dw = (m.w * scale).toFixed(2), dh = (m.h * scale).toFixed(2);
      const dx = ((pw - m.w * scale) / 2).toFixed(2), dy = ((ph - m.h * scale) / 2).toFixed(2);
      const cmd = `q ${dw} 0 0 ${dh} ${dx} ${dy} cm /Im0 Do Q`;
      objStart(); push(`${m.cId} 0 obj << /Length ${cmd.length} >> stream\n${cmd}\nendstream endobj\n`);
      objStart(); push(`${m.pId} 0 obj << /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 ${m.imgId} 0 R >> >> /Contents ${m.cId} 0 R >> endobj\n`);
    });

    const xref = offset;
    push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
    for (let i = 1; i < offsets.length; i++) push(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
    push(`trailer << /Size ${offsets.length} /Root ${catalogId} 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  }

  function dataUrlToBytes(dataUrl) {
    const bin = atob(dataUrl.split(",")[1]);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  window.KUServiceEngines.canvasImageEngine = window.KUServiceEngines.canvas = {
    render(root, sv, H) {
      const { el, copy, downloadBlob, toast } = H;
      const s = sv.slug;

      // Special: Certificate Maker
      if (s === "certificate-maker") {
        const nameIn = el("input", { class: "ke-in", value: "Participant Name" });
        const titleIn = el("input", { class: "ke-in", value: "Certificate of Achievement" });
        const eventIn = el("input", { class: "ke-in", value: "KHATU UNIVERSAL Innovation Workshop 2026" });
        const c = document.createElement("canvas"); c.width = 1000; c.height = 680;
        const draw = () => {
          const ctx = c.getContext("2d");
          ctx.fillStyle = "#05070E"; ctx.fillRect(0, 0, c.width, c.height);
          ctx.strokeStyle = "#00E5FF"; ctx.lineWidth = 10; ctx.strokeRect(24, 24, 952, 632);
          ctx.strokeStyle = "rgba(0,229,255,0.45)"; ctx.lineWidth = 2; ctx.strokeRect(42, 42, 916, 596);
          ctx.textAlign = "center";
          ctx.fillStyle = "#00E5FF"; ctx.font = "bold 22px Inter, sans-serif"; ctx.fillText("KHATU UNIVERSAL", 500, 120);
          ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 46px Outfit, sans-serif"; ctx.fillText(titleIn.value, 500, 210);
          ctx.fillStyle = "#94A3B8"; ctx.font = "22px Inter, sans-serif"; ctx.fillText("This certifies that", 500, 285);
          ctx.fillStyle = "#00E5FF"; ctx.font = "bold 54px Outfit, sans-serif"; ctx.fillText(nameIn.value, 500, 365);
          ctx.fillStyle = "#E2E8F0"; ctx.font = "22px Inter, sans-serif"; ctx.fillText("successfully completed " + eventIn.value, 500, 440);
          ctx.fillStyle = "#94A3B8"; ctx.font = "18px Inter, sans-serif"; ctx.fillText("Issued: " + new Date().toLocaleDateString("en-IN"), 500, 560);
        };
        [nameIn, titleIn, eventIn].forEach((n) => n.addEventListener("input", draw));
        draw();
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g3" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Recipient Name" }), nameIn]),
            el("div", { class: "ke-field" }, [el("label", { text: "Certificate Title" }), titleIn]),
            el("div", { class: "ke-field" }, [el("label", { text: "Event / Course" }), eventIn])
          ]),
          el("div", { class: "ke-preview" }, [c]),
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [
            el("button", { type: "button", class: "ksh-btn-cyan", text: "Download Certificate PNG", onclick: () => c.toBlob((b) => downloadBlob(b, "certificate.png"), "image/png") })
          ])
        ]));
        return;
      }

      // Special: Print Grid Sheet Maker
      if (s === "print-grid-sheet") {
        const mode = el("select", { class: "ke-sel" }, [["grid","Graph Grid"],["lined","Ruled Lined"],["dot","Dot Grid"]].map(([v,t]) => el("option", { value: v, text: t })));
        const stepIn = el("input", { class: "ke-in", type: "number", value: 40, min: 16, max: 120 });
        const c = document.createElement("canvas"); c.width = 794; c.height = 1123;
        const draw = () => {
          const ctx = c.getContext("2d"), step = Math.max(16, Math.min(120, Number(stepIn.value) || 40));
          ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, c.width, c.height);
          ctx.strokeStyle = "#94A3B8"; ctx.fillStyle = "#64748B"; ctx.lineWidth = 1;
          if (mode.value === "lined") { for (let y = step; y < c.height; y += step) { ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(c.width - 40, y); ctx.stroke(); } }
          else if (mode.value === "grid") {
            for (let x = 0; x <= c.width; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, c.height); ctx.stroke(); }
            for (let y = 0; y <= c.height; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(c.width, y); ctx.stroke(); }
          } else {
            for (let y = step; y < c.height; y += step) for (let x = step; x < c.width; x += step) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
          }
        };
        mode.addEventListener("change", draw); stepIn.addEventListener("input", draw); draw();
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g2" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Sheet Pattern" }), mode]),
            el("div", { class: "ke-field" }, [el("label", { text: "Spacing (px)" }), stepIn])
          ]),
          el("div", { class: "ke-preview" }, [c]),
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [el("button", { type: "button", class: "ksh-btn-cyan", text: "Download A4 PNG", onclick: () => c.toBlob((b) => downloadBlob(b, "print-sheet.png"), "image/png") })])
        ]));
        return;
      }

      // Special: ID Card Layout Preview
      if (s === "id-card-preview") {
        const n = el("input", { class: "ke-in", value: "Aarav Sharma" });
        const role = el("input", { class: "ke-in", value: "Software Engineer · ID #KU-104" });
        const org = el("input", { class: "ke-in", value: "KHATU UNIVERSAL" });
        const c = document.createElement("canvas"); c.width = 640; c.height = 400;
        const draw = () => {
          const ctx = c.getContext("2d");
          const g = ctx.createLinearGradient(0, 0, 640, 400); g.addColorStop(0, "#05070E"); g.addColorStop(1, "#0b2545");
          ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 400);
          ctx.fillStyle = "#00E5FF"; ctx.fillRect(0, 0, 640, 64);
          ctx.fillStyle = "#05070E"; ctx.font = "bold 24px Outfit, sans-serif"; ctx.fillText(org.value, 28, 40);
          ctx.fillStyle = "#1E293B"; ctx.fillRect(36, 110, 140, 170);
          ctx.strokeStyle = "#00E5FF"; ctx.lineWidth = 3; ctx.strokeRect(36, 110, 140, 170);
          ctx.fillStyle = "#94A3B8"; ctx.font = "16px Inter, sans-serif"; ctx.fillText("PHOTO", 78, 200);
          ctx.fillStyle = "#FFFFFF"; ctx.font = "bold 36px Outfit, sans-serif"; ctx.fillText(n.value, 210, 165);
          ctx.fillStyle = "#00E5FF"; ctx.font = "20px Inter, sans-serif"; ctx.fillText(role.value, 210, 210);
          ctx.fillStyle = "#94A3B8"; ctx.font = "15px Inter, sans-serif"; ctx.fillText("Verified Member · Valid 2026-2027", 210, 265);
        };
        [n, role, org].forEach((i) => i.addEventListener("input", draw)); draw();
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g3" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Name" }), n]),
            el("div", { class: "ke-field" }, [el("label", { text: "Role / ID" }), role]),
            el("div", { class: "ke-field" }, [el("label", { text: "Organization" }), org])
          ]),
          el("div", { class: "ke-preview" }, [c]),
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [el("button", { type: "button", class: "ksh-btn-cyan", text: "Download ID Card PNG", onclick: () => c.toBlob((b) => downloadBlob(b, "id-card.png"), "image/png") })])
        ]));
        return;
      }

      // Special: SVG to PNG
      if (s === "svg-to-png") {
        const ta = el("textarea", { class: "ke-ta ke-mono", value: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 24 24" fill="none" stroke="#00E5FF" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="5"/></svg>' });
        const sz = el("input", { class: "ke-in", type: "number", value: 512, min: 32, max: 2048 });
        const prev = el("div", { class: "ke-preview" });
        const render = () => {
          const clean = ta.value.replace(/<script[\s\S]*?<\/script>/gi, "");
          const blob = new Blob([clean], { type: "image/svg+xml;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas"); const d = Math.max(32, Math.min(2048, Number(sz.value) || 512));
            c.width = d; c.height = d; c.getContext("2d").drawImage(img, 0, 0, d, d);
            URL.revokeObjectURL(url);
            prev.innerHTML = ""; prev.appendChild(c);
          };
          img.onerror = () => { URL.revokeObjectURL(url); toast("Invalid SVG code."); };
          img.src = url;
        };
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Paste Safe Inline SVG Code" }), ta]),
          el("div", { class: "ke-row", style: "margin-bottom:10px;" }, [
            el("div", { class: "ke-field", style: "margin:0;width:150px;" }, [el("label", { text: "PNG Size (px)" }), sz]),
            el("button", { type: "button", class: "ksh-btn-cyan", text: "Render PNG", onclick: render }),
            el("button", { type: "button", class: "ksh-btn-ghost", text: "Download PNG", onclick: () => { const c = prev.querySelector("canvas"); if (c) c.toBlob((b) => downloadBlob(b, "icon.png"), "image/png"); } })
          ]),
          prev
        ]));
        render();
        return;
      }

      // Special: Multi-Image to PDF Converter (real pure-JS PDF 1.4!)
      if (s === "img-to-pdf") {
        const filesIn = el("input", { class: "ke-in", type: "file", accept: "image/*", multiple: "" });
        const orient = el("select", { class: "ke-sel" }, [["p","Portrait A4"],["l","Landscape A4"]].map(([v,t]) => el("option", { value: v, text: t })));
        const margin = el("input", { class: "ke-in", type: "number", value: 24, min: 0, max: 80 });
        const status = el("div", { class: "ke-note", text: "Select 1 or more JPG/PNG/WebP images to combine into a single PDF." });
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Upload Images (multiple allowed)" }), filesIn]),
          el("div", { class: "ke-g2" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Page Orientation" }), orient]),
            el("div", { class: "ke-field" }, [el("label", { text: "Margin (pt)" }), margin])
          ]),
          el("button", { type: "button", class: "ksh-btn-cyan", text: "Convert & Download PDF", onclick: async () => {
            const list = Array.from(filesIn.files || []);
            if (!list.length) return toast("Select at least one image.");
            status.textContent = "Building PDF in browser...";
            try {
              const pages = [];
              for (const f of list) {
                const img = await loadImg(f);
                const c = document.createElement("canvas");
                const sc = Math.min(1, 1600 / Math.max(img.width, img.height));
                c.width = Math.max(1, Math.round(img.width * sc)); c.height = Math.max(1, Math.round(img.height * sc));
                const ctx = c.getContext("2d"); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, c.width, c.height);
                ctx.drawImage(img, 0, 0, c.width, c.height);
                const dUrl = c.toDataURL("image/jpeg", 0.88);
                pages.push({ w: c.width, h: c.height, bytes: dataUrlToBytes(dUrl), land: orient.value === "l", margin: Number(margin.value) || 24 });
              }
              const pdfBlob = buildPdfFromJpegs(pages);
              downloadBlob(pdfBlob, "khatu-images.pdf");
              status.textContent = `PDF created with ${pages.length} page(s) (${(pdfBlob.size / 1024).toFixed(1)} KB).`;
            } catch (e) { status.textContent = "Error: " + e.message; }
          } }),
          status
        ]));
        return;
      }

      // Special: Watermark Text Designer
      if (s === "watermark-text-designer") {
        const txt = el("input", { class: "ke-in", value: "@KhatuUniversal" });
        const col = el("input", { type: "color", value: "#00E5FF", style: "width:100%;height:40px;border:none;background:transparent;" });
        const c = document.createElement("canvas"); c.width = 640; c.height = 180;
        const draw = () => {
          const ctx = c.getContext("2d"); ctx.clearRect(0, 0, 640, 180);
          ctx.font = "bold 46px Outfit, sans-serif"; ctx.fillStyle = col.value; ctx.textAlign = "center"; ctx.fillText(txt.value, 320, 108);
        };
        txt.addEventListener("input", draw); col.addEventListener("input", draw); draw();
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g2" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Handle / Text" }), txt]),
            el("div", { class: "ke-field" }, [el("label", { text: "Color" }), col])
          ]),
          el("div", { class: "ke-preview" }, [c]),
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [el("button", { type: "button", class: "ksh-btn-cyan", text: "Download Transparent PNG", onclick: () => c.toBlob((b) => downloadBlob(b, "watermark.png"), "image/png") })])
        ]));
        return;
      }

      // Universal Interactive Canvas Image Studio (Resizer, Compressor, Passport Photo India, Color Picker, Palette, Filters, Watermark, Blur, Corners, Cropper, Aspect Frame, Thumbnail Safe-Zone, Meme, Favicon, Base64, DPI, Flip, Brightness/Contrast)
      // === Dedicated: 5-Color Palette Extractor (REAL dominant-color quantization, NO resizer clutter) ===
      if (s === "palette-extractor") {
        let source = makeDemoCanvas(720, 420, "Upload Any Photo");
        const fileIn = el("input", { class: "ke-in", type: "file", accept: "image/*" });
        const preview = document.createElement("canvas");
        preview.style.cssText = "max-width:100%;max-height:260px;border-radius:12px;display:block;margin:0 auto;";
        const gradBar = el("div", { style: "height:38px;border-radius:12px;margin:12px 0;box-shadow:0 4px 14px rgba(15,23,42,0.08);" });
        const swatchGrid = el("div", { style: "display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin:10px 0;" });
        const cssOut = el("div", { class: "ke-out", style: "margin-top:8px;font-family:monospace;font-size:0.78rem;white-space:pre-wrap;" });
        let lastPalette = [];

        const extractDominant = (img) => {
          const sampleW = 96, sampleH = 96;
          const off = document.createElement("canvas");
          off.width = sampleW; off.height = sampleH;
          const octx = off.getContext("2d");
          octx.drawImage(img, 0, 0, sampleW, sampleH);
          const data = octx.getImageData(0, 0, sampleW, sampleH).data;
          const buckets = new Map();
          let totalPx = 0;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] < 120) continue;
            const r = Math.min(255, Math.round(data[i] / 24) * 24);
            const g = Math.min(255, Math.round(data[i + 1] / 24) * 24);
            const b = Math.min(255, Math.round(data[i + 2] / 24) * 24);
            const key = r + "," + g + "," + b;
            const cur = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
            cur.r += data[i]; cur.g += data[i + 1]; cur.b += data[i + 2]; cur.n++;
            buckets.set(key, cur);
            totalPx++;
          }
          const sorted = Array.from(buckets.values()).sort((a, b) => b.n - a.n);
          const picked = [];
          const dist = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
          for (const entry of sorted) {
            const c = { r: Math.round(entry.r / entry.n), g: Math.round(entry.g / entry.n), b: Math.round(entry.b / entry.n), pct: Math.max(1, Math.round((entry.n / Math.max(1, totalPx)) * 100)) };
            if (picked.every((p) => dist(p, c) > 58)) picked.push(c);
            if (picked.length === 5) break;
          }
          while (picked.length < 5 && sorted[picked.length]) {
            const e2 = sorted[picked.length];
            picked.push({ r: Math.round(e2.r / e2.n), g: Math.round(e2.g / e2.n), b: Math.round(e2.b / e2.n), pct: Math.max(1, Math.round((e2.n / Math.max(1, totalPx)) * 100)) });
          }
          return picked.map((p) => ({ ...p, hex: rgbToHex(p.r, p.g, p.b) }));
        };

        const renderPalette = () => {
          const pw = Math.min(720, source.width || 720);
          const ph = Math.round(pw * ((source.height || 420) / Math.max(1, source.width || 720)));
          preview.width = pw; preview.height = ph;
          preview.getContext("2d").drawImage(source, 0, 0, pw, ph);

          lastPalette = extractDominant(source);
          const hexes = lastPalette.map((p) => p.hex);
          gradBar.style.background = "linear-gradient(90deg, " + hexes.join(", ") + ")";
          swatchGrid.innerHTML = "";
          lastPalette.forEach((p, idx) => {
            swatchGrid.appendChild(el("button", {
              type: "button",
              onclick: () => copy(p.hex, "Copied " + p.hex),
              style: "border:0;border-radius:14px;padding:0;overflow:hidden;background:#FFFFFF;box-shadow:0 6px 18px rgba(15,23,42,0.08);cursor:pointer;text-align:left;"
            }, [
              el("div", { style: "height:72px;background:" + p.hex + ";" }),
              el("div", { style: "padding:10px;" }, [
                el("strong", { style: "display:block;font-size:0.95rem;color:#0F172A;", text: p.hex }),
                el("span", { style: "display:block;font-size:0.72rem;color:#475569;", text: `rgb(${p.r}, ${p.g}, ${p.b}) · ~${p.pct}%` })
              ])
            ]));
          });
          cssOut.textContent = ":root {\n" + lastPalette.map((p, i) => `  --palette-${i + 1}: ${p.hex};`).join("\n") + "\n}";
        };

        fileIn.addEventListener("change", async () => {
          const f = fileIn.files && fileIn.files[0]; if (!f) return;
          try { source = await loadImg(f); renderPalette(); toast("Extracted 5 dominant colors!"); }
          catch (err) { toast(err.message); }
        });
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Upload Image to Extract 5 Dominant Colors (100% browser local)" }), fileIn]),
          el("div", { class: "ke-preview" }, [preview]),
          gradBar,
          swatchGrid,
          cssOut,
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [
            el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy CSS Variables", onclick: () => copy(cssOut.textContent, "CSS palette copied!") }),
            el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Gradient CSS", onclick: () => copy("background: linear-gradient(90deg, " + lastPalette.map((p) => p.hex).join(", ") + ");", "Gradient copied!") }),
            el("button", { type: "button", class: "ksh-btn-ghost", text: "Download JSON", onclick: () => downloadBlob(new Blob([JSON.stringify(lastPalette, null, 2)], { type: "application/json" }), "palette-5.json") })
          ])
        ]));
        renderPalette();
        return;
      }

      // === Dedicated: Image Color Picker (Eyedropper + History, NO resizer clutter) ===
      if (s === "img-color-picker") {
        let source = makeDemoCanvas(760, 440, "Click Anywhere to Pick Color");
        const fileIn = el("input", { class: "ke-in", type: "file", accept: "image/*" });
        const canvas = document.createElement("canvas");
        canvas.style.cssText = "max-width:100%;max-height:360px;cursor:crosshair;border-radius:12px;display:block;margin:0 auto;";
        const swatch = el("div", { style: "width:54px;height:54px;border-radius:12px;background:#0284C7;box-shadow:0 4px 14px rgba(15,23,42,0.12);flex-shrink:0;" });
        const readout = el("div", { style: "flex:1;" });
        const histRow = el("div", { class: "ke-row", style: "margin-top:10px;flex-wrap:wrap;" });
        const picked = [];

        const rgbToHsl = (r, g, b) => {
          r /= 255; g /= 255; b /= 255;
          const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
          let h = 0, l = (max + min) / 2, sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
          if (d !== 0) {
            if (max === r) h = ((g - b) / d) % 6;
            else if (max === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h = Math.round(h * 60); if (h < 0) h += 360;
          }
          return `hsl(${h}, ${Math.round(sat * 100)}%, ${Math.round(l * 100)}%)`;
        };
        const showColor = (r, g, b) => {
          const hx = rgbToHex(r, g, b);
          swatch.style.background = hx;
          readout.innerHTML = "";
          readout.append(
            el("strong", { style: "display:block;font-size:1.1rem;color:#0F172A;", text: hx }),
            el("span", { style: "display:block;font-size:0.8rem;color:#475569;", text: `rgb(${r}, ${g}, ${b}) · ${rgbToHsl(r, g, b)}` })
          );
          if (!picked.includes(hx)) {
            picked.unshift(hx);
            if (picked.length > 10) picked.pop();
            histRow.innerHTML = "";
            picked.forEach((h) => {
              histRow.appendChild(el("button", { type: "button", class: "ksh-btn-ghost", onclick: () => copy(h, "Copied " + h) }, [
                el("span", { style: "display:inline-block;width:14px;height:14px;border-radius:4px;background:" + h + ";margin-right:6px;vertical-align:-2px;" }),
                el("span", { text: h })
              ]));
            });
          }
        };
        const draw = () => {
          canvas.width = Math.min(900, source.width || 760);
          canvas.height = Math.round(canvas.width * ((source.height || 440) / Math.max(1, source.width || 760)));
          canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
        };
        canvas.addEventListener("click", (e) => {
          const rect = canvas.getBoundingClientRect();
          const x = Math.max(0, Math.min(canvas.width - 1, Math.floor((e.clientX - rect.left) * (canvas.width / rect.width))));
          const y = Math.max(0, Math.min(canvas.height - 1, Math.floor((e.clientY - rect.top) * (canvas.height / rect.height))));
          const d = canvas.getContext("2d").getImageData(x, y, 1, 1).data;
          showColor(d[0], d[1], d[2]);
          copy(rgbToHex(d[0], d[1], d[2]), "Picked " + rgbToHex(d[0], d[1], d[2]));
        });
        fileIn.addEventListener("change", async () => {
          const f = fileIn.files && fileIn.files[0]; if (!f) return;
          try { source = await loadImg(f); draw(); } catch (err) { toast(err.message); }
        });
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Upload Image & Click Any Pixel to Pick Its Color" }), fileIn]),
          el("div", { class: "ke-preview" }, [canvas]),
          el("div", { style: "display:flex;align-items:center;gap:12px;margin-top:12px;padding:12px;border-radius:12px;background:#F8FAFC;" }, [swatch, readout]),
          histRow
        ]));
        draw(); showColor(2, 132, 199);
        return;
      }

      // === Dedicated: Image Info & DPI Print Size Viewer ===
      if (s === "dpi-info-viewer") {
        let source = makeDemoCanvas(1200, 800, "Upload Image to Inspect");
        let fileMeta = { size: 0, type: "image/png (demo)", name: "demo-canvas.png" };
        const fileIn = el("input", { class: "ke-in", type: "file", accept: "image/*" });
        const stats = el("div", { class: "ke-g3", style: "margin:10px 0;" });
        const dpiOut = el("div", { class: "ke-out", style: "white-space:pre-wrap;" });
        const preview = document.createElement("canvas");
        preview.style.cssText = "max-width:100%;max-height:240px;border-radius:10px;display:block;margin:0 auto;";
        const render = () => {
          const w = source.width, h = source.height;
          const gcd = (a, b) => b ? gcd(b, a % b) : a;
          const g = gcd(w, h) || 1;
          preview.width = Math.min(640, w); preview.height = Math.round(preview.width * (h / Math.max(1, w)));
          preview.getContext("2d").drawImage(source, 0, 0, preview.width, preview.height);
          stats.innerHTML = "";
          stats.append(
            el("div", { class: "ke-stat" }, [el("strong", { text: `${w} × ${h} px` }), el("span", { text: "Dimensions" })]),
            el("div", { class: "ke-stat" }, [el("strong", { text: ((w * h) / 1e6).toFixed(2) + " MP" }), el("span", { text: "Megapixels" })]),
            el("div", { class: "ke-stat" }, [el("strong", { text: fileMeta.size ? (fileMeta.size / 1024).toFixed(1) + " KB" : "Demo" }), el("span", { text: "File Size" })])
          );
          const at = (dpi) => `${(w / dpi).toFixed(2)}" × ${(h / dpi).toFixed(2)}" (${(w / dpi * 2.54).toFixed(1)} × ${(h / dpi * 2.54).toFixed(1)} cm)`;
          dpiOut.textContent =
            `File: ${fileMeta.name}\nType: ${fileMeta.type}\nExact Ratio: ${Math.round(w / g)}:${Math.round(h / g)} (${(w / h).toFixed(2)}:1)\n\nPrint Size Estimates:\n• 300 DPI (High Quality Print): ${at(300)}\n• 150 DPI (Poster / Standard): ${at(150)}\n• 72 DPI (Screen / Web): ${at(72)}`;
        };
        fileIn.addEventListener("change", async () => {
          const f = fileIn.files && fileIn.files[0]; if (!f) return;
          try {
            source = await loadImg(f);
            fileMeta = { size: f.size, type: f.type || "image", name: f.name };
            render();
          } catch (err) { toast(err.message); }
        });
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Upload Image to Inspect Exact Dimensions, Ratio & DPI Print Size" }), fileIn]),
          el("div", { class: "ke-preview" }, [preview]),
          stats, dpiOut
        ]));
        render();
        return;
      }

      // === Dedicated: Printable Ruled Paper & Dot Journal Sheet ===
      if (s === "lined-paper-pdf" || s === "dot-grid-pdf") {
        const isDot = s === "dot-grid-pdf";
        const spIn = el("input", { type: "range", min: 20, max: 60, value: isDot ? 30 : 34, style: "width:100%;" });
        const colIn = el("input", { type: "color", value: "#94A3B8", style: "width:100%;height:38px;border:none;background:transparent;" });
        const marginChk = el("input", { type: "checkbox", checked: !isDot });
        const c = document.createElement("canvas"); c.width = 794; c.height = 1123;
        const draw = () => {
          const ctx = c.getContext("2d");
          const sp = Number(spIn.value) || 32;
          ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, c.width, c.height);
          ctx.strokeStyle = colIn.value; ctx.fillStyle = colIn.value;
          if (isDot) {
            for (let y = 50; y < c.height - 40; y += sp) {
              for (let x = 50; x < c.width - 40; x += sp) {
                ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill();
              }
            }
          } else {
            ctx.lineWidth = 1;
            for (let y = 90; y < c.height - 40; y += sp) {
              ctx.beginPath(); ctx.moveTo(40, y); ctx.lineTo(c.width - 40, y); ctx.stroke();
            }
            if (marginChk.checked) {
              ctx.strokeStyle = "#EF4444"; ctx.lineWidth = 1.5;
              ctx.beginPath(); ctx.moveTo(100, 0); ctx.lineTo(100, c.height); ctx.stroke();
            }
          }
        };
        [spIn, colIn, marginChk].forEach((n) => n.addEventListener("input", draw));
        draw();
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g3" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Spacing (px)" }), spIn]),
            el("div", { class: "ke-field" }, [el("label", { text: isDot ? "Dot Color" : "Line Color" }), colIn]),
            !isDot ? el("div", { class: "ke-field" }, [el("label", { text: "Red Margin Line" }), marginChk]) : null
          ]),
          el("div", { class: "ke-preview" }, [c]),
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [
            el("button", { type: "button", class: "ksh-btn-cyan", text: "Download A4 Printable PNG", onclick: () => c.toBlob((b) => downloadBlob(b, s + ".png"), "image/png") })
          ])
        ]));
        return;
      }

      // === Dedicated: Multi-Size Favicon Pack Generator ===
      if (s === "favicon-generator") {
        let source = makeDemoCanvas(256, 256, "KU");
        const fileIn = el("input", { class: "ke-in", type: "file", accept: "image/*" });
        const previewRow = el("div", { class: "ke-row", style: "gap:16px;align-items:flex-end;justify-content:center;padding:16px;background:#F8FAFC;border-radius:12px;margin:10px 0;" });
        const htmlOut = el("div", { class: "ke-out", style: "font-family:monospace;font-size:0.78rem;white-space:pre-wrap;" });
        htmlOut.textContent = '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">\n<link rel="icon" type="image/png" sizes="64x64" href="/favicon-64.png">\n<link rel="apple-touch-icon" sizes="192x192" href="/favicon-192.png">';
        const draw = () => {
          previewRow.innerHTML = "";
          [16, 32, 64, 192].forEach((sz) => {
            const fc = document.createElement("canvas");
            fc.width = sz; fc.height = sz;
            fc.getContext("2d").drawImage(source, 0, 0, sz, sz);
            fc.style.cssText = `width:${Math.min(sz, 96)}px;height:${Math.min(sz, 96)}px;border-radius:${Math.round(sz * 0.16)}px;box-shadow:0 4px 12px rgba(15,23,42,0.12);`;
            previewRow.appendChild(el("div", { style: "text-align:center;" }, [
              fc,
              el("div", { style: "font-size:0.72rem;font-weight:700;color:#475569;margin-top:4px;", text: `${sz}×${sz}` }),
              el("button", { type: "button", class: "ksh-btn-ghost", style: "padding:4px 8px;font-size:0.7rem;margin-top:4px;", text: "Save", onclick: () => fc.toBlob((b) => downloadBlob(b, `favicon-${sz}.png`), "image/png") })
            ]));
          });
        };
        fileIn.addEventListener("change", async () => {
          const f = fileIn.files && fileIn.files[0]; if (!f) return;
          try { source = await loadImg(f); draw(); } catch (err) { toast(err.message); }
        });
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Upload Logo / Icon (Square PNG/JPG/WebP recommended)" }), fileIn]),
          previewRow,
          htmlOut,
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [
            el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy HTML <link> Tags", onclick: () => copy(htmlOut.textContent, "Favicon HTML copied!") })
          ])
        ]));
        draw();
        return;
      }

      const pr = sv.preset || {};
      const pw = Math.max(16, Math.min(4000, Number(pr.w) || 800));
      const ph = Math.max(16, Math.min(4000, Number(pr.h) || 500));
      let source = makeDemoCanvas(pw, ph, pr.label || sv.name);
      let origBytes = 0;

      const fileIn = el("input", { class: "ke-in", type: "file", accept: "image/*" });
      const fmtSel = el("select", { class: "ke-sel" }, [["image/jpeg","JPG"],["image/png","PNG"],["image/webp","WebP"]].map(([v,t]) => el("option", { value: v, text: t })));
      if (pr.fmt) fmtSel.value = pr.fmt;
      const qualIn = el("input", { type: "range", min: 10, max: 100, value: 82, style: "width:100%;" });
      const wIn = el("input", { class: "ke-in", type: "number", value: pw, min: 16, max: 4000 });
      const hIn = el("input", { class: "ke-in", type: "number", value: ph, min: 16, max: 4000 });
      const extraIn = el("input", { class: "ke-in", type: "text", value: s === "meme-caption-maker" ? "TOP TEXT | BOTTOM TEXT" : "@khatuuniversal" });
      const bgCol = el("input", { type: "color", value: "#DBEAFE", style: "width:100%;height:38px;border:none;background:transparent;" });
      const filterSel = el("select", { class: "ke-sel" }, [["none","Normal"],["grayscale(100%)","Grayscale"],["sepia(100%)","Sepia"],["invert(100%)","Invert"],["blur(5px)","Soft Blur"],["contrast(1.35) brightness(1.1)","Vibrant"]].map(([v,t]) => el("option", { value: v, text: t })));
      if (pr.filter) filterSel.value = pr.filter;
      const sizePreset = el("select", { class: "ke-sel" }, [
        ["passport","India Passport 35×45mm (413×531px)"],
        ["2x2","US/Exam 2×2in (600×600px)"],
        ["yt","YouTube Thumb 16:9 (1280×720)"],
        ["reel","Shorts / Reels 9:16 (720×1280)"],
        ["sq","Avatar 1:1 (600×600)"]
      ].map(([v,t]) => el("option", { value: v, text: t })));
      if (s === "thumbnail-safe-zone" || s === "caption-safe-zone") sizePreset.value = "yt";
      if (s === "passport-photo-india") sizePreset.value = "passport";
      if (pr.sizePreset) sizePreset.value = pr.sizePreset;

      const canvas = document.createElement("canvas");
      const stats = el("div", { class: "ke-g3", style: "margin:10px 0;" });
      const infoOut = el("div", { class: "ke-out hidden", style: "margin-top:8px;" });
      const swatches = el("div", { class: "ke-row", style: "margin-top:8px;" });

      const updateCanvas = () => {
        const sw = source.width || 800, sh = source.height || 500;
        let tw = Math.max(16, Math.min(4000, Number(wIn.value) || sw));
        let th = Math.max(16, Math.min(4000, Number(hIn.value) || sh));
        if (["passport-photo-india", "thumbnail-safe-zone", "caption-safe-zone", "aspect-ratio-frame", "img-cropper"].includes(s)) {
          const map = { passport: [413,531], "2x2": [600,600], yt: [1280,720], reel: [720,1280], sq: [600,600] };
          [tw, th] = map[sizePreset.value] || [800, 600];
        }
        canvas.width = tw; canvas.height = th;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, tw, th);

        if (s === "passport-photo-india" || s === "aspect-ratio-frame") {
          ctx.fillStyle = bgCol.value; ctx.fillRect(0, 0, tw, th);
        }
        if (s === "rounded-corners") {
          const r = Math.min(tw, th) * 0.14;
          ctx.beginPath();
          ctx.moveTo(r, 0); ctx.lineTo(tw - r, 0); ctx.quadraticCurveTo(tw, 0, tw, r);
          ctx.lineTo(tw, th - r); ctx.quadraticCurveTo(tw, th, tw - r, th);
          ctx.lineTo(r, th); ctx.quadraticCurveTo(0, th, 0, th - r);
          ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.closePath(); ctx.clip();
        }
        ctx.save();
        if (s === "mirror-flip-tool") { ctx.translate(tw, 0); ctx.scale(-1, 1); }
        if (s === "img-filters" || s === "blur-pixelate" || s === "brightness-contrast") {
          ctx.filter = s === "blur-pixelate" ? "blur(6px)" : filterSel.value;
        }
        const scale = (s === "aspect-ratio-frame") ? Math.min(tw / sw, th / sh) : Math.max(tw / sw, th / sh);
        const dw = sw * scale, dh = sh * scale;
        ctx.drawImage(source, (tw - dw) / 2, (th - dh) / 2, dw, dh);
        ctx.restore();

        if (s === "watermark-adder" || s === "watermark-text-designer") {
          ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.font = "bold " + Math.max(18, Math.round(tw * 0.05)) + "px Outfit, sans-serif";
          ctx.textAlign = "right"; ctx.shadowColor = "rgba(15,23,42,0.55)"; ctx.shadowBlur = 8;
          ctx.fillText(extraIn.value, tw - 20, th - 20);
          ctx.shadowBlur = 0;
        }
        if (s === "meme-caption-maker") {
          const [top, bot] = (extraIn.value || "TOP | BOTTOM").split("|").map((x) => x.trim().toUpperCase());
          ctx.font = "900 " + Math.max(22, Math.round(th * 0.1)) + "px Outfit, sans-serif";
          ctx.textAlign = "center"; ctx.strokeStyle = "#000"; ctx.lineWidth = 6; ctx.fillStyle = "#FFF";
          if (top) { ctx.strokeText(top, tw / 2, th * 0.14); ctx.fillText(top, tw / 2, th * 0.14); }
          if (bot) { ctx.strokeText(bot, tw / 2, th * 0.92); ctx.fillText(bot, tw / 2, th * 0.92); }
        }
        if (s === "thumbnail-safe-zone" || s === "caption-safe-zone") {
          ctx.strokeStyle = "rgba(0,229,255,0.9)"; ctx.lineWidth = 4; ctx.setLineDash([12, 8]);
          ctx.strokeRect(tw * 0.08, th * 0.1, tw * 0.84, th * 0.8);
          ctx.setLineDash([]);
        }

        const q = Number(qualIn.value) / 100;
        const dataUrl = canvas.toDataURL(fmtSel.value, q);
        const outBytes = Math.round((dataUrl.length * 3) / 4);
        stats.innerHTML = "";
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: tw + "×" + th }), el("span", { text: "Dimensions" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: origBytes ? (origBytes / 1024).toFixed(1) + " KB" : "Demo" }), el("span", { text: "Original Size" })]));
        stats.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: (outBytes / 1024).toFixed(1) + " KB" }), el("span", { text: "Output Size" })]));

        if (s === "base64-img-encoder") {
          infoOut.classList.remove("hidden"); infoOut.textContent = dataUrl.slice(0, 600) + (dataUrl.length > 600 ? "... (" + dataUrl.length + " chars total)" : "");
        }
        if (s === "dpi-info-viewer") {
          infoOut.classList.remove("hidden");
          infoOut.textContent = `Source: ${sw} x ${sh} px\nMegapixels: ${((sw * sh) / 1e6).toFixed(2)} MP\nAspect Ratio: ${(sw / sh).toFixed(2)}:1\nFile Size: ${origBytes ? (origBytes / 1024).toFixed(1) + " KB" : "Demo canvas"}`;
        }
        if (s === "palette-extractor") {
          swatches.innerHTML = "";
          const pts = [[0.2,0.2],[0.8,0.2],[0.5,0.5],[0.2,0.8],[0.8,0.8]];
          pts.forEach(([px, py]) => {
            const d = ctx.getImageData(Math.floor(tw * px), Math.floor(th * py), 1, 1).data;
            const hx = rgbToHex(d[0], d[1], d[2]);
            swatches.appendChild(el("button", { type: "button", class: "ksh-btn-ghost", onclick: () => copy(hx, "Copied " + hx) }, [
              el("span", { class: "ke-swatch", style: "background:" + hx + ";width:16px;height:16px;" }),
              el("span", { text: hx })
            ]));
          });
        }
      };

      canvas.style.cursor = s === "img-color-picker" ? "crosshair" : "default";
      canvas.addEventListener("click", (e) => {
        if (s !== "img-color-picker") return;
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width));
        const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height));
        const d = canvas.getContext("2d").getImageData(x, y, 1, 1).data;
        const hx = rgbToHex(d[0], d[1], d[2]);
        infoOut.classList.remove("hidden"); infoOut.textContent = `Picked Pixel (${x}, ${y})\nHEX: ${hx}\nRGB: rgb(${d[0]}, ${d[1]}, ${d[2]})`;
        copy(hx, "Copied " + hx);
      });

      fileIn.addEventListener("change", async () => {
        const f = fileIn.files && fileIn.files[0]; if (!f) return;
        try {
          origBytes = f.size; source = await loadImg(f);
          wIn.value = Math.min(1600, source.width); hIn.value = Math.min(1600, source.height);
          updateCanvas();
        } catch (err) { toast(err.message); }
      });
      [fmtSel, qualIn, wIn, hIn, extraIn, bgCol, filterSel, sizePreset].forEach((n) => {
        n.addEventListener("input", updateCanvas); n.addEventListener("change", updateCanvas);
      });

      const controls = el("div", { class: "ke-g3" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Width (px)" }), wIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Height (px)" }), hIn]),
        el("div", { class: "ke-field" }, [el("label", { text: "Format" }), fmtSel])
      ]);
      const extraControls = el("div", { class: "ke-g2" });
      extraControls.appendChild(el("div", { class: "ke-field" }, [el("label", { text: "Quality Slider" }), qualIn]));
      if (["passport-photo-india","thumbnail-safe-zone","caption-safe-zone","aspect-ratio-frame","img-cropper"].includes(s))
        extraControls.appendChild(el("div", { class: "ke-field" }, [el("label", { text: "Standard Preset" }), sizePreset]));
      if (["passport-photo-india","aspect-ratio-frame"].includes(s))
        extraControls.appendChild(el("div", { class: "ke-field" }, [el("label", { text: "Background Fill" }), bgCol]));
      if (["watermark-adder","watermark-text-designer","meme-caption-maker"].includes(s))
        extraControls.appendChild(el("div", { class: "ke-field" }, [el("label", { text: s === "meme-caption-maker" ? "Top | Bottom Caption" : "Watermark Text" }), extraIn]));
      if (["img-filters","brightness-contrast"].includes(s))
        extraControls.appendChild(el("div", { class: "ke-field" }, [el("label", { text: "Filter Preset" }), filterSel]));

      root.appendChild(el("div", { class: "ke-panel" }, [
        el("div", { class: "ke-field" }, [el("label", { text: "Upload Image (JPG/PNG/WebP, max 15 MB — 100% browser local)" }), fileIn]),
        controls, extraControls,
        el("div", { class: "ke-preview" }, [canvas]),
        stats, swatches, infoOut,
        el("div", { class: "ke-row", style: "margin-top:10px;" }, [
          el("button", { type: "button", class: "ksh-btn-cyan", text: "Download Image", onclick: () => {
            const ext = fmtSel.value === "image/png" ? "png" : fmtSel.value === "image/webp" ? "webp" : "jpg";
            canvas.toBlob((b) => b && downloadBlob(b, s + "." + ext), fmtSel.value, Number(qualIn.value) / 100);
          } }),
          s === "favicon-generator" ? el("button", { type: "button", class: "ksh-btn-ghost", text: "Download 64×64 Icon", onclick: () => {
            const fc = document.createElement("canvas"); fc.width = 64; fc.height = 64; fc.getContext("2d").drawImage(canvas, 0, 0, 64, 64);
            fc.toBlob((b) => downloadBlob(b, "favicon-64.png"), "image/png");
          } }) : null,
          s === "passport-photo-india" ? el("button", { type: "button", class: "ksh-btn-ghost", text: "Download 6-Photo Print Sheet", onclick: () => {
            const sheet = document.createElement("canvas"); sheet.width = 1350; sheet.height = 1150;
            const ctx = sheet.getContext("2d"); ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, 1350, 1150);
            for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) ctx.drawImage(canvas, 30 + c * 435, 30 + r * 555, 413, 531);
            sheet.toBlob((b) => downloadBlob(b, "passport-sheet-india.png"), "image/png");
          } }) : null,
          s === "base64-img-encoder" ? el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Full Data URI", onclick: () => copy(canvas.toDataURL(fmtSel.value, Number(qualIn.value) / 100), "Base64 URI copied!") }) : null
        ])
      ]));
      updateCanvas();
    }
  };
})();
