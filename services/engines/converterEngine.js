/* KHATU UNIVERSAL — Engine 1: Converter Engine (Units, Temp, Base, Color, Roman, Number-to-Words) */
(function () {
  "use strict";

  const TABLES = {
    "conv-length": {
      label: "Length", base: "m",
      units: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 }
    },
    "conv-weight": {
      label: "Weight & Mass", base: "kg",
      units: { mg: 0.000001, g: 0.001, kg: 1, tonne: 1000, oz: 0.0283495, lb: 0.453592, tola: 0.0116638 }
    },
    "conv-area": {
      label: "Area (incl. Indian Bigha & Gaj)", base: "sqm",
      units: { sqft: 0.092903, sqm: 1, sqyd_gaj: 0.836127, acre: 4046.856, hectare: 10000, bigha_std: 2529.285, sqkm: 1e6 }
    },
    "conv-volume": {
      label: "Volume", base: "L",
      units: { mL: 0.001, L: 1, m3: 1000, tsp: 0.00492892, tbsp: 0.0147868, cup: 0.236588, gal_us: 3.78541, gal_uk: 4.54609 }
    },
    "conv-speed": {
      label: "Speed", base: "mps",
      units: { "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, knot: 0.514444 }
    },
    "conv-time": {
      label: "Time", base: "s",
      units: { ms: 0.001, sec: 1, min: 60, hour: 3600, day: 86400, week: 604800, month_30d: 2592000, year_365d: 31536000 }
    },
    "conv-data": {
      label: "Data Storage (SI & Binary)", base: "B",
      units: { bit: 0.125, B: 1, KB: 1000, MB: 1e6, GB: 1e9, TB: 1e12, KiB: 1024, MiB: 1048576, GiB: 1073741824, TiB: 1099511627776 }
    },
    "conv-power": {
      label: "Power", base: "W",
      units: { W: 1, kW: 1000, MW: 1e6, hp: 745.7, "BTU/h": 0.293071 }
    },
    "conv-energy": {
      label: "Energy", base: "J",
      units: { J: 1, kJ: 1000, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6 }
    },
    "conv-pressure": {
      label: "Pressure", base: "Pa",
      units: { Pa: 1, kPa: 1000, bar: 1e5, atm: 101325, psi: 6894.76, mmHg: 133.322 }
    },
    "conv-angle": {
      label: "Angle", base: "deg",
      units: { deg: 1, rad: 180 / Math.PI, grad: 0.9, turn: 360 }
    }
  };

  function toRoman(num) {
    const n = Math.floor(Number(num));
    if (!isFinite(n) || n < 1 || n > 3999) return "Enter an integer from 1 to 3999";
    const vals = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
    let r = "", x = n;
    for (const [v, s] of vals) { while (x >= v) { r += s; x -= v; } }
    return r;
  }

  function fromRoman(str) {
    const s = String(str || "").toUpperCase().trim();
    if (!/^[IVXLCDM]+$/.test(s)) return "Invalid Roman numeral";
    const m = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) {
      const cur = m[s[i]], next = m[s[i+1]] || 0;
      total += cur < next ? -cur : cur;
    }
    return String(total);
  }

  const ONES = ["","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen"];
  const TENS = ["","","Twenty","Thirty","Forty","Fifty","Sixty","Seventy","Eighty","Ninety"];
  function chunkWords(n) {
    let s = "";
    if (n >= 100) { s += ONES[Math.floor(n/100)] + " Hundred "; n %= 100; }
    if (n >= 20) { s += TENS[Math.floor(n/10)] + " "; n %= 10; }
    if (n > 0) s += ONES[n] + " ";
    return s.trim();
  }
  function numberToWordsIndian(n) {
    n = Math.floor(Math.abs(Number(n)));
    if (!isFinite(n) || n > 999999999999) return "Enter a number up to 12 digits";
    if (n === 0) return "Zero";
    const parts = [];
    const cr = Math.floor(n / 1e7); n %= 1e7;
    const lk = Math.floor(n / 1e5); n %= 1e5;
    const th = Math.floor(n / 1e3); n %= 1e3;
    if (cr) parts.push(chunkWords(cr) + " Crore");
    if (lk) parts.push(chunkWords(lk) + " Lakh");
    if (th) parts.push(chunkWords(th) + " Thousand");
    if (n) parts.push(chunkWords(n));
    return parts.join(" ");
  }
  function numberToWordsIntl(n) {
    n = Math.floor(Math.abs(Number(n)));
    if (!isFinite(n) || n > 999999999999) return "Enter a number up to 12 digits";
    if (n === 0) return "Zero";
    const parts = [];
    const b = Math.floor(n / 1e9); n %= 1e9;
    const m = Math.floor(n / 1e6); n %= 1e6;
    const th = Math.floor(n / 1e3); n %= 1e3;
    if (b) parts.push(chunkWords(b) + " Billion");
    if (m) parts.push(chunkWords(m) + " Million");
    if (th) parts.push(chunkWords(th) + " Thousand");
    if (n) parts.push(chunkWords(n));
    return parts.join(" ");
  }

  function hexToRgb(hex) {
    const h = String(hex || "").replace("#", "").trim();
    const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
    if (!/^[0-9a-fA-F]{6}$/.test(f)) return null;
    const v = parseInt(f, 16);
    return { r: (v >> 16) & 255, g: (v >> 8) & 255, b: v & 255 };
  }
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  }

  window.KUServiceEngines.converterEngine = window.KUServiceEngines.conv = {
    render(root, sv, H) {
      const { el, copy } = H;
      const slug = sv.slug;

      if (slug === "conv-temp") {
        const val = el("input", { class: "ke-in", type: "number", value: "25", step: "any" });
        const from = el("select", { class: "ke-sel" }, ["C", "F", "K"].map((u) => el("option", { value: u, text: u === "C" ? "Celsius (°C)" : u === "F" ? "Fahrenheit (°F)" : "Kelvin (K)" })));
        const to = el("select", { class: "ke-sel" }, ["F", "C", "K"].map((u) => el("option", { value: u, text: u === "C" ? "Celsius (°C)" : u === "F" ? "Fahrenheit (°F)" : "Kelvin (K)" })));
        const out = el("strong", { text: "77" });
        const hint = el("p", { class: "ke-note", text: "Formula: (C x 9/5) + 32 = F | C + 273.15 = K" });
        const calc = () => {
          const x = parseFloat(val.value);
          if (!isFinite(x)) { out.textContent = "—"; return; }
          let c = from.value === "C" ? x : from.value === "F" ? (x - 32) * 5 / 9 : x - 273.15;
          let r = to.value === "C" ? c : to.value === "F" ? c * 9 / 5 + 32 : c + 273.15;
          out.textContent = Number(r.toFixed(4)) + " " + to.value;
        };
        [val, from, to].forEach((n) => n.addEventListener("input", calc));
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g3" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Value" }), val]),
            el("div", { class: "ke-field" }, [el("label", { text: "From" }), from]),
            el("div", { class: "ke-field" }, [el("label", { text: "To" }), to])
          ]),
          el("div", { class: "ke-row" }, [
            el("button", { type: "button", class: "ksh-btn-ghost", text: "Swap Units", onclick: () => { const t = from.value; from.value = to.value; to.value = t; calc(); } }),
            el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy Result", onclick: () => copy(out.textContent) })
          ]),
          el("div", { class: "ke-stat", style: "margin-top:12px;" }, [out, el("span", { text: "Converted Temperature" })]),
          hint
        ]));
        calc();
        return;
      }

      if (slug === "conv-mileage") {
        const val = el("input", { class: "ke-in", type: "number", value: "18", step: "any" });
        const from = el("select", { class: "ke-sel" }, [
          el("option", { value: "kml", text: "km/L" }),
          el("option", { value: "mpg_us", text: "MPG (US)" }),
          el("option", { value: "mpg_uk", text: "MPG (UK)" }),
          el("option", { value: "l100", text: "L / 100 km" })
        ]);
        const o1 = el("strong", { text: "—" }), o2 = el("strong", { text: "—" }), o3 = el("strong", { text: "—" }), o4 = el("strong", { text: "—" });
        const calc = () => {
          const x = parseFloat(val.value);
          if (!isFinite(x) || x <= 0) return;
          const kml = from.value === "kml" ? x : from.value === "mpg_us" ? x * 0.425144 : from.value === "mpg_uk" ? x * 0.354006 : 100 / x;
          o1.textContent = kml.toFixed(2) + " km/L";
          o2.textContent = (kml / 0.425144).toFixed(2) + " MPG";
          o3.textContent = (kml / 0.354006).toFixed(2) + " MPG";
          o4.textContent = (100 / kml).toFixed(2) + " L/100km";
        };
        val.addEventListener("input", calc); from.addEventListener("change", calc);
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g2" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Fuel Mileage" }), val]),
            el("div", { class: "ke-field" }, [el("label", { text: "Input Unit" }), from])
          ]),
          el("div", { class: "ke-g4" }, [
            el("div", { class: "ke-stat" }, [o1, el("span", { text: "India km/L" })]),
            el("div", { class: "ke-stat" }, [o2, el("span", { text: "US MPG" })]),
            el("div", { class: "ke-stat" }, [o3, el("span", { text: "UK MPG" })]),
            el("div", { class: "ke-stat" }, [o4, el("span", { text: "L / 100 km" })])
          ])
        ]));
        calc();
        return;
      }

      if (slug === "base-converter") {
        const inp = el("input", { class: "ke-in ke-mono", type: "text", value: "255" });
        const from = el("select", { class: "ke-sel" }, [[10,"Decimal (10)"],[2,"Binary (2)"],[8,"Octal (8)"],[16,"Hex (16)"]].map(([v,t]) => el("option", { value: v, text: t })));
        const o2 = el("strong", { text: "" }), o8 = el("strong", { text: "" }), o10 = el("strong", { text: "" }), o16 = el("strong", { text: "" });
        const calc = () => {
          const n = parseInt(inp.value.trim(), Number(from.value));
          if (!isFinite(n)) { o2.textContent = o8.textContent = o10.textContent = o16.textContent = "Invalid"; return; }
          o2.textContent = n.toString(2);
          o8.textContent = n.toString(8);
          o10.textContent = n.toString(10);
          o16.textContent = n.toString(16).toUpperCase();
        };
        inp.addEventListener("input", calc); from.addEventListener("change", calc);
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g2" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Number" }), inp]),
            el("div", { class: "ke-field" }, [el("label", { text: "Input Base" }), from])
          ]),
          el("div", { class: "ke-g4" }, [
            el("div", { class: "ke-stat" }, [o2, el("span", { text: "Binary" })]),
            el("div", { class: "ke-stat" }, [o8, el("span", { text: "Octal" })]),
            el("div", { class: "ke-stat" }, [o10, el("span", { text: "Decimal" })]),
            el("div", { class: "ke-stat" }, [o16, el("span", { text: "Hex" })])
          ])
        ]));
        calc();
        return;
      }

      if (slug === "roman-numeral") {
        const inp = el("input", { class: "ke-in", type: "text", value: "2026", placeholder: "e.g. 2026 or MMXXVI" });
        const out = el("strong", { text: "MMXXVI" });
        const calc = () => {
          const v = inp.value.trim();
          out.textContent = /^\d+$/.test(v) ? toRoman(v) : fromRoman(v);
        };
        inp.addEventListener("input", calc);
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Enter Integer (1-3999) or Roman Numeral" }), inp]),
          el("div", { class: "ke-stat" }, [out, el("span", { text: "Converted Value" })]),
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy Result", onclick: () => copy(out.textContent) })])
        ]));
        return;
      }

      if (slug === "number-to-words") {
        const inp = el("input", { class: "ke-in", type: "number", value: "1250450" });
        const indOut = el("div", { class: "ke-out" });
        const intlOut = el("div", { class: "ke-out" });
        const calc = () => {
          indOut.textContent = numberToWordsIndian(inp.value);
          intlOut.textContent = numberToWordsIntl(inp.value);
        };
        inp.addEventListener("input", calc);
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Enter Number" }), inp]),
          el("div", { class: "ke-field" }, [el("label", { text: "Indian System (Lakhs / Crores)" }), indOut]),
          el("div", { class: "ke-field" }, [el("label", { text: "International System (Millions / Billions)" }), intlOut]),
          el("div", { class: "ke-row" }, [
            el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy Indian", onclick: () => copy(indOut.textContent) }),
            el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy International", onclick: () => copy(intlOut.textContent) })
          ])
        ]));
        calc();
        return;
      }

      if (slug === "color-converter") {
        const pick = el("input", { type: "color", value: "#00E5FF", style: "width:100%;height:44px;border:none;border-radius:9px;background:transparent;cursor:pointer;" });
        const hexIn = el("input", { class: "ke-in ke-mono", type: "text", value: "#00E5FF" });
        const sHex = el("strong"), sRgb = el("strong"), sHsl = el("strong");
        const swatch = el("div", { style: "height:68px;border-radius:12px;border:1px solid rgba(255,255,255,.2);margin-bottom:12px;background:#00E5FF;" });
        const sync = (hex) => {
          const rgb = hexToRgb(hex);
          if (!rgb) return;
          const norm = "#" + [rgb.r, rgb.g, rgb.b].map((x) => x.toString(16).padStart(2, "0")).join("").toUpperCase();
          const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
          swatch.style.background = norm;
          sHex.textContent = norm;
          sRgb.textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
          sHsl.textContent = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        };
        pick.addEventListener("input", () => { hexIn.value = pick.value.toUpperCase(); sync(pick.value); });
        hexIn.addEventListener("input", () => sync(hexIn.value));
        root.appendChild(el("div", { class: "ke-panel" }, [
          swatch,
          el("div", { class: "ke-g2" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Color Picker" }), pick]),
            el("div", { class: "ke-field" }, [el("label", { text: "HEX Input" }), hexIn])
          ]),
          el("div", { class: "ke-g3" }, [
            el("div", { class: "ke-stat", onclick: () => copy(sHex.textContent), style: "cursor:pointer;" }, [sHex, el("span", { text: "HEX (tap to copy)" })]),
            el("div", { class: "ke-stat", onclick: () => copy(sRgb.textContent), style: "cursor:pointer;" }, [sRgb, el("span", { text: "RGB (tap to copy)" })]),
            el("div", { class: "ke-stat", onclick: () => copy(sHsl.textContent), style: "cursor:pointer;" }, [sHsl, el("span", { text: "HSL (tap to copy)" })])
          ])
        ]));
        sync("#00E5FF");
        return;
      }

      // Standard parameterized table converter
      const cfg = TABLES[slug] || TABLES["conv-length"];
      const keys = Object.keys(cfg.units);
      const val = el("input", { class: "ke-in", type: "number", value: "1", step: "any" });
      const from = el("select", { class: "ke-sel" }, keys.map((k) => el("option", { value: k, text: k })));
      const to = el("select", { class: "ke-sel" }, keys.map((k) => el("option", { value: k, text: k })));
      to.value = keys[Math.min(1, keys.length - 1)];
      const resStrong = el("strong", { text: "—" });
      const allWrap = el("div", { class: "ke-g4", style: "margin-top:12px;" });
      const formula = el("p", { class: "ke-note" });

      const calc = () => {
        const x = parseFloat(val.value);
        if (!isFinite(x)) { resStrong.textContent = "—"; return; }
        const baseVal = x * cfg.units[from.value];
        const out = baseVal / cfg.units[to.value];
        const fmt = (v) => (Math.abs(v) >= 1e9 || (v !== 0 && Math.abs(v) < 1e-4)) ? v.toExponential(4) : String(Number(v.toFixed(6)));
        resStrong.textContent = fmt(out) + " " + to.value;
        formula.textContent = "Factor: 1 " + from.value + " = " + fmt(cfg.units[from.value] / cfg.units[to.value]) + " " + to.value;
        allWrap.innerHTML = "";
        keys.forEach((k) => {
          allWrap.appendChild(el("div", { class: "ke-stat" }, [
            el("strong", { text: fmt(baseVal / cfg.units[k]) }),
            el("span", { text: k })
          ]));
        });
      };
      [val, from, to].forEach((n) => n.addEventListener("input", calc));
      root.appendChild(el("div", { class: "ke-panel" }, [
        el("div", { class: "ke-g3" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Value" }), val]),
          el("div", { class: "ke-field" }, [el("label", { text: "From Unit" }), from]),
          el("div", { class: "ke-field" }, [el("label", { text: "To Unit" }), to])
        ]),
        el("div", { class: "ke-row" }, [
          el("button", { type: "button", class: "ksh-btn-ghost", text: "Swap Units", onclick: () => { const t = from.value; from.value = to.value; to.value = t; calc(); } }),
          el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy Result", onclick: () => copy(resStrong.textContent) })
        ]),
        el("div", { class: "ke-stat", style: "margin-top:12px;" }, [resStrong, el("span", { text: cfg.label + " Result" })]),
        formula,
        allWrap
      ]));
      calc();
    }
  };
})();
