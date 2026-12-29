/* KHATU UNIVERSAL — Per-Service AI Agent (English-Only Typing), AI Auto-Generate & Bilingual Info (i) Guide */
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

  // Tailored Hindi & English guides per category / Century-Ahead Lab
  const GUIDES = {
    "quantum-sim": {
      en: {
        purpose: "Simulate a real 2-qubit quantum circuit in your browser with Hadamard, Pauli-X/Y/Z, and CNOT gates, live Bloch projection, and 1,000-shot measurement collapse.",
        steps: [
          "Click H (q0) to place qubit q0 into superposition (50% |0>, 50% |1>).",
          "Click CNOT (q0->q1) to entangle both qubits into a Bell state.",
          "Press Measure 1,000x to watch random collapse outcomes match the live probabilities.",
          "Click Reset anytime to start a fresh quantum experiment."
        ]
      },
      hi: {
        purpose: "यह टूल आपके ब्राउज़र में असली 2-क्यूबिट क्वांटम सर्किट (H, X, Y, Z, CNOT गेट्स), ब्लॉच स्फीयर और 1,000-शॉट मेजरमेंट सिमुलेट करने के लिए है।",
        steps: [
          "q0 को सुपरपोज़िशन (50/50 स्थिति) में लाने के लिए H (q0) बटन पर क्लिक करें।",
          "दोनों क्यूबिट्स को आपस में जोड़ने (Entangle) के लिए CNOT (q0->q1) पर क्लिक करें।",
          "असली रैंडम परिणाम देखने के लिए Measure 1,000x दबाएं।",
          "नया प्रयोग शुरू करने के लिए कभी भी Reset बटन दबाएं।"
        ]
      }
    },
    "bio-twin": {
      en: {
        purpose: "Model your 24-hour circadian readiness, peak creativity window, and afternoon fatigue dip from your sleep, wake time, hydration, focus blocks, and stress level.",
        steps: [
          "Enter your sleep hours, wake-up time (24h format), and daily water intake (L).",
          "Adjust your planned focus blocks and stress slider (1 to 10).",
          "Read the live 24-hour curve and Peak Creativity / Fatigue Dip cards below.",
          "Schedule deep study or creative tasks during your peak window."
        ]
      },
      hi: {
        purpose: "यह टूल आपकी नींद, जागने का समय, पानी की मात्रा, फोकस ब्लॉक और तनाव के आधार पर 24 घंटे का एनर्जी और फोकस ग्राफ दिखाने के लिए है।",
        steps: [
          "अपनी नींद के घंटे, जागने का समय (24-घंटे में) और पानी की मात्रा (लीटर में) डालें।",
          "अपना फोकस ब्लॉक और स्ट्रेस लेवल (1 से 10) सेट करें।",
          "नीचे 24-घंटे का कर्व, Peak Creativity और Fatigue Dip का समय देखें।",
          "अपने सबसे कठिन या क्रिएटिव काम पीक समय में प्लान करें।"
        ]
      }
    },
    "genetic-evo": {
      en: {
        purpose: "Watch virtual agents evolve generation-by-generation via elitism, crossover, and mutation to reach a glowing target in real time.",
        steps: [
          "Watch the lime target on the right as agents steer across generations.",
          "Slide Mutation Rate (%) higher for wider exploration or lower for steady convergence.",
          "Check the Fitness curve and Gen counter to track evolution progress.",
          "Use Pause / Play or Reset anytime."
        ]
      },
      hi: {
        purpose: "यह टूल दिखाता है कि कैसे वर्चुअल एजेंट म्यूटेशन और क्रॉसओवर से हर जनरेशन में सीखकर लक्ष्य तक पहुंचते हैं।",
        steps: [
          "दाईं ओर के लक्ष्य (हरे घेरे) की तरफ एजेंट्स को बढ़ते हुए देखें।",
          "नए रास्ते आज़माने के लिए Mutation Rate (%) बढ़ाएं या घटाएं।",
          "प्रगति देखने के लिए Gen नंबर और Fitness curve ग्राफ को देखें।",
          "जरूरत होने पर Pause / Play या Reset बटन इस्तेमाल करें।"
        ]
      }
    },
    "holo-spatial": {
      en: {
        purpose: "Design floating 3D holographic glass cards reactive to cursor/touch tilt and export ready-to-paste CSS code.",
        steps: [
          "Adjust Glass Blur, 3D Depth, and Neon Light Hue sliders.",
          "Move your mouse or finger across the preview stage to test 3D tilt.",
          "Review the auto-generated CSS snippet below the stage.",
          "Click Copy Spatial CSS to use it in your own website."
        ]
      },
      hi: {
        purpose: "यह टूल 3D होलोग्राफिक ग्लास कार्ड डिज़ाइन करने और उसका तैयार CSS कोड कॉपी करने के लिए है।",
        steps: [
          "Glass Blur, 3D Depth और Neon Light Hue स्लाइडर को अपनी पसंद अनुसार सेट करें।",
          "3D टिल्ट इफेक्ट देखने के लिए प्रीव्यू बॉक्स पर माउस या उंगली घुमाएं।",
          "नीचे अपने-आप बना हुआ CSS कोड देखें।",
          "अपनी वेबसाइट में लगाने के लिए Copy Spatial CSS पर क्लिक करें।"
        ]
      }
    },
    "neural-synth": {
      en: {
        purpose: "Generate real-time stereo binaural beats (Delta, Theta, Alpha, Gamma) with Web Audio oscillators and a live waveform display.",
        steps: [
          "Wear headphones for proper left/right stereo binaural separation.",
          "Pick a preset: Delta (sleep), Theta (creativity), Alpha (focus), or Gamma (alertness).",
          "Keep volume low and click Start Stereo Synth.",
          "Click Stop when finished."
        ]
      },
      hi: {
        purpose: "यह टूल फोकस, क्रिएटिविटी या आराम के लिए असली बाइनॉरल वेव्स (Delta, Theta, Alpha, Gamma) साउंड और वेवफॉर्म बनाने के लिए है।",
        steps: [
          "सही स्टीरियो इफेक्ट के लिए हेडफोन या इयरफोन लगाएं।",
          "Delta (नींद), Theta (क्रिएटिविटी), Alpha (फोकस) या Gamma (अलर्टनेस) में से चुनें।",
          "आवाज़ कम रखें और Start Stereo Synth पर क्लिक करें।",
          "बंद करने के लिए Stop बटन दबाएं।"
        ]
      }
    },
    "pq-vault": {
      en: {
        purpose: "Encrypt secret notes into an offline AES-256-GCM capsule derived with PBKDF2-SHA512 (120,000 iterations), SHA-512 fingerprint, and unlock-date metadata.",
        steps: [
          "Type your secret message and enter a strong passphrase.",
          "Choose an optional unlock reminder date and click Encrypt Capsule.",
          "Download the .capsule.json file or save the encrypted JSON safely.",
          "To decrypt later, paste the JSON, enter the same passphrase, and click Decrypt."
        ]
      },
      hi: {
        purpose: "यह टूल आपके निजी मैसेज को आपके ही ब्राउज़र में AES-256-GCM और SHA-512 के साथ सुरक्षित एन्क्रिप्ट करने के लिए है (कोई सर्वर अपलोड नहीं)।",
        steps: [
          "अपना गुप्त मैसेज लिखें और एक मजबूत पासवर्ड (Passphrase) डालें।",
          "जरूरत हो तो Unlock Date चुनें और Encrypt Capsule पर क्लिक करें।",
          "सुरक्षित रखने के लिए Download .capsule.json दबाएं।",
          "बाद में खोलने के लिए वही JSON और सही पासवर्ड डालकर Decrypt दबाएं।"
        ]
      }
    },
    "exo-orbital": {
      en: {
        purpose: "Calculate orbital velocity, escape velocity, orbital period, and Hohmann transfer delta-v around Earth, Moon, Mars, Jupiter, or TRAPPIST-1e.",
        steps: [
          "Choose a planet or exoplanet from the Celestial Body dropdown.",
          "Enter an orbit altitude in kilometers (e.g., 400 km for LEO).",
          "Watch the animated orbit update and read the live velocity/period stats.",
          "Compare escape velocity and Hohmann delta-v across worlds."
        ]
      },
      hi: {
        purpose: "यह टूल पृथ्वी, चंद्रमा, मंगल, बृहस्पति और एक्सोप्लैनेट के चारों ओर ऑर्बिटल स्पीड, एस्केप वेलोसिटी और समय निकालने के लिए है।",
        steps: [
          "Celestial Body से अपनी पसंद का ग्रह चुनें।",
          "Orbit Altitude (km) में ऊंचाई डालें (जैसे पृथ्वी के लिए 400 km)।",
          "एनिमेटेड ऑर्बिट और नीचे दिए गए स्पीड व समय के आंकड़े देखें।",
          "अलग-अलग ग्रहों के साथ तुलना करके देखें।"
        ]
      }
    },
    "monte-carlo": {
      en: {
        purpose: "Run 10,000 randomized parallel-universe trials to estimate realistic P10 (conservative), P50 (median), and P90 (optimistic) outcomes.",
        steps: [
          "Set your starting value, expected mean growth (%), volatility (%), and years.",
          "Click Simulate 10,000 Futures to run a fresh simulation.",
          "Inspect the color-coded probability histogram.",
          "Check P10, P50, P90, and probability of ending above your starting base."
        ]
      },
      hi: {
        purpose: "यह टूल किसी बजट, बिजनेस या लक्ष्य के 10,000 संभावित भविष्य (Monte Carlo सिमुलेशन) निकालकर जोखिम और अवसर दिखाने के लिए है।",
        steps: [
          "शुरुआती राशि, औसत ग्रोथ (%), उतार-चढ़ाव (Volatility %) और साल डालें।",
          "Simulate 10,000 Futures बटन पर क्लिक करें।",
          "नीचे बने रंगीन हिस्टोग्राम ग्राफ को देखें।",
          "P10 (कम), P50 (मध्यम), P90 (बेहतरीन) और सफलता की संभावना समझें।"
        ]
      }
    },
    "swarm-nodes": {
      en: {
        purpose: "Run a 5-stage animated local pipeline (Researcher -> Writer -> Formatter -> Reviewer -> Exporter) to turn any rough idea into a structured brief.",
        steps: [
          "Paste your topic, script note, or rough idea into the input box.",
          "Click Run 5-Agent Swarm and watch each node light up in sequence.",
          "Review the structured Markdown output generated locally.",
          "Copy Output or Download .md to save it."
        ]
      },
      hi: {
        purpose: "यह टूल किसी भी विचार या टॉपिक को 5 स्टेप (Researcher -> Writer -> Formatter -> Reviewer -> Exporter) में तैयार डॉक्यूमेंट बनाने के लिए है।",
        steps: [
          "ऊपर बॉक्स में अपना टॉपिक या आइडिया लिखें या पेस्ट करें।",
          "Run 5-Agent Swarm दबाएं और पांचों नोड्स को क्रम से काम करते देखें।",
          "नीचे तैयार हुआ Markdown आउटपुट पढ़ें।",
          "Copy Output या Download .md से इसे तुरंत सेव करें।"
        ]
      }
    },
    "dna-helix": {
      en: {
        purpose: "Visualize an animated DNA double helix, compute the complement strand, transcribe mRNA, translate codons to amino acids, measure GC%, and spot mutations.",
        steps: [
          "Enter or paste a reference DNA sequence (A, T, G, C only).",
          "Optionally paste a mutated DNA sequence in the second box to compare.",
          "Read the GC%, codon count, and mutation marker (^) below.",
          "Watch the color-coded double helix animate in real time."
        ]
      },
      hi: {
        purpose: "यह टूल DNA सीक्वेंस को एनिमेटेड डबल हेलिक्स में देखने, mRNA बनाने, एमिनो एसिड समझने और म्यूटेशन पकड़ने के लिए है।",
        steps: [
          "पहले बॉक्स में अपना Reference DNA सीक्वेंस (A, T, G, C) डालें।",
          "दूसरे बॉक्स में तुलना (Compare) के लिए दूसरा DNA सीक्वेंस डालें।",
          "नीचे GC%, कोडॉन संख्या और म्यूटेशन निशान (^) देखें।",
          "ऊपर लाइव रंगीन डबल हेलिक्स एनिमेशन देखें।"
        ]
      }
    }
  };

  function getBilingualGuide(sv) {
    const id = sv.engineId || sv.slug || "";
    if (GUIDES[id]) return GUIDES[id];
    const cleanName = sv.name || "this tool";
    const cleanDesc = sv.desc || "Run instant client-side calculations and utilities privately in your browser.";
    return {
      en: {
        purpose: `${cleanName} — ${cleanDesc} Everything runs 100% locally in your browser with no server upload.`,
        steps: [
          `Tap "AI Auto-Generate" to auto-fill realistic sample values for ${cleanName} (or enter your own inputs).`,
          "Adjust any slider, dropdown, number, text box, or upload your local file.",
          "Inspect the live output, preview, chart, or calculation updated immediately.",
          "Use Copy, Download, Pin, or QR Share in the header to save or share this exact page."
        ]
      },
      hi: {
        purpose: `${cleanName} — यह टूल ${sv.category || "डिजिटल कार्य"} से जुड़ा है और तेज़ी से सटीक परिणाम देने के लिए बनाया गया है। आपका सारा डेटा 100% आपके ब्राउज़र में ही सुरक्षित रहता है।`,
        steps: [
          `सैंपल डेटा तुरंत भरने के लिए "AI Auto-Generate" बटन दबाएं (या खुद अपना डेटा/फाइल डालें)।`,
          "अपनी जरूरत के अनुसार वैल्यू, ऑप्शन, टेक्स्ट या स्लाइडर बदलें।",
          "नीचे तुरंत अपडेट होने वाला लाइव आउटपुट, प्रीव्यू या रिजल्ट देखें।",
          "ऊपर दिए गए Pin, QR Share, Share या Download बटन से इस पेज को सेव या शेयर करें।"
        ]
      }
    };
  }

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
      if (node.closest(".ku-ai-agent-box") || node.closest(".ku-info-drawer")) return;
      if (node.type === "file" || node.type === "hidden" || node.type === "checkbox" || node.type === "color" || node.type === "password" || node.disabled) return;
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
        const min = node.min !== "" ? Number(node.min) : -Infinity;
        const max = node.max !== "" ? Number(node.max) : Infinity;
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
        if (node.readOnly) return;
        const pool = samples.text;
        node.value = pool[Math.floor(Math.random() * pool.length)];
        node.dispatchEvent(new Event("input", { bubbles: true }));
        touched++;
      }
    });
    const actionBtn = Array.from(bodyEl.querySelectorAll("button")).find((b) => {
      if (b.closest(".ku-ai-agent-box") || b.closest(".ku-info-drawer") || b.closest(".ku-autogen-bar")) return false;
      return /^(generate|run|render|simulate|spin wheel|calculate|convert|format|check)/i.test(b.textContent.trim());
    });
    if (actionBtn && sv.slug !== "tone-freq-generator" && sv.slug !== "neural-synth") {
      try { actionBtn.click(); } catch (_) {}
    }
    if (toast) toast(touched > 0 ? "AI Auto-Generate filled " + touched + " field(s) & ran " + sv.name : "AI preset refreshed!");
  }

  // ALWAYS replies in English (even if the user writes in Hindi or Hinglish!)
  function localAgentReply(sv, query, agentName, bodyEl) {
    const q = String(query || "").trim().toLowerCase();
    const fieldCount = bodyEl ? bodyEl.querySelectorAll("input:not(.ku-ag-input), textarea, select").length : 0;
    const guide = getBilingualGuide(sv).en;

    if (/10\s*lakh|10l|pro\s*vault|pro\s*future|vault|subscription|pricing|plan|mega\s*empire|empire|upi|utr|299/.test(q)) {
      return `${agentName} (Platform Guide — 10 Lakh+ Pro Future Vault):\n- Location: Open /pro (also linked from the /universe banner, /services header, Services 3.3 Cr+ showcase, and your Profile).\n- Count: 1,000,000+ (10 Lakh) Pro tools (50 next-gen engines x 50 deep-tech domains x 20 modes x 20 formats) across 10 Pro Labs: Autonomous Swarm, Quantum Decision Monte Carlo, Post-Quantum Privacy Vault, Spatial Holographic UI, Binaural Neuro Synth, Genetic Optimization, 3D Media Rigs, Self-Healing Code, Micro-Empire Pricing, and Molecular/Space Science.\n- Plans: Rs 29 Starter (1L), Rs 49 Pulse (2.5L), Rs 99 Creator (5L), Rs 149 Quantum (7.5L), and Rs 299 MEGA EMPIRE (all 10L+).\n- Unlock: Requires Google Sign-In + direct UPI (7839363405@ptyes) + 12-digit UTR verification (pending merchant ledger audit).`;
    }
    if (/3\s*crore|3\s*cr|3\.3|universe|other\s*tool|all\s*tool|where.*tool|how\s*many|kahan|kitne|kaun\s*sa|kaisa|1200|1,200|catalog/.test(q)) {
      return `${agentName} (Complete KHATU UNIVERSAL Tool Directory):\n1. 33,000,000+ (3.3 Crore+) FREE Futuristic Tools at /universe — 110 engines (100 core + 10 Century-Ahead 2076-2126 Labs) x 100 domains x 60 niches x 50 modes.\n2. 1,000,000+ (10 Lakh+) Pro Future Vault at /pro — 10 ultra-futuristic Pro Labs, Rs 29-299 plans, Google Sign-In + UPI.\n3. 1,200+ Curated AI & Digital Services at /services — 12 categories x 100 client-side tools (Image, PDF, Creator, Text, Dev, GST/Finance, Exam/Study, Converters, Productivity, Prompts, Daily, Lab).\n- Every card features a unique color, bilingual Info (i) guide, Close (X), Pin, QR Share, and an English AI Agent.`;
    }
    if (!q || /brief|summary|overview|intro|start|help|madad|batao/.test(q)) {
      return `${agentName} (English Briefing for "${sv.name}"):\n- Purpose: ${guide.purpose}\n- Active inputs detected: ${fieldCount}\n- Quick start: Tap "AI Auto-Generate" at the top, edit any value, or ask me about steps, tips, privacy, 3.3 Cr+ free tools (/universe), or the 10 Lakh+ Pro Vault (/pro).`;
    }
    if (/how|step|use|method|kaise|upyog|tarika|chalaye|chala/.test(q)) {
      return `${agentName} — Step-by-step guide for "${sv.name}":\n` + guide.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
    }
    if (/what|purpose|why|kya|kis liye|faida|fayda/.test(q)) {
      return `${agentName}: ${guide.purpose}`;
    }
    if (/tip|best|pro|fast|trick|sujhav|better/.test(q)) {
      return `${agentName} Pro Tips for "${sv.name}":\n- Click the top Info (i) button anytime for the bilingual English / Hindi guide.\n- Pin this tool to save it for 1-tap access.\n- Use QR Share or Copy Link to reopen this exact dedicated page on mobile.\n- Everything runs offline in your browser with zero server lag.`;
    }
    if (/safe|private|secure|upload|data|privacy|surakshit/.test(q)) {
      return `${agentName}: "${sv.name}" runs 100% locally inside your browser. Your inputs, files, text, and calculations stay strictly on your device and are never uploaded to external servers.`;
    }
    if (/auto|fill|sample|demo|example|udaharan/.test(q)) {
      return `${agentName}: Tap the "Auto-Fill" chip below or "AI Auto-Generate" at the top to immediately populate realistic sample values across all ${fieldCount} detected control(s) and refresh the live result.`;
    }
    if (/formula|logic|work|math|explain|kaam|kyu|code/.test(q)) {
      return `${agentName}: "${sv.name}" belongs to ${sv.category}. It executes locally through the ${sv.engine || "client-side"} engine with strict input validation and zero dynamic code execution. Result updates instantaneously as you edit.`;
    }
    if (/hindi|bhasha|language|english/.test(q)) {
      return `${agentName}: I always communicate and type strictly in English so technical instructions stay clear. For a Hindi step-by-step guide, click the Info (i) button at the top of this page and select the Hindi tab!`;
    }
    if (/close|back|exit|band/.test(q)) {
      return `${agentName}: Tap the X close button (or the Back button) in the top-right corner of this page to return to the full directory.`;
    }
    return `${agentName}: Here is what I found for "${query}" in "${sv.name}":\n- ${guide.purpose}\n- Try asking: "How to use", "10 lakh Pro Vault", "3 crore free tools", "Pro tips", "Privacy check", or "Explain logic". (I always reply in English; tap the top (i) icon for Hindi/English guides.)`;
  }

  function createIconSVG(pathMarkup, size) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", String(size || 17));
    svg.setAttribute("height", String(size || 17));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = pathMarkup;
    return svg;
  }

  window.KUServiceAgent = {
    attach(bodyEl, sv, H, accentColor) {
      const { el, toast } = H;
      const meta = AGENT_NAMES[sv.categoryId] || ["KhatuAgent", "Service Specialist"];
      const [agentName, agentRole] = meta;
      const accent = accentColor || "#00E5FF";
      const typingTimers = new Set();
      const clearTimers = () => { typingTimers.forEach((id) => clearInterval(id)); typingTimers.clear(); };
      const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Clean up any previous info drawer & stale click handlers on header buttons
      const pageSection = bodyEl.closest(".ksh-modal") || document;
      const headerInfoBtn = pageSection.querySelector("[data-ku-info-btn]");
      const oldDrawer = pageSection.querySelector(".ku-info-drawer");
      if (oldDrawer) oldDrawer.remove();

      // Build Bilingual Info (i) Guide Drawer right below the header
      const guideData = getBilingualGuide(sv);
      let activeLang = "en";
      const guideContent = el("div", { class: "ku-info-content" });
      const btnEn = el("button", { type: "button", class: "ku-lang-btn active", text: "English" });
      const btnHi = el("button", { type: "button", class: "ku-lang-btn", text: "हिंदी (Hindi)" });

      const renderGuideLang = (lang) => {
        activeLang = lang;
        btnEn.classList.toggle("active", lang === "en");
        btnHi.classList.toggle("active", lang === "hi");
        btnEn.style.setProperty("--lc", accent);
        btnHi.style.setProperty("--lc", accent);
        const g = guideData[lang] || guideData.en;
        guideContent.innerHTML = "";
        const headingPurpose = lang === "hi" ? "यह टूल किस लिए है?" : "What is this tool for?";
        const headingSteps = lang === "hi" ? "इसे कैसे उपयोग करें (स्टेप-बाय-स्टेप):" : "How to use this tool:";
        const agentNote = lang === "hi"
          ? "नोट: नीचे दिया गया AI एजेंट हमेशा इंग्लिश में ही जवाब देगा और इंग्लिश में ही टाइप करेगा।"
          : "Note: The dedicated AI Agent below always replies and types in English.";
        const ol = el("ol", { class: "ku-info-steps" }, g.steps.map((st) => el("li", { text: st })));
        guideContent.append(
          el("div", { class: "ku-info-block" }, [
            el("strong", { style: "color:" + accent + ";", text: headingPurpose }),
            el("p", { text: g.purpose })
          ]),
          el("div", { class: "ku-info-block" }, [
            el("strong", { style: "color:" + accent + ";", text: headingSteps }),
            ol
          ]),
          el("p", { class: "ku-info-note", text: agentNote })
        );
      };
      btnEn.addEventListener("click", () => renderGuideLang("en"));
      btnHi.addEventListener("click", () => renderGuideLang("hi"));

      const infoDrawer = el("div", { class: "ku-info-drawer hidden", style: "border-color:" + accent + "66;" }, [
        el("div", { class: "ku-info-top" }, [
          el("div", { class: "ku-info-title" }, [
            createIconSVG('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>', 17),
            el("strong", { text: "How to Use — " + sv.name })
          ]),
          el("div", { class: "ku-lang-switch" }, [btnEn, btnHi]),
          el("button", {
            type: "button",
            class: "ksh-icon-btn",
            "aria-label": "Close info guide",
            title: "Close guide",
            onclick: () => infoDrawer.classList.add("hidden")
          }, [createIconSVG('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 15)])
        ]),
        guideContent
      ]);
      renderGuideLang("en");

      const toggleInfo = () => {
        infoDrawer.classList.toggle("hidden");
        if (!infoDrawer.classList.contains("hidden")) {
          infoDrawer.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      };

      // Bind the top header (i) button cleanly (replace onclick so reopening never stacks listeners)
      if (headerInfoBtn) {
        headerInfoBtn.style.borderColor = accent + "88";
        headerInfoBtn.style.color = accent;
        headerInfoBtn.onclick = toggleInfo;
      }

      // Top AI Auto-Generate Bar
      const topBar = el("div", { class: "ku-autogen-bar", style: "border-color:" + accent + "55;" }, [
        el("div", { class: "ku-ag-info" }, [
          el("span", { class: "ku-ag-dot", style: "background:" + accent + ";box-shadow:0 0 10px " + accent + ";" }),
          el("strong", { text: agentName + " Ready" }),
          el("span", { class: "ku-ag-sub", text: agentRole + " · English Agent · " + sv.category })
        ]),
        el("div", { class: "ke-row", style: "gap:7px;" }, [
          !headerInfoBtn ? el("button", {
            type: "button",
            class: "ksh-icon-btn",
            title: "How to use (English / Hindi)",
            "aria-label": "How to use guide",
            style: "border-color:" + accent + "77;color:" + accent + ";",
            onclick: toggleInfo
          }, [createIconSVG('<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>', 16)]) : null,
          el("button", {
            type: "button",
            class: "ksh-btn-cyan ku-ag-btn",
            style: "background:" + accent + ";color:#05070E;",
            text: "AI Auto-Generate",
            onclick: () => smartAutoFill(bodyEl, sv, toast)
          })
        ])
      ]);
      bodyEl.prepend(infoDrawer);
      bodyEl.prepend(topBar);

      // Dedicated Per-Tool AI Agent Assistant Box (ALWAYS speaks & types in English!)
      const log = el("div", { class: "ku-ag-log", "aria-live": "polite" });
      const statusBadge = el("span", {
        class: "ke-badge",
        style: "margin-left:auto;color:" + accent + ";border-color:" + accent + "44;background:" + accent + "14;",
        text: "Online · English AI"
      });

      const addMsg = (who, txt, animate) => {
        const pEl = el("p", { text: animate && !prefersReduced ? "" : txt });
        const msgEl = el("div", { class: "ku-ag-msg " + (who === "You" ? "u" : "b") }, [
          el("span", { class: "ku-ag-who", style: who === "You" ? "" : ("color:" + accent + ";"), text: who }),
          pEl
        ]);
        log.appendChild(msgEl);
        log.scrollTop = log.scrollHeight;

        if (animate && !prefersReduced && txt.length > 0) {
          statusBadge.textContent = "Typing in English...";
          let idx = 0;
          const step = Math.max(2, Math.ceil(txt.length / 42));
          pEl.classList.add("ku-typing");
          const timer = setInterval(() => {
            idx = Math.min(txt.length, idx + step);
            pEl.textContent = txt.slice(0, idx);
            log.scrollTop = log.scrollHeight;
            if (idx >= txt.length) {
              clearInterval(timer);
              typingTimers.delete(timer);
              pEl.classList.remove("ku-typing");
              statusBadge.textContent = "Online · English AI";
            }
          }, 18);
          typingTimers.add(timer);
        }
      };

      addMsg(
        agentName,
        `Hello! I am ${agentName}, your dedicated English assistant for "${sv.name}". Tap "Ask Agent" anytime (even with a blank box for a quick briefing), or tap the top (i) button for English & Hindi instructions.`,
        false
      );

      const inp = el("input", {
        class: "ke-in ku-ag-input",
        type: "text",
        placeholder: "Ask " + agentName + " anything (I reply in English)...",
        "aria-label": "Ask " + agentName
      });
      const askBtn = el("button", {
        type: "submit",
        class: "ksh-btn-cyan ku-ag-submit",
        style: "background:" + accent + ";color:#05070E;flex-shrink:0;white-space:nowrap;",
        text: "Ask Agent"
      });

      const handleSend = (ev) => {
        if (ev && ev.preventDefault) ev.preventDefault();
        const raw = inp.value.trim();
        const userLabel = raw || "Give me a quick English briefing for this tool.";
        addMsg("You", userLabel, false);
        inp.value = "";
        const reply = localAgentReply(sv, raw, agentName, bodyEl);
        setTimeout(() => addMsg(agentName, reply, true), 90);
      };

      const form = el("form", { class: "ku-ag-input-row", onsubmit: handleSend }, [inp, askBtn]);

      const chips = el("div", { class: "ke-row", style: "margin-bottom:8px;" }, [
        ["Auto-Fill", () => {
          smartAutoFill(bodyEl, sv, toast);
          addMsg(agentName, `Done! I filled "${sv.name}" with fresh sample inputs and refreshed the live result.`, true);
        }],
        ["How to Use", () => {
          addMsg("You", "How do I use this tool?", false);
          addMsg(agentName, localAgentReply(sv, "how to use", agentName, bodyEl), true);
        }],
        ["Pro Tips", () => {
          addMsg("You", "Give me pro tips.", false);
          addMsg(agentName, localAgentReply(sv, "tips", agentName, bodyEl), true);
        }],
        ["Privacy Check", () => {
          addMsg("You", "Is my data private?", false);
          addMsg(agentName, localAgentReply(sv, "privacy safe", agentName, bodyEl), true);
        }],
        ["Clear Chat", () => {
          clearTimers();
          log.innerHTML = "";
          addMsg(agentName, `Chat cleared. Ready to assist with "${sv.name}" in English.`, false);
        }]
      ].map(([lbl, fn]) => el("button", { type: "button", class: "ku-ag-chip", style: "border-color:" + accent + "55;", text: lbl, onclick: fn })));

      const agentBox = el("div", { class: "ku-ai-agent-box", style: "border-color:" + accent + "55;" }, [
        el("div", { class: "ku-ag-head" }, [
          el("span", { class: "ku-ag-dot", style: "background:" + accent + ";box-shadow:0 0 8px " + accent + ";" }),
          el("strong", { text: agentName + " — Dedicated Tool Agent" }),
          statusBadge
        ]),
        chips,
        log,
        form,
        el("p", { class: "ke-note", text: "Always replies and types in English · Works 100% locally offline with zero API key needed." })
      ]);
      bodyEl.appendChild(agentBox);

      return clearTimers;
    }
  };
})();
