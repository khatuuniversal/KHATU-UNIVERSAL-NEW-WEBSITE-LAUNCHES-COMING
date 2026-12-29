/* KHATU UNIVERSAL — Live 30,000,000+ (3 Crore+) Tools Showcase Embedded Inside Main Site #page-services */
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

    let engines = [], sectors = [], domains = [], niches = [], modes = [];
    try {
      const [er, cr, dr, nr, mr] = await Promise.all([
        fetch("/data/seeds/engines.json?v=1"),
        fetch("/data/seeds/centuryEngines.json?v=1"),
        fetch("/data/seeds/domains.json?v=2"),
        fetch("/data/seeds/niches.json?v=2"),
        fetch("/data/seeds/modes.json?v=1")
      ]);
      const eData = await er.json();
      const cData = await cr.json();
      sectors = [cData.sector, ...eData.sectors];
      engines = [...cData.engines, ...eData.engines];
      domains = await dr.json();
      niches = await nr.json();
      modes = await mr.json();
    } catch (_) {
      return;
    }

    const total = engines.length * domains.length * niches.length * modes.length;
    if (statsEl) {
      statsEl.innerHTML = "";
      statsEl.append(
        el("div", { class: "ku-3cr-stat" }, [el("strong", { text: total.toLocaleString("en-IN") + "+" }), el("span", { text: "Live Futuristic Tools" })]),
        el("div", { class: "ku-3cr-stat" }, [el("strong", { text: "1,200+" }), el("span", { text: "Curated Services Hub" })]),
        el("div", { class: "ku-3cr-stat" }, [el("strong", { text: String(engines.length) }), el("span", { text: "Core & Future Engines" })]),
        el("div", { class: "ku-3cr-stat" }, [el("strong", { text: `${domains.length} × ${niches.length} × ${modes.length}` }), el("span", { text: "Domains × Niches × Modes" })])
      );
    }

    const renderGrid = (sectorId) => {
      if (!gridEl) return;
      gridEl.innerHTML = "";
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
      const addPill = (id, label, col) => {
        pillsEl.appendChild(el("button", {
          type: "button",
          class: "ku-3cr-pill",
          style: `--pc:${col};`,
          text: label,
          onclick: () => renderGrid(id)
        }));
      };
      addPill("all", "All 3.3 Cr+ Live Tools", "#0284c7");
      sectors.forEach((s) => addPill(s.id, s.name, s.color || "#0284c7"));
    }

    if (searchBtn && searchIn) {
      const goSearch = () => {
        const q = (searchIn.value || "").trim();
        window.location.href = q ? `/universe` : `/universe`;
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
