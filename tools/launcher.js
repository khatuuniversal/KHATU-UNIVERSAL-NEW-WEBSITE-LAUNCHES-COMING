/* Featured 16 Unified Super-Tools Launcher (synced 1:1 with /data/catalog/search-index.json) */
(function () {
  "use strict";

  async function init() {
    const grid = document.getElementById("kut-featured-grid");
    if (!grid) return;
    try {
      const r = await fetch("/data/catalog/search-index.json?v=3");
      if (!r.ok) return;
      const items = await r.json();
      if (!Array.isArray(items)) return;
      grid.innerHTML = "";
      const frag = document.createDocumentFragment();
      items.forEach((sv) => {
        const card = document.createElement("article");
        card.className = "ksh-card";
        const tag = document.createElement("span");
        tag.className = "ksh-c-cat";
        tag.textContent = sv.cn || "Super-Tool";
        const h = document.createElement("h3");
        h.className = "ksh-c-title";
        h.textContent = sv.n;
        const p = document.createElement("p");
        p.className = "ksh-c-desc";
        p.textContent = sv.d;
        const a = document.createElement("a");
        a.className = "ksh-btn-cyan";
        a.href = "/services/#" + sv.s;
        a.textContent = "Open Tool";
        card.appendChild(tag);
        card.appendChild(h);
        card.appendChild(p);
        card.appendChild(a);
        frag.appendChild(card);
      });
      grid.appendChild(frag);
    } catch (_) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
