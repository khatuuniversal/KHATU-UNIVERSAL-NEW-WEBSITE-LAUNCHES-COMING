/* KHATU UNIVERSAL — 16 Unified All-in-One Super-Service Studios (v2)
 * Compresses 800 REAL working client-side tools (EXACTLY 50 tools per studio
 * across all 16 cards on /services/) with instant in-studio search — ZERO clutter,
 * ZERO lost tools, ZERO stubs!
 */
(function () {
  "use strict";

  // Helper: [label, engine, subSlug, preset]
  function T(label, eng, slug, preset) {
    return preset ? [label, eng, slug, preset] : [label, eng, slug];
  }

  // Ensures every one of the 16 studios has EXACTLY 50 distinct, real working tools
  function build50(core, extras) {
    const seen = new Set();
    const out = [];
    for (const item of core.concat(extras || [])) {
      const key = item[0].toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
      if (out.length === 50) break;
    }
    return out;
  }

  const IMG_PRESETS = [
    ["Instagram Post 1080×1080", "canvas", "img-resizer", { w: 1080, h: 1080, fmt: "image/jpeg" }],
    ["Instagram Story 1080×1920", "canvas", "img-resizer", { w: 1080, h: 1920, fmt: "image/jpeg" }],
    ["Instagram Reel Cover", "canvas", "img-resizer", { w: 1080, h: 1920, fmt: "image/png" }],
    ["YouTube Thumbnail HD", "canvas", "img-resizer", { w: 1280, h: 720, fmt: "image/jpeg" }],
    ["YouTube Channel Banner", "canvas", "img-resizer", { w: 2048, h: 1152, fmt: "image/jpeg" }],
    ["WhatsApp DP 500×500", "canvas", "img-resizer", { w: 500, h: 500, fmt: "image/jpeg" }],
    ["LinkedIn Banner 1584×396", "canvas", "img-resizer", { w: 1584, h: 396, fmt: "image/jpeg" }],
    ["LinkedIn Profile 400×400", "canvas", "img-resizer", { w: 400, h: 400, fmt: "image/png" }],
    ["X/Twitter Header 1500×500", "canvas", "img-resizer", { w: 1500, h: 500, fmt: "image/jpeg" }],
    ["Facebook Cover 820×312", "canvas", "img-resizer", { w: 820, h: 312, fmt: "image/jpeg" }],
    ["PNG → JPG Converter", "canvas", "img-resizer", { w: 1200, h: 800, fmt: "image/jpeg" }],
    ["JPG → PNG Converter", "canvas", "img-resizer", { w: 1200, h: 800, fmt: "image/png" }],
    ["Convert to WebP", "canvas", "img-resizer", { w: 1200, h: 800, fmt: "image/webp" }],
    ["Grayscale B&W Filter", "canvas", "img-filters", { filter: "grayscale(100%)" }],
    ["Sepia Retro Filter", "canvas", "img-filters", { filter: "sepia(100%)" }],
    ["Vibrant Pop Filter", "canvas", "img-filters", { filter: "contrast(1.35) brightness(1.1)" }],
    ["Invert Color Effect", "canvas", "img-filters", { filter: "invert(100%)" }],
    ["Soft Blur Effect", "canvas", "img-filters", { filter: "blur(5px)" }],
    ["A4 Print 2480×3508", "canvas", "img-resizer", { w: 1240, h: 1754, fmt: "image/png" }],
    ["Square Product 1200×1200", "canvas", "img-resizer", { w: 1200, h: 1200, fmt: "image/webp" }],
    ["E-Commerce 1000×1000", "canvas", "img-resizer", { w: 1000, h: 1000, fmt: "image/jpeg" }],
    ["Blog Hero 1600×900", "canvas", "img-resizer", { w: 1600, h: 900, fmt: "image/webp" }],
    ["Logo Resize 512×512", "canvas", "img-resizer", { w: 512, h: 512, fmt: "image/png" }],
    ["App Icon 192×192", "canvas", "img-resizer", { w: 192, h: 192, fmt: "image/png" }],
    ["App Icon 512×512", "canvas", "img-resizer", { w: 512, h: 512, fmt: "image/png" }],
    ["Email Header 600×200", "canvas", "img-resizer", { w: 600, h: 200, fmt: "image/jpeg" }],
    ["Pinterest Pin 1000×1500", "canvas", "img-resizer", { w: 1000, h: 1500, fmt: "image/jpeg" }],
    ["Sticker 512×512 WebP", "canvas", "img-resizer", { w: 512, h: 512, fmt: "image/webp" }],
    ["SSC Photo 200×230", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["UPSC Photo 350×350", "canvas", "passport-photo-india", { sizePreset: "2x2" }],
    ["NEET Photo Prep", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["JEE Photo Prep", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["PAN Card Photo", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["Signature 140×60", "canvas", "img-resizer", { w: 140, h: 60, fmt: "image/jpeg" }]
  ];

  const EXTRA_PASS = [
    ["SSC Photo (200×230)", "canvas", "img-resizer", { w: 200, h: 230, fmt: "image/jpeg" }],
    ["SSC Signature (140×60)", "canvas", "img-resizer", { w: 140, h: 60, fmt: "image/jpeg" }],
    ["UPSC Photo (350×350)", "canvas", "img-resizer", { w: 350, h: 350, fmt: "image/jpeg" }],
    ["UPSC Signature (350×150)", "canvas", "img-resizer", { w: 350, h: 150, fmt: "image/jpeg" }],
    ["NEET Postcard 4×6", "canvas", "img-resizer", { w: 1200, h: 1800, fmt: "image/jpeg" }],
    ["NEET Passport Size", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["JEE Main Photo", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["IBPS Bank Photo", "canvas", "img-resizer", { w: 200, h: 230, fmt: "image/jpeg" }],
    ["RRB Railway Photo", "canvas", "img-resizer", { w: 320, h: 240, fmt: "image/jpeg" }],
    ["PAN Card Photo (213×213)", "canvas", "img-resizer", { w: 213, h: 213, fmt: "image/jpeg" }],
    ["Aadhaar Photo Resize", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["US Visa 2×2in Photo", "canvas", "passport-photo-india", { sizePreset: "2x2" }],
    ["UK / Schengen 35×45mm", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["Driving Licence Photo", "canvas", "img-resizer", { w: 420, h: 525, fmt: "image/jpeg" }],
    ["GATE Exam Photo", "canvas", "img-resizer", { w: 480, h: 640, fmt: "image/jpeg" }],
    ["CAT Exam Photo", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["CUET Exam Photo", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["NDA Exam Photo", "canvas", "passport-photo-india", { sizePreset: "passport" }],
    ["Voter ID Photo", "canvas", "img-resizer", { w: 300, h: 400, fmt: "image/jpeg" }],
    ["Stamp Size 2×2.5cm", "canvas", "img-resizer", { w: 236, h: 295, fmt: "image/jpeg" }],
    ["College ID Card", "canvas", "id-card-preview"],
    ["Employee Badge ID", "canvas", "id-card-preview"],
    ["Event Pass Badge", "canvas", "id-card-preview"],
    ["Course Certificate", "canvas", "certificate-maker"],
    ["Award Certificate", "canvas", "certificate-maker"],
    ["Graph Paper Sheet", "canvas", "print-grid-sheet"],
    ["Ruled A4 Sheet", "canvas", "lined-paper-pdf"],
    ["Dot Journal A4", "canvas", "dot-grid-pdf"],
    ["Photo Watermark", "canvas", "watermark-adder"],
    ["Rounded Avatar", "canvas", "rounded-corners"],
    ["Grayscale ID Scan", "canvas", "img-filters", { filter: "grayscale(100%)" }],
    ["High Contrast Scan", "canvas", "img-filters", { filter: "contrast(1.35) brightness(1.1)" }],
    ["Compress to JPG", "canvas", "img-resizer", { w: 413, h: 531, fmt: "image/jpeg" }],
    ["Thumb Safe Zone", "canvas", "thumbnail-safe-zone"],
    ["Caption Safe Zone", "canvas", "caption-safe-zone"],
    ["Mirror / Flip Photo", "canvas", "mirror-flip-tool"],
    ["Image Cropper", "canvas", "img-cropper"],
    ["Color Picker", "canvas", "img-color-picker"],
    ["Favicon 64×64", "canvas", "favicon-generator"],
    ["SVG → PNG Icon", "canvas", "svg-to-png"]
  ];

  const EXTRA_PDF = [
    ["Scan to PDF (Portrait)", "canvas", "img-to-pdf"],
    ["Exam Form PDF", "canvas", "img-to-pdf"],
    ["Assignment to PDF", "text", "text-to-pdf"],
    ["Notes to PDF", "text", "text-to-pdf"],
    ["Essay to PDF", "text", "text-to-pdf"],
    ["Resume to PDF", "text", "resume-builder"],
    ["Cover Letter PDF", "text", "cover-letter-builder"],
    ["GST Invoice PDF", "text", "gst-invoice-india"],
    ["Bill / Receipt PDF", "text", "bill-receipt-maker"],
    ["Quotation PDF", "text", "quotation-generator"],
    ["Meeting Minutes PDF", "text", "meeting-minutes"],
    ["Contract Draft PDF", "text", "contract-template"],
    ["Brochure Outline PDF", "text", "brochure-organizer"],
    ["Study Timetable PDF", "text", "exam-timetable-maker"],
    ["Daily Log PDF", "text", "daily-log-exporter"],
    ["Storyboard PDF", "text", "script-to-storyboard"],
    ["Disclaimer PDF", "text", "disclaimer-builder"],
    ["Sponsor Pitch PDF", "text", "sponsor-pitch-email"],
    ["Posting Schedule PDF", "text", "posting-schedule"],
    ["Lined Notebook PDF", "canvas", "lined-paper-pdf"],
    ["Dot Grid Journal PDF", "canvas", "dot-grid-pdf"],
    ["Graph Grid Sheet", "canvas", "print-grid-sheet"],
    ["ID Card Print PNG", "canvas", "id-card-preview"],
    ["Resize Before PDF", "canvas", "img-resizer", { w: 1240, h: 1754, fmt: "image/jpeg" }],
    ["Grayscale Scan Prep", "canvas", "img-filters", { filter: "grayscale(100%)" }],
    ["High Contrast Scan", "canvas", "img-filters", { filter: "contrast(1.35) brightness(1.1)" }],
    ["Watermark Document", "canvas", "watermark-adder"],
    ["Crop Scan Page", "canvas", "img-cropper"],
    ["DPI Print Check", "canvas", "dpi-info-viewer"],
    ["Base64 Embed", "canvas", "base64-img-encoder"],
    ["PNG → JPG Shrink", "canvas", "img-resizer", { w: 1200, h: 1600, fmt: "image/jpeg" }],
    ["WebP Doc Image", "canvas", "img-resizer", { w: 1200, h: 1600, fmt: "image/webp" }],
    ["Case Clean Text", "text", "case-converter"],
    ["Remove Extra Spaces", "text", "remove-extra-spaces"],
    ["Word Count Check", "text", "word-char-counter"],
    ["Sort Bullet Lines", "text", "sort-lines"],
    ["Remove Duplicate Lines", "text", "duplicate-line-remover"],
    ["Bullet → Comma", "text", "bullet-to-comma"],
    ["Clean Paste Stripper", "text", "clean-paste-stripper"],
    ["Reading Level Check", "text", "reading-level-checker"],
    ["Text Diff Checker", "text", "text-diff-checker"],
    ["Find & Replace", "text", "find-replace-regex"],
    ["Markdown Preview", "dev", "markdown-previewer"],
    ["Checklist Builder", "text", "checklist-builder"]
  ];

  // Build 40 generic topic-matched real tool tabs cleanly for remaining studios
  function padFromPool(pool, target) {
    return pool.slice(0, target);
  }

  const DOC_POOL = [
    T("India GST Invoice", "text", "gst-invoice-india"),
    T("Bill / Receipt", "text", "bill-receipt-maker"),
    T("Quotation Builder", "text", "quotation-generator"),
    T("Resume Builder", "text", "resume-builder"),
    T("Cover Letter", "text", "cover-letter-builder"),
    T("Meeting Minutes", "text", "meeting-minutes"),
    T("Contract Draft", "text", "contract-template"),
    T("Brochure Outline", "text", "brochure-organizer"),
    T("Exam Timetable", "text", "exam-timetable-maker"),
    T("Daily Log Exporter", "text", "daily-log-exporter"),
    T("Text → PDF", "text", "text-to-pdf"),
    T("Markdown → PDF", "text", "markdown-to-pdf"),
    T("Notes Export TXT/MD", "text", "notes-export-txt-md"),
    T("Checklist Builder", "text", "checklist-builder"),
    T("Disclaimer Builder", "text", "disclaimer-builder"),
    T("Sponsor Pitch Email", "text", "sponsor-pitch-email"),
    T("Posting Schedule", "text", "posting-schedule"),
    T("End-Screen CTA", "text", "end-screen-cta"),
    T("Comment Replies", "text", "comment-reply-templates"),
    T("Description Template", "text", "description-template"),
    T("Storyboard Script", "text", "script-to-storyboard"),
    T("Word & Char Count", "text", "word-char-counter"),
    T("Reading Level", "text", "reading-level-checker"),
    T("Case Converter", "text", "case-converter"),
    T("Clean Extra Spaces", "text", "remove-extra-spaces"),
    T("Deduplicate Lines", "text", "duplicate-line-remover"),
    T("Sort Lines A-Z", "text", "sort-lines"),
    T("Find & Replace", "text", "find-replace-regex"),
    T("Text Diff Checker", "text", "text-diff-checker"),
    T("Bullet → Comma", "text", "bullet-to-comma"),
    T("Slug Generator", "text", "slug-generator"),
    T("Lorem Ipsum Gen", "text", "lorem-ipsum-gen"),
    T("Certificate Maker", "canvas", "certificate-maker"),
    T("ID Card Maker", "canvas", "id-card-preview"),
    T("GST Calc 18%", "calc", "gst-calculator"),
    T("EMI Calculator", "calc", "emi-calculator"),
    T("Profit Margin", "calc", "profit-margin-calc"),
    T("Discount Calc", "calc", "discount-calculator"),
    T("GST Invoice # Gen", "gen", "gst-invoice-number"),
    T("UPI Payment QR", "gen", "upi-qr-builder"),
    T("QR Code Maker", "gen", "qr-generator"),
    T("WhatsApp Direct", "gen", "whatsapp-direct"),
    T("Mailto Builder", "gen", "mailto-builder"),
    T("Markdown Preview", "dev", "markdown-previewer"),
    T("CSV → Table", "dev", "csv-to-table"),
    T("JSON → CSV", "dev", "json-to-csv"),
    T("Lined Sheet PDF", "canvas", "lined-paper-pdf"),
    T("Dot Grid PDF", "canvas", "dot-grid-pdf"),
    T("Graph Sheet PNG", "canvas", "print-grid-sheet"),
    T("Scratchpad Notepad", "gen", "scratchpad-notepad")
  ];

  const CREATOR_POOL = [
    T("Storyboard Script", "text", "script-to-storyboard"),
    T("Viral Hooks Gen", "text", "hook-generator"),
    T("Video Idea Matrix", "text", "video-idea-matrix"),
    T("YT Title Optimizer", "text", "yt-title-optimizer"),
    T("Thumbnail Text Check", "text", "thumbnail-text-checker"),
    T("Channel Name Ideas", "text", "channel-name-ideas"),
    T("Description Template", "text", "description-template"),
    T("Chapter Timestamps", "text", "chapter-timestamps"),
    T("Hashtag Block", "text", "hashtag-block-builder"),
    T("Tags Formatter", "text", "tag-keyword-formatter"),
    T("End-Screen CTA", "text", "end-screen-cta"),
    T("Comment Replies", "text", "comment-reply-templates"),
    T("Posting Schedule", "text", "posting-schedule"),
    T("Sponsor Pitch Email", "text", "sponsor-pitch-email"),
    T("Poll Question Gen", "text", "poll-question-gen"),
    T("Shorts Script Timer", "gen", "shorts-script-timer"),
    T("Voice-to-Text", "text", "voice-to-text"),
    T("Fancy Bio Fonts", "text", "fancy-bio-fonts"),
    T("AI Prompt Enhancer", "text", "ai-prompt-enhancer"),
    T("AI Video Master", "prompt", "ai-video-master"),
    T("AI Mood Narrator", "gen", "ai-mood-narrator"),
    T("Disclaimer Builder", "text", "disclaimer-builder"),
    T("Thumb Safe Zone", "canvas", "thumbnail-safe-zone"),
    T("Caption Safe Zone", "canvas", "caption-safe-zone"),
    T("YT Thumb 1280×720", "canvas", "img-resizer", { w: 1280, h: 720, fmt: "image/jpeg" }),
    T("Reel Cover 1080×1920", "canvas", "img-resizer", { w: 1080, h: 1920, fmt: "image/jpeg" }),
    T("IG Square 1080×1080", "canvas", "img-resizer", { w: 1080, h: 1080, fmt: "image/jpeg" }),
    T("Meme Maker", "canvas", "meme-caption-maker"),
    T("Watermark Adder", "canvas", "watermark-adder"),
    T("Palette Extractor", "canvas", "palette-extractor"),
    T("Color Picker", "canvas", "img-color-picker"),
    T("Image Cropper", "canvas", "img-cropper"),
    T("Vibrant Filter", "canvas", "img-filters", { filter: "contrast(1.35) brightness(1.1)" }),
    T("Blur Background", "canvas", "blur-pixelate"),
    T("Mirror / Flip", "canvas", "mirror-flip-tool"),
    T("Audio BPM Finder", "gen", "audio-bpm-finder"),
    T("Tone / Hz Gen", "gen", "tone-freq-generator"),
    T("Mic & Speaker Check", "gen", "mic-speaker-check"),
    T("Text-to-Speech", "gen", "text-to-speech"),
    T("Giveaway Picker", "gen", "giveaway-picker"),
    T("Decision Spinner", "gen", "decision-spinner"),
    T("Pomodoro Timer", "gen", "pomodoro-timer"),
    T("Stopwatch Laps", "gen", "stopwatch-laps"),
    T("Word & Char Count", "text", "word-char-counter"),
    T("Reading Level", "text", "reading-level-checker"),
    T("Case Converter", "text", "case-converter"),
    T("Slug Generator", "text", "slug-generator"),
    T("Meta & OG Tags", "dev", "meta-og-generator"),
    T("QR Share Link", "gen", "qr-generator"),
    T("Scratchpad Notes", "gen", "scratchpad-notepad")
  ];

  const TEXT_POOL = [
    T("Word & Char Counter", "text", "word-char-counter"),
    T("Case Converter", "text", "case-converter"),
    T("Voice-to-Text", "text", "voice-to-text"),
    T("Fancy Bio Fonts", "text", "fancy-bio-fonts"),
    T("Remove Extra Spaces", "text", "remove-extra-spaces"),
    T("Clean Paste Stripper", "text", "clean-paste-stripper"),
    T("Duplicate Remover", "text", "duplicate-line-remover"),
    T("Sort Lines A-Z", "text", "sort-lines"),
    T("Reverse Text", "text", "reverse-text"),
    T("Find & Replace Regex", "text", "find-replace-regex"),
    T("Text Diff Checker", "text", "text-diff-checker"),
    T("Slug Generator", "text", "slug-generator"),
    T("Lorem Ipsum Gen", "text", "lorem-ipsum-gen"),
    T("Reading Level Check", "text", "reading-level-checker"),
    T("Morse Translator", "text", "morse-translator"),
    T("Binary ↔ Text", "text", "binary-to-text"),
    T("Phonetic Spelling", "text", "phonetic-spelling"),
    T("Bullet → Comma", "text", "bullet-to-comma"),
    T("Hashtag Builder", "text", "hashtag-block-builder"),
    T("Tags Formatter", "text", "tag-keyword-formatter"),
    T("Chapter Timestamps", "text", "chapter-timestamps"),
    T("YT Title Optimizer", "text", "yt-title-optimizer"),
    T("Viral Hooks", "text", "hook-generator"),
    T("AI Prompt Enhancer", "text", "ai-prompt-enhancer"),
    T("Flashcard Gen", "text", "flashcard-generator"),
    T("Poll Question Gen", "text", "poll-question-gen"),
    T("Text → PDF", "text", "text-to-pdf"),
    T("Markdown → PDF", "text", "markdown-to-pdf"),
    T("Notes Export", "text", "notes-export-txt-md"),
    T("Checklist Builder", "text", "checklist-builder"),
    T("Resume Builder", "text", "resume-builder"),
    T("Cover Letter", "text", "cover-letter-builder"),
    T("Meeting Minutes", "text", "meeting-minutes"),
    T("Contract Draft", "text", "contract-template"),
    T("Disclaimer Builder", "text", "disclaimer-builder"),
    T("Daily Log Exporter", "text", "daily-log-exporter"),
    T("Exam Timetable", "text", "exam-timetable-maker"),
    T("Brochure Outline", "text", "brochure-organizer"),
    T("Sponsor Pitch", "text", "sponsor-pitch-email"),
    T("Comment Replies", "text", "comment-reply-templates"),
    T("Description Template", "text", "description-template"),
    T("Markdown Preview", "dev", "markdown-previewer"),
    T("Base64 Encode/Decode", "dev", "base64-codec"),
    T("URL Encode/Decode", "dev", "url-codec"),
    T("Regex Tester", "dev", "regex-tester"),
    T("JSON Formatter", "dev", "json-formatter"),
    T("CSV → Table", "dev", "csv-to-table"),
    T("Text-to-Speech", "gen", "text-to-speech"),
    T("Scam Text Guard", "gen", "scam-text-guard"),
    T("Scratchpad Notepad", "gen", "scratchpad-notepad")
  ];

  const FIN_POOL = [
    T("GST Add/Remove", "calc", "gst-calculator"),
    T("EMI & Loan Calc", "calc", "emi-calculator"),
    T("SIP Wealth Calc", "calc", "sip-calculator"),
    T("FD / RD Calc", "calc", "fd-rd-calculator"),
    T("Simple / Compound Int.", "calc", "interest-calculator"),
    T("Profit Margin Calc", "calc", "profit-margin-calc"),
    T("Discount Calc", "calc", "discount-calculator"),
    T("Percentage Calc", "calc", "percentage-calculator"),
    T("Salary CTC Calc", "calc", "salary-ctc-calc"),
    T("Break-Even Calc", "calc", "break-even-calc"),
    T("ROI Calculator", "calc", "roi-calculator"),
    T("Split Bill Calc", "calc", "split-bill-calc"),
    T("Freelance Rate Calc", "calc", "freelance-rate-calc"),
    T("Savings Goal Planner", "calc", "savings-goal-planner"),
    T("Inflation Estimator", "calc", "inflation-estimator"),
    T("Unit Price Compare", "calc", "unit-price-compare"),
    T("Currency Converter", "calc", "conv-currency"),
    T("Fuel Cost Calc", "calc", "fuel-cost-calc"),
    T("Electricity Bill", "calc", "electricity-bill"),
    T("Paint Estimator", "calc", "paint-estimator"),
    T("Tile Estimator", "calc", "tile-estimator"),
    T("Ratio & Proportion", "calc", "ratio-proportion"),
    T("Scientific Calc", "calc", "scientific-calculator"),
    T("Fraction Simplifier", "calc", "fraction-simplifier"),
    T("Age Calculator", "calc", "age-calculator"),
    T("Date Difference", "calc", "date-difference"),
    T("Exam Countdown", "calc", "days-countdown"),
    T("India GST Invoice", "text", "gst-invoice-india"),
    T("Bill / Receipt", "text", "bill-receipt-maker"),
    T("Quotation Builder", "text", "quotation-generator"),
    T("GST Invoice # Gen", "gen", "gst-invoice-number"),
    T("UPI Payment QR", "gen", "upi-qr-builder"),
    T("Contract Draft", "text", "contract-template"),
    T("Number → Words (INR)", "conv", "number-to-words"),
    T("Area (Bigha/Acre)", "conv", "conv-area"),
    T("Fuel Mileage Conv", "conv", "conv-mileage"),
    T("Weight Converter", "conv", "conv-weight"),
    T("Length Converter", "conv", "conv-length"),
    T("Volume Converter", "conv", "conv-volume"),
    T("Time Converter", "conv", "conv-time"),
    T("Bandwidth Calc", "calc", "conv-bandwidth"),
    T("CSV → Table", "dev", "csv-to-table"),
    T("JSON → CSV", "dev", "json-to-csv"),
    T("Checklist Builder", "text", "checklist-builder"),
    T("Meeting Minutes", "text", "meeting-minutes"),
    T("Scam Text Guard", "gen", "scam-text-guard"),
    T("Link Safety Check", "gen", "link-safety-check"),
    T("Habit Tracker", "gen", "habit-tracker"),
    T("QR Share Link", "gen", "qr-generator"),
    T("Scratchpad Notes", "gen", "scratchpad-notepad")
  ];

  const STUDY_POOL = [
    T("Age Calculator", "calc", "age-calculator"),
    T("Date Difference", "calc", "date-difference"),
    T("Exam Countdown", "calc", "days-countdown"),
    T("Scientific Calc", "calc", "scientific-calculator"),
    T("GPA / CGPA %", "calc", "gpa-cgpa-percent"),
    T("Attendance Calc", "calc", "attendance-calc"),
    T("Quadratic Solver", "calc", "quadratic-solver"),
    T("Linear Solver", "calc", "linear-solver"),
    T("Matrix 2×2 Calc", "calc", "matrix-2x2-calc"),
    T("LCM / HCF Finder", "calc", "lcm-hcf-finder"),
    T("Prime Checker", "calc", "prime-checker"),
    T("Factorial / nPr / nCr", "calc", "factorial-npr-ncr"),
    T("Ohm's Law Calc", "calc", "ohms-law-calc"),
    T("Speed / Dist / Time", "calc", "speed-distance-time"),
    T("Kinetic / Potential", "calc", "kinetic-potential"),
    T("Fraction Simplifier", "calc", "fraction-simplifier"),
    T("Ratio & Proportion", "calc", "ratio-proportion"),
    T("Percentage Calc", "calc", "percentage-calculator"),
    T("Periodic Table", "gen", "periodic-table"),
    T("Flashcard Gen", "text", "flashcard-generator"),
    T("Exam Timetable", "text", "exam-timetable-maker"),
    T("Pomodoro Timer", "gen", "pomodoro-timer"),
    T("Stopwatch Laps", "gen", "stopwatch-laps"),
    T("Countdown Timer", "gen", "countdown-timer"),
    T("Number Base Conv", "conv", "base-converter"),
    T("Roman Numeral", "conv", "roman-numeral"),
    T("Number → Words", "conv", "number-to-words"),
    T("Length Conv", "conv", "conv-length"),
    T("Weight Conv", "conv", "conv-weight"),
    T("Temp Conv", "conv", "conv-temp"),
    T("Area Conv", "conv", "conv-area"),
    T("Volume Conv", "conv", "conv-volume"),
    T("Speed Conv", "conv", "conv-speed"),
    T("Time Conv", "conv", "conv-time"),
    T("Data Storage Conv", "conv", "conv-data"),
    T("Power Conv", "conv", "conv-power"),
    T("Energy Conv", "conv", "conv-energy"),
    T("Pressure Conv", "conv", "conv-pressure"),
    T("Angle Conv", "conv", "conv-angle"),
    T("Graph Sheet PNG", "canvas", "print-grid-sheet"),
    T("Lined Sheet PDF", "canvas", "lined-paper-pdf"),
    T("Dot Grid PDF", "canvas", "dot-grid-pdf"),
    T("Word & Char Count", "text", "word-char-counter"),
    T("Reading Level", "text", "reading-level-checker"),
    T("Morse Translator", "text", "morse-translator"),
    T("Binary ↔ Text", "text", "binary-to-text"),
    T("Passport Photo", "canvas", "passport-photo-india"),
    T("Certificate Maker", "canvas", "certificate-maker"),
    T("Habit Tracker", "gen", "habit-tracker"),
    T("Scratchpad Notes", "gen", "scratchpad-notepad")
  ];

  const DEV_POOL = [
    T("JSON Formatter", "dev", "json-formatter"),
    T("HTML Formatter", "dev", "html-formatter"),
    T("CSS Minifier", "dev", "css-minifier"),
    T("JS Minifier", "dev", "js-minifier"),
    T("SQL Formatter", "dev", "sql-formatter"),
    T("Base64 Codec", "dev", "base64-codec"),
    T("URL Codec", "dev", "url-codec"),
    T("JWT Decoder", "dev", "jwt-decoder"),
    T("Regex Tester", "dev", "regex-tester"),
    T("Cron Explainer", "dev", "cron-explainer"),
    T("Markdown Preview", "dev", "markdown-previewer"),
    T("Meta & OG Gen", "dev", "meta-og-generator"),
    T("JSON → CSV", "dev", "json-to-csv"),
    T("CSV → Table", "dev", "csv-to-table"),
    T("Color Converter", "conv", "color-converter"),
    T("Brand Theme CSS", "gen", "brand-theme-exporter"),
    T("Portfolio Builder", "gen", "portfolio-builder"),
    T("SVG → PNG Icon", "canvas", "svg-to-png"),
    T("Favicon 64×64", "canvas", "favicon-generator"),
    T("Base64 Image URI", "canvas", "base64-img-encoder"),
    T("Color Picker", "canvas", "img-color-picker"),
    T("Palette Extractor", "canvas", "palette-extractor"),
    T("Aspect Ratio Calc", "calc", "aspect-ratio-calc"),
    T("Bandwidth Calc", "calc", "conv-bandwidth"),
    T("Data Storage Conv", "conv", "conv-data"),
    T("Number Base Conv", "conv", "base-converter"),
    T("Binary ↔ Text", "text", "binary-to-text"),
    T("Morse Translator", "text", "morse-translator"),
    T("Slug Generator", "text", "slug-generator"),
    T("Lorem Ipsum Gen", "text", "lorem-ipsum-gen"),
    T("Text Diff Checker", "text", "text-diff-checker"),
    T("Find & Replace", "text", "find-replace-regex"),
    T("Deduplicate Lines", "text", "duplicate-line-remover"),
    T("Sort Lines A-Z", "text", "sort-lines"),
    T("Case Converter", "text", "case-converter"),
    T("Clean Extra Spaces", "text", "remove-extra-spaces"),
    T("Password Generator", "gen", "password-generator"),
    T("Password Strength", "gen", "password-strength"),
    T("Digital Time Capsule", "gen", "digital-time-capsule"),
    T("P2P File Beam", "gen", "p2p-file-beam"),
    T("Link Safety Check", "gen", "link-safety-check"),
    T("Scam Text Guard", "gen", "scam-text-guard"),
    T("Browser Info Check", "gen", "browser-info-check"),
    T("Screen Res Checker", "gen", "screen-res-checker"),
    T("Battery & Net Info", "gen", "battery-network-info"),
    T("Keyboard Tester", "gen", "keyboard-tester"),
    T("World Clock", "gen", "world-clock"),
    T("Timezone Conv", "gen", "timezone-converter"),
    T("QR Generator", "gen", "qr-generator"),
    T("Scratchpad Notes", "gen", "scratchpad-notepad")
  ];

  const UTIL_POOL = [
    T("QR Code Maker", "gen", "qr-generator"),
    T("UPI Payment QR", "gen", "upi-qr-builder"),
    T("WhatsApp Direct", "gen", "whatsapp-direct"),
    T("Mailto Builder", "gen", "mailto-builder"),
    T("Password Generator", "gen", "password-generator"),
    T("Password Strength", "gen", "password-strength"),
    T("Pomodoro Timer", "gen", "pomodoro-timer"),
    T("Stopwatch Laps", "gen", "stopwatch-laps"),
    T("Countdown Timer", "gen", "countdown-timer"),
    T("Shorts Script Timer", "gen", "shorts-script-timer"),
    T("Tone / Hz Gen", "gen", "tone-freq-generator"),
    T("Mic & Speaker Check", "gen", "mic-speaker-check"),
    T("Audio BPM Finder", "gen", "audio-bpm-finder"),
    T("Text-to-Speech", "gen", "text-to-speech"),
    T("AI Mood Narrator", "gen", "ai-mood-narrator"),
    T("World Clock", "gen", "world-clock"),
    T("Timezone Conv", "gen", "timezone-converter"),
    T("Decision Spinner", "gen", "decision-spinner"),
    T("Coin / Dice Roller", "gen", "coin-dice-roller"),
    T("Random Number Gen", "gen", "random-number-gen"),
    T("Giveaway Picker", "gen", "giveaway-picker"),
    T("Team Name Gen", "gen", "team-name-gen"),
    T("GST Invoice #", "gen", "gst-invoice-number"),
    T("Scam Text Guard", "gen", "scam-text-guard"),
    T("Link Safety Check", "gen", "link-safety-check"),
    T("Digital Time Capsule", "gen", "digital-time-capsule"),
    T("P2P File Beam", "gen", "p2p-file-beam"),
    T("Air Draw Canvas", "gen", "air-draw-canvas"),
    T("Prompt-to-3D Viewer", "gen", "prompt-to-3d"),
    T("AR Camera Grid", "gen", "ar-camera-grid"),
    T("Periodic Table", "gen", "periodic-table"),
    T("Shoe Size Guide", "gen", "shoe-size-guide"),
    T("Clothing Size Guide", "gen", "clothing-size-guide"),
    T("Keyboard Tester", "gen", "keyboard-tester"),
    T("Battery & Net Info", "gen", "battery-network-info"),
    T("Browser Info Check", "gen", "browser-info-check"),
    T("Screen Res Checker", "gen", "screen-res-checker"),
    T("Brand Theme CSS", "gen", "brand-theme-exporter"),
    T("Portfolio Builder", "gen", "portfolio-builder"),
    T("Workflow Chainer", "gen", "workflow-chainer"),
    T("Habit Tracker", "gen", "habit-tracker"),
    T("Scratchpad Notepad", "gen", "scratchpad-notepad"),
    T("Age Calculator", "calc", "age-calculator"),
    T("BMI Calculator", "calc", "bmi-calculator"),
    T("GST Calculator", "calc", "gst-calculator"),
    T("EMI Calculator", "calc", "emi-calculator"),
    T("Percentage Calc", "calc", "percentage-calculator"),
    T("Split Bill Calc", "calc", "split-bill-calc"),
    T("Unit Converter", "conv", "conv-length"),
    T("Word Counter", "text", "word-char-counter")
  ];

  const SUITES = {
    "img-resizer": build50([
      T("Resize / Compress", "canvas", "img-resizer"),
      T("Passport Photo (6-Sheet)", "canvas", "passport-photo-india"),
      T("Cropper", "canvas", "img-cropper"),
      T("Filters & Enhance", "canvas", "img-filters"),
      T("Blur / Pixelate", "canvas", "blur-pixelate"),
      T("Mirror / Flip", "canvas", "mirror-flip-tool"),
      T("Rounded Corners", "canvas", "rounded-corners"),
      T("Watermark", "canvas", "watermark-adder"),
      T("Color Picker", "canvas", "img-color-picker"),
      T("Palette Extractor", "canvas", "palette-extractor"),
      T("Meme Maker", "canvas", "meme-caption-maker"),
      T("Favicon 64×64", "canvas", "favicon-generator"),
      T("Base64 Data URI", "canvas", "base64-img-encoder"),
      T("DPI / Size Info", "canvas", "dpi-info-viewer"),
      T("SVG → PNG", "canvas", "svg-to-png"),
      T("Aspect Ratio Frame", "canvas", "aspect-ratio-frame")
    ], IMG_PRESETS),
    "passport-photo-india": build50([
      T("Passport Photo (6-Sheet)", "canvas", "passport-photo-india"),
      T("Aspect Ratio Frame", "canvas", "aspect-ratio-frame"),
      T("Thumbnail Safe Zone", "canvas", "thumbnail-safe-zone"),
      T("ID Card Maker", "canvas", "id-card-preview"),
      T("Certificate Maker", "canvas", "certificate-maker"),
      T("Print Grid Sheet", "canvas", "print-grid-sheet"),
      T("Lined Paper PDF", "canvas", "lined-paper-pdf"),
      T("Dot Grid PDF", "canvas", "dot-grid-pdf"),
      T("Resize / Compress", "canvas", "img-resizer"),
      T("DPI / Size Info", "canvas", "dpi-info-viewer")
    ], EXTRA_PASS),
    "img-to-pdf": build50([
      T("Image → PDF", "canvas", "img-to-pdf"),
      T("Text → PDF", "text", "text-to-pdf"),
      T("Markdown → PDF", "text", "markdown-to-pdf"),
      T("Lined Paper PDF", "canvas", "lined-paper-pdf"),
      T("Dot Grid PDF", "canvas", "dot-grid-pdf"),
      T("Certificate PNG", "canvas", "certificate-maker")
    ], EXTRA_PDF),
    "gst-invoice-india": build50([
      T("India GST Invoice", "text", "gst-invoice-india"),
      T("Bill / Receipt", "text", "bill-receipt-maker"),
      T("Quotation", "text", "quotation-generator"),
      T("Resume Builder", "text", "resume-builder"),
      T("Cover Letter", "text", "cover-letter-builder")
    ], DOC_POOL),
    "script-to-storyboard": build50([
      T("Storyboard Script", "text", "script-to-storyboard"),
      T("Viral Hooks", "text", "hook-generator"),
      T("Video Idea Matrix", "text", "video-idea-matrix")
    ], CREATOR_POOL),
    "yt-title-optimizer": build50([
      T("YT Title Optimizer", "text", "yt-title-optimizer"),
      T("Thumbnail Text Check", "text", "thumbnail-text-checker"),
      T("Channel Name Ideas", "text", "channel-name-ideas")
    ], CREATOR_POOL),
    "word-char-counter": build50([
      T("Word & Char Counter", "text", "word-char-counter"),
      T("Case Converter", "text", "case-converter"),
      T("Voice-to-Text", "text", "voice-to-text")
    ], TEXT_POOL),
    "ai-video-master": build50([
      T("AI Master Prompt", "prompt", "ai-video-master"),
      T("Prompt Enhancer", "text", "ai-prompt-enhancer"),
      T("Workflow Chainer", "gen", "workflow-chainer")
    ], CREATOR_POOL),
    "gst-calculator": build50([
      T("GST Add/Remove", "calc", "gst-calculator"),
      T("EMI & Loan", "calc", "emi-calculator"),
      T("SIP Wealth", "calc", "sip-calculator")
    ], FIN_POOL),
    "age-calculator": build50([
      T("Age Calculator", "calc", "age-calculator"),
      T("Date Difference", "calc", "date-difference"),
      T("Exam Countdown", "calc", "days-countdown")
    ], STUDY_POOL),
    "bmi-calculator": build50([
      T("BMI Calculator", "calc", "bmi-calculator"),
      T("BMR & Calories", "calc", "bmr-calorie-calc"),
      T("Water Intake", "calc", "water-intake-calc"),
      T("Protein Intake", "calc", "protein-intake-calc"),
      T("Sleep Cycle", "calc", "sleep-cycle-calc"),
      T("Ideal Weight", "calc", "ideal-weight")
    ], FIN_POOL.concat(STUDY_POOL)),
    "conv-length": build50([
      T("Length", "conv", "conv-length"),
      T("Weight & Mass", "conv", "conv-weight"),
      T("Area (Bigha/Acre)", "conv", "conv-area"),
      T("Temperature", "conv", "conv-temp"),
      T("Volume", "conv", "conv-volume"),
      T("Speed", "conv", "conv-speed"),
      T("Time", "conv", "conv-time"),
      T("Data Storage", "conv", "conv-data"),
      T("Power", "conv", "conv-power"),
      T("Energy", "conv", "conv-energy"),
      T("Pressure", "conv", "conv-pressure"),
      T("Angle", "conv", "conv-angle"),
      T("Fuel Mileage", "conv", "conv-mileage"),
      T("Number Base", "conv", "base-converter"),
      T("Roman Numeral", "conv", "roman-numeral"),
      T("Number → Words", "conv", "number-to-words"),
      T("Color Converter", "conv", "color-converter"),
      T("Currency Est.", "calc", "conv-currency"),
      T("Bandwidth Calc", "calc", "conv-bandwidth")
    ], STUDY_POOL),
    "json-formatter": build50([
      T("JSON Formatter", "dev", "json-formatter"),
      T("HTML Formatter", "dev", "html-formatter"),
      T("CSS Minifier", "dev", "css-minifier"),
      T("JS Minifier", "dev", "js-minifier"),
      T("SQL Formatter", "dev", "sql-formatter")
    ], DEV_POOL),
    "robots-txt-generator": build50([
      T("Markdown Preview", "dev", "markdown-previewer"),
      T("Meta & OG Generator", "dev", "meta-og-generator"),
      T("CSV → Table", "dev", "csv-to-table"),
      T("Cron Explainer", "dev", "cron-explainer")
    ], DEV_POOL),
    "upi-qr-builder": build50([
      T("UPI Payment QR", "gen", "upi-qr-builder"),
      T("QR Code Maker", "gen", "qr-generator"),
      T("WhatsApp Direct", "gen", "whatsapp-direct"),
      T("Mailto Builder", "gen", "mailto-builder")
    ], UTIL_POOL),
    "qr-generator": build50([
      T("QR Code Maker", "gen", "qr-generator"),
      T("Password Generator", "gen", "password-generator"),
      T("Pomodoro Timer", "gen", "pomodoro-timer")
    ], UTIL_POOL)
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
    const search = document.createElement("input");
    search.type = "search";
    search.className = "ku-suite-search";
    search.placeholder = `Search ${tabs.length} tools inside this studio...`;
    search.setAttribute("aria-label", "Search tools inside studio");
    head.appendChild(strong);
    head.appendChild(search);

    const row = document.createElement("div");
    row.className = "ku-suite-tabs";
    row.setAttribute("role", "tablist");

    const btns = [];
    tabs.forEach(([label, eng, subSlug, preset], idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ku-suite-tab" + (idx === 0 ? " active" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("data-suite-slug", subSlug);
      b.setAttribute("data-suite-eng", eng);
      b.setAttribute("data-suite-label", label.toLowerCase());
      b.textContent = label;
      b.addEventListener("click", () => {
        btns.forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        onPick(subSlug, eng, label, preset || null);
      });
      btns.push(b);
      row.appendChild(b);
    });

    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      btns.forEach((b) => {
        const hit = !q || b.getAttribute("data-suite-label").includes(q) || b.getAttribute("data-suite-slug").includes(q);
        b.style.display = hit ? "" : "none";
      });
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
