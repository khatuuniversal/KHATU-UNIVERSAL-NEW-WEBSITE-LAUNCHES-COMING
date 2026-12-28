/* KHATU UNIVERSAL — Engine 5: Developer, Web, Coding & CSS Studio Engine */
(function () {
  "use strict";

  const HTTP_CODES = [
    [200,"OK","Request succeeded cleanly."],
    [201,"Created","Resource created successfully."],
    [204,"No Content","Succeeded with empty body."],
    [301,"Moved Permanently","Permanent URL redirect."],
    [302,"Found","Temporary URL redirect."],
    [304,"Not Modified","Use cached copy."],
    [400,"Bad Request","Invalid syntax or parameters."],
    [401,"Unauthorized","Authentication required."],
    [403,"Forbidden","Server refused access."],
    [404,"Not Found","Resource does not exist."],
    [405,"Method Not Allowed","HTTP method unsupported."],
    [422,"Unprocessable Entity","Validation failed on request body."],
    [429,"Too Many Requests","Rate limit hit; slow down."],
    [500,"Internal Server Error","Unexpected backend failure."],
    [502,"Bad Gateway","Upstream server returned invalid response."],
    [503,"Service Unavailable","Server temporarily overloaded or down."],
    [504,"Gateway Timeout","Upstream server timed out."]
  ];

  async function shaDigest(algo, str) {
    const buf = await crypto.subtle.digest(algo, new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function explainCron(expr) {
    const parts = String(expr || "").trim().split(/\s+/);
    if (parts.length !== 5) return "Enter a standard 5-field cron expression (e.g. 0 9 * * 1-5).";
    const [m, h, dom, mon, dow] = parts;
    return `Runs at minute: ${m}, hour: ${h}, day-of-month: ${dom}, month: ${mon}, day-of-week: ${dow}\nExample reading: ${m === "0" && h === "9" && dow === "1-5" ? "Every weekday at 09:00" : "Custom schedule evaluated in configured timezone."}`;
  }

  window.KUServiceEngines.devCodeEngine = window.KUServiceEngines.dev = {
    render(root, sv, H) {
      const { el, copy, downloadBlob, toast } = H;
      const s = sv.slug;

      // HTTP Status Lookup
      if (s === "http-status-lookup") {
        const q = el("input", { class: "ke-in", placeholder: "Search code or meaning (e.g. 404, auth, rate)..." });
        const list = el("div", { style: "margin-top:10px;" });
        const draw = () => {
          list.innerHTML = "";
          const t = q.value.trim().toLowerCase();
          HTTP_CODES.filter(([c, n, d]) => !t || (c + " " + n + " " + d).toLowerCase().includes(t)).forEach(([c, n, d]) => {
            list.appendChild(el("div", { class: "ke-item" }, [
              el("div", null, [el("strong", { style: "color:var(--cyan);", text: c + " " + n }), el("div", { class: "ke-note", text: d })]),
              el("span", { class: "ke-badge " + (c < 300 ? "ok" : c < 500 ? "warn" : "bad"), text: String(c) })
            ]));
          });
        };
        q.addEventListener("input", draw); draw();
        root.appendChild(el("div", { class: "ke-panel" }, [q, list]));
        return;
      }

      // CSS Playgrounds (Box-Shadow, Gradient, Glassmorphism, Flexbox, Border-Radius)
      if (["css-box-shadow", "css-gradient-gen", "css-glassmorphism", "flexbox-playground", "border-radius-preview"].includes(s)) {
        const c1 = el("input", { type: "color", value: "#00E5FF", style: "width:100%;height:38px;border:none;background:transparent;" });
        const c2 = el("input", { type: "color", value: "#0D9488", style: "width:100%;height:38px;border:none;background:transparent;" });
        const r1 = el("input", { type: "range", min: 0, max: 60, value: s === "css-glassmorphism" ? 14 : 24, style: "width:100%;" });
        const sel = el("select", { class: "ke-sel" }, ["center","space-between","space-around","flex-start","flex-end"].map((v) => el("option", { value: v, text: v })));
        const stage = el("div", { class: "ke-preview", style: "min-height:170px;" });
        const box = el("div", { style: "padding:24px 36px;font-weight:800;color:#fff;border-radius:16px;background:#0d1117;border:1px solid rgba(0,229,255,.35);", text: "Live CSS Preview" });
        const code = el("div", { class: "ke-out", style: "margin-top:10px;" });
        const draw = () => {
          const v = Number(r1.value);
          stage.innerHTML = "";
          if (s === "css-box-shadow") {
            const val = `0 ${Math.round(v/2)}px ${v}px rgba(0, 229, 255, 0.35)`;
            box.style.boxShadow = val; box.style.background = "#0d1117"; box.style.backdropFilter = "";
            code.textContent = `box-shadow: ${val};`; stage.appendChild(box);
          } else if (s === "css-gradient-gen") {
            const val = `linear-gradient(${v * 6}deg, ${c1.value} 0%, ${c2.value} 100%)`;
            box.style.background = val; box.style.boxShadow = "none";
            code.textContent = `background: ${val};`; stage.appendChild(box);
          } else if (s === "css-glassmorphism") {
            stage.style.background = `linear-gradient(135deg, ${c1.value}33, ${c2.value}44)`;
            box.style.background = "rgba(13, 17, 23, 0.48)"; box.style.backdropFilter = `blur(${v}px)`;
            code.textContent = `background: rgba(13, 17, 23, 0.48);\nbackdrop-filter: blur(${v}px);\nborder: 1px solid rgba(0, 229, 255, 0.25);`;
            stage.appendChild(box);
          } else if (s === "flexbox-playground") {
            stage.style.display = "flex"; stage.style.flexDirection = "row"; stage.style.justifyContent = sel.value; stage.style.alignItems = "center"; stage.style.gap = Math.max(4, Math.round(v / 2)) + "px";
            ["A", "B", "C"].forEach((t) => stage.appendChild(el("div", { style: "padding:14px 20px;border-radius:10px;background:#00E5FF;color:#05070E;font-weight:800;", text: t })));
            code.textContent = `display: flex;\njustify-content: ${sel.value};\nalign-items: center;\ngap: ${Math.max(4, Math.round(v / 2))}px;`;
          } else {
            box.style.borderRadius = v + "px"; box.style.background = c1.value; box.style.color = "#05070E";
            code.textContent = `border-radius: ${v}px;`; stage.appendChild(box);
          }
        };
        [c1, c2, r1, sel].forEach((n) => n.addEventListener("input", draw));
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g3" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Primary Color" }), c1]),
            el("div", { class: "ke-field" }, [el("label", { text: "Secondary Color" }), c2]),
            el("div", { class: "ke-field" }, [el("label", { text: "Intensity / Angle / Radius" }), r1])
          ]),
          s === "flexbox-playground" ? el("div", { class: "ke-field" }, [el("label", { text: "justify-content" }), sel]) : null,
          stage, code,
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy CSS", onclick: () => copy(code.textContent) })])
        ]));
        draw();
        return;
      }

      // UUID v4 Generator
      if (s === "uuid-v4-gen" || s === "random-test-data") {
        const cnt = el("input", { class: "ke-in", type: "number", value: 5, min: 1, max: 50, style: "max-width:140px;" });
        const out = el("div", { class: "ke-out", style: "margin-top:10px;" });
        const gen = () => {
          const n = Math.max(1, Math.min(50, Number(cnt.value) || 5));
          if (s === "uuid-v4-gen") {
            const arr = [];
            for (let i = 0; i < n; i++) arr.push(crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16); }));
            out.textContent = arr.join("\n");
          } else {
            const names = ["Aarav","Diya","Rohan","Ananya","Kabir","Meera","Vikram","Sana"];
            const cities = ["Jaipur","Delhi","Mumbai","Pune","Bengaluru","Indore"];
            const rows = [];
            for (let i = 1; i <= n; i++) {
              const nm = names[(i * 3) % names.length];
              rows.push({ id: i, name: nm, email: nm.toLowerCase() + i + "@example.com", city: cities[i % cities.length] });
            }
            out.textContent = JSON.stringify(rows, null, 2);
          }
        };
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-row" }, [cnt, el("button", { type: "button", class: "ksh-btn-cyan", text: "Generate", onclick: gen }), el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy", onclick: () => copy(out.textContent) })]),
          out
        ]));
        gen();
        return;
      }

      // Hash Generator (real Web Crypto SHA-256 / SHA-1 / SHA-512)
      if (s === "hash-generator") {
        const ta = el("textarea", { class: "ke-ta ke-mono", value: "KHATU UNIVERSAL" });
        const out = el("div", { class: "ke-out", style: "margin-top:10px;" });
        const run = async () => {
          try {
            const [s1, s256, s512] = await Promise.all([shaDigest("SHA-1", ta.value), shaDigest("SHA-256", ta.value), shaDigest("SHA-512", ta.value)]);
            out.textContent = `SHA-256:\n${s256}\n\nSHA-1:\n${s1}\n\nSHA-512:\n${s512}`;
          } catch (e) { out.textContent = "Web Crypto unavailable: " + e.message; }
        };
        ta.addEventListener("input", run); run();
        root.appendChild(el("div", { class: "ke-panel" }, [el("div", { class: "ke-field" }, [el("label", { text: "Input Text" }), ta]), out, el("div", { class: "ke-row", style: "margin-top:8px;" }, [el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy Hashes", onclick: () => copy(out.textContent) })])]));
        return;
      }

      // Default Code/Data Transformer (JSON, HTML, CSS, JS, SQL, Base64, URL, JWT, Regex, Cron, Markdown, Meta OG, JSON-to-CSV, CSV-to-Table)
      const defaults = {
        "json-formatter": '{"name":"KHATU UNIVERSAL","live":true,"tools":204}',
        "html-formatter": '<div class="card"><h1>Hello</h1><p>World</p></div>',
        "css-minifier": "body {\n  color: #fff;\n  /* comment */\n  background: #05070E;\n}",
        "js-minifier": "// demo comment\nfunction greet(name) {\n  return 'Hi ' + name;\n}",
        "sql-formatter": "select id, name, email from users where active = 1 order by created_at desc limit 10;",
        "base64-codec": "KHATU UNIVERSAL — Fast & Secure",
        "url-codec": "https://khatuuniversal.in/services/?q=free tools & pdf",
        "jwt-decoder": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsIm5hbWUiOiJLaGF0dSBEZW1vIn0.signature",
        "regex-tester": "Order #1024 confirmed for ₹1,250. Ref #2048.",
        "cron-explainer": "0 9 * * 1-5",
        "markdown-previewer": "# Heading\n\nWrite **clean** markdown here.\n- Item 1\n- Item 2",
        "meta-og-generator": "KHATU UNIVERSAL | Free Utility & Creator Tools",
        "json-to-csv": '[{"name":"Aarav","city":"Jaipur"},{"name":"Diya","city":"Delhi"}]',
        "csv-to-table": "Name,City,Role\nAarav,Jaipur,Developer\nDiya,Delhi,Designer"
      };
      const ta = el("textarea", { class: "ke-ta ke-mono", value: defaults[s] || "" });
      const patIn = el("input", { class: "ke-in ke-mono", placeholder: "Regex pattern", value: "#\\d+" });
      const out = el("div", { class: "ke-out", style: "margin-top:10px;" });
      const tableWrap = el("div", { style: "margin-top:10px;overflow-x:auto;" });

      const run = (mode) => {
        const v = ta.value;
        tableWrap.innerHTML = "";
        try {
          if (s === "json-formatter") {
            const parsed = JSON.parse(v);
            out.textContent = mode === "min" ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2);
          } else if (s === "html-formatter") {
            out.textContent = v.replace(/>\s*</g, ">\n<").trim();
          } else if (s === "css-minifier") {
            out.textContent = v.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,])\s*/g, "$1").trim();
          } else if (s === "js-minifier") {
            out.textContent = v.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/\s+/g, " ").trim();
          } else if (s === "sql-formatter") {
            out.textContent = v.replace(/\b(select|from|where|join|left join|inner join|group by|order by|limit|having|insert into|values|update|set)\b/gi, (m) => "\n" + m.toUpperCase()).trim();
          } else if (s === "base64-codec") {
            out.textContent = mode === "dec"
              ? decodeURIComponent(escape(atob(v.trim())))
              : btoa(unescape(encodeURIComponent(v)));
          } else if (s === "url-codec") {
            out.textContent = mode === "dec" ? decodeURIComponent(v) : encodeURIComponent(v);
          } else if (s === "jwt-decoder") {
            const parts = v.trim().split(".");
            if (parts.length < 2) throw new Error("JWT must have header.payload.signature");
            const dec = (p) => JSON.parse(atob(p.replace(/-/g, "+").replace(/_/g, "/")));
            out.textContent = "HEADER:\n" + JSON.stringify(dec(parts[0]), null, 2) + "\n\nPAYLOAD:\n" + JSON.stringify(dec(parts[1]), null, 2);
          } else if (s === "regex-tester") {
            const matches = v.match(new RegExp(patIn.value, "g")) || [];
            out.textContent = matches.length ? `Found ${matches.length} match(es):\n` + matches.join("\n") : "No matches found.";
          } else if (s === "cron-explainer") {
            out.textContent = explainCron(v);
          } else if (s === "meta-og-generator") {
            const t = v.trim().replace(/"/g, "&quot;");
            out.textContent = `<title>${t}</title>\n<meta name="description" content="${t}">\n<meta property="og:title" content="${t}">\n<meta property="og:type" content="website">\n<meta name="twitter:card" content="summary_large_image">`;
          } else if (s === "json-to-csv") {
            const arr = JSON.parse(v);
            if (!Array.isArray(arr) || !arr.length) throw new Error("Provide a JSON array of objects.");
            const cols = Object.keys(arr[0]);
            out.textContent = [cols.join(","), ...arr.map((row) => cols.map((c) => JSON.stringify(row[c] ?? "")).join(","))].join("\n");
          } else if (s === "csv-to-table") {
            const rows = v.trim().split(/\r?\n/).map((l) => l.split(","));
            const tbl = el("table", { class: "ke-table" });
            rows.forEach((cols, i) => {
              const tr = el("tr");
              cols.forEach((c) => tr.appendChild(el(i === 0 ? "th" : "td", { text: c.trim() })));
              tbl.appendChild(tr);
            });
            tableWrap.appendChild(tbl);
            out.textContent = `Rendered ${rows.length} row(s).`;
          } else if (s === "markdown-previewer") {
            // Safe DOM-based Markdown preview (zero innerHTML!)
            v.split(/\r?\n/).forEach((ln) => {
              if (ln.startsWith("### ")) tableWrap.appendChild(el("h4", { text: ln.slice(4) }));
              else if (ln.startsWith("## ")) tableWrap.appendChild(el("h3", { text: ln.slice(3) }));
              else if (ln.startsWith("# ")) tableWrap.appendChild(el("h2", { text: ln.slice(2) }));
              else if (ln.startsWith("- ")) tableWrap.appendChild(el("div", { text: "• " + ln.slice(2) }));
              else if (ln.trim()) tableWrap.appendChild(el("p", { style: "margin:4px 0;", text: ln.replace(/\*\*/g, "") }));
            });
            out.textContent = "Safe preview rendered above.";
          } else {
            out.textContent = v;
          }
        } catch (err) {
          out.textContent = "Error: " + (err && err.message || "Invalid input");
        }
      };

      const btns = el("div", { class: "ke-row", style: "margin-top:8px;" });
      if (s === "json-formatter") {
        btns.appendChild(el("button", { type: "button", class: "ksh-btn-cyan", text: "Format / Validate", onclick: () => run("fmt") }));
        btns.appendChild(el("button", { type: "button", class: "ksh-btn-ghost", text: "Minify", onclick: () => run("min") }));
      } else if (s === "base64-codec" || s === "url-codec") {
        btns.appendChild(el("button", { type: "button", class: "ksh-btn-cyan", text: "Encode", onclick: () => run("enc") }));
        btns.appendChild(el("button", { type: "button", class: "ksh-btn-ghost", text: "Decode", onclick: () => run("dec") }));
      } else {
        btns.appendChild(el("button", { type: "button", class: "ksh-btn-cyan", text: "Run", onclick: () => run("run") }));
      }
      btns.appendChild(el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Output", onclick: () => copy(out.textContent) }));
      btns.appendChild(el("button", { type: "button", class: "ksh-btn-ghost", text: "Download .txt", onclick: () => downloadBlob(new Blob([out.textContent], { type: "text/plain" }), s + ".txt") }));

      ta.addEventListener("input", () => run("default"));
      if (s === "regex-tester") patIn.addEventListener("input", () => run("default"));
      root.appendChild(el("div", { class: "ke-panel" }, [
        s === "regex-tester" ? el("div", { class: "ke-field" }, [el("label", { text: "Regex Pattern" }), patIn]) : null,
        el("div", { class: "ke-field" }, [el("label", { text: "Input" }), ta]),
        btns, tableWrap, out
      ]));
      run("default");
    }
  };
})();
