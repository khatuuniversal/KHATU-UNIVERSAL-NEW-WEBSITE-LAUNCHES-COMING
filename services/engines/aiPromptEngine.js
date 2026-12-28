/* KHATU UNIVERSAL — Engine 7: AI Prompt Engineering & Automation Builder (100+ Presets) */
(function () {
  "use strict";

  const TONES = ["Professional", "Viral / Punchy", "Friendly & Simple", "Technical & Precise", "Executive Summary", "Hindi + English Mix", "Storytelling", "Academic"];
  const FORMATS = ["Step-by-Step Blueprint", "Bullet Checklist", "JSON Output", "Table Format", "Script + Visual Cues", "Short Social Post", "Production Code", "Executive Memo"];

  window.KUServiceEngines.aiPromptEngine = window.KUServiceEngines.prompt = {
    render(root, sv, H) {
      const { el, copy, downloadBlob, toast } = H;
      const pr = sv.preset || {};

      const roleIn = el("input", { class: "ke-in", value: pr.role || "Senior Specialist & Creative Director" });
      const goalIn = el("textarea", { class: "ke-ta", style: "min-height:80px;", value: pr.goal || ("Create a high-impact output for: " + sv.name) });
      const audIn = el("input", { class: "ke-in", value: pr.audience || "Creators, students, developers, and founders in India" });
      const toneSel = el("select", { class: "ke-sel" }, TONES.map((t) => el("option", { value: t, text: t })));
      const fmtSel = el("select", { class: "ke-sel" }, FORMATS.map((f) => el("option", { value: f, text: f })));
      if (pr.tone && TONES.includes(pr.tone)) toneSel.value = pr.tone;
      if (pr.format && FORMATS.includes(pr.format)) fmtSel.value = pr.format;
      const extraIn = el("input", { class: "ke-in", value: pr.constraints || "No fluff, mobile-friendly, accurate facts, actionable examples." });
      const out = el("div", { class: "ke-out", style: "min-height:170px;" });

      const build = () => {
        const lines = [
          "# " + sv.name.toUpperCase() + " — MASTER PROMPT",
          "",
          "## ROLE",
          "Act as a " + (roleIn.value.trim() || "domain expert") + ".",
          "",
          "## OBJECTIVE",
          goalIn.value.trim() || sv.desc,
          "",
          "## TARGET AUDIENCE",
          audIn.value.trim() || "General audience",
          "",
          "## TONE & FORMAT",
          "- Tone: " + toneSel.value,
          "- Output Format: " + fmtSel.value,
          pr.domain ? "- Domain Focus: " + pr.domain : "- Category: " + sv.category,
          "",
          "## CONSTRAINTS & QUALITY BAR",
          "- " + (extraIn.value.trim() || "Clear structure, concise steps, zero placeholders."),
          "- Double-check all numbers, logic, and edge cases before finalizing.",
          "- Include 1 quick real-world example at the end."
        ];
        out.textContent = lines.join("\n");
      };

      const autoGenerate = () => {
        const topics = [
          "Launching a fast mobile-first Indian startup landing page",
          "Creating a viral 45-second tech explainer Reel for students",
          "Designing a zero-latency GST billing dashboard for small shops",
          "Building an interactive AI study assistant for board exam prep"
        ];
        goalIn.value = (pr.goal ? pr.goal + " — " : "") + topics[Math.floor(Math.random() * topics.length)];
        toneSel.value = TONES[Math.floor(Math.random() * TONES.length)];
        fmtSel.value = FORMATS[Math.floor(Math.random() * FORMATS.length)];
        build();
        toast("AI Auto-Generated a fresh structured prompt!");
      };

      [roleIn, goalIn, audIn, toneSel, fmtSel, extraIn].forEach((n) => {
        n.addEventListener("input", build);
        n.addEventListener("change", build);
      });

      const panel = el("div", { class: "ke-panel", "data-ku-autogen-ready": "1" }, [
        el("div", { class: "ke-g2" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "AI Role / Persona" }), roleIn]),
          el("div", { class: "ke-field" }, [el("label", { text: "Target Audience" }), audIn])
        ]),
        el("div", { class: "ke-field" }, [el("label", { text: "Objective / Topic" }), goalIn]),
        el("div", { class: "ke-g2" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Tone" }), toneSel]),
          el("div", { class: "ke-field" }, [el("label", { text: "Output Format" }), fmtSel])
        ]),
        el("div", { class: "ke-field" }, [el("label", { text: "Constraints & Quality Rules" }), extraIn]),
        el("div", { class: "ke-row", style: "margin-bottom:10px;" }, [
          el("button", { type: "button", class: "ksh-btn-cyan", text: "AI Auto-Generate Prompt", onclick: autoGenerate }),
          el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Master Prompt", onclick: () => copy(out.textContent, "Prompt copied!") }),
          el("button", { type: "button", class: "ksh-btn-ghost", text: "Download .md", onclick: () => downloadBlob(new Blob([out.textContent], { type: "text/markdown" }), sv.slug + ".md") })
        ]),
        out
      ]);
      root.appendChild(panel);
      build();
    }
  };
})();
