/* KHATU UNIVERSAL — Engine 3: Text, Writing, Creator Copy, Voice & PDF Document Engine */
(function () {
  "use strict";

  const MORSE = { A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..",0:"-----",1:".----",2:"..---",3:"...--",4:"....-",5:".....",6:"-....",7:"--...",8:"---..",9:"----."," ":"/" };
  const MORSE_REV = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));
  const NATO = { A:"Alpha",B:"Bravo",C:"Charlie",D:"Delta",E:"Echo",F:"Foxtrot",G:"Golf",H:"Hotel",I:"India",J:"Juliett",K:"Kilo",L:"Lima",M:"Mike",N:"November",O:"Oscar",P:"Papa",Q:"Quebec",R:"Romeo",S:"Sierra",T:"Tango",U:"Uniform",V:"Victor",W:"Whiskey",X:"X-ray",Y:"Yankee",Z:"Zulu" };

  // Minimal pure-JS PDF 1.4 text exporter (zero external CDNs, works offline!)
  function makeTextPdfBlob(title, text) {
    const safeLine = (l) => String(l || "").replace(/[^\x20-\x7E]/g, " ").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
    const rawLines = [];
    String(text || "").split(/\r?\n/).forEach((para) => {
      let line = para;
      while (line.length > 86) { rawLines.push(line.slice(0, 86)); line = line.slice(86); }
      rawLines.push(line);
    });
    const maxLines = 48;
    const lines = rawLines.slice(0, maxLines);
    const cmds = ["BT", "/F1 16 Tf", "50 790 Td", "(" + safeLine(title) + ") Tj", "/F1 10.5 Tf", "0 -24 Td", "14 TL"];
    lines.forEach((ln) => cmds.push("(" + safeLine(ln) + ") Tj T*"));
    cmds.push("ET");
    const stream = cmds.join("\n");
    const objs = [
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
      `4 0 obj << /Length ${stream.length} >> stream\n${stream}\nendstream endobj\n`,
      "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n"
    ];
    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objs.forEach((o) => { offsets.push(pdf.length); pdf += o; });
    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    pdf += `trailer << /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
    return new Blob([pdf], { type: "application/pdf" });
  }

  function stylize(text, offsetUpper, offsetLower, digitOff) {
    return Array.from(String(text || "")).map((ch) => {
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) return String.fromCodePoint(offsetUpper + (code - 65));
      if (code >= 97 && code <= 122) return String.fromCodePoint(offsetLower + (code - 97));
      if (digitOff && code >= 48 && code <= 57) return String.fromCodePoint(digitOff + (code - 48));
      return ch;
    }).join("");
  }

  const DOC_TEMPLATES = {
    "gst-invoice-india": "TAX INVOICE (INDIA GST)\nInvoice No: KU/2026-27/0001\nDate: " + new Date().toLocaleDateString("en-IN") + "\nSeller: Your Business Name\nGSTIN: 00AAAAA0000A1Z5\nBuyer: Client Name\n-----------------------------\nItem: Web Development Service | Qty: 1 | Rate: Rs. 10,000\nTaxable Value: Rs. 10,000\nCGST (9%): Rs. 900\nSGST (9%): Rs. 900\nGrand Total: Rs. 11,800\n-----------------------------\nAuthorized Signatory",
    "resume-builder": "FULL NAME\nCity, India | email@example.com | +91-90000-00000\n\nSUMMARY\nResults-driven developer building modern web & mobile apps.\n\nSKILLS\nJavaScript, Python, FastAPI, PostgreSQL, HTML/CSS, Android\n\nEXPERIENCE\n- Built & shipped production web tools.\n\nEDUCATION\nB.Tech / B.Sc — University Name (Year)",
    "cover-letter-builder": "Dear Hiring Manager,\n\nI am excited to apply for the [Role Name] position at [Company]. With hands-on experience in [Skill 1, Skill 2], I delivered [Key Result].\n\nI would love the opportunity to discuss how I can contribute to your team.\n\nBest regards,\n[Your Name]",
    "bill-receipt-maker": "PAYMENT RECEIPT\nReceipt #: RCP-1001\nDate: " + new Date().toLocaleDateString("en-IN") + "\nReceived From: Customer Name\nAmount Received: Rs. 2,500\nMode: UPI / Bank Transfer\nFor: Product / Service Description\nThank you for your business!",
    "quotation-generator": "PROJECT QUOTATION\nQuote #: QT-2026-01 | Valid: 14 days\nClient: Client Name\n1. UI/UX Design — Rs. 5,000\n2. Development — Rs. 15,000\nSubtotal: Rs. 20,000\nGST (18%): Rs. 3,600\nTotal: Rs. 23,600",
    "exam-timetable-maker": "DAILY EXAM STUDY TIMETABLE\n06:00 - 07:30 | Mathematics (Practice Problems)\n08:30 - 10:00 | Physics (Derivations & Numericals)\n11:00 - 12:30 | Chemistry (Notes & Revision)\n15:00 - 16:30 | Coding / Language Practice\n18:00 - 19:00 | Mock Quiz & Mistake Log\n20:30 - 21:15 | Flashcard Review",
    "meeting-minutes": "MEETING MINUTES\nDate: " + new Date().toLocaleDateString("en-IN") + "\nAttendees: Name 1, Name 2\nAgenda:\n- Review sprint milestones\nDecisions:\n- Launch v12 release\nAction Items:\n- [Owner] Complete QA by Friday",
    "contract-template": "FREELANCE SERVICE AGREEMENT (DRAFT)\nBetween [Client] and [Freelancer]\nScope: [Describe deliverables]\nFee: Rs. [Amount] (50% advance, 50% on delivery)\nTimeline: [X] weeks\nNote: Simple starter template — consult a lawyer for formal contracts.",
    "brochure-organizer": "PANEL 1 (FRONT COVER)\nHeadline: Your Brand Tagline\n\nPANEL 2 (INSIDE LEFT)\nProblem We Solve\n\nPANEL 3 (INSIDE CENTER)\nKey Features & Pricing\n\nPANEL 4 (BACK COVER)\nContact, Website & Address",
    "daily-log-exporter": "DAILY LOG — " + new Date().toLocaleDateString("en-IN") + "\nTop 3 Goals:\n1. \n2. \n3. \nCompleted:\n- \nNotes / Next Steps:\n- ",
    "script-to-storyboard": "SCENE 1 (0:00-0:05) — HOOK\nVisual: Fast close-up + bold text overlay\nAudio: Stop scrolling if you want to save 2 hours today!\n\nSCENE 2 (0:05-0:25) — VALUE\nVisual: Screen recording / B-roll demo\nAudio: Here are the 3 simple steps...\n\nSCENE 3 (0:25-0:40) — CTA\nVisual: Clean branded end card\nAudio: Save this video and check the pinned link!",
    "description-template": "In this video, you'll learn [Main Topic].\n\nChapters:\n00:00 Intro\n00:45 Step 1\n02:15 Step 2\n04:00 Summary\n\nLinks & Resources:\n- Website: https://www.khatuuniversal.in/\n\n#Tutorial #Tech #India",
    "posting-schedule": "WEEKLY CREATOR SCHEDULE\nMon: Short/Reel (Educational Tip)\nTue: Community Poll\nWed: Long-Form Video (Tutorial)\nThu: Short/Reel (Behind the Scenes)\nFri: Live Q&A / Case Study\nSun: Weekly Recap Post",
    "sponsor-pitch-email": "Subject: Collaboration Proposal — [Your Channel] x [Brand]\n\nHi [Name],\n\nI run [Channel Name] covering [Niche] with [X] monthly views. Your product [Product] is a great fit for my audience.\n\nI would love to pitch a 60-sec integrated video or dedicated Reel. Happy to share my media kit.\n\nBest,\n[Your Name]",
    "disclaimer-builder": "DISCLAIMER\nThis content is provided for educational and informational purposes only. Some links may be affiliate links at no extra cost to you. All trademarks belong to their respective owners.",
    "comment-reply-templates": "PINNED: Thanks for watching! Drop your question below and check our free tools hub.\nTHANKS: Glad this helped! More guides coming soon.\nFAQ: You can try the exact tool free on khatuuniversal.in.",
    "end-screen-cta": "VERBAL CTA (last 10 sec):\n'If you found this useful, watch this next guide on the left — it shows step 2 in detail!'\n\nPINNED COMMENT:\n'Try the free tool here and comment DONE when you finish!'"
  };

  window.KUServiceEngines.textEngine = window.KUServiceEngines.text = {
    render(root, sv, H) {
      const { el, copy, downloadBlob, toast } = H;
      const s = sv.slug;

      // Voice-to-Text (Hindi & English) via Web Speech API
      if (s === "voice-to-text") {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        let rec = null, listening = false;
        const lang = el("select", { class: "ke-sel" }, [
          el("option", { value: "en-IN", text: "English (India)" }),
          el("option", { value: "hi-IN", text: "Hindi (हिन्दी)" }),
          el("option", { value: "en-US", text: "English (US)" })
        ]);
        const ta = el("textarea", { class: "ke-ta", placeholder: "Click Start Dictation and speak..." });
        const status = el("span", { class: "ke-badge", text: SR ? "Ready" : "Speech API unsupported in this browser" });
        const btn = el("button", { type: "button", class: "ksh-btn-cyan", text: "Start Dictation" });
        const stop = () => { listening = false; try { rec && rec.stop(); } catch (_) {} btn.textContent = "Start Dictation"; status.textContent = "Stopped"; };
        btn.addEventListener("click", () => {
          if (!SR) return toast("Use Chrome/Edge for Web Speech dictation.");
          if (listening) return stop();
          rec = new SR();
          rec.lang = lang.value; rec.continuous = true; rec.interimResults = false;
          rec.onresult = (e) => {
            let chunk = "";
            for (let i = e.resultIndex; i < e.results.length; i++) chunk += e.results[i][0].transcript + " ";
            ta.value = (ta.value + " " + chunk).trim();
          };
          rec.onerror = () => stop();
          rec.onend = () => { if (listening) stop(); };
          listening = true; btn.textContent = "Stop Dictation"; status.textContent = "Listening...";
          try { rec.start(); } catch (_) { stop(); }
        });
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-row", style: "margin-bottom:10px;" }, [lang, btn, status]),
          ta,
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [
            el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Text", onclick: () => copy(ta.value) }),
            el("button", { type: "button", class: "ksh-btn-ghost", text: "Download .txt", onclick: () => downloadBlob(new Blob([ta.value], { type: "text/plain" }), "voice-notes.txt") }),
            el("button", { type: "button", class: "ksh-btn-danger", text: "Clear", onclick: () => { ta.value = ""; } })
          ])
        ]));
        return stop;
      }

      // Flashcards interactive flip viewer
      if (s === "flashcard-generator") {
        const ta = el("textarea", { class: "ke-ta", value: "Q: What is HTML?\nA: HyperText Markup Language for web structure.\n\nQ: Formula for Ohm's Law?\nA: V = I * R\n\nQ: Capital of India?\nA: New Delhi" });
        const deck = el("div", { style: "margin-top:12px;" });
        const build = () => {
          deck.innerHTML = "";
          const blocks = ta.value.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
          blocks.forEach((b) => {
            const q = (b.match(/^Q:\s*(.+)/im) || [])[1] || b;
            const a = (b.match(/^A:\s*(.+)/im) || [])[1] || "Tap to edit answer.";
            let flipped = false;
            const card = el("div", { class: "ke-item", style: "cursor:pointer;flex-direction:column;align-items:flex-start;" }, [
              el("span", { class: "ke-badge", text: "QUESTION" }),
              el("strong", { text: q })
            ]);
            card.addEventListener("click", () => {
              flipped = !flipped;
              card.innerHTML = "";
              card.appendChild(el("span", { class: "ke-badge " + (flipped ? "ok" : ""), text: flipped ? "ANSWER" : "QUESTION" }));
              card.appendChild(el("strong", { text: flipped ? a : q }));
            });
            deck.appendChild(card);
          });
        };
        ta.addEventListener("input", build);
        root.appendChild(el("div", { class: "ke-panel" }, [el("div", { class: "ke-field" }, [el("label", { text: "Enter Q: / A: blocks separated by blank lines (click cards to flip)" }), ta]), deck]));
        build();
        return;
      }

      // Diff Checker
      if (s === "text-diff-checker") {
        const t1 = el("textarea", { class: "ke-ta ke-mono", value: "Hello World\nLine Two\nKeep this line" });
        const t2 = el("textarea", { class: "ke-ta ke-mono", value: "Hello KHATU\nLine Two\nKeep this line\nAdded line" });
        const out = el("div", { class: "ke-out", style: "margin-top:10px;" });
        const diff = () => {
          const a = t1.value.split(/\r?\n/), b = t2.value.split(/\r?\n/), max = Math.max(a.length, b.length);
          const lines = [];
          for (let i = 0; i < max; i++) {
            if (a[i] === b[i]) lines.push("  " + (a[i] || ""));
            else {
              if (a[i] !== undefined) lines.push("- " + a[i]);
              if (b[i] !== undefined) lines.push("+ " + b[i]);
            }
          }
          out.textContent = lines.join("\n");
        };
        t1.addEventListener("input", diff); t2.addEventListener("input", diff);
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-g2" }, [
            el("div", { class: "ke-field" }, [el("label", { text: "Original Text" }), t1]),
            el("div", { class: "ke-field" }, [el("label", { text: "Modified Text" }), t2])
          ]),
          out
        ]));
        diff();
        return;
      }

      // Fancy Unicode Bio Generator
      if (s === "fancy-bio-fonts") {
        const inp = el("input", { class: "ke-in", type: "text", value: "KHATU UNIVERSAL Creator" });
        const list = el("div", { style: "margin-top:12px;" });
        const render = () => {
          list.innerHTML = "";
          const variants = [
            ["Bold Sans", stylize(inp.value, 0x1D5D4, 0x1D5EE, 0x1D7EC)],
            ["Italic Sans", stylize(inp.value, 0x1D608, 0x1D622, 0)],
            ["Bold Italic", stylize(inp.value, 0x1D63C, 0x1D656, 0)],
            ["Monospace", stylize(inp.value, 0x1D670, 0x1D68A, 0x1D7F6)],
            ["Double Struck", stylize(inp.value, 0x1D538, 0x1D552, 0x1D7D8)],
            ["Script Fancy", stylize(inp.value, 0x1D4D0, 0x1D4EA, 0)]
          ];
          variants.forEach(([lbl, val]) => {
            list.appendChild(el("div", { class: "ke-item" }, [
              el("div", null, [el("div", { style: "font-size:0.7rem;color:var(--cyan);font-weight:700;", text: lbl }), el("div", { style: "font-size:0.95rem;", text: val })]),
              el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy", onclick: () => copy(val) })
            ]));
          });
        };
        inp.addEventListener("input", render);
        root.appendChild(el("div", { class: "ke-panel" }, [el("div", { class: "ke-field" }, [el("label", { text: "Enter Name / Bio Text" }), inp]), list]));
        render();
        return;
      }

      // Hook / Channel Name / Video Idea / Poll Generators
      if (["hook-generator", "channel-name-ideas", "video-idea-matrix", "poll-question-gen", "ai-prompt-enhancer"].includes(s)) {
        const inp = el("input", { class: "ke-in", type: "text", value: "AI Tools & Coding" });
        const out = el("div", { class: "ke-out", style: "margin-top:10px;" });
        const gen = () => {
          const topic = inp.value.trim() || "Tech";
          let lines = [];
          if (s === "hook-generator") lines = [
            `Stop wasting 3 hours on ${topic} — try this 60-second trick.`,
            `99% of beginners get ${topic} wrong. Here is the real shortcut.`,
            `I tested 5 methods for ${topic} so you don't have to.`,
            `This one free website changed how I do ${topic} forever.`
          ];
          else if (s === "channel-name-ideas") {
            const clean = topic.replace(/[^a-zA-Z0-9]/g, "") || "Tech";
            lines = [`${clean}Pulse`, `NextGen${clean}`, `Daily${clean}Lab`, `${clean}Decoded`, `BuildWith${clean}`, `Smart${clean}India`];
          } else if (s === "video-idea-matrix") lines = [
            `1. Complete Beginner Guide to ${topic} (2027 Edition)`,
            `2. Top 5 Free ${topic} Websites Nobody Talks About`,
            `3. Common ${topic} Mistakes & How to Fix Them Fast`,
            `4. ${topic} Challenge: Zero to Working Project in 10 Min`,
            `5. Q&A: Answering Your Hardest ${topic} Questions`
          ];
          else if (s === "poll-question-gen") lines = [
            `Which ${topic} guide do you want next?\n- Beginner Tutorial\n- Pro Shortcuts\n- Live Build\n- Free Resources`,
            `How often do you practice ${topic}?\n- Daily\n- Few times a week\n- Weekends only`
          ];
          else lines = [
            `Act as a senior specialist. Create a detailed, high-contrast, modern result for: "${topic}".`,
            `Constraints: crisp structure, clean lighting/typography, actionable steps, mobile-first layout.`,
            `Output format: Step-by-step blueprint + ready-to-use final result with zero fluff.`
          ];
          out.textContent = lines.join("\n\n");
        };
        inp.addEventListener("input", gen);
        root.appendChild(el("div", { class: "ke-panel" }, [
          el("div", { class: "ke-field" }, [el("label", { text: "Topic / Niche / Base Prompt" }), inp]),
          el("button", { type: "button", class: "ksh-btn-cyan", text: "Regenerate Ideas", onclick: gen }),
          out,
          el("div", { class: "ke-row", style: "margin-top:10px;" }, [el("button", { type: "button", class: "ksh-btn-ghost", text: "Copy Output", onclick: () => copy(out.textContent) })])
        ]));
        gen();
        return;
      }

      // Universal Text / Creator / PDF Document Workspace
      const isDoc = Boolean(DOC_TEMPLATES[s]) || ["text-to-pdf", "markdown-to-pdf", "notes-export-txt-md", "checklist-builder"].includes(s);
      const ta = el("textarea", {
        class: "ke-ta",
        style: "min-height:170px;",
        value: DOC_TEMPLATES[s] || (s === "morse-translator" ? "KHATU UNIVERSAL" : s === "bullet-to-comma" ? "- Apple\n- Banana\n- Mango" : s === "chapter-timestamps" ? "0:00 Intro\n1:15 Setup\n3:40 Demo\n5:20 Final Tips" : s === "find-replace-regex" ? "Hello world 2025! Welcome to world 2025." : "Paste or type your text here to analyze, transform, or export as PDF.")
      });
      const statsRow = el("div", { class: "ke-g4", style: "margin:10px 0;" });
      const out = el("div", { class: "ke-out", style: "margin-top:10px;" });
      const extraRow = el("div", { class: "ke-row", style: "margin-top:8px;" });

      const findIn = el("input", { class: "ke-in", type: "text", placeholder: "Find (regex or text)", value: "world" });
      const repIn = el("input", { class: "ke-in", type: "text", placeholder: "Replace with", value: "universe" });
      if (s === "find-replace-regex") {
        extraRow.appendChild(findIn); extraRow.appendChild(repIn);
        findIn.addEventListener("input", run); repIn.addEventListener("input", run);
      }

      const caseMode = el("select", { class: "ke-sel", style: "max-width:210px;" }, [
        ["upper","UPPERCASE"],["lower","lowercase"],["title","Title Case"],["sentence","Sentence case"],["camel","camelCase"],["snake","snake_case"]
      ].map(([v,t]) => el("option", { value: v, text: t })));
      if (s === "case-converter") { extraRow.appendChild(caseMode); caseMode.addEventListener("change", run); }

      function run() {
        const txt = ta.value || "";
        const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
        const chars = txt.length;
        const sentences = (txt.match(/[.!?]+/g) || []).length || (words ? 1 : 0);
        const readMin = Math.max(words ? 0.1 : 0, words / 200).toFixed(1);
        const speakMin = Math.max(words ? 0.1 : 0, words / 135).toFixed(1);
        statsRow.innerHTML = "";
        statsRow.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: String(words) }), el("span", { text: "Words" })]));
        statsRow.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: String(chars) }), el("span", { text: "Characters" })]));
        statsRow.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: speakMin + "m" }), el("span", { text: "Speaking Time" })]));
        statsRow.appendChild(el("div", { class: "ke-stat" }, [el("strong", { text: readMin + "m" }), el("span", { text: "Read Time" })]));

        let res = txt;
        if (s === "case-converter") {
          const m = caseMode.value;
          if (m === "upper") res = txt.toUpperCase();
          else if (m === "lower") res = txt.toLowerCase();
          else if (m === "title") res = txt.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
          else if (m === "sentence") res = txt.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, (c) => c.toUpperCase());
          else if (m === "camel") res = txt.toLowerCase().replace(/[^a-z0-9]+(.)/g, (_, c) => c.toUpperCase());
          else res = txt.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_");
        } else if (s === "remove-extra-spaces" || s === "clean-paste-stripper") {
          res = txt.replace(/[ \t]+/g, " ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\n{3,}/g, "\n\n").trim();
        } else if (s === "duplicate-line-remover") {
          res = Array.from(new Set(txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))).join("\n");
        } else if (s === "sort-lines") {
          res = txt.split(/\r?\n/).filter((l) => l.length).sort((a, b) => a.localeCompare(b)).join("\n");
        } else if (s === "reverse-text") {
          res = Array.from(txt).reverse().join("");
        } else if (s === "find-replace-regex") {
          try { res = txt.replace(new RegExp(findIn.value, "gi"), repIn.value); } catch (e) { res = "Invalid regex: " + e.message; }
        } else if (s === "slug-generator") {
          res = txt.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
        } else if (s === "lorem-ipsum-gen") {
          res = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\nUt enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";
        } else if (s === "reading-level-checker") {
          const avgW = sentences ? (words / sentences).toFixed(1) : 0;
          res = `Words: ${words}\nSentences: ${sentences}\nAvg Words/Sentence: ${avgW}\nReadability: ${avgW < 14 ? "Easy (Broad audience)" : avgW < 20 ? "Balanced (Standard)" : "Dense (Consider shorter sentences)"}`;
        } else if (s === "morse-translator") {
          const trimmed = txt.trim();
          res = /^[.\-\s/]+$/.test(trimmed)
            ? trimmed.split(" ").map((c) => MORSE_REV[c] || c).join("").replace(/\//g, " ")
            : Array.from(trimmed.toUpperCase()).map((c) => MORSE[c] || c).join(" ");
        } else if (s === "binary-to-text") {
          const t = txt.trim();
          res = /^[01\s]+$/.test(t)
            ? t.split(/\s+/).map((b) => String.fromCharCode(parseInt(b, 2) || 32)).join("")
            : Array.from(t).map((c) => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ");
        } else if (s === "phonetic-spelling") {
          res = Array.from(txt.toUpperCase()).map((c) => NATO[c] || (c === " " ? "/" : c)).join(" ");
        } else if (s === "bullet-to-comma" || s === "tag-keyword-formatter") {
          const items = txt.split(/[\r\n,]+/).map((x) => x.replace(/^[-*•\d.]+\s*/, "").trim()).filter(Boolean);
          res = items.join(", ") + (s === "tag-keyword-formatter" ? `\n\n(${items.join(", ").length} / 500 chars YouTube limit)` : "");
        } else if (s === "hashtag-block-builder") {
          const tags = txt.split(/[\s,]+/).map((x) => x.replace(/^#+/, "").replace(/[^a-zA-Z0-9_]/g, "")).filter(Boolean);
          res = tags.map((t) => "#" + t).join(" ");
        } else if (s === "yt-title-optimizer") {
          const score = Math.min(100, (chars >= 40 && chars <= 70 ? 60 : 35) + (/\d/.test(txt) ? 20 : 0) + (/[?!]/.test(txt) ? 20 : 10));
          res = `Title Score: ${score}/100\nLength: ${chars} chars (Ideal: 45-68 chars)\nTip: ${chars > 70 ? "Shorten slightly to prevent mobile truncation." : "Great visible length for YouTube & Discover."}`;
        } else if (s === "thumbnail-text-checker") {
          res = `Word Count: ${words} (${words <= 4 ? "Punchy & readable on mobile!" : "Try trimming to 2-4 words."})\nSuggested Font: ExtraBold 900 with high-contrast stroke.`;
        } else if (s === "char-frequency") {
          const map = {};
          for (const ch of txt.toLowerCase()) if (/[a-z0-9]/.test(ch)) map[ch] = (map[ch] || 0) + 1;
          res = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => `${k}: ${v}`).join("   ");
        } else if (s === "word-to-html-cleaner") {
          res = txt.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/\s(?:style|class)="[^"]*"/gi, "").replace(/<\/?(?:font|span)[^>]*>/gi, "").trim();
        } else if (s === "chapter-timestamps") {
          const lines = txt.split(/\r?\n/).filter(Boolean);
          res = (lines[0] && lines[0].startsWith("0:00") ? lines : ["0:00 Intro", ...lines]).join("\n");
        }
        out.textContent = res;
      }

      ta.addEventListener("input", run);
      root.appendChild(el("div", { class: "ke-panel" }, [
        el("div", { class: "ke-field" }, [el("label", { text: isDoc ? "Edit Document Content (export to PDF or TXT below)" : "Input Text" }), ta]),
        extraRow,
        statsRow,
        out,
        el("div", { class: "ke-row", style: "margin-top:10px;" }, [
          el("button", { type: "button", class: "ksh-btn-cyan", text: "Copy Output", onclick: () => copy(out.textContent) }),
          el("button", { type: "button", class: "ksh-btn-ghost", text: "Download PDF", onclick: () => downloadBlob(makeTextPdfBlob(sv.name, out.textContent), s + ".pdf") }),
          el("button", { type: "button", class: "ksh-btn-ghost", text: "Download .txt", onclick: () => downloadBlob(new Blob([out.textContent], { type: "text/plain" }), s + ".txt") }),
          el("button", { type: "button", class: "ksh-btn-danger", text: "Clear", onclick: () => { ta.value = ""; run(); } })
        ])
      ]));
      run();
    }
  };
})();
