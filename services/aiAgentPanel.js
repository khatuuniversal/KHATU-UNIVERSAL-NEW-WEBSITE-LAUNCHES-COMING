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

  const CATEGORY_HIGHLIGHTS = {
    "cat-01": {
      enWhat: "Processes images, canvases, colors, print sheets, and icons locally in your browser without uploading files to any server.",
      hiWhat: "यह आपके ब्राउज़र में ही इमेज, रंग, प्रिंट शीट और आइकन को बिना किसी सर्वर अपलोड के तुरंत प्रोसेस करता है।",
      enFeats: ["100% private client-side canvas engine", "Instant live preview & download", "Sharp mobile-friendly output", "Zero watermarks or upload limits"],
      hiFeats: ["100% सुरक्षित ब्राउज़र-लोकल प्रोसेसिंग", "तुरंत लाइव प्रीव्यू और डाउनलोड", "मोबाइल और डेस्कटॉप पर साफ़ आउटपुट", "कोई वॉटरमार्क या लॉगिन ज़रूरी नहीं"]
    },
    "cat-02": {
      enWhat: "Builds, formats, and exports clean business documents, invoices, resumes, and printable PDFs directly in your browser.",
      hiWhat: "यह साफ़-सुथरे डॉक्यूमेंट, इनवॉइस, रिज्यूमे और प्रिंट करने योग्य PDF सीधे आपके ब्राउज़र में तैयार करता है।",
      enFeats: ["Ready-to-edit templates", "One-click copy & PDF/TXT export", "Offline document generation", "Zero account or API key needed"],
      hiFeats: ["तुरंत एडिट करने लायक टेम्प्लेट", "एक क्लिक में कॉपी और PDF/TXT एक्सपोर्ट", "बिना इंटरनेट अपलोड के काम करता है", "कोई अकाउंट या API key ज़रूरी नहीं"]
    },
    "cat-03": {
      enWhat: "Generates creator scripts, titles, viral hooks, hashtags, and shot-ready video plans tailored to your topic.",
      hiWhat: "यह आपके टॉपिक के हिसाब से क्रिएटर स्क्रिप्ट, टाइटल, वायरल हुक, हैशटैग और वीडियो प्लान बनाता है।",
      enFeats: ["YouTube, Reels & Shorts ready", "Instant hook & title variations", "Speaking-time friendly drafts", "One-click copy for creators"],
      hiFeats: ["YouTube, Reels और Shorts के लिए तैयार", "तुरंत हुक और टाइटल आइडिया", "बोलने के समय के हिसाब से ड्राफ्ट", "एक क्लिक में कॉपी सुविधा"]
    },
    "cat-04": {
      enWhat: "Analyzes, transforms, cleans, counts, and polishes text immediately as you type or paste.",
      hiWhat: "यह किसी भी टेक्स्ट को तुरंत काउंट, साफ, फॉर्मेट, कन्वर्ट और बेहतर बनाता है।",
      enFeats: ["Live real-time text processing", "Word/char/sentence precision", "Clean whitespace & duplicate tools", "Zero data leaves your device"],
      hiFeats: ["टाइप करते ही लाइव परिणाम", "सटीक शब्द, अक्षर और वाक्य गिनती", "एक्स्ट्रा स्पेस व डुप्लीकेट लाइन क्लीनअप", "सारा टेक्स्ट आपके डिवाइस पर सुरक्षित"]
    },
    "cat-05": {
      enWhat: "Formats, validates, minifies, encodes, hashes, and previews developer code and data formats client-side.",
      hiWhat: "यह डेवलपर कोड और डेटा (JSON, CSS, JS, HTML, Hash, Regex आदि) को सुरक्षित रूप से फॉर्मेट, चेक और कन्वर्ट करता है।",
      enFeats: ["Fast local formatting & validation", "Web Crypto hashing & Base64", "Clean copyable output snippets", "Built for developers & students"],
      hiFeats: ["तेज़ लोकल फॉर्मेटिंग और वैलिडेशन", "सुरक्षित Web Crypto हैशिंग व Base64", "एक क्लिक में कॉपी करने योग्य कोड", "डेवलपर्स और छात्रों के लिए बेहतरीन"]
    },
    "cat-06": {
      enWhat: "Computes exact Indian GST, EMI, SIP, FD/RD, tax, profit, margin, and percentage breakdowns instantaneously.",
      hiWhat: "यह भारत के GST, EMI, SIP, FD/RD, टैक्स, मुनाफा, मार्जिन और प्रतिशत की सटीक गणना तुरंत करता है।",
      enFeats: ["India-standard GST & INR math", "Live formula updates on every edit", "Clear split & summary cards", "100% client-side precision"],
      hiFeats: ["भारत के GST और ₹ (INR) के अनुसार सटीक गणित", "बदलाव करते ही लाइव अपडेट", "साफ़-सुथरा CGST/SGST व टोटल ब्रेकअप", "100% ब्राउज़र पर तेज़ गणना"]
    },
    "cat-07": {
      enWhat: "Solves math, age, date, exam, CGPA, attendance, and science calculations with instant step summaries.",
      hiWhat: "यह उम्र, तारीख, परीक्षा, CGPA, अटेंडेंस और विज्ञान/गणित की गणनाएँ तुरंत और साफ़ तरीके से करता है।",
      enFeats: ["Student & exam friendly", "Accurate date & scientific math", "Instant readable result cards", "Works offline on any phone"],
      hiFeats: ["छात्रों और परीक्षा तैयारी के लिए उपयोगी", "सटीक तारीख और वैज्ञानिक गणना", "आसानी से पढ़ने योग्य परिणाम कार्ड", "किसी भी फोन पर ऑफ़लाइन चलता है"]
    },
    "cat-08": {
      enWhat: "Performs instant two-way unit conversions across engineering, daily life, data storage, and Indian land measures (Bigha/Gaj/Acre).",
      hiWhat: "यह लंबाई, वजन, तापमान, डेटा और भारतीय ज़मीन माप (बीघा/गज/एकड़) सहित तेज़ दो-तरफ़ा कन्वर्ज़न करता है।",
      enFeats: ["Instant two-way live swap", "Includes Indian Bigha & Gaj units", "Formula hints & copy button", "High floating-point precision"],
      hiFeats: ["तुरंत दो-तरफ़ा यूनिट स्वैप", "भारतीय बीघा और गज यूनिट शामिल", "फॉर्मूला संकेत व कॉपी बटन", "एकदम सटीक गणितीय परिणाम"]
    },
    "cat-09": {
      enWhat: "Generates QR codes, UPI links, strong passwords, timers, checklists, and daily productivity helpers right in the browser.",
      hiWhat: "यह QR कोड, UPI लिंक, मज़बूत पासवर्ड, टाइमर, चेकलिस्ट और रोज़मर्रा के उपयोगी टूल्स तुरंत उपलब्ध कराता है।",
      enFeats: ["Local saved trackers & streaks", "Instant QR & link generation", "Fast keyboard-friendly UI", "No login needed to use"],
      hiFeats: ["ब्राउज़र में सेव होने वाले ट्रैकर व स्ट्रीक", "तुरंत QR व लिंक निर्माण", "तेज़ और आसान इंटरफ़ेस", "इस्तेमाल के लिए लॉगिन ज़रूरी नहीं"]
    },
    "cat-10": {
      enWhat: "Builds structured, high-impact AI prompts, system blueprints, hooks, and action checklists tailored to your domain.",
      hiWhat: "यह आपके क्षेत्र के अनुसार बेहतरीन AI प्रॉम्प्ट, सिस्टम ब्लूप्रिंट, हुक और एक्शन चेकलिस्ट तैयार करता है।",
      enFeats: ["Domain-specialist prompt framing", "Ready for ChatGPT, Gemini & Claude", "Editable goal & tone inputs", "1-click copy & export"],
      hiFeats: ["डोमेन-स्पेशलिस्ट प्रॉम्प्ट संरचना", "ChatGPT, Gemini व Claude के लिए तैयार", "गोल और टोन आसानी से बदलें", "एक क्लिक में कॉपी व एक्सपोर्ट"]
    },
    "cat-11": {
      enWhat: "Calculates health, fitness, water, sleep, home paint/electricity estimates, packing checklists, and habit streaks.",
      hiWhat: "यह स्वास्थ्य, फिटनेस, पानी, नींद, बिजली बिल, पेंट अनुमान, पैकिंग चेकलिस्ट और डेली हैबिट स्ट्रीक ट्रैक करता है।",
      enFeats: ["Daily life & family friendly", "Local auto-save for habits & lists", "Practical India-ready estimators", "Fast responsive mobile layout"],
      hiFeats: ["रोज़मर्रा की ज़िंदगी के लिए आसान", "हैबिट और लिस्ट अपने-आप सेव होती हैं", "भारत के हिसाब से व्यावहारिक अनुमान", "मोबाइल पर एकदम स्मूथ लेआउट"]
    },
    "cat-12": {
      enWhat: "Delivers interactive audio synthesis, security checks, theme builders, and browser-native creative labs.",
      hiWhat: "यह इंटरैक्टिव ऑडियो, सुरक्षा जाँच, थीम बिल्डर और ब्राउज़र-आधारित क्रिएटिव लैब अनुभव देता है।",
      enFeats: ["Browser Web Audio & Web Crypto", "Interactive real-time controls", "Exportable code & theme tokens", "Zero external paid APIs"],
      hiFeats: ["ब्राउज़र Web Audio और Web Crypto", "रियल-टाइम इंटरैक्टिव कंट्रोल्स", "कोड और थीम एक्सपोर्ट सुविधा", "कोई पेड API ज़रूरी नहीं"]
    }
  };

  const SLUG_GUIDES = {
    "palette-extractor": {
      en: {
        purpose: "Extract the 5 dominant colors from any uploaded photo automatically.",
        what: "Scans pixel buckets across the full image to find the 5 strongest colors, builds a smooth CSS gradient, and exports ready CSS variables or JSON.",
        features: ["True dominant-color extraction across the entire photo", "5 large clickable color cards with HEX, RGB & % share", "Live linear-gradient preview bar", "One-click Copy CSS Variables & Download JSON"],
        steps: ["Upload any JPG, PNG, or WebP image above.", "View the 5 dominant color cards and gradient bar generated instantly.", "Click any color card to copy its HEX code.", "Use Copy CSS Variables, Copy Gradient CSS, or Download JSON."]
      },
      hi: {
        purpose: "किसी भी फोटो से उसके 5 सबसे प्रमुख (Dominant) रंग अपने-आप निकालने के लिए।",
        what: "यह पूरी इमेज के पिक्सल्स को स्कैन करके 5 मुख्य रंग निकालता है, उनका CSS ग्रेडिएंट बनाता है और CSS/JSON एक्सपोर्ट देता है।",
        features: ["पूरी इमेज से असली 5 मुख्य रंग निकालना", "HEX, RGB और % हिस्सेदारी के साथ बड़े कलर कार्ड्स", "लाइव ग्रेडिएंट प्रीव्यू बार", "एक क्लिक में CSS Variables कॉपी व JSON डाउनलोड"],
        steps: ["ऊपर से कोई भी JPG, PNG या WebP फोटो अपलोड करें।", "तुरंत नीचे बने 5 मुख्य कलर कार्ड और ग्रेडिएंट बार देखें।", "किसी भी कलर का HEX कोड कॉपी करने के लिए उस पर क्लिक करें।", "पूरा पैलेट सेव करने के लिए Copy CSS Variables या Download JSON दबाएं।"]
      }
    },
    "img-color-picker": {
      en: {
        purpose: "Pick the exact pixel color anywhere on an image with eyedropper precision.",
        what: "Converts the exact pixel under your click into HEX, RGB, and HSL values and tracks your picked color history.",
        features: ["Crosshair pixel-level color sampling", "Simultaneous HEX, RGB & HSL readout", "Clickable color swatch history (up to 10)", "Auto-copies HEX on every click"],
        steps: ["Upload any image you want to sample.", "Click anywhere on the image canvas.", "Read the live HEX, RGB & HSL values below.", "Tap any saved swatch in your history to copy it again."]
      },
      hi: {
        purpose: "किसी भी फोटो के किसी भी बिंदु (पिक्सल) का सटीक रंग पहचानने और कॉपी करने के लिए।",
        what: "जहाँ आप क्लिक करते हैं उस पिक्सल का HEX, RGB और HSL कोड दिखाता है और पिछले चुने हुए रंगों की हिस्ट्री सेव करता है।",
        features: ["सटीक पिक्सल-लेवल आईड्रॉपर सैंपलिंग", "एक साथ HEX, RGB और HSL वैल्यू", "हाल में चुने गए 10 रंगों की हिस्ट्री", "क्लिक करते ही HEX अपने-आप कॉपी"],
        steps: ["अपनी फोटो अपलोड करें।", "फोटो पर जहाँ का रंग चाहिए वहाँ क्लिक करें।", "नीचे बड़ा कलर स्वैच और HEX/RGB/HSL देखें।", "दोबारा कॉपी करने के लिए हिस्ट्री चिप्स पर टैप करें।"]
      }
    },
    "dpi-info-viewer": {
      en: {
        purpose: "Inspect image dimensions, megapixels, aspect ratio, file size, and print sizes at 72/150/300 DPI.",
        what: "Reads your photo metadata locally without resizing or modifying it and calculates exact inch & cm print sizes.",
        features: ["Exact pixel width × height & megapixels", "Simplified aspect ratio (e.g. 16:9, 3:2)", "300 / 150 / 72 DPI print size calculator", "Zero quality loss & zero upload"],
        steps: ["Upload any photo to inspect.", "Read the Dimensions, Megapixels, and File Size cards.", "Check the exact aspect ratio and print sizes below."]
      },
      hi: {
        purpose: "फोटो का साइज, मेगापिक्सल, रेशियो और 72/150/300 DPI पर प्रिंट साइज देखने के लिए।",
        what: "आपकी इमेज को बिना बदले उसकी असली तकनीकी जानकारी और इंच/सेंटीमीटर में प्रिंट साइज बताता है।",
        features: ["सटीक चौड़ाई × ऊंचाई और मेगापिक्सल", "आसान रेशियो (जैसे 16:9, 3:2)", "300 / 150 / 72 DPI प्रिंट साइज गणना", "बिना अपलोड के 100% सुरक्षित"],
        steps: ["ऊपर से अपनी फोटो अपलोड करें।", "Dimensions, Megapixels और File Size कार्ड देखें।", "नीचे इंच व cm में प्रिंट साइज पढ़ें।"]
      }
    },
    "favicon-generator": {
      en: {
        purpose: "Generate a multi-size website favicon pack (16, 32, 64, 192 px) with ready HTML tags.",
        what: "Resizes your logo cleanly into standard browser tab and mobile icon sizes with one-click downloads.",
        features: ["Live previews at 16, 32, 64 & 192 px", "Individual PNG download for every size", "Ready-to-paste <link rel='icon'> HTML snippet", "100% local square icon export"],
        steps: ["Upload your square logo or app icon.", "Preview all 4 favicon sizes side by side.", "Click Save under any size to download its PNG.", "Copy the HTML <link> tags into your website <head>."]
      },
      hi: {
        purpose: "वेबसाइट के लिए 16, 32, 64 और 192 px के सभी साइज के Favicon आइकन बनाने के लिए।",
        what: "आपके लोगो को तुरंत ब्राउज़र टैब और मोबाइल आइकन के सही साइज में बनाकर HTML कोड के साथ देता है।",
        features: ["16, 32, 64 और 192 px के लाइव प्रीव्यू", "हर साइज की अलग PNG डाउनलोड सुविधा", "तैयार <link rel='icon'> HTML कोड", "100% ब्राउज़र में लोकल प्रोसेसिंग"],
        steps: ["अपना लोगो या आइकन अपलोड करें।", "सभी 4 साइज के प्रीव्यू देखें।", "जिस साइज की ज़रूरत हो उसके नीचे Save दबाएं।", "वेबसाइट के <head> के लिए Copy HTML Tags दबाएं।"]
      }
    },
    "lined-paper-pdf": {
      en: {
        purpose: "Create clean printable A4 ruled notebook paper PNG sheets.",
        what: "Draws crisp A4 lines with customizable spacing, line color, and optional red margin line.",
        features: ["True A4 print proportions (794×1123)", "Adjustable line spacing slider", "Custom line color & red margin toggle", "Instant high-res PNG download"],
        steps: ["Adjust the Spacing slider for narrow or wide rules.", "Pick your preferred line color and toggle the red margin.", "Click Download A4 Printable PNG to save and print."]
      },
      hi: {
        purpose: "प्रिंट करने के लिए साफ़ A4 लाइन्ड (Ruled) नोटबुक पेज बनाने के लिए।",
        what: "मनचाही लाइन स्पेसिंग, कलर और लाल मार्जिन लाइन के साथ तुरंत A4 शीट बनाता है।",
        features: ["सही A4 प्रिंट अनुपात (794×1123)", "लाइन स्पेसिंग स्लाइडर", "कस्टम कलर और मार्जिन लाइन टॉगल", "तुरंत हाई-रेज़ PNG डाउनलोड"],
        steps: ["लाइन के बीच दूरी के लिए Spacing स्लाइडर बदलें।", "लाइन का रंग चुनें और ज़रूरत हो तो लाल मार्जिन ऑन रखें।", "Download A4 Printable PNG दबाकर प्रिंट करें।"]
      }
    },
    "dot-grid-pdf": {
      en: {
        purpose: "Create clean printable A4 bullet-journal dot grid sheets.",
        what: "Generates evenly spaced A4 dot matrices with adjustable dot spacing and color.",
        features: ["Bullet-journal ready A4 canvas", "Live spacing & dot color sliders", "Crisp print output", "Zero watermarks"],
        steps: ["Set your preferred dot spacing.", "Pick a subtle gray or colored dot tone.", "Click Download A4 Printable PNG to save and print."]
      },
      hi: {
        purpose: "बुलेट जर्नल व ड्राइंग के लिए A4 डॉट-ग्रिड शीट बनाने के लिए।",
        what: "एक समान दूरी और मनचाहे रंग के डॉट्स के साथ प्रिंट योग्य A4 पेज बनाता है।",
        features: ["जर्नलिंग के लिए परफेक्ट A4 साइज", "लाइव स्पेसिंग और डॉट कलर कंट्रोल", "साफ़ प्रिंट क्वालिटी", "कोई वॉटरमार्क नहीं"],
        steps: ["डॉट्स के बीच दूरी सेट करें।", "हल्का ग्रे या मनचाहा रंग चुनें।", "Download A4 Printable PNG दबाकर सेव करें।"]
      }
    }
  };

  function getBilingualGuide(sv) {
    const id = sv.engineId || sv.slug || "";
    if (GUIDES[id]) {
      const g = GUIDES[id];
      return {
        en: { purpose: g.en.purpose, what: g.en.purpose, features: ["Interactive browser-native simulation", "Live visual feedback", "Zero paid APIs required", "Works offline after load"], steps: g.en.steps },
        hi: { purpose: g.hi.purpose, what: g.hi.purpose, features: ["ब्राउज़र में असली इंटरैक्टिव सिमुलेशन", "तुरंत लाइव विज़ुअल परिणाम", "कोई पेड API ज़रूरी नहीं", "लोड होने के बाद ऑफ़लाइन भी चलता है"], steps: g.hi.steps }
      };
    }
    if (SLUG_GUIDES[id]) return SLUG_GUIDES[id];

    const cleanName = sv.name || "this tool";
    const cleanDesc = sv.desc || "Run instant client-side calculations and utilities privately in your browser.";
    const catMeta = CATEGORY_HIGHLIGHTS[sv.categoryId] || {
      enWhat: cleanDesc,
      hiWhat: `यह टूल ${sv.category || "डिजिटल कार्य"} को तेज़ी और आसानी से पूरा करने में मदद करता है।`,
      enFeats: ["100% browser-local execution", "Fast instant results", "Mobile & desktop friendly", "Free with zero API keys"],
      hiFeats: ["100% सुरक्षित ब्राउज़र-लोकल टूल", "तुरंत लाइव आउटपुट", "मोबाइल और डेस्कटॉप पर स्मूथ", "बिल्कुल फ्री, कोई API key नहीं"]
    };
    return {
      en: {
        purpose: `${cleanName} — ${cleanDesc}`,
        what: catMeta.enWhat,
        features: catMeta.enFeats,
        steps: [
          `Tap "AI Auto-Generate" to auto-fill realistic sample values for ${cleanName} (or enter your own inputs/file).`,
          "Adjust any slider, dropdown, number, text field, or toggle as needed.",
          "Inspect the live result, preview, or summary updated immediately.",
          "Use Copy, Download, Pin, or QR Share in the header to save or share this exact page."
        ]
      },
      hi: {
        purpose: `${cleanName} — यह टूल "${sv.category || "डिजिटल कार्य"}" से जुड़ा है और ${cleanDesc}`,
        what: catMeta.hiWhat,
        features: catMeta.hiFeats,
        steps: [
          `सैंपल डेटा तुरंत भरने के लिए "AI Auto-Generate" दबाएं (या खुद अपना डेटा/फाइल डालें)।`,
          "अपनी ज़रूरत के अनुसार वैल्यू, ऑप्शन, टेक्स्ट या स्लाइडर बदलें।",
          "नीचे तुरंत अपडेट होने वाला लाइव आउटपुट, प्रीव्यू या रिजल्ट देखें।",
          "ऊपर दिए गए Copy, Download, Pin या QR Share बटन से इस टूल को सेव या शेयर करें।"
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

    if (/golden|box|vault|memory|lock|new\s*year/.test(q) && !/pro/.test(q)) {
      return `${agentName} (Golden Box Info):\n- Exclusively visible to Google Sign-In users.\n- Completely FREE — zero payment required.\n- As soon as you Sign in with Google, a "Congratulations! Your Golden Box" popup appears.\n- Inside, write whatever you want, attach optional photos, and tap "Lock Golden Box".`;
    }
    if (/support|customer\s*care|phone|call|bug|report|email|help\s*desk/.test(q)) {
      return `${agentName} (Customer Support):\n- Open "Customer Support" from the top navigation bar.\n- Customer Care Number: 7348298038\n- Business Email: info@khatuuniversal.in\n- Includes instant Bug Report form + Auto-Repair Diagnostics (no tickets or auto-mail waiting!).`;
    }
    if (/10\s*lakh|10l|pro\s*vault|pro\s*future|subscription|pricing|plan|mega\s*empire|empire|upi|utr|299/.test(q)) {
      return `${agentName} (Platform Guide — 10 Lakh+ Pro Future Vault):\n- Location: Open /pro (also linked from the /universe banner, /services header, and Home Featured Services).\n- Count: 1,000,000+ (10 Lakh) Pro tools across 10 Pro Labs.\n- Plans: One-time payment — Rs 29 single tool or bundles Rs 29 / Rs 49 / Rs 99 / Rs 149 / Rs 299.`;
    }
    if (/3\s*crore|3\s*cr|3\.3|universe|other\s*tool|all\s*tool|where.*tool|how\s*many|kahan|kitne|kaun\s*sa|kaisa|1200|1,200|catalog|search/.test(q)) {
      return `${agentName} (Complete KHATU UNIVERSAL Tool Map):\n- Use the Search icon next to Sign In (Ctrl+K) to search ALL 1,330+ indexed tools with matching #keyword chips.\n1. 3.3 Crore+ Free Futuristic Tools -> /universe (110 engines x 100 domains x 60 niches x 50 modes).\n2. 1,200+ Curated Services -> /services (12 categories x 100 working tools).\n3. Top 6 Flagship Software Apps -> /software (zero API keys needed).\n4. Home Quick Tools -> Instant popups right on Home (Password, UPI QR, GST, Image Resizer, Word Counter, Age).`;
    }
    if (/feature|special|khas|highlight|benefit|fayda|faida|capability/.test(q)) {
      return `${agentName} — Key Features of "${sv.name}":\n` + (guide.features || []).map((f, i) => `${i + 1}. ${f}`).join("\n");
    }
    if (!q || /brief|summary|overview|intro|start|help|madad|batao/.test(q)) {
      return `${agentName} — Smart Briefing for "${sv.name}":\n- Purpose: ${guide.purpose}\n- What it does: ${guide.what || guide.purpose}\n- Active controls detected: ${fieldCount}\n- Highlights: ${(guide.features || []).slice(0, 3).join(" | ")}\n- Quick start: Tap "AI Auto-Generate" above, or ask about "Features", "How to use", "Fix glitch", "Privacy", or "Other tools".`;
    }
    if (/how|step|use|method|kaise|upyog|tarika|chalaye|chala/.test(q)) {
      return `${agentName} — Step-by-step guide for "${sv.name}":\n` + guide.steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
    }
    if (/what|purpose|why|kya|kis liye/.test(q)) {
      return `${agentName} ("${sv.name}"):\n- Purpose: ${guide.purpose}\n- What it does: ${guide.what || guide.purpose}`;
    }
    if (/bug|error|glitch|not\s*work|fix|problem|issue|atk|hang|slow/.test(q)) {
      return `${agentName} — Quick Troubleshooting for "${sv.name}":\n1. Hard refresh once (Ctrl+Shift+R) to load the latest version.\n2. Tap "AI Auto-Generate" or re-upload a valid file (JPG/PNG/WebP under 15 MB for image tools).\n3. Still seeing an issue? Open Customer Support -> Bug Report, click "Attach Diagnostics", and submit (or call 7348298038).`;
    }
    if (/tip|best|pro|fast|trick|sujhav|better/.test(q)) {
      return `${agentName} Pro Tips for "${sv.name}":\n- Tap the top (i) icon anytime for the full English & Hindi guide (Purpose, What It Does, Key Features & Steps).\n- Pin this tool or tap QR Share to reopen it instantly on mobile.\n- Use the header Search icon (Ctrl+K) to jump to any other tool by keyword.`;
    }
    if (/safe|private|secure|upload|data|privacy|surakshit/.test(q)) {
      return `${agentName}: "${sv.name}" runs 100% locally inside your browser. Your inputs, files, photos, text, and calculations stay strictly on your device and are never uploaded to external servers.`;
    }
    if (/auto|fill|sample|demo|example|udaharan/.test(q)) {
      return `${agentName}: Tap "Auto-Fill" below or "AI Auto-Generate" at the top to immediately populate realistic sample values across all ${fieldCount} control(s) and refresh the live output.`;
    }
    if (/formula|logic|work|math|explain|kaam|kyu|code/.test(q)) {
      return `${agentName}: "${sv.name}" belongs to ${sv.category}. It executes locally via the ${sv.engine || "client-side"} engine with strict input sanitization, zero external API dependencies, and instant reactive updates.`;
    }
    if (/hindi|bhasha|language|english/.test(q)) {
      return `${agentName}: I always reply in English so instructions stay crisp and clear. For the full Hindi guide (what it is for, features & steps), tap the Info (i) icon at the top and choose the Hindi tab!`;
    }
    if (/close|back|exit|band/.test(q)) {
      return `${agentName}: Tap the X close button or "Back" button in the top-right corner to return to the directory.`;
    }
    return `${agentName} — Answer for "${query}" in "${sv.name}":\n- Purpose: ${guide.purpose}\n- Key Features: ${(guide.features || []).slice(0, 3).join(", ")}.\n- Try asking: "Features", "How to use", "Fix glitch", "Golden Box", "Customer Support", or "All tools".`;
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
        const headingPurpose = lang === "hi" ? "यह टूल किस काम के लिए है?" : "What is this tool for?";
        const headingWhat = lang === "hi" ? "यह क्या करता है?" : "What does it do?";
        const headingFeats = lang === "hi" ? "इसकी मुख्य खासियतें:" : "Key Features:";
        const headingSteps = lang === "hi" ? "इसे कैसे उपयोग करें (स्टेप-बाय-स्टेप):" : "How to use this tool:";
        const agentNote = lang === "hi"
          ? "नोट: नीचे दिया गया AI एजेंट हमेशा इंग्लिश में ही जवाब देगा और इंग्लिश में ही टाइप करेगा।"
          : "Note: The dedicated AI Agent below always replies and types in English.";
        const ol = el("ol", { class: "ku-info-steps" }, (g.steps || []).map((st) => el("li", { text: st })));
        const ul = el("ul", { class: "ku-info-steps" }, (g.features || []).map((ft) => el("li", { text: ft })));
        guideContent.append(
          el("div", { class: "ku-info-block" }, [
            el("strong", { style: "color:" + accent + ";", text: headingPurpose }),
            el("p", { text: g.purpose })
          ]),
          g.what ? el("div", { class: "ku-info-block" }, [
            el("strong", { style: "color:" + accent + ";", text: headingWhat }),
            el("p", { text: g.what })
          ]) : null,
          (g.features && g.features.length) ? el("div", { class: "ku-info-block" }, [
            el("strong", { style: "color:" + accent + ";", text: headingFeats }),
            ul
          ]) : null,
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
