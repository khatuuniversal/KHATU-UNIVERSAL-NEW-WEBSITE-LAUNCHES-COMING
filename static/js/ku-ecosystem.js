/* KHATU UNIVERSAL — Inline Hero KUS Max Search Bridge (zero API keys, zero dynamic code execution) */
(function () {
  "use strict";

  const QUICK_ITEMS = [
    { label: "AI Video Studio Lite", tag: "SOFTWARE", href: "/software/ai-video-studio-lite", keys: "video shorts reels youtube" },
    { label: "Script & Storyboard Generator", tag: "SOFTWARE", href: "/software/script-storyboard-generator", keys: "script storyboard scenes" },
    { label: "Legacy PC Booster", tag: "SOFTWARE", href: "/software/legacy-pc-booster", keys: "pc booster laptop windows linux slow" },
    { label: "Document & PDF Master", tag: "SOFTWARE", href: "/software/document-pdf-master", keys: "document pdf invoice report print" },
    { label: "Audio & Voice Studio", tag: "SOFTWARE", href: "/software/audio-voice-studio", keys: "audio voice podcast tone wpm" },
    { label: "Code Assistant", tag: "SOFTWARE", href: "/software/code-assistant", keys: "code debug api python review" },
    { label: "Flagship Software Hub (Top 6)", tag: "HUB", action: "software-hub", keys: "software hub flagship apps" },
    { label: "3.3 Cr+ Tools Universe", tag: "UNIVERSE", href: "/universe", keys: "3 crore universe quantum lab tools" },
    { label: "1,200+ Services Hub", tag: "SERVICES", href: "/services", keys: "1200 services gst emi passport pdf" },
    { label: "KHATU STORE (APK Apps)", tag: "STORE", page: "store", keys: "store apk apps download" },
    { label: "Study & Science Lab", tag: "LAB", page: "lab", keys: "study lab chemistry biology quiz" }
  ];

  function calcInstant(raw) {
    const s = String(raw || "").trim().toLowerCase();
    const pct = s.match(/^(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)$/);
    if (pct) return `${pct[1]}% of ${pct[2]} = ${Number(((parseFloat(pct[1]) / 100) * parseFloat(pct[2])).toFixed(4))}`;
    const u = s.match(/^(-?\d+(?:\.\d+)?)\s*(km|mi|kg|lb|c|f|bigha)\s+(?:to|in)\s+(km|mi|kg|lb|c|f|sqft)$/i);
    if (u) {
      const v = parseFloat(u[1]), f = u[2].toLowerCase(), t = u[3].toLowerCase();
      if (f === "km" && t === "mi") return `${v} km = ${(v * 0.621371).toFixed(3)} mi`;
      if (f === "mi" && t === "km") return `${v} mi = ${(v * 1.609344).toFixed(3)} km`;
      if (f === "kg" && t === "lb") return `${v} kg = ${(v * 2.20462).toFixed(3)} lb`;
      if (f === "lb" && t === "kg") return `${v} lb = ${(v / 2.20462).toFixed(3)} kg`;
      if (f === "c" && t === "f") return `${v}°C = ${(v * 9 / 5 + 32).toFixed(2)}°F`;
      if (f === "f" && t === "c") return `${v}°F = ${((v - 32) * 5 / 9).toFixed(2)}°C`;
      if (f === "bigha" && t === "sqft") return `${v} bigha = ${(v * 27225).toLocaleString("en-IN")} sqft`;
    }
    return "";
  }

  function runFullSearch(query) {
    const q = String(query || "").trim();
    if (!q) return;
    if (typeof window.goToPage === "function") window.goToPage("search");
    setTimeout(() => {
      const inp = document.getElementById("khatu-search-input");
      const form = document.getElementById("khatu-search-form");
      if (inp && form) {
        inp.value = q;
        form.requestSubmit();
      }
    }, 120);
  }

  function initHeroSearch() {
    const form = document.getElementById("ku-hero-search-form");
    const inp = document.getElementById("ku-hero-search-input");
    const ac = document.getElementById("ku-hero-ac");
    const pill = document.getElementById("ku-hero-instant-pill");
    if (!form || !inp || !ac || !pill) return;

    const close = () => ac.classList.remove("show");

    const paint = () => {
      const raw = inp.value;
      const q = raw.trim().toLowerCase();
      const instant = calcInstant(raw);
      if (instant) {
        pill.textContent = "Instant Answer: " + instant;
        pill.classList.add("show");
      } else {
        pill.classList.remove("show");
      }

      const hits = q
        ? QUICK_ITEMS.filter((it) => it.label.toLowerCase().includes(q) || it.keys.includes(q))
        : QUICK_ITEMS.slice(0, 6);

      ac.innerHTML = "";
      hits.slice(0, 6).forEach((it) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ku-hero-ac-item";
        const left = document.createElement("span");
        left.textContent = it.label;
        const right = document.createElement("span");
        right.className = "ku-hero-ac-tag";
        right.textContent = it.tag;
        b.append(left, right);
        b.addEventListener("mousedown", (e) => {
          e.preventDefault();
          close();
          if (it.action === "software-hub" && typeof window.openSoftwareHub === "function") window.openSoftwareHub();
          else if (it.href) window.location.href = it.href;
          else if (it.page && typeof window.goToPage === "function") window.goToPage(it.page);
        });
        ac.appendChild(b);
      });
      if (hits.length) ac.classList.add("show");
      else close();
    };

    inp.addEventListener("input", paint);
    inp.addEventListener("focus", paint);
    inp.addEventListener("blur", () => setTimeout(close, 160));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      close();
      runFullSearch(inp.value);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initHeroSearch, { once: true });
  else initHeroSearch();
})();
