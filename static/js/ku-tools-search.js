/* KHATU UNIVERSAL — Dedicated All Tools Search Overlay (v1)
 * Opens ONLY from the header search button (#open-search-btn) or Ctrl+K.
 * Completely separate from Khatu Search (web search page).
 * Searches across:
 *   1. Built-in site tools & hubs (Daily Tools, Study Lab, Khatu Store, etc.)
 *   2. Top 6 Flagship Software Apps (/software/<slug>)
 *   3. 16 Services Hub (/data/catalog/search-index.json)
 *   4. 1.3 Cr+ Tools Universe engines (/data/seeds/engines.json & centuryEngines.json)
 * Shows visible matching tool keywords on every result.
 */
(function () {
  "use strict";

  var POPULAR_KEYWORDS = [
    "pdf", "qr", "upi", "gst", "image", "password", "resume",
    "video", "age", "bmi", "study", "apk", "quantum", "bug"
  ];

  var BUILTIN_TOOLS = [
    {
      title: "Daily & Worker Tools",
      desc: "Tally counter, daily wage & OT calculator, bulk material estimator, and quick notes.",
      group: "Site Tools",
      badge: "Daily Tools",
      color: "#F59E0B",
      keywords: ["daily", "worker", "tally", "counter", "wage", "salary", "overtime", "bricks", "bags", "bulk", "notes"],
      action: { type: "page", page: "tools" }
    },
    {
      title: "Smart Tally Counter",
      desc: "Count bricks, bags, stock & daily work units with instant browser save.",
      group: "Site Tools",
      badge: "Counter",
      color: "#0EA5E9",
      keywords: ["tally", "counter", "count", "bricks", "cement", "bags", "stock", "units"],
      action: { type: "page", page: "tools" }
    },
    {
      title: "Daily Wage Calculator",
      desc: "Calculate days × rate + overtime hours − advance deductions instantly.",
      group: "Site Tools",
      badge: "Calculator",
      color: "#10B981",
      keywords: ["wage", "salary", "overtime", "ot", "advance", "dihadi", "labour", "calculator", "money"],
      action: { type: "page", page: "tools" }
    },
    {
      title: "Study Lab & Saved Notebook",
      desc: "Virtual chemistry reactions, burner timer, physics lab, daily quiz & Notebook Pro.",
      group: "Site Tools",
      badge: "Study Lab",
      color: "#16A34A",
      keywords: ["study", "lab", "chemistry", "reaction", "physics", "biology", "quiz", "notebook", "notes", "science"],
      action: { type: "page", page: "lab" }
    },
    {
      title: "Google NotebookLM & Gemini Hub",
      desc: "Link NotebookLM or Gemini App URLs and export Study Lab notes in one click.",
      group: "Site Tools",
      badge: "Google AI",
      color: "#2563EB",
      keywords: ["notebooklm", "gemini", "google", "ai", "notes", "export", "markdown", "study"],
      action: { type: "page", page: "lab" }
    },
    {
      title: "KHATU STORE (APK Marketplace)",
      desc: "Browse, download, update, review, and submit verified Android .apk / .aab apps.",
      group: "Site Tools",
      badge: "App Store",
      color: "#059669",
      keywords: ["store", "khatu store", "apk", "aab", "android", "download", "app", "submit", "marketplace"],
      action: { type: "page", page: "store" }
    },
    {
      title: "Mobile App Development Studio",
      desc: "Generate mobile app blueprints, screens, Kotlin & Flutter project bundles by topic.",
      group: "Site Tools",
      badge: "App Studio",
      color: "#7C3AED",
      keywords: ["mobile", "app", "studio", "apk", "android", "flutter", "kotlin", "builder", "development"],
      action: { type: "page", page: "appstudio" }
    },
    {
      title: "AI Coding Agent",
      desc: "Build, edit, and preview websites & apps live with multi-model AI.",
      group: "Site Tools",
      badge: "AI Agent",
      color: "#2563EB",
      keywords: ["coding", "agent", "ai", "code", "website", "app", "build", "chat", "developer"],
      action: { type: "coding-agent" }
    },
    {
      title: "Golden Box (Free Vault)",
      desc: "Write one permanent message with optional photo — locked free until 1 Jan 2028.",
      group: "Site Tools",
      badge: "Free Vault",
      color: "#D97706",
      keywords: ["golden", "box", "vault", "free", "comment", "photo", "lock", "memory", "2028"],
      action: { type: "golden-guard" }
    },
    {
      title: "10L+ Pro Future Vault",
      desc: "1,000,000+ next-gen tools directory with instant one-time access tiers.",
      group: "Universe",
      badge: "Pro Vault",
      color: "#0D9488",
      keywords: ["pro", "vault", "10 lakh", "future", "premium", "ai", "quantum", "enterprise"],
      action: { type: "href", href: "/pro" }
    },
    {
      title: "Top 20 Free Utility Tools",
      desc: "Quick hub of the 20 most-used client-side image, PDF, QR & creator tools.",
      group: "Services",
      badge: "Top 20",
      color: "#0284C7",
      keywords: ["top 20", "free", "tools", "utility", "creator", "pdf", "qr", "image", "upi", "gst"],
      action: { type: "href", href: "/tools" }
    },
    {
      title: "FAQ & Process",
      desc: "Our 4-step workflow and clear answers to common KHATU UNIVERSAL questions.",
      group: "Site Tools",
      badge: "Help",
      color: "#6366F1",
      keywords: ["faq", "process", "help", "questions", "answers", "workflow", "steps", "guide"],
      action: { type: "page", page: "faq" }
    },
    {
      title: "Customer Support & Bug Report",
      desc: "Report a bug, run instant auto-repair diagnostics, or reach Customer Care directly.",
      group: "Site Tools",
      badge: "Support",
      color: "#0D9488",
      keywords: ["customer", "support", "bug", "report", "help", "care", "phone", "7348298038", "issue", "fix"],
      action: { type: "page", page: "contact" }
    },
    {
      title: "Your Profile",
      desc: "Manage your Google account, display name, Golden Box & saved stats.",
      group: "Site Tools",
      badge: "Account",
      color: "#2563EB",
      keywords: ["profile", "account", "google", "sign in", "login", "name", "stats"],
      action: { type: "page", page: "profile" }
    },
    {
      title: "AI Video Studio Lite",
      desc: "Flagship script-to-scene storyboard, shot timing & video workflow studio.",
      group: "Software",
      badge: "Software Hub",
      color: "#0EA5E9",
      keywords: ["video", "studio", "ai", "script", "storyboard", "editor", "reel", "youtube", "software"],
      action: { type: "href", href: "/software/ai-video-studio-lite" }
    },
    {
      title: "Script & Storyboard Generator",
      desc: "Create hooks, dialogues, camera cues & structured video scripts instantly.",
      group: "Software",
      badge: "Software Hub",
      color: "#7C3AED",
      keywords: ["script", "storyboard", "youtube", "reels", "shorts", "writer", "dialogue", "ai", "software"],
      action: { type: "href", href: "/software/script-storyboard-generator" }
    },
    {
      title: "Legacy PC Booster",
      desc: "Analyze system bottlenecks and generate lightweight optimization checklists.",
      group: "Software",
      badge: "Software Hub",
      color: "#16A34A",
      keywords: ["pc", "booster", "speed", "windows", "cleanup", "ram", "lag", "optimize", "software"],
      action: { type: "href", href: "/software/legacy-pc-booster" }
    },
    {
      title: "Document / PDF Master",
      desc: "Merge, format, convert, and organize PDFs and documents locally.",
      group: "Software",
      badge: "Software Hub",
      color: "#EF4444",
      keywords: ["document", "pdf", "master", "merge", "split", "convert", "compress", "office", "software"],
      action: { type: "href", href: "/software/document-pdf-master" }
    },
    {
      title: "Audio / Voice Studio",
      desc: "Test mics, generate clean tones, and manage voiceover/audio scripts.",
      group: "Software",
      badge: "Software Hub",
      color: "#F59E0B",
      keywords: ["audio", "voice", "studio", "mic", "sound", "tone", "podcast", "recorder", "software"],
      action: { type: "href", href: "/software/audio-voice-studio" }
    },
    {
      title: "Code Assistant",
      desc: "Built-in smart developer helper for snippets, debugging & refactoring.",
      group: "Software",
      badge: "Software Hub",
      color: "#2563EB",
      keywords: ["code", "assistant", "developer", "debug", "python", "javascript", "snippet", "software"],
      action: { type: "href", href: "/software/code-assistant" }
    }
  ];

  var allItems = BUILTIN_TOOLS.slice();
  var catalogLoaded = false;
  var catalogLoading = false;
  var activeGroup = "All";
  var activeIndex = -1;
  var currentRendered = [];

  var modal, input, resultsEl, metaEl, pillsEl, chipsEl;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function tokenizeKeywords(raw) {
    if (Array.isArray(raw)) {
      return raw.map(function (w) { return String(w).trim().toLowerCase(); }).filter(Boolean);
    }
    var stop = {
      the: 1, and: 1, for: 1, with: 1, your: 1, from: 1, into: 1, that: 1, this: 1,
      are: 1, all: 1, any: 1, get: 1, instant: 1, easily: 1, fast: 1, free: 1
    };
    var seen = {};
    var out = [];
    String(raw || "")
      .toLowerCase()
      .replace(/[^a-z0-9+#\- ]+/g, " ")
      .split(/\s+/)
      .forEach(function (w) {
        if (w.length < 2 || stop[w] || seen[w]) return;
        seen[w] = 1;
        out.push(w);
      });
    return out.slice(0, 14);
  }

  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (term) {
      if (term.length < 2) return;
      var safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(
        new RegExp("(" + safe + ")", "ig"),
        '<mark class="ku-ts-mark">$1</mark>'
      );
    });
    return out;
  }

  function loadFullCatalog() {
    if (catalogLoaded || catalogLoading) return;
    catalogLoading = true;
    updateMeta("Loading 16 super-tools & keywords...");

    var p1 = fetch("/data/catalog/search-index.json?v=3")
      .then(function (r) { return r.ok ? r.json() : []; })
      .catch(function () { return []; });
    var p2 = fetch("/data/seeds/engines.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
    var p3 = fetch("/data/seeds/centuryEngines.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });

    Promise.all([p1, p2, p3]).then(function (arr) {
      var svcList = Array.isArray(arr[0]) ? arr[0] : [];
      var engData = arr[1];
      var cengData = arr[2];
      var merged = BUILTIN_TOOLS.slice();

      svcList.forEach(function (it) {
        if (!it || !it.n || !it.s) return;
        merged.push({
          title: it.n,
          desc: it.d || "",
          group: "Services",
          badge: it.cn || "Services",
          color: it.col || "#0284C7",
          keywords: tokenizeKeywords(
            (it.k || "") + " " + (it.e || "") + " " + String(it.s).replace(/-/g, " ")
          ),
          rawKey: String((it.k || "") + " " + (it.n || "") + " " + (it.d || "") + " " + (it.cn || "") + " " + (it.s || "")).toLowerCase(),
          action: { type: "href", href: "/services#" + encodeURIComponent(it.s) }
        });
      });

      var pushEngines = function (obj, fallbackBadge) {
        var list = obj && Array.isArray(obj.engines) ? obj.engines : [];
        list.forEach(function (en) {
          if (!en || !en.name || !en.id) return;
          merged.push({
            title: en.name,
            desc: en.desc || "",
            group: "Universe",
            badge: en.sector || fallbackBadge,
            color: en.color || "#7C3AED",
            keywords: tokenizeKeywords(
              en.name + " " + (en.sector || "") + " " + (en.kind || "") + " " + (en.era || "") + " " + (en.desc || "") + " universe"
            ),
            rawKey: String(en.name + " " + (en.desc || "") + " " + (en.sector || "") + " " + (en.kind || "") + " " + (en.era || "") + " " + en.id).toLowerCase(),
            action: { type: "href", href: "/universe#" + encodeURIComponent(en.id) }
          });
        });
      };

      pushEngines(engData, "1.3 Cr+ Universe");
      pushEngines(cengData, "Future Lab");

      allItems = merged;
      catalogLoaded = true;
      catalogLoading = false;
      renderResults();
    });
  }

  function updateMeta(text) {
    if (metaEl) metaEl.textContent = text;
  }

  function launchItem(item) {
    closeToolsSearch();
    if (!item || !item.action) return;
    var act = item.action;
    if (act.type === "href") {
      if (typeof window.kuShowLoader === "function") window.kuShowLoader(900);
      window.location.href = act.href;
      return;
    }
    if (act.type === "coding-agent" && typeof window.openUnifiedAgent === "function") {
      window.openUnifiedAgent("chat");
      return;
    }
    if (act.type === "golden-guard" && typeof window.openGoldenGuard === "function") {
      if (typeof window.goToPage === "function") window.goToPage("profile");
      window.openGoldenGuard();
      return;
    }
    if (act.type === "page" && typeof window.goToPage === "function") {
      window.goToPage(act.page);
      return;
    }
    if (act.page) {
      window.location.href = "/#" + encodeURIComponent(act.page);
    }
  }

  function pickDisplayKeywords(item, terms) {
    var kws = Array.isArray(item.keywords) ? item.keywords : [];
    var matched = [];
    var rest = [];
    kws.forEach(function (k) {
      var isHit = terms.some(function (t) { return t.length >= 2 && k.indexOf(t) >= 0; });
      if (isHit) matched.push(k);
      else rest.push(k);
    });
    return matched.concat(rest).slice(0, 5);
  }

  function renderResults() {
    if (!resultsEl || !input) return;
    var raw = input.value.trim().toLowerCase();
    var terms = raw.split(/\s+/).filter(Boolean);

    if (chipsEl) {
      chipsEl.style.display = terms.length ? "none" : "flex";
    }

    var pool = activeGroup === "All"
      ? allItems
      : allItems.filter(function (it) { return it.group === activeGroup; });

    var scored = [];
    if (!terms.length) {
      scored = pool.slice(0, 28).map(function (it) { return { item: it, score: 1 }; });
    } else {
      for (var i = 0; i < pool.length; i++) {
        var it = pool[i];
        var titleL = it.title.toLowerCase();
        var descL = it.desc.toLowerCase();
        var badgeL = (it.badge || "").toLowerCase();
        var kwText = it.rawKey || (it.keywords || []).join(" ");
        var score = 0;
        var allMatched = true;
        for (var j = 0; j < terms.length; j++) {
          var t = terms[j];
          var termHit = false;
          if (titleL === t) { score += 35; termHit = true; }
          else if (titleL.indexOf(t) === 0) { score += 22; termHit = true; }
          else if (titleL.indexOf(t) >= 0) { score += 14; termHit = true; }
          if (badgeL.indexOf(t) >= 0) { score += 8; termHit = true; }
          if (kwText.indexOf(t) >= 0) { score += 6; termHit = true; }
          if (descL.indexOf(t) >= 0) { score += 4; termHit = true; }
          if (!termHit) allMatched = false;
        }
        if (score > 0) {
          if (allMatched && terms.length > 1) score += 18;
          scored.push({ item: it, score: score });
        }
      }
      scored.sort(function (a, b) { return b.score - a.score; });
    }

    var totalMatches = scored.length;
    var shown = scored.slice(0, 36);
    currentRendered = shown.map(function (x) { return x.item; });
    activeIndex = -1;

    if (catalogLoaded) {
      if (terms.length) {
        updateMeta(totalMatches + " tool" + (totalMatches === 1 ? "" : "s") + " found across " + allItems.length.toLocaleString("en-IN") + " searchable tools");
      } else {
        updateMeta("All Tools Search · " + allItems.length.toLocaleString("en-IN") + " tools indexed with keywords");
      }
    }

    if (!shown.length) {
      resultsEl.innerHTML =
        '<div class="ku-ts-empty">' +
        '<strong>No tools matched "' + esc(input.value.trim()) + '"</strong>' +
        '<span>Try keywords like <em>pdf</em>, <em>qr</em>, <em>gst</em>, <em>image</em>, <em>video</em>, <em>age</em>, or <em>quantum</em>.</span>' +
        "</div>";
      return;
    }

    resultsEl.innerHTML = shown
      .map(function (entry, idx) {
        var it = entry.item;
        var kws = pickDisplayKeywords(it, terms);
        var kwHtml = kws.length
          ? '<div class="ku-ts-kws">' +
            kws
              .map(function (k) {
                var hit = terms.some(function (t) { return t.length >= 2 && k.indexOf(t) >= 0; });
                return '<span class="ku-ts-kw' + (hit ? " hit" : "") + '">#' + highlight(k, terms) + "</span>";
              })
              .join("") +
            "</div>"
          : "";
        return (
          '<button type="button" class="ku-ts-item" data-ts-idx="' + idx + '">' +
          '<span class="ku-ts-dot" style="background:' + esc(it.color || "#2563EB") + ';"></span>' +
          '<div class="ku-ts-body">' +
          '<div class="ku-ts-top">' +
          '<strong>' + highlight(it.title, terms) + "</strong>" +
          '<span class="ku-ts-badge">' + esc(it.badge || it.group) + "</span>" +
          "</div>" +
          '<p>' + highlight(it.desc, terms) + "</p>" +
          kwHtml +
          "</div>" +
          "</button>"
        );
      })
      .join("");

    resultsEl.querySelectorAll("[data-ts-idx]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = Number(btn.getAttribute("data-ts-idx"));
        launchItem(currentRendered[idx]);
      });
    });
  }

  function setActiveRow(nextIdx) {
    if (!resultsEl || !currentRendered.length) return;
    var rows = resultsEl.querySelectorAll(".ku-ts-item");
    if (!rows.length) return;
    if (nextIdx < 0) nextIdx = rows.length - 1;
    if (nextIdx >= rows.length) nextIdx = 0;
    activeIndex = nextIdx;
    rows.forEach(function (r, i) {
      r.classList.toggle("is-active", i === activeIndex);
    });
    rows[activeIndex].scrollIntoView({ block: "nearest" });
  }

  function openToolsSearch(prefill) {
    ensureModalDOM();
    if (!modal) return;
    modal.classList.remove("hidden");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("ku-ts-open");
    if (typeof prefill === "string") {
      input.value = prefill;
    }
    loadFullCatalog();
    renderResults();
    setTimeout(function () {
      if (input) input.focus();
    }, 40);
  }

  function closeToolsSearch() {
    if (!modal) return;
    modal.classList.add("hidden");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("ku-ts-open");
  }

  function ensureModalDOM() {
    modal = document.getElementById("search-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "search-modal";
      modal.className = "search-modal hidden";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-label", "All Tools Search");
      document.body.appendChild(modal);
    }
    if (modal.dataset.kuTsReady === "1") {
      input = document.getElementById("global-search-input");
      resultsEl = document.getElementById("search-results");
      metaEl = document.getElementById("ku-ts-meta");
      pillsEl = document.getElementById("ku-ts-pills");
      chipsEl = document.getElementById("ku-ts-chips");
      return;
    }

    modal.dataset.kuTsReady = "1";
    modal.setAttribute("aria-label", "All Tools Search");
    modal.innerHTML =
      '<div class="search-box ku-ts-box">' +
      '<div class="search-top ku-ts-head">' +
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
      '<input id="global-search-input" maxlength="120" type="search" autocomplete="off" placeholder="Search all tools, apps, calculators, or keywords...">' +
      '<span class="kbd-hint">ESC</span>' +
      '<button type="button" id="close-search-btn" class="ai-close" aria-label="Close Tools Search">×</button>' +
      "</div>" +
      '<div class="ku-ts-subbar">' +
      '<div id="ku-ts-meta" class="ku-ts-meta">All Tools Search · Type any tool name or keyword</div>' +
      '<div id="ku-ts-pills" class="ku-ts-pills" role="tablist" aria-label="Filter tool groups">' +
      ["All", "Services", "Software", "Site Tools", "Universe"]
        .map(function (g) {
          return '<button type="button" class="ku-ts-pill' + (g === "All" ? " active" : "") + '" data-ts-group="' + g + '">' + g + "</button>";
        })
        .join("") +
      "</div>" +
      "</div>" +
      '<div id="ku-ts-chips" class="ku-ts-chips">' +
      '<span class="ku-ts-chips-lbl">Keywords:</span>' +
      POPULAR_KEYWORDS.map(function (k) {
        return '<button type="button" class="ku-ts-chip" data-ts-kw="' + k + '">#' + k + "</button>";
      }).join("") +
      "</div>" +
      '<div id="search-results" class="search-results ku-ts-results"></div>' +
      "</div>";

    input = document.getElementById("global-search-input");
    resultsEl = document.getElementById("search-results");
    metaEl = document.getElementById("ku-ts-meta");
    pillsEl = document.getElementById("ku-ts-pills");
    chipsEl = document.getElementById("ku-ts-chips");

    document.getElementById("close-search-btn")?.addEventListener("click", closeToolsSearch);
    modal.addEventListener("click", function (ev) {
      if (ev.target === modal) closeToolsSearch();
    });
    input.addEventListener("input", renderResults);
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        setActiveRow(activeIndex + 1);
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        setActiveRow(activeIndex - 1);
      } else if (ev.key === "Enter" && currentRendered.length) {
        ev.preventDefault();
        launchItem(currentRendered[activeIndex >= 0 ? activeIndex : 0]);
      } else if (ev.key === "Escape") {
        closeToolsSearch();
      }
    });

    pillsEl.querySelectorAll("[data-ts-group]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeGroup = btn.getAttribute("data-ts-group") || "All";
        pillsEl.querySelectorAll("[data-ts-group]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        renderResults();
        input.focus();
      });
    });

    chipsEl.querySelectorAll("[data-ts-kw]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var kw = btn.getAttribute("data-ts-kw") || "";
        input.value = kw;
        renderResults();
        input.focus();
      });
    });
  }

  function bindTriggers() {
    ensureModalDOM();
    // Intercept #open-search-btn in capture phase so it NEVER opens Khatu Search
    document.addEventListener(
      "click",
      function (ev) {
        var btn = ev.target && ev.target.closest ? ev.target.closest("#open-search-btn") : null;
        if (!btn) return;
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        openToolsSearch();
      },
      true
    );

    document.addEventListener(
      "keydown",
      function (ev) {
        if ((ev.ctrlKey || ev.metaKey) && ev.key && ev.key.toLowerCase() === "k") {
          ev.preventDefault();
          ev.stopPropagation();
          openToolsSearch();
        } else if (ev.key === "Escape" && modal && !modal.classList.contains("hidden")) {
          closeToolsSearch();
        }
      },
      true
    );
  }

  window.openToolsSearch = openToolsSearch;
  window.closeToolsSearch = closeToolsSearch;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindTriggers, { once: true });
  } else {
    bindTriggers();
  }
})();
