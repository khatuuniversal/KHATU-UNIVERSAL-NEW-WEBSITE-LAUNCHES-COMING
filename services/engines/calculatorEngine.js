/* KHATU UNIVERSAL — Engine 2: Calculator Engine (Finance, India GST, Student, Exam & Science) */
(function () {
  "use strict";

  function safeNum(v, fb) {
    const n = parseFloat(v);
    return isFinite(n) ? n : (fb || 0);
  }
  function gcd(a, b) {
    a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  }
  function lcm(a, b) { return Math.abs(Math.round(a) * Math.round(b)) / gcd(a, b); }

  // Safe zero-eval expression parser for Scientific Calculator
  function evalSafeMath(raw) {
    const s = String(raw || "")
      .replace(/pi/gi, String(Math.PI))
      .replace(/sqrt\(/gi, "Math_sqrt(")
      .replace(/sin\(/gi, "Math_sin(")
      .replace(/cos\(/gi, "Math_cos(")
      .replace(/tan\(/gi, "Math_tan(")
      .replace(/log\(/gi, "Math_log(")
      .replace(/ln\(/gi, "Math_ln(")
      .replace(/\^/g, "**")
      .replace(/\s+/g, "");
    const funcs = {
      Math_sqrt: Math.sqrt,
      Math_sin: (x) => Math.sin(x * Math.PI / 180),
      Math_cos: (x) => Math.cos(x * Math.PI / 180),
      Math_tan: (x) => Math.tan(x * Math.PI / 180),
      Math_log: Math.log10,
      Math_ln: Math.log
    };
    let i = 0;
    function parseExpr() {
      let v = parseTerm();
      while (s[i] === "+" || s[i] === "-") { const op = s[i++]; const r = parseTerm(); v = op === "+" ? v + r : v - r; }
      return v;
    }
    function parseTerm() {
      let v = parsePow();
      while ((s[i] === "*" && s[i+1] !== "*") || s[i] === "/") { const op = s[i++]; const r = parsePow(); v = op === "*" ? v * r : v / r; }
      return v;
    }
    function parsePow() {
      let v = parseUnary();
      if (s[i] === "*" && s[i+1] === "*") { i += 2; return Math.pow(v, parsePow()); }
      return v;
    }
    function parseUnary() {
      if (s[i] === "+") { i++; return parseUnary(); }
      if (s[i] === "-") { i++; return -parseUnary(); }
      if (s[i] === "(") { i++; const v = parseExpr(); if (s[i] === ")") i++; return v; }
      for (const fn of Object.keys(funcs)) {
        if (s.startsWith(fn + "(", i)) {
          i += fn.length + 1;
          const arg = parseExpr();
          if (s[i] === ")") i++;
          return funcs[fn](arg);
        }
      }
      const m = s.slice(i).match(/^\d+(?:\.\d+)?/);
      if (!m) return NaN;
      i += m[0].length;
      return parseFloat(m[0]);
    }
    const res = parseExpr();
    return i === s.length && isFinite(res) ? res : NaN;
  }

  function makeForm(root, H, fields, onCalc, extraAfter) {
    const { el } = H;
    const inputs = {};
    const grid = el("div", { class: "ke-g2" });
    fields.forEach((f) => {
      let node;
      if (f.type === "select") {
        node = el("select", { class: "ke-sel" }, f.options.map((o) => el("option", { value: o[0], text: o[1] })));
        if (f.value != null) node.value = f.value;
      } else {
        node = el("input", { class: "ke-in", type: f.type || "number", value: f.value != null ? String(f.value) : "", step: f.step || "any", placeholder: f.placeholder || "" });
      }
      inputs[f.id] = node;
      grid.appendChild(el("div", { class: "ke-field" }, [el("label", { text: f.label }), node]));
    });
    const outBox = el("div", { class: "ke-g3", style: "margin-top:10px;" });
    const barWrap = el("div", { style: "margin-top:8px;" });
    const noteEl = el("p", { class: "ke-note" });
    const panel = el("div", { class: "ke-panel" }, [grid, barWrap, outBox, noteEl]);
    if (extraAfter) panel.appendChild(extraAfter);
    root.appendChild(panel);

    const run = () => {
      const vals = {};
      Object.keys(inputs).forEach((k) => { vals[k] = inputs[k].value; });
      const res = onCalc(vals) || { stats: [] };
      outBox.innerHTML = "";
      (res.stats || []).forEach(([k, v]) => {
        outBox.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: String(v) }), el("span", { text: k })]));
      });
      barWrap.innerHTML = "";
      if (res.bar && res.bar.total > 0) {
        const pctA = Math.max(0, Math.min(100, (res.bar.a / res.bar.total) * 100));
        barWrap.appendChild(el("div", { class: "ke-bar" }, [
          el("div", { class: "ke-bar-a", style: "width:" + pctA.toFixed(1) + "%" }),
          el("div", { class: "ke-bar-b", style: "width:" + (100 - pctA).toFixed(1) + "%" })
        ]));
        barWrap.appendChild(el("div", { class: "ke-row", style: "justify-content:space-between;font-size:0.74rem;color:var(--muted);" }, [
          el("span", { text: res.bar.labelA + " (" + pctA.toFixed(1) + "%)" }),
          el("span", { text: res.bar.labelB + " (" + (100 - pctA).toFixed(1) + "%)" })
        ]));
      }
      noteEl.textContent = res.note || "";
    };
    Object.values(inputs).forEach((n) => {
      n.addEventListener("input", run);
      n.addEventListener("change", run);
    });
    run();
  }

  window.KUServiceEngines.calculatorEngine = window.KUServiceEngines.calc = {
    render(root, sv, H) {
      const inr = (x) => "₹" + H.formatINR(x);
      const ALIAS = {
        "bmi": "bmi-calculator",
        "bmr": "bmr-calorie-calc",
        "ideal-weight": "bmi-calculator",
        "paint": "paint-estimator",
        "protein": "protein-intake-calc",
        "sleep": "sleep-cycle-calc",
        "tile": "tile-estimator",
        "trip": "trip-budget-india",
        "water": "water-intake-calc"
      };
      const s = ALIAS[sv.slug] || sv.slug;

      if (s === "gst-calculator") {
        return makeForm(root, H, [
          { id: "amt", label: "Amount (₹)", value: 10000 },
          { id: "rate", label: "GST Slab (%)", type: "select", value: "18", options: [["5","5%"],["12","12%"],["18","18%"],["28","28%"]] },
          { id: "mode", label: "Mode", type: "select", value: "add", options: [["add","Add GST (Exclusive)"],["rem","Remove GST (Inclusive)"]] }
        ], (v) => {
          const amt = Math.max(0, safeNum(v.amt)), rate = safeNum(v.rate);
          const base = v.mode === "add" ? amt : amt * 100 / (100 + rate);
          const gst = v.mode === "add" ? amt * rate / 100 : amt - base;
          const total = base + gst;
          return {
            stats: [["Base Amount", inr(base)], ["Total GST", inr(gst)], ["Final Total", inr(total)], ["CGST (" + rate/2 + "%)", inr(gst/2)], ["SGST (" + rate/2 + "%)", inr(gst/2)]],
            bar: { a: base, total, labelA: "Base", labelB: "GST" }
          };
        });
      }
      if (s === "emi-calculator") {
        return makeForm(root, H, [
          { id: "p", label: "Loan Amount (₹)", value: 500000 },
          { id: "r", label: "Annual Interest (%)", value: 9.5 },
          { id: "m", label: "Tenure (Months)", value: 60 }
        ], (v) => {
          const p = Math.max(0, safeNum(v.p)), mr = safeNum(v.r) / 1200, n = Math.max(1, Math.round(safeNum(v.m, 12)));
          const emi = mr === 0 ? p / n : p * mr * Math.pow(1 + mr, n) / (Math.pow(1 + mr, n) - 1);
          const total = emi * n, interest = total - p;
          return {
            stats: [["Monthly EMI", inr(emi)], ["Total Interest", inr(interest)], ["Total Payable", inr(total)]],
            bar: { a: p, total, labelA: "Principal", labelB: "Interest" }
          };
        });
      }
      if (s === "sip-calculator") {
        return makeForm(root, H, [
          { id: "m", label: "Monthly SIP (₹)", value: 5000 },
          { id: "r", label: "Expected Return (% / yr)", value: 12 },
          { id: "y", label: "Years", value: 10 }
        ], (v) => {
          const m = Math.max(0, safeNum(v.m)), i = safeNum(v.r) / 1200, n = Math.max(1, Math.round(safeNum(v.y, 1) * 12));
          const fv = i === 0 ? m * n : m * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
          const inv = m * n, gain = fv - inv;
          return {
            stats: [["Invested", inr(inv)], ["Est. Returns", inr(gain)], ["Future Value", inr(fv)]],
            bar: { a: inv, total: fv, labelA: "Invested", labelB: "Wealth Gain" }
          };
        });
      }
      if (s === "fd-rd-calculator") {
        return makeForm(root, H, [
          { id: "type", label: "Deposit Type", type: "select", value: "fd", options: [["fd","Fixed Deposit (FD)"],["rd","Recurring Deposit (RD/mo)"]] },
          { id: "amt", label: "Amount (₹)", value: 100000 },
          { id: "r", label: "Annual Rate (%)", value: 7.2 },
          { id: "y", label: "Tenure (Years)", value: 5 }
        ], (v) => {
          const amt = Math.max(0, safeNum(v.amt)), r = safeNum(v.r) / 100, y = Math.max(0.25, safeNum(v.y, 1));
          let inv = amt, mat = amt;
          if (v.type === "fd") { mat = amt * Math.pow(1 + r / 4, 4 * y); }
          else {
            const n = Math.round(y * 12), i = r / 12;
            inv = amt * n;
            mat = i === 0 ? inv : amt * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
          }
          return { stats: [["Deposited", inr(inv)], ["Interest Earned", inr(mat - inv)], ["Maturity Value", inr(mat)]], bar: { a: inv, total: mat, labelA: "Principal", labelB: "Interest" } };
        });
      }
      if (s === "interest-calculator") {
        return makeForm(root, H, [
          { id: "p", label: "Principal (₹)", value: 50000 },
          { id: "r", label: "Rate (% / yr)", value: 8 },
          { id: "t", label: "Time (Years)", value: 5 },
          { id: "n", label: "Compoundings / Year", value: 4 }
        ], (v) => {
          const p = Math.max(0, safeNum(v.p)), r = safeNum(v.r) / 100, t = Math.max(0, safeNum(v.t)), n = Math.max(1, safeNum(v.n, 1));
          const si = p * r * t, ci = p * Math.pow(1 + r / n, n * t) - p;
          return { stats: [["Simple Interest", inr(si)], ["Compound Interest", inr(ci)], ["CI Advantage", inr(ci - si)]] };
        });
      }
      if (s === "profit-margin-calc") {
        return makeForm(root, H, [{ id: "cost", label: "Cost Price (₹)", value: 400 }, { id: "sell", label: "Selling Price (₹)", value: 550 }], (v) => {
          const c = safeNum(v.cost), sp = safeNum(v.sell), prof = sp - c;
          return { stats: [["Net Profit", inr(prof)], ["Margin %", sp ? ((prof / sp) * 100).toFixed(2) + "%" : "0%"], ["Markup %", c ? ((prof / c) * 100).toFixed(2) + "%" : "0%"]] };
        });
      }
      if (s === "discount-calculator") {
        return makeForm(root, H, [{ id: "mrp", label: "Original Price (₹)", value: 2499 }, { id: "disc", label: "Discount (%)", value: 25 }], (v) => {
          const m = Math.max(0, safeNum(v.mrp)), d = Math.max(0, Math.min(100, safeNum(v.disc))), save = m * d / 100;
          return { stats: [["You Save", inr(save)], ["Final Price", inr(m - save)], ["Paid %", (100 - d).toFixed(1) + "%"]] };
        });
      }
      if (s === "percentage-calculator") {
        return makeForm(root, H, [{ id: "x", label: "Value X", value: 18 }, { id: "y", label: "Base Value Y", value: 2500 }], (v) => {
          const x = safeNum(v.x), y = safeNum(v.y);
          return { stats: [["X% of Y", ((x / 100) * y).toFixed(2)], ["X is % of Y", y ? ((x / y) * 100).toFixed(2) + "%" : "—"], ["Y + X%", (y * (1 + x / 100)).toFixed(2)]] };
        });
      }
      if (s === "split-bill-calc") {
        return makeForm(root, H, [{ id: "b", label: "Bill Total (₹)", value: 2400 }, { id: "t", label: "Tip (%)", value: 10 }, { id: "p", label: "People", value: 4 }], (v) => {
          const b = Math.max(0, safeNum(v.b)), tip = b * Math.max(0, safeNum(v.t)) / 100, n = Math.max(1, Math.round(safeNum(v.p, 1)));
          return { stats: [["Tip Amount", inr(tip)], ["Grand Total", inr(b + tip)], ["Per Person", inr((b + tip) / n)]] };
        });
      }
      if (s === "salary-ctc-calc") {
        return makeForm(root, H, [{ id: "ctc", label: "Annual CTC (₹)", value: 1200000 }, { id: "pf", label: "PF & Tax Est. (%)", value: 14 }], (v) => {
          const ctc = Math.max(0, safeNum(v.ctc)), ded = ctc * Math.max(0, safeNum(v.pf)) / 100, net = ctc - ded;
          return { stats: [["Monthly Gross", inr(ctc / 12)], ["Monthly Ded. Est.", inr(ded / 12)], ["Monthly In-Hand", inr(net / 12)]], note: "Quick estimate only; actual slab tax varies by regime & deductions." };
        });
      }
      if (s === "break-even-calc") {
        return makeForm(root, H, [{ id: "fc", label: "Fixed Costs (₹)", value: 50000 }, { id: "p", label: "Price per Unit (₹)", value: 500 }, { id: "vc", label: "Variable Cost/Unit (₹)", value: 300 }], (v) => {
          const cm = safeNum(v.p) - safeNum(v.vc);
          const units = cm > 0 ? Math.ceil(safeNum(v.fc) / cm) : 0;
          return { stats: [["Contribution/Unit", inr(cm)], ["Break-Even Units", units || "N/A"], ["Break-Even Revenue", inr(units * safeNum(v.p))]] };
        });
      }
      if (s === "roi-calculator") {
        return makeForm(root, H, [{ id: "inv", label: "Amount Invested (₹)", value: 100000 }, { id: "ret", label: "Amount Returned (₹)", value: 145000 }], (v) => {
          const inv = safeNum(v.inv), net = safeNum(v.ret) - inv;
          return { stats: [["Net Profit/Loss", inr(net)], ["ROI %", inv ? ((net / inv) * 100).toFixed(2) + "%" : "0%"], ["Multiple", inv ? (safeNum(v.ret) / inv).toFixed(2) + "x" : "0x"]] };
        });
      }
      if (s === "unit-price-compare") {
        return makeForm(root, H, [
          { id: "p1", label: "Pack A Price (₹)", value: 120 }, { id: "q1", label: "Pack A Qty (g/ml/pcs)", value: 250 },
          { id: "p2", label: "Pack B Price (₹)", value: 210 }, { id: "q2", label: "Pack B Qty (g/ml/pcs)", value: 500 }
        ], (v) => {
          const u1 = safeNum(v.q1) > 0 ? safeNum(v.p1) / safeNum(v.q1) : 0;
          const u2 = safeNum(v.q2) > 0 ? safeNum(v.p2) / safeNum(v.q2) : 0;
          return { stats: [["Pack A / unit", "₹" + u1.toFixed(3)], ["Pack B / unit", "₹" + u2.toFixed(3)], ["Better Deal", u1 === u2 ? "Equal" : (u1 < u2 ? "Pack A" : "Pack B")]] };
        });
      }
      if (s === "fuel-cost-calc") {
        return makeForm(root, H, [{ id: "d", label: "Distance (km)", value: 300 }, { id: "m", label: "Mileage (km/L)", value: 18 }, { id: "p", label: "Fuel Price (₹/L)", value: 103 }], (v) => {
          const l = safeNum(v.m) > 0 ? safeNum(v.d) / safeNum(v.m) : 0, cost = l * safeNum(v.p);
          return { stats: [["Fuel Needed", l.toFixed(2) + " L"], ["Trip Fuel Cost", inr(cost)], ["Cost per km", safeNum(v.d) > 0 ? "₹" + (cost / safeNum(v.d)).toFixed(2) : "—"]] };
        });
      }
      if (s === "electricity-bill") {
        return makeForm(root, H, [{ id: "w", label: "Appliance Watts", value: 1500 }, { id: "h", label: "Hours / Day", value: 4 }, { id: "r", label: "Rate (₹ / unit kWh)", value: 7.5 }], (v) => {
          const daily = (safeNum(v.w) * safeNum(v.h)) / 1000, monthly = daily * 30;
          return { stats: [["Daily kWh", daily.toFixed(2)], ["Monthly kWh", monthly.toFixed(1)], ["Est. Monthly Bill", inr(monthly * safeNum(v.r))]] };
        });
      }
      if (s === "freelance-rate-calc") {
        return makeForm(root, H, [{ id: "goal", label: "Monthly Income Goal (₹)", value: 80000 }, { id: "hrs", label: "Billable Hours / Week", value: 30 }, { id: "exp", label: "Monthly Expenses (₹)", value: 10000 }], (v) => {
          const mh = Math.max(1, safeNum(v.hrs) * 4.2), rate = (safeNum(v.goal) + safeNum(v.exp)) / mh;
          return { stats: [["Hourly Rate", inr(rate)], ["Day Rate (8h)", inr(rate * 8)], ["Billable Hrs/Mo", mh.toFixed(0)]] };
        });
      }
      if (s === "savings-goal-planner") {
        return makeForm(root, H, [{ id: "goal", label: "Target Amount (₹)", value: 250000 }, { id: "cur", label: "Already Saved (₹)", value: 25000 }, { id: "mo", label: "Months Left", value: 18 }], (v) => {
          const rem = Math.max(0, safeNum(v.goal) - safeNum(v.cur)), m = Math.max(1, safeNum(v.mo, 1));
          return { stats: [["Remaining", inr(rem)], ["Save / Month", inr(rem / m)], ["Save / Week", inr(rem / (m * 4.33))]] };
        });
      }
      if (s === "inflation-estimator") {
        return makeForm(root, H, [{ id: "amt", label: "Current Cost (₹)", value: 100000 }, { id: "inf", label: "Inflation (% / yr)", value: 6 }, { id: "y", label: "Years", value: 10 }], (v) => {
          const fut = safeNum(v.amt) * Math.pow(1 + safeNum(v.inf) / 100, safeNum(v.y));
          const real = safeNum(v.amt) / Math.pow(1 + safeNum(v.inf) / 100, safeNum(v.y));
          return { stats: [["Future Cost", inr(fut)], ["Today's Value Eroded To", inr(real)], ["Cost Increase", ((fut / Math.max(1, safeNum(v.amt)) - 1) * 100).toFixed(1) + "%"]] };
        });
      }
      if (s === "age-calculator") {
        return makeForm(root, H, [{ id: "dob", label: "Date of Birth", type: "date", value: "2002-05-15" }], (v) => {
          const d = new Date(v.dob), now = new Date();
          if (isNaN(d.getTime()) || d > now) return { stats: [["Status", "Pick past date"]] };
          let y = now.getFullYear() - d.getFullYear(), m = now.getMonth() - d.getMonth(), dy = now.getDate() - d.getDate();
          if (dy < 0) { m--; dy += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
          if (m < 0) { y--; m += 12; }
          const next = new Date(now.getFullYear(), d.getMonth(), d.getDate());
          if (next < now) next.setFullYear(now.getFullYear() + 1);
          const bdayDays = Math.ceil((next - now) / 86400000);
          return { stats: [["Age", y + "y " + m + "m " + dy + "d"], ["Total Days", Math.floor((now - d) / 86400000).toLocaleString("en-IN")], ["Next Birthday", bdayDays + " days"]] };
        });
      }
      if (s === "date-difference" || s === "days-countdown") {
        const def = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
        return makeForm(root, H, [
          { id: "d1", label: "Start Date", type: "date", value: new Date().toISOString().slice(0, 10) },
          { id: "d2", label: "End / Target Date", type: "date", value: def }
        ], (v) => {
          const a = new Date(v.d1), b = new Date(v.d2);
          if (isNaN(a.getTime()) || isNaN(b.getTime())) return { stats: [] };
          const days = Math.round((b - a) / 86400000);
          return { stats: [["Days", Math.abs(days) + (days < 0 ? " ago" : " days")], ["Weeks", (Math.abs(days) / 7).toFixed(1)], ["Approx. Months", (Math.abs(days) / 30.44).toFixed(1)]] };
        });
      }
      if (s === "scientific-calculator") {
        const inp = H.el("input", { class: "ke-in ke-mono", type: "text", value: "sin(30) + sqrt(144) * 2" });
        const out = H.el("strong", { text: "24.5" });
        const calc = () => { const r = evalSafeMath(inp.value); out.textContent = isFinite(r) ? String(Number(r.toFixed(8))) : "Syntax error"; };
        inp.addEventListener("input", calc);
        root.appendChild(H.el("div", { class: "ke-panel" }, [
          H.el("div", { class: "ke-field" }, [H.el("label", { text: "Expression (supports + - * / ^ () sin cos tan sqrt log ln pi)" }), inp]),
          H.el("div", { class: "ke-stat" }, [out, H.el("span", { text: "Result (zero-eval safe parser)" })]),
          H.el("div", { class: "ke-row", style: "margin-top:10px;" }, ["sin(45)", "sqrt(256)", "2^10", "log(1000)"].map((ex) => H.el("button", { type: "button", class: "ksh-btn-ghost", text: ex, onclick: () => { inp.value = ex; calc(); } })))
        ]));
        calc();
        return;
      }
      if (s === "gpa-cgpa-percent") {
        return makeForm(root, H, [
          { id: "v", label: "Score Value", value: 8.4 },
          { id: "scale", label: "Scale", type: "select", value: "10", options: [["10","10-Point CGPA (CBSE/AICTE)"],["4","4-Point GPA"]] }
        ], (v) => {
          const x = safeNum(v.v), pct = v.scale === "10" ? Math.min(100, x * 9.5) : Math.min(100, (x / 4) * 100);
          return { stats: [["Estimated %", pct.toFixed(2) + "%"], ["Grade Band", pct >= 75 ? "Distinction" : pct >= 60 ? "First Class" : "Pass"], ["Scale", v.scale + ".0"]] };
        });
      }
      if (s === "attendance-calc") {
        return makeForm(root, H, [{ id: "att", label: "Classes Attended", value: 42 }, { id: "tot", label: "Total Classes Held", value: 60 }, { id: "tgt", label: "Target (%)", value: 75 }], (v) => {
          const a = Math.max(0, safeNum(v.att)), t = Math.max(1, safeNum(v.tot, 1)), tgt = Math.max(1, Math.min(99, safeNum(v.tgt, 75))) / 100;
          const pct = (a / t) * 100;
          const need = pct < tgt * 100 ? Math.ceil((tgt * t - a) / (1 - tgt)) : 0;
          const bunk = pct >= tgt * 100 ? Math.floor((a - tgt * t) / tgt) : 0;
          return { stats: [["Current %", pct.toFixed(1) + "%"], ["Classes Needed", need], ["Safe Skips Left", bunk]] };
        });
      }
      if (s === "quadratic-solver") {
        return makeForm(root, H, [{ id: "a", label: "a", value: 1 }, { id: "b", label: "b", value: -5 }, { id: "c", label: "c", value: 6 }], (v) => {
          const a = safeNum(v.a), b = safeNum(v.b), c = safeNum(v.c);
          if (!a) return { stats: [["Error", "a cannot be 0"]] };
          const d = b * b - 4 * a * c;
          if (d >= 0) {
            return { stats: [["Discriminant", d.toFixed(2)], ["Root 1", ((-b + Math.sqrt(d)) / (2 * a)).toFixed(4)], ["Root 2", ((-b - Math.sqrt(d)) / (2 * a)).toFixed(4)]] };
          }
          const re = (-b / (2 * a)).toFixed(3), im = (Math.sqrt(-d) / (2 * a)).toFixed(3);
          return { stats: [["Discriminant", d.toFixed(2)], ["Root 1", `${re} + ${im}i`], ["Root 2", `${re} - ${im}i`]] };
        });
      }
      if (s === "linear-solver") {
        return makeForm(root, H, [
          { id: "a1", label: "a1 (a1x + b1y = c1)", value: 2 }, { id: "b1", label: "b1", value: 3 }, { id: "c1", label: "c1", value: 13 },
          { id: "a2", label: "a2 (a2x + b2y = c2)", value: 1 }, { id: "b2", label: "b2", value: -1 }, { id: "c2", label: "c2", value: -1 }
        ], (v) => {
          const det = safeNum(v.a1) * safeNum(v.b2) - safeNum(v.a2) * safeNum(v.b1);
          if (det === 0) return { stats: [["Status", "No unique solution"]] };
          const x = (safeNum(v.c1) * safeNum(v.b2) - safeNum(v.c2) * safeNum(v.b1)) / det;
          const y = (safeNum(v.a1) * safeNum(v.c2) - safeNum(v.a2) * safeNum(v.c1)) / det;
          return { stats: [["Determinant", det.toFixed(2)], ["x =", x.toFixed(4)], ["y =", y.toFixed(4)]] };
        });
      }
      if (s === "matrix-2x2-calc") {
        return makeForm(root, H, [
          { id: "a", label: "a (row1, col1)", value: 4 }, { id: "b", label: "b (row1, col2)", value: 7 },
          { id: "c", label: "c (row2, col1)", value: 2 }, { id: "d", label: "d (row2, col2)", value: 6 }
        ], (v) => {
          const a = safeNum(v.a), b = safeNum(v.b), c = safeNum(v.c), d = safeNum(v.d), det = a * d - b * c;
          const inv = det === 0 ? "Singular" : `[${(d/det).toFixed(2)}, ${(-b/det).toFixed(2)}; ${(-c/det).toFixed(2)}, ${(a/det).toFixed(2)}]`;
          return { stats: [["Determinant", det.toFixed(2)], ["Trace", (a + d).toFixed(2)], ["Inverse", inv]] };
        });
      }
      if (s === "lcm-hcf-finder") {
        return makeForm(root, H, [{ id: "nums", label: "Comma-separated integers", type: "text", value: "12, 18, 30" }], (v) => {
          const arr = String(v.nums).split(/[,\s]+/).map((x) => Math.abs(parseInt(x, 10))).filter((x) => isFinite(x) && x > 0);
          if (!arr.length) return { stats: [] };
          const h = arr.reduce((a, b) => gcd(a, b)), l = arr.reduce((a, b) => lcm(a, b));
          return { stats: [["Count", arr.length], ["HCF / GCD", h], ["LCM", l]] };
        });
      }
      if (s === "prime-checker") {
        return makeForm(root, H, [{ id: "n", label: "Positive Integer", value: 97 }], (v) => {
          const n = Math.floor(safeNum(v.n));
          if (n < 2) return { stats: [["Status", "Not Prime"]] };
          let tmp = n, factors = [];
          for (let d = 2; d * d <= tmp; d++) { while (tmp % d === 0) { factors.push(d); tmp /= d; } }
          if (tmp > 1) factors.push(tmp);
          const isP = factors.length === 1;
          return { stats: [["Is Prime?", isP ? "Yes (Prime)" : "Composite"], ["Prime Factors", factors.join(" × ")], ["Divisor Count", factors.length]] };
        });
      }
      if (s === "factorial-npr-ncr") {
        const fact = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
        return makeForm(root, H, [{ id: "n", label: "n (0-170)", value: 10 }, { id: "r", label: "r", value: 3 }], (v) => {
          const n = Math.max(0, Math.min(170, Math.floor(safeNum(v.n)))), r = Math.max(0, Math.min(n, Math.floor(safeNum(v.r))));
          return { stats: [["n!", fact(n).toPrecision(6)], ["nPr", (fact(n) / fact(n - r)).toLocaleString("en-IN")], ["nCr", (fact(n) / (fact(r) * fact(n - r))).toLocaleString("en-IN")]] };
        });
      }
      if (s === "ohms-law-calc") {
        return makeForm(root, H, [{ id: "v", label: "Voltage V (leave 0 to solve)", value: 12 }, { id: "i", label: "Current I (Amps)", value: 2 }, { id: "r", label: "Resistance R (Ohms)", value: 0 }], (vals) => {
          let v = safeNum(vals.v), i = safeNum(vals.i), r = safeNum(vals.r);
          if (!r && v && i) r = v / i;
          else if (!v && i && r) v = i * r;
          else if (!i && v && r) i = v / r;
          return { stats: [["Voltage", v.toFixed(2) + " V"], ["Current", i.toFixed(3) + " A"], ["Resistance", r.toFixed(2) + " Ω"], ["Power", (v * i).toFixed(2) + " W"]] };
        });
      }
      if (s === "speed-distance-time") {
        return makeForm(root, H, [{ id: "d", label: "Distance (km, 0=solve)", value: 120 }, { id: "s", label: "Speed (km/h, 0=solve)", value: 60 }, { id: "t", label: "Time (hours, 0=solve)", value: 0 }], (v) => {
          let d = safeNum(v.d), sp = safeNum(v.s), t = safeNum(v.t);
          if (!t && d && sp) t = d / sp;
          else if (!d && sp && t) d = sp * t;
          else if (!sp && d && t) sp = d / t;
          return { stats: [["Distance", d.toFixed(2) + " km"], ["Speed", sp.toFixed(2) + " km/h"], ["Time", t.toFixed(2) + " hrs"]] };
        });
      }
      if (s === "kinetic-potential") {
        return makeForm(root, H, [{ id: "m", label: "Mass (kg)", value: 10 }, { id: "v", label: "Velocity (m/s)", value: 5 }, { id: "h", label: "Height (m)", value: 20 }], (v) => {
          const ke = 0.5 * safeNum(v.m) * safeNum(v.v) ** 2, pe = safeNum(v.m) * 9.81 * safeNum(v.h);
          return { stats: [["Kinetic Energy", ke.toFixed(2) + " J"], ["Potential Energy", pe.toFixed(2) + " J"], ["Total Energy", (ke + pe).toFixed(2) + " J"]] };
        });
      }
      if (s === "fraction-simplifier") {
        return makeForm(root, H, [{ id: "n", label: "Numerator", value: 24 }, { id: "d", label: "Denominator", value: 36 }], (v) => {
          const n = Math.round(safeNum(v.n)), d = Math.round(safeNum(v.d, 1));
          if (!d) return { stats: [["Error", "Denominator != 0"]] };
          const g = gcd(n, d);
          return { stats: [["Simplified", (n/g) + " / " + (d/g)], ["Decimal", (n/d).toFixed(4)], ["Percent", ((n/d)*100).toFixed(2) + "%"]] };
        });
      }
      if (s === "ratio-proportion") {
        return makeForm(root, H, [{ id: "a", label: "A", value: 4 }, { id: "b", label: "B", value: 6 }, { id: "c", label: "C (A:B = C:X)", value: 10 }], (v) => {
          const a = safeNum(v.a), b = safeNum(v.b), c = safeNum(v.c), g = gcd(a, b);
          return { stats: [["Simplified Ratio", (a/g) + " : " + (b/g)], ["Solved X", a ? ((b * c) / a).toFixed(4) : "—"]] };
        });
      }
      if (s === "conv-bandwidth") {
        return makeForm(root, H, [{ id: "mb", label: "File Size (MB)", value: 1000 }, { id: "mbps", label: "Internet Speed (Mbps)", value: 50 }], (v) => {
          const sec = safeNum(v.mbps) > 0 ? (safeNum(v.mb) * 8) / safeNum(v.mbps) : 0;
          return { stats: [["Seconds", sec.toFixed(1) + " s"], ["Minutes", (sec / 60).toFixed(2) + " min"], ["MB/sec", (safeNum(v.mbps) / 8).toFixed(2)]] };
        });
      }
      if (s === "conv-currency") {
        return makeForm(root, H, [{ id: "amt", label: "Amount", value: 100 }, { id: "rate", label: "Manual Rate (1 unit = ₹)", value: 84.5 }], (v) => {
          const amt = safeNum(v.amt), rate = safeNum(v.rate);
          return { stats: [["Converted (to ₹)", inr(amt * rate)], ["Reverse (₹ to unit)", rate ? (amt / rate).toFixed(2) : "—"]], note: "Editable manual rate works 100% offline with no external API dependency." };
        });
      }
      if (s === "aspect-ratio-calc") {
        return makeForm(root, H, [{ id: "w", label: "Width (px)", value: 1920 }, { id: "h", label: "Height (px)", value: 1080 }, { id: "nw", label: "Target Width", value: 1280 }], (v) => {
          const w = Math.max(1, Math.round(safeNum(v.w, 1))), h = Math.max(1, Math.round(safeNum(v.h, 1))), g = gcd(w, h);
          return { stats: [["Aspect Ratio", (w/g) + " : " + (h/g)], ["Target Height", Math.round((safeNum(v.nw) * h) / w) + " px"], ["Megapixels", ((w * h) / 1e6).toFixed(2) + " MP"]] };
        });
      }
      if (s === "bmi-calculator") {
        return makeForm(root, H, [{ id: "kg", label: "Weight (kg)", value: 68 }, { id: "cm", label: "Height (cm)", value: 170 }], (v) => {
          const m = Math.max(0.5, safeNum(v.cm, 170) / 100), bmi = safeNum(v.kg, 68) / (m * m);
          const cat = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese";
          return { stats: [["BMI", bmi.toFixed(1)], ["Category", cat], ["Healthy kg", (18.5*m*m).toFixed(0) + "-" + (24.9*m*m).toFixed(0)]] };
        });
      }
      if (s === "bmr-calorie-calc") {
        return makeForm(root, H, [{ id: "kg", label: "Weight (kg)", value: 70 }, { id: "cm", label: "Height (cm)", value: 172 }, { id: "age", label: "Age", value: 24 }, { id: "act", label: "Activity Multiplier", type: "select", value: "1.55", options: [["1.2","Sedentary (1.2x)"],["1.375","Light (1.375x)"],["1.55","Moderate (1.55x)"],["1.725","Active (1.725x)"]] }], (v) => {
          const bmr = 10 * safeNum(v.kg) + 6.25 * safeNum(v.cm) - 5 * safeNum(v.age) + 5, tdee = bmr * safeNum(v.act, 1.55);
          return { stats: [["BMR", Math.round(bmr) + " kcal"], ["Maintain", Math.round(tdee) + " kcal"], ["Cut (-400)", Math.round(tdee - 400) + " kcal"]] };
        });
      }
      if (s === "water-intake-calc" || s === "protein-intake-calc") {
        return makeForm(root, H, [{ id: "kg", label: "Body Weight (kg)", value: 65 }, { id: "ex", label: "Exercise (min/day)", value: 30 }], (v) => {
          if (s === "water-intake-calc") {
            const liters = safeNum(v.kg) * 0.033 + (safeNum(v.ex) / 30) * 0.35;
            return { stats: [["Daily Water", liters.toFixed(2) + " L"], ["Glasses (250ml)", Math.ceil(liters * 4)], ["Bottle (1L)", liters.toFixed(1)]] };
          }
          return { stats: [["Normal (0.8g/kg)", Math.round(safeNum(v.kg) * 0.8) + " g"], ["Active (1.4g/kg)", Math.round(safeNum(v.kg) * 1.4) + " g"], ["Muscle (1.8g/kg)", Math.round(safeNum(v.kg) * 1.8) + " g"]] };
        });
      }
      if (s === "sleep-cycle-calc") {
        return makeForm(root, H, [{ id: "bed", label: "Bedtime Hour (0-23)", value: 23 }], (v) => {
          const h = Math.floor(safeNum(v.bed, 23)) % 24;
          const fmt = (hrs) => String(Math.floor(hrs) % 24).padStart(2, "0") + ":" + String(Math.round((hrs % 1) * 60)).padStart(2, "0");
          return { stats: [["4 Cycles (6h)", fmt(h + 6.25)], ["5 Cycles (7.5h)", fmt(h + 7.75)], ["6 Cycles (9h)", fmt(h + 9.25)]], note: "Includes ~15 minutes to fall asleep (90-min sleep cycles)." };
        });
      }
      if (s === "paint-estimator" || s === "tile-estimator") {
        return makeForm(root, H, [{ id: "l", label: "Length (ft)", value: 12 }, { id: "w", label: "Width / Height (ft)", value: 10 }, { id: "u", label: s === "paint-estimator" ? "Coverage sq.ft / L" : "Tile sq.ft each", value: s === "paint-estimator" ? 110 : 4 }], (v) => {
          const area = Math.max(0, safeNum(v.l) * safeNum(v.w)), cov = Math.max(0.1, safeNum(v.u, 1));
          return { stats: [["Total Area", area.toFixed(1) + " sq.ft"], [s === "paint-estimator" ? "Paint (2 coats)" : "Tiles (+10% extra)", s === "paint-estimator" ? (area * 2 / cov).toFixed(1) + " L" : Math.ceil((area / cov) * 1.1) + " pcs"], ["Est. Cost", inr(s === "paint-estimator" ? (area * 2 / cov) * 320 : Math.ceil((area / cov) * 1.1) * 65)]] };
        });
      }
      if (s === "trip-budget-india") {
        return makeForm(root, H, [{ id: "days", label: "Days", value: 4 }, { id: "ppl", label: "Travelers", value: 2 }, { id: "stay", label: "Stay / night (₹)", value: 2200 }, { id: "food", label: "Food / person / day (₹)", value: 700 }, { id: "tr", label: "Transport total (₹)", value: 6000 }], (v) => {
          const d = Math.max(1, safeNum(v.days)), p = Math.max(1, safeNum(v.ppl));
          const total = d * safeNum(v.stay) + d * p * safeNum(v.food) + safeNum(v.tr);
          return { stats: [["Total Budget", inr(total)], ["Per Person", inr(total / p)], ["Per Day", inr(total / d)]] };
        });
      }
      // screen-ppi-dpi fallback
      return makeForm(root, H, [{ id: "w", label: "Width (px)", value: 2400 }, { id: "h", label: "Height (px)", value: 1080 }, { id: "diag", label: "Diagonal (inches)", value: 6.5 }], (v) => {
        const dp = Math.hypot(safeNum(v.w), safeNum(v.h)), ppi = safeNum(v.diag) > 0 ? dp / safeNum(v.diag) : 0;
        return { stats: [["PPI / DPI", ppi.toFixed(1)], ["Dot Pitch", ppi ? (25.4 / ppi).toFixed(3) + " mm" : "—"], ["Diagonal px", Math.round(dp)]] };
      });
    }
  };
})();
