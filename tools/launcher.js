/* Featured Top 20 Tools Launcher (shares data/services-catalog.json & /services/ engines) */
(function () {
  "use strict";
  const TOP_20 = [
    "img-resizer", "passport-photo-india", "img-to-pdf", "img-color-picker", "thumbnail-safe-zone",
    "qr-generator", "whatsapp-direct", "password-generator", "age-calculator", "pomodoro-timer",
    "word-char-counter", "fancy-bio-fonts", "case-converter", "voice-to-text", "tag-keyword-formatter",
    "gst-calculator", "emi-calculator", "conv-length", "json-formatter", "base64-codec"
  ];

  async function init() {
    const grid = document.getElementById("kut-featured-grid");
    if (!grid) return;
    try {
      const r = await fetch("/data/services-catalog.json?v=1");
      if (!r.ok) return;
      const cat = await r.json();
      const bySlug = new Map(cat.services.map((s) => [s.slug, s]));
      const frag = document.createDocumentFragment();
      TOP_20.forEach((slug) => {
        const sv = bySlug.get(slug);
        if (!sv) return;
        const card = document.createElement("article");
        card.className = "ksh-card";
        const tag = document.createElement("span");
        tag.className = "ksh-c-cat";
        tag.textContent = sv.category;
        const h = document.createElement("h3");
        h.className = "ksh-c-title";
        h.textContent = sv.name;
        const p = document.createElement("p");
        p.className = "ksh-c-desc";
        p.textContent = sv.desc;
        const a = document.createElement("a");
        a.className = "ksh-btn-cyan";
        a.href = "/services/#" + sv.slug;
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
