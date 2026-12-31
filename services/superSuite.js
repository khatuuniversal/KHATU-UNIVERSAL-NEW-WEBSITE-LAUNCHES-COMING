/* KHATU UNIVERSAL — 16 Unified All-in-One Super-Service Studios
 * Compresses 140+ real working client-side tools inside the 16 clean cards
 * on /services/ using instant tabbed switchers — ZERO scattered clutter,
 * ZERO deleted features! Every tab mounts the real working engine mode.
 */
(function () {
  "use strict";

  const SUITES = {
    "img-resizer": [
      ["Resize / Compress", "canvas", "img-resizer"],
      ["Passport Photo (6-Sheet)", "canvas", "passport-photo-india"],
      ["Cropper", "canvas", "img-cropper"],
      ["Filters & Enhance", "canvas", "img-filters"],
      ["Blur / Pixelate", "canvas", "blur-pixelate"],
      ["Mirror / Flip", "canvas", "mirror-flip-tool"],
      ["Rounded Corners", "canvas", "rounded-corners"],
      ["Watermark", "canvas", "watermark-adder"],
      ["Color Picker", "canvas", "img-color-picker"],
      ["Palette Extractor", "canvas", "palette-extractor"],
      ["Meme Maker", "canvas", "meme-caption-maker"],
      ["Favicon 64×64", "canvas", "favicon-generator"],
      ["Base64 Data URI", "canvas", "base64-img-encoder"],
      ["DPI / Size Info", "canvas", "dpi-info-viewer"],
      ["SVG → PNG", "canvas", "svg-to-png"],
      ["Aspect Ratio Frame", "canvas", "aspect-ratio-frame"]
    ],
    "passport-photo-india": [
      ["Passport Photo (6-Sheet)", "canvas", "passport-photo-india"],
      ["Aspect Ratio Frame", "canvas", "aspect-ratio-frame"],
      ["Thumbnail Safe Zone", "canvas", "thumbnail-safe-zone"],
      ["ID Card Maker", "canvas", "id-card-preview"],
      ["Certificate Maker", "canvas", "certificate-maker"],
      ["Print Grid Sheet", "canvas", "print-grid-sheet"],
      ["Lined Paper PDF", "canvas", "lined-paper-pdf"],
      ["Dot Grid PDF", "canvas", "dot-grid-pdf"],
      ["Resize / Compress", "canvas", "img-resizer"],
      ["DPI / Size Info", "canvas", "dpi-info-viewer"]
    ],
    "img-to-pdf": [
      ["Image → PDF", "canvas", "img-to-pdf"],
      ["Text → PDF", "text", "text-to-pdf"],
      ["Markdown → PDF", "text", "markdown-to-pdf"],
      ["Lined Paper PDF", "canvas", "lined-paper-pdf"],
      ["Dot Grid PDF", "canvas", "dot-grid-pdf"],
      ["Certificate PNG", "canvas", "certificate-maker"]
    ],
    "gst-invoice-india": [
      ["India GST Invoice", "text", "gst-invoice-india"],
      ["Bill / Receipt", "text", "bill-receipt-maker"],
      ["Quotation", "text", "quotation-generator"],
      ["Resume Builder", "text", "resume-builder"],
      ["Cover Letter", "text", "cover-letter-builder"],
      ["Meeting Minutes", "text", "meeting-minutes"],
      ["Contract Draft", "text", "contract-template"],
      ["Brochure Outline", "text", "brochure-organizer"],
      ["Exam Timetable", "text", "exam-timetable-maker"],
      ["Daily Log", "text", "daily-log-exporter"]
    ],
    "script-to-storyboard": [
      ["Storyboard Script", "text", "script-to-storyboard"],
      ["Viral Hooks", "text", "hook-generator"],
      ["Video Idea Matrix", "text", "video-idea-matrix"],
      ["Description Template", "text", "description-template"],
      ["Posting Schedule", "text", "posting-schedule"],
      ["Sponsor Pitch", "text", "sponsor-pitch-email"],
      ["End-Screen CTA", "text", "end-screen-cta"],
      ["Shorts Script Timer", "gen", "shorts-script-timer"]
    ],
    "yt-title-optimizer": [
      ["YT Title Optimizer", "text", "yt-title-optimizer"],
      ["Thumbnail Text Check", "text", "thumbnail-text-checker"],
      ["Channel Name Ideas", "text", "channel-name-ideas"],
      ["Viral Hooks", "text", "hook-generator"],
      ["Hashtag Builder", "text", "hashtag-block-builder"],
      ["Tags Formatter", "text", "tag-keyword-formatter"],
      ["Chapter Timestamps", "text", "chapter-timestamps"],
      ["Comment Replies", "text", "comment-reply-templates"],
      ["Thumbnail Safe Zone", "canvas", "thumbnail-safe-zone"]
    ],
    "word-char-counter": [
      ["Word & Char Counter", "text", "word-char-counter"],
      ["Case Converter", "text", "case-converter"],
      ["Voice-to-Text", "text", "voice-to-text"],
      ["Fancy Bio Fonts", "text", "fancy-bio-fonts"],
      ["Remove Extra Spaces", "text", "remove-extra-spaces"],
      ["Remove Duplicates", "text", "duplicate-line-remover"],
      ["Sort Lines", "text", "sort-lines"],
      ["Reverse Text", "text", "reverse-text"],
      ["Find & Replace", "text", "find-replace-regex"],
      ["Text Diff Checker", "text", "text-diff-checker"],
      ["Slug Generator", "text", "slug-generator"],
      ["Reading Level", "text", "reading-level-checker"],
      ["Morse Translator", "text", "morse-translator"],
      ["Binary ↔ Text", "text", "binary-to-text"]
    ],
    "ai-video-master": [
      ["AI Master Prompt", "prompt", "ai-video-master"],
      ["Prompt Enhancer", "text", "ai-prompt-enhancer"],
      ["Workflow Chainer", "gen", "workflow-chainer"],
      ["Poll Question Gen", "text", "poll-question-gen"],
      ["Flashcard Generator", "text", "flashcard-generator"],
      ["Disclaimer Builder", "text", "disclaimer-builder"],
      ["AI Mood Narrator", "gen", "ai-mood-narrator"]
    ],
    "gst-calculator": [
      ["GST Add/Remove", "calc", "gst-calculator"],
      ["EMI & Loan", "calc", "emi-calculator"],
      ["SIP Wealth", "calc", "sip-calculator"],
      ["FD / RD Calc", "calc", "fd-rd-calculator"],
      ["Interest Calc", "calc", "interest-calculator"],
      ["Profit Margin", "calc", "profit-margin-calc"],
      ["Discount Calc", "calc", "discount-calculator"],
      ["Percentage Calc", "calc", "percentage-calculator"],
      ["Salary CTC", "calc", "salary-ctc-calc"],
      ["Break-Even", "calc", "break-even-calc"],
      ["ROI Calc", "calc", "roi-calculator"],
      ["Split Bill", "calc", "split-bill-calc"],
      ["Freelance Rate", "calc", "freelance-rate-calc"],
      ["Savings Goal", "calc", "savings-goal-planner"]
    ],
    "age-calculator": [
      ["Age Calculator", "calc", "age-calculator"],
      ["Date Difference", "calc", "date-difference"],
      ["Exam Countdown", "calc", "days-countdown"],
      ["Scientific Calc", "calc", "scientific-calculator"],
      ["GPA / CGPA %", "calc", "gpa-cgpa-percent"],
      ["Attendance Calc", "calc", "attendance-calc"],
      ["Quadratic Solver", "calc", "quadratic-solver"],
      ["Linear Solver", "calc", "linear-solver"],
      ["Matrix 2×2", "calc", "matrix-2x2-calc"],
      ["LCM / HCF", "calc", "lcm-hcf-finder"],
      ["Prime Checker", "calc", "prime-checker"],
      ["Factorial / nPr / nCr", "calc", "factorial-npr-ncr"],
      ["Ohm's Law", "calc", "ohms-law-calc"],
      ["Speed / Distance / Time", "calc", "speed-distance-time"],
      ["Periodic Table", "gen", "periodic-table"]
    ],
    "bmi-calculator": [
      ["BMI Calculator", "calc", "bmi-calculator"],
      ["BMR & Calories", "calc", "bmr-calorie-calc"],
      ["Water Intake", "calc", "water-intake-calc"],
      ["Protein Intake", "calc", "protein-intake-calc"],
      ["Sleep Cycle", "calc", "sleep-cycle-calc"],
      ["Fuel Cost", "calc", "fuel-cost-calc"],
      ["Electricity Bill", "calc", "electricity-bill"],
      ["Paint Estimator", "calc", "paint-estimator"],
      ["Tile Estimator", "calc", "tile-estimator"]
    ],
    "conv-length": [
      ["Length", "conv", "conv-length"],
      ["Weight & Mass", "conv", "conv-weight"],
      ["Area (Bigha/Acre)", "conv", "conv-area"],
      ["Temperature", "conv", "conv-temp"],
      ["Volume", "conv", "conv-volume"],
      ["Speed", "conv", "conv-speed"],
      ["Time", "conv", "conv-time"],
      ["Data Storage", "conv", "conv-data"],
      ["Power", "conv", "conv-power"],
      ["Energy", "conv", "conv-energy"],
      ["Pressure", "conv", "conv-pressure"],
      ["Angle", "conv", "conv-angle"],
      ["Fuel Mileage", "conv", "conv-mileage"],
      ["Number Base", "conv", "base-converter"],
      ["Roman Numeral", "conv", "roman-numeral"],
      ["Number → Words", "conv", "number-to-words"],
      ["Currency Est.", "calc", "conv-currency"],
      ["Bandwidth Calc", "calc", "conv-bandwidth"]
    ],
    "json-formatter": [
      ["JSON Formatter", "dev", "json-formatter"],
      ["HTML Formatter", "dev", "html-formatter"],
      ["CSS Minifier", "dev", "css-minifier"],
      ["JS Minifier", "dev", "js-minifier"],
      ["SQL Formatter", "dev", "sql-formatter"],
      ["Base64 Codec", "dev", "base64-codec"],
      ["URL Codec", "dev", "url-codec"],
      ["JWT Decoder", "dev", "jwt-decoder"],
      ["Regex Tester", "dev", "regex-tester"],
      ["JSON → CSV", "dev", "json-to-csv"]
    ],
    "robots-txt-generator": [
      ["Markdown Preview", "dev", "markdown-previewer"],
      ["Meta & OG Generator", "dev", "meta-og-generator"],
      ["CSV → Table", "dev", "csv-to-table"],
      ["Cron Explainer", "dev", "cron-explainer"],
      ["Color Converter", "conv", "color-converter"],
      ["Brand Theme CSS", "gen", "brand-theme-exporter"],
      ["Portfolio Builder", "gen", "portfolio-builder"]
    ],
    "upi-qr-builder": [
      ["UPI Payment QR", "gen", "upi-qr-builder"],
      ["QR Code Maker", "gen", "qr-generator"],
      ["WhatsApp Direct", "gen", "whatsapp-direct"],
      ["Mailto Builder", "gen", "mailto-builder"],
      ["GST Invoice #", "gen", "gst-invoice-number"],
      ["Scam Text Guard", "gen", "scam-text-guard"]
    ],
    "qr-generator": [
      ["QR Code Maker", "gen", "qr-generator"],
      ["Password Generator", "gen", "password-generator"],
      ["Pomodoro Timer", "gen", "pomodoro-timer"],
      ["Stopwatch Laps", "gen", "stopwatch-laps"],
      ["Countdown Timer", "gen", "countdown-timer"],
      ["Tone / Hz Gen", "gen", "tone-freq-generator"],
      ["Mic & Speaker Check", "gen", "mic-speaker-check"],
      ["World Clock", "gen", "world-clock"],
      ["Decision Spinner", "gen", "decision-spinner"],
      ["Coin / Dice / Random", "gen", "coin-dice-roller"],
      ["Giveaway Picker", "gen", "giveaway-picker"],
      ["Habit Tracker", "gen", "habit-tracker"],
      ["Scratchpad Notepad", "gen", "scratchpad-notepad"],
      ["Battery & Net Info", "gen", "battery-network-info"],
      ["Keyboard Tester", "gen", "keyboard-tester"]
    ]
  };

  function getSuite(slug) {
    return SUITES[slug] || null;
  }

  function renderSwitcher(hostEl, parentSlug, accent, onPick) {
    const tabs = SUITES[parentSlug];
    if (!tabs || tabs.length < 2) return null;

    const bar = document.createElement("div");
    bar.className = "ku-suite-bar";
    bar.style.setProperty("--suite-c", accent || "#2563EB");

    const head = document.createElement("div");
    head.className = "ku-suite-head";
    const strong = document.createElement("strong");
    strong.textContent = `All-in-One Studio · ${tabs.length} Tools Merged Here`;
    const hint = document.createElement("small");
    hint.textContent = "Switch between any merged tool instantly inside this workspace.";
    head.appendChild(strong);
    head.appendChild(hint);

    const row = document.createElement("div");
    row.className = "ku-suite-tabs";
    row.setAttribute("role", "tablist");

    const btns = [];
    tabs.forEach(([label, eng, subSlug], idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ku-suite-tab" + (idx === 0 ? " active" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("data-suite-slug", subSlug);
      b.setAttribute("data-suite-eng", eng);
      b.textContent = label;
      b.addEventListener("click", () => {
        btns.forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        onPick(subSlug, eng, label);
      });
      btns.push(b);
      row.appendChild(b);
    });

    bar.appendChild(head);
    bar.appendChild(row);
    hostEl.appendChild(bar);
    return bar;
  }

  window.KUSuperSuite = {
    suites: SUITES,
    getSuite,
    renderSwitcher,
    totalMergedCount: () => Object.values(SUITES).reduce((acc, a) => acc + a.length, 0)
  };
})();
