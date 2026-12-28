/* KHATU UNIVERSAL — Per-Service AI Agent & Universal AI Auto-Generate Toolbar */
(function () {
  "use strict";

  const AGENT_NAMES = {
    "cat-01": ["PixelAgent", "Image & Design Specialist"],
    "cat-02": ["DocAgent", "PDF & Office Specialist"],
    "cat-03": ["CreatorAgent", "YouTube & Reels Strategist"],
    "cat-04": ["LexiAgent", "Writing & Language Editor"],
    "cat-05": ["CodeAgent", "Full-Stack Dev Assistant"],
    "cat-06": ["FinAgent", "India GST & Finance Advisor"],
    "cat-07": ["StudyAgent", "Math & Science Tutor"],
    "cat-08": ["UnitAgent", "Precision Conversion Guide"],
    "cat-09": ["OpsAgent", "Productivity & Security Aide"],
    "cat-10": ["PromptAgent", "AI Prompt Architect"],
    "cat-11": ["LifeAgent", "Daily Health & Travel Planner"],
    "cat-12": ["LabAgent", "Audio, Web & 3D Lab Guide"],
    "exam-sim": ["ExamAgent", "Adaptive Exam & Govt Job Coach"],
    "visual-3d": ["VisualAgent", "3D & Interactive Concept Guide"],
    "vernacular-ai": ["TutorAgent", "Vernacular AI Lesson Tutor"],
    "career-biz": ["BizAgent", "Career & Micro-Business Coach"],
    "creator-video": ["CreatorAgent", "Storyboard & Video Director"],
    "dev-webgl": ["CodeAgent", "No-Code & WebGL Dev Guide"],
    "finance-msme": ["FinAgent", "MSME, GST & Tax Specialist"],
    "eng-land": ["EngAgent", "Engineering & Land Unit Guide"],
    "audio-brain": ["FocusAgent", "Audio & Brain-Training Coach"],
    "privacy-sec": ["GuardAgent", "Privacy, Crypto & P2P Guide"],
    "future-lab": ["FutureAgent", "2076–2126 Century Lab Architect"]
  };

  function smartAutoFill(bodyEl, sv, toast) {
    const inputs = bodyEl.querySelectorAll("input, textarea, select");
    let touched = 0;
    const samples = {
      text: [
        "KHATU UNIVERSAL Smart Sample",
        "Fast modern digital utility built for creators & students in India.",
        "Build, optimize, and launch in minutes with zero setup."
      ],
      number: ["1250", "18", "42", "500", "24", "100"],
      email: ["team@khatuuniversal.in"],
      url: ["https://www.khatuuniversal.in/"],
      date: [new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)]
    };
    inputs.forEach((node) => {
      if (node.closest(".ku-ai-agent-box")) return;
      if (node.type === "file" || node.type === "hidden" || node.type === "checkbox" || node.type === "color" || node.disabled) return;
      if (node.tagName === "SELECT") {
        if (node.options.length > 1) {
          const next = (node.selectedIndex + 1) % node.options.length;
          node.selectedIndex = next;
          node.dispatchEvent(new Event("change", { bubbles: true }));
          node.dispatchEvent(new Event("input", { bubbles: true }));
          touched++;
        }
        return;
      }
      if (node.tagName === "TEXTAREA") {
        if (sv.engine === "dev") {
          node.value = '{"tool":"' + sv.slug + '","status":"live","fast":true,"score":98}';
        } else if (sv.engine === "text") {
          node.value = sv.name + " — Auto-generated sample draft.\n1. Clear structure & key points\n2. Fast readability on mobile\n3. Ready to copy, share, or export as PDF.";
        } else {
          node.value = "Auto-generated sample for " + sv.name + ". Edit any field to customize.";
        }
        node.dispatchEvent(new Event("input", { bubbles: true }));
        touched++;
        return;
      }
      if (node.type === "range") {
        const min = Number(node.min || 0), max = Number(node.max || 100);
        node.value = String(Math.round(min + (max - min) * (0.35 + Math.random() * 0.45)));
        node.dispatchEvent(new Event("input", { bubbles: true }));
        touched++;
        return;
      }
      if (node.type === "number") {
        const list = samples.number;
        const val = Number(list[Math.floor(Math.random() * list.length)]);
        const min = node.min ? Number(node.min) : -Infinity;
        const max = node.max ? Number(node.max) : Infinity;
        node.value = String(Math.max(min, Math.min(max, val)));
        node.dispatchEvent(new Event("input", { bubbles: true }));
        touched++;
        return;
      }
      if (node.type === "date") {
        node.value = samples.date[0];
        node.dispatchEvent(new Event("input", { bubbles: true }));
        touched++;
        return;
      }
      if (node.type === "text" || node.type === "search" || !node.type) {
        const pool = samples.text;
        node.value = pool[Math.floor(Math.random() * pool.length)];
        node.dispatchEvent(new Event("input", { bubbles: true }));
        touched++;
      }
    });
    // Also trigger primary action button if present (like Generate / Run / Render)
    const actionBtn = Array.from(bodyEl.querySelectorAll("button")).find((b) => {
      if (b.closest(".ku-ai-agent-box")) return false;
      return /^(generate|run|render|ai auto-generate|spin wheel|calculate|play|convert)/i.test(b.textContent.trim());
    });
    if (actionBtn && sv.slug !== "tone-freq-generator") {
      try { actionBtn.click(); } catch (_) {}
    }
    toast(touched > 0 ? "AI Auto-Generate filled " + touched + " field(s) & ran " + sv.name : "AI preset refreshed!");
  }

  function localAgentReply(sv, query, agentName) {
    const q = String(query || "").toLowerCase();
    if (/how|step|use|start|guide/.test(q)) {
      return `${agentName}: To use "${sv.name}":\n1. Tap "AI Auto-Generate" above to populate realistic inputs.\n2. Edit any value or upload your file (everything runs locally).\n3. Copy or download the live result right away.`;
    }
    if (/tip|best|pro|fast|trick/.test(q)) {
      return `${agentName} Pro Tip for "${sv.name}":\n- Pin this tool for 1-tap access in your quick bar.\n- Use Ctrl+K anytime to jump across all 1,200+ services.\n- Copy the Share URL to open this exact tool directly on mobile.`;
    }
    if (/safe|private|secure|upload|data/.test(q)) {
      return `${agentName}: "${sv.name}" runs 100% inside your browser. Your files, text, and calculations stay private on your device and are never uploaded to external servers.`;
    }
    if (/formula|logic|work|math|explain/.test(q)) {
      return `${agentName}: "${sv.name}" belongs to ${sv.category} (${sv.desc}). Every change updates live via our client-side ${sv.engine} engine with strict input validation and zero dynamic code execution.`;
    }
    return `${agentName}: Ready to help with "${sv.name}". Tap "Auto-Fill", "How to Use", or "Pro Tips" below — or ask about privacy, steps, or logic.`;
  }

  window.KUServiceAgent = {
    attach(bodyEl, sv, H, accentColor) {
      const { el, toast } = H;
      const meta = AGENT_NAMES[sv.categoryId] || ["KhatuAgent", "Service Specialist"];
      const [agentName, agentRole] = meta;
      const accent = accentColor || "#00E5FF";

      // Top AI Auto-Generate Bar
      const topBar = el("div", { class: "ku-autogen-bar", style: "border-color:" + accent + "55;" }, [
        el("div", { class: "ku-ag-info" }, [
          el("span", { class: "ku-ag-dot", style: "background:" + accent + ";box-shadow:0 0 10px " + accent + ";" }),
          el("strong", { text: agentName + " Ready" }),
          el("span", { class: "ku-ag-sub", text: agentRole + " · " + sv.category })
        ]),
        el("button", {
          type: "button",
          class: "ksh-btn-cyan ku-ag-btn",
          style: "background:" + accent + ";color:#05070E;",
          text: "AI Auto-Generate",
          onclick: () => smartAutoFill(bodyEl, sv, toast)
        })
      ]);
      bodyEl.prepend(topBar);

      // Dedicated Per-Tool AI Agent Assistant Box (below tool workspace)
      const log = el("div", { class: "ku-ag-log" });
      const addMsg = (who, txt) => {
        log.appendChild(el("div", { class: "ku-ag-msg " + (who === "You" ? "u" : "b") }, [
          el("span", { class: "ku-ag-who", style: who === "You" ? "" : ("color:" + accent + ";"), text: who }),
          el("p", { text: txt })
        ]));
        log.scrollTop = log.scrollHeight;
      };
      addMsg(agentName, `Hi! I'm ${agentName}, your dedicated assistant for "${sv.name}". Tap AI Auto-Generate above or ask me anything about this tool.`);

      const inp = el("input", { class: "ke-in", type: "text", placeholder: "Ask " + agentName + " about " + sv.name + "..." });
      const send = () => {
        const q = inp.value.trim();
        if (!q) return;
        addMsg("You", q);
        inp.value = "";
        setTimeout(() => addMsg(agentName, localAgentReply(sv, q, agentName)), 140);
      };
      inp.addEventListener("keydown", (e) => { if (e.key === "Enter") send(); });

      const chips = el("div", { class: "ke-row", style: "margin-bottom:8px;" }, [
        ["Auto-Fill", () => { smartAutoFill(bodyEl, sv, toast); addMsg(agentName, `Filled "${sv.name}" with fresh sample inputs and refreshed the live result.`); }],
        ["How to Use", () => { addMsg("You", "How to use this tool?"); addMsg(agentName, localAgentReply(sv, "how to use", agentName)); }],
        ["Pro Tips", () => { addMsg("You", "Give me pro tips"); addMsg(agentName, localAgentReply(sv, "tips", agentName)); }],
        ["Privacy Check", () => { addMsg("You", "Is my data private?"); addMsg(agentName, localAgentReply(sv, "privacy safe", agentName)); }]
      ].map(([lbl, fn]) => el("button", { type: "button", class: "ku-ag-chip", style: "border-color:" + accent + "44;", text: lbl, onclick: fn })));

      const agentBox = el("div", { class: "ku-ai-agent-box", style: "border-color:" + accent + "44;" }, [
        el("div", { class: "ku-ag-head" }, [
          el("span", { class: "ku-ag-dot", style: "background:" + accent + ";box-shadow:0 0 8px " + accent + ";" }),
          el("strong", { text: agentName + " — Dedicated Tool Agent" }),
          el("span", { class: "ke-badge", style: "margin-left:auto;color:" + accent + ";border-color:" + accent + "44;background:" + accent + "14;", text: "Online · Local AI" })
        ]),
        chips,
        log,
        el("div", { class: "ke-row", style: "margin-top:8px;" }, [
          inp,
          el("button", { type: "button", class: "ksh-btn-ghost", style: "border-color:" + accent + "66;color:" + accent + ";", text: "Ask Agent", onclick: send })
        ]),
        el("p", { class: "ke-note", text: "Instant local specialist assistant powered by built-in contextual logic (works free offline with zero API key needed)." })
      ]);
      bodyEl.appendChild(agentBox);
    }
  };
})();
