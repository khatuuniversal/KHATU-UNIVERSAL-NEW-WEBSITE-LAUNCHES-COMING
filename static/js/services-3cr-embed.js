/* KHATU UNIVERSAL — Live 13,200,000+ (1.3 Crore+) Tools Showcase Embedded Inside Main Site #page-services */
(function () {
  "use strict";

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (k === "class") n.className = attrs[k];
        else if (k === "text") n.textContent = attrs[k];
        else if (k === "style") n.setAttribute("style", attrs[k]);
        else if (k.startsWith("on") && typeof attrs[k] === "function") n.addEventListener(k.slice(2), attrs[k]);
        else n.setAttribute(k, attrs[k]);
      });
    }
    if (Array.isArray(children)) children.forEach((c) => { if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function hslColor(idx) {
    const hue = (195 + idx * 137.508) % 360;
    return `hsl(${hue.toFixed(0)}, 88%, 58%)`;
  }

  async function initEmbed() {
    const host = document.getElementById("ku-3cr-showcase");
    if (!host) return;

    const statsEl = host.querySelector("#ku-3cr-stats");
    const pillsEl = host.querySelector("#ku-3cr-pillars");
    const gridEl = host.querySelector("#ku-3cr-grid");
    const searchIn = host.querySelector("#ku-3cr-quick-search");
    const searchBtn = host.querySelector("#ku-3cr-quick-go");

    let engines = [], sectors = [], domains = [], niches = [], modes = [], proSeeds = null;
    try {
      const [er, cr, dr, nr, mr, pr] = await Promise.all([
        fetch("/data/seeds/engines.json?v=1"),
        fetch("/data/seeds/centuryEngines.json?v=1"),
        fetch("/data/seeds/domains.json?v=2"),
        fetch("/data/seeds/niches.json?v=3"),
        fetch("/data/seeds/modes.json?v=3"),
        fetch("/data/seeds/proFutureSeeds.json?v=3").catch(() => null)
      ]);
      const eData = await er.json();
      const cData = await cr.json();
      sectors = [cData.sector, ...eData.sectors];
      engines = [...cData.engines, ...eData.engines];
      domains = await dr.json();
      niches = await nr.json();
      modes = await mr.json();
      if (pr && pr.ok) proSeeds = await pr.json();
    } catch (_) {
      return;
    }

    const total = engines.length * domains.length * niches.length * modes.length;
    const proCats = (proSeeds && Array.isArray(proSeeds.categories)) ? proSeeds.categories : [];
    const proTotal = proSeeds && proSeeds.engines && proSeeds.domains && proSeeds.modes && proSeeds.formats
      ? proSeeds.engines.length * proSeeds.domains.length * proSeeds.modes.length * proSeeds.formats.length
      : 1000000;

    if (statsEl) {
      statsEl.innerHTML = "";
      statsEl.append(
        el("div", { class: "ku-3cr-stat" }, [el("strong", { "data-ku-count": "1", text: total.toLocaleString("en-IN") + "+" }), el("span", { text: "Free Futuristic Tools" })]),
        el("div", { class: "ku-3cr-stat ku-3cr-stat-gold" }, [el("strong", { "data-ku-count": "1", text: proTotal.toLocaleString("en-IN") + "+" }), el("span", { text: "Pro Future Vault (10L+)" })]),
        el("div", { class: "ku-3cr-stat" }, [el("strong", { "data-ku-count": "1", text: "16" }), el("span", { text: "Curated Services Hub" })]),
        el("div", { class: "ku-3cr-stat" }, [el("strong", { "data-ku-count": "1", text: String(engines.length + (proSeeds ? proSeeds.engines.length : 50)) }), el("span", { text: "Free + Pro Live Engines" })])
      );
      if (window.KUCounters) window.KUCounters.animateAll(statsEl, true);
    }

    const renderGrid = (sectorId) => {
      if (!gridEl) return;
      gridEl.innerHTML = "";

      if (sectorId === "pro-vault") {
        const perCat = proCats.length ? Math.round(proTotal / proCats.length) : 100000;
        proCats.forEach((c) => {
          const col = c.color || "#FFD700";
          const catEngines = (proSeeds.engines || []).filter((eng) => eng.cat === c.id).slice(0, 2).map((eng) => eng.name).join(" · ");
          gridEl.appendChild(el("article", { class: "ku-3cr-card", style: `--cc:${col};` }, [
            el("div", { class: "ku-3cr-card-top" }, [
              el("span", { class: "ku-3cr-tag", text: "PRO VAULT · ₹29–₹4,499" }),
              el("span", { style: `font-size:0.68rem;font-weight:800;color:${col};`, text: `${(perCat / 1e5).toFixed(0)}L+ Tools` })
            ]),
            el("h4", { text: c.name }),
            el("p", { text: catEngines ? `Includes: ${catEngines} and more across 50 domains × 20 modes × 20 formats.` : "Ultra-futuristic Pro Future Vault category unlocked via Google Sign-In & UPI plans." }),
            el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;" }, [
              el("a", { class: "ku-3cr-open", href: `/pro#${c.id}`, text: "Open 10L+ Pro Vault" }),
              el("a", { href: "/pro", style: `font-size:0.72rem;font-weight:700;color:${col};text-decoration:none;`, text: "₹29–₹4,499" })
            ])
          ]));
        });
        return;
      }

      const list = (sectorId === "all" ? engines : engines.filter((e) => e.sectorId === sectorId)).slice(0, 12);
      const d = domains[0] || { id: "cls6", name: "Class 6 NCERT" };
      const n = niches[0] || { id: "student", name: "Student & Exam" };
      const m = modes[2] || modes[0] || { id: "en", name: "English" };

      list.forEach((e, idx) => {
        const col = hslColor(idx);
        const href = `/universe/#/m/${e.id}--${d.id}--${n.id}--${m.id}`;
        gridEl.appendChild(el("article", { class: "ku-3cr-card", style: `--cc:${col};` }, [
          el("div", { class: "ku-3cr-card-top" }, [
            el("span", { class: "ku-3cr-tag", text: e.era ? `ERA ${e.era}` : e.sector }),
            el("span", { style: `font-size:0.68rem;font-weight:700;color:${col};`, text: `${(domains.length * niches.length * modes.length / 1e5).toFixed(0)}L+ Variants` })
          ]),
          el("h4", { text: e.name }),
          el("p", { text: e.desc }),
          el("div", { style: "display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:4px;" }, [
            el("a", { class: "ku-3cr-open", href, text: "Open Live Tool" }),
            el("a", { href: "/universe", style: `font-size:0.72rem;font-weight:700;color:${col};text-decoration:none;`, text: "All Modes" })
          ])
        ]));
      });
    };

    if (pillsEl) {
      pillsEl.innerHTML = "";
      const addPill = (id, label, col, extraClass) => {
        pillsEl.appendChild(el("button", {
          type: "button",
          class: "ku-3cr-pill" + (extraClass ? " " + extraClass : ""),
          style: `--pc:${col};`,
          text: label,
          onclick: () => renderGrid(id)
        }));
      };
      addPill("all", "All 1.3 Cr+ Free Tools", "#0284c7");
      addPill("pro-vault", "Pro Future Vault (10L+)", "#FFD700", "ku-3cr-pill-gold");
      sectors.forEach((s) => addPill(s.id, s.name, s.color || "#0284c7"));
    }

    if (searchBtn && searchIn) {
      const goSearch = () => {
        const q = (searchIn.value || "").trim().toLowerCase();
        if (/10\s*lakh|10l|pro\s*vault|vault|₹|pricing|subscription|empire/.test(q)) {
          window.location.href = "/pro";
          return;
        }
        window.location.href = "/universe";
      };
      searchBtn.addEventListener("click", goSearch);
      searchIn.addEventListener("keydown", (e) => { if (e.key === "Enter") goSearch(); });
    }

    renderGrid("future-lab");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEmbed, { once: true });
  } else {
    initEmbed();
  }
})();
