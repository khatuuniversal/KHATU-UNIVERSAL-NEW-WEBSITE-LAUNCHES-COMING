(function(){
  const CAT_MAP = {
    "svc-mobile": ["live", "platform"],
    "svc-ai": ["live", "ai"],
    "svc-lab": ["live", "lab"],
    "svc-tools": ["live", "lab"],
    "svc-qa": ["live", "platform"],
    "svc-ecommerce": ["soon", "platform"],
    "svc-golden-guard": ["live", "platform"],
    "svc-ai-trainer": ["live", "ai"],
    "svc-mini-tools": ["live", "lab"],
    "svc-daily-quiz": ["live", "lab"],
    "svc-cmdk-profile": ["live", "platform"],
    "svc-store": ["live", "platform"],
    "svc-coder": ["live", "ai"]
  };

  let activeFilter = "all";

  function applySvcFilter(){
    const q = (document.getElementById("ku-svc-search")?.value || "").trim().toLowerCase();
    const catSel = document.getElementById("ku-svc-category")?.value || "all";
    const cards = Array.from(document.querySelectorAll("#page-services .svc-card, #page-services .sector-card"));
    let shown = 0;

    cards.forEach(function(card){
      const id = card.id || "";
      const tags = CAT_MAP[id] || (card.querySelector(".svc-badge.soon") ? ["soon"] : ["live"]);
      const text = (card.textContent || "").toLowerCase();
      const matchChip = (activeFilter === "all") || tags.includes(activeFilter);
      const matchCat = (catSel === "all") || tags.includes(catSel);
      const matchQuery = !q || text.includes(q);
      const show = !card.hasAttribute("hidden") && matchChip && matchCat && matchQuery;
      if (card.hasAttribute("hidden")) card.style.setProperty("display", "none", "important");
      else card.style.display = show ? "" : "none";
      if(show) shown++;
    });

    const csZone = document.getElementById("ku-coming-soon-zone");
    let csShown = 0;
    if(csZone){
      const csCards = Array.from(csZone.querySelectorAll(".ku-cs-card"));
      const showZoneByFilter = (activeFilter === "all" || activeFilter === "soon") && (catSel === "all" || catSel === "soon");
      csCards.forEach(function(c){
        const ok = showZoneByFilter && (!q || (c.textContent || "").toLowerCase().includes(q));
        c.style.display = ok ? "" : "none";
        if(ok) csShown++;
      });
      csZone.style.display = csShown > 0 ? "" : "none";
    }

    const total = cards.length + (csZone ? csZone.querySelectorAll(".ku-cs-card").length : 0);
    const totalShown = shown + csShown;
    const countEl = document.getElementById("ku-svc-count");
    if(countEl) countEl.textContent = "Showing " + totalShown + " of " + total + " services";
    const emptyEl = document.getElementById("ku-svc-empty");
    if(emptyEl) emptyEl.style.display = totalShown === 0 ? "block" : "none";
  }

  document.addEventListener("DOMContentLoaded", function(){
    document.querySelectorAll("[data-kusvcfilter]").forEach(function(btn){
      btn.addEventListener("click", function(){
        activeFilter = btn.getAttribute("data-kusvcfilter") || "all";
        document.querySelectorAll("[data-kusvcfilter]").forEach(function(b){
          b.classList.toggle("active", b === btn);
        });
        applySvcFilter();
      });
    });
    const searchEl = document.getElementById("ku-svc-search");
    if(searchEl) searchEl.addEventListener("input", applySvcFilter);
    const catEl = document.getElementById("ku-svc-category");
    if(catEl) catEl.addEventListener("change", applySvcFilter);
    // Reset to show ALL services every time user clicks into Services tab
    document.querySelectorAll('[data-go="services"]').forEach(function(el){
      el.addEventListener("click", function(){
        activeFilter = "all";
        if(searchEl) searchEl.value = "";
        if(catEl) catEl.value = "all";
        document.querySelectorAll("[data-kusvcfilter]").forEach(function(b){
          b.classList.toggle("active", b.getAttribute("data-kusvcfilter") === "all");
        });
        setTimeout(applySvcFilter, 40);
      });
    });
    applySvcFilter();
    window.kuApplySvcFilter = applySvcFilter;
  });
})();
