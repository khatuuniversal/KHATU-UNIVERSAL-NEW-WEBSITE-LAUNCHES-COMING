# Khatu Android Hub — Next-Gen Architecture Blueprint

## Vision
**Khatu Android Hub** (`/android-hub`) is an AI-native, zero-install, browser-first Android IDE engineered for **low-end laptops and mobile browsers**. It preserves 100% of existing `/android-hub` capabilities (project tree, starter templates, Code/Split/Design editor, live emulator, console dock, Studio+ tools, dual Live Deploy, and client-side ZIP export) while layering 15 modular Next-Gen capabilities across 3 clean phases.

## Module Architecture

```
android-hub/
├── index.html                  # Lightweight IDE shell (zero framework overhead)
└── ARCHITECTURE.md             # This blueprint

static/css/
├── ku-android-hub.css          # Core IDE New UI layout (Dark / Light tokens)
├── ku-android-hub-pro.css      # Studio+ v2 tools & modals
└── ku-ah-nextgen.css           # Next-Gen v3 modules (Phase 1 + Future Lab)

static/js/
├── 02-ku-api-config.js         # Central backend URL resolver
├── ku-android-hub.js           # Core IDE engine + window.KUAndroidHub bridge
├── ku-android-hub-pro.js       # AI Builder, Icon Maker, Guide, Live Deploy
└── ku-ah-nextgen.js            # Phase 1 powerhouse + Early Future Lab modules
```

### Core Design Principles
- **Zero-RAM Local Footprint:** Compilation, R8 shrinking, and signing are offloaded via generated cloud runner workflows (`.github/workflows/build-apk.yml`, `build-aab.yml`) — browsers never stall compiling Gradle locally.
- **Modular Bridge Pattern:** Every extension talks strictly through `window.KUAndroidHub` (`getState`, `setState`, `openFile`, `runGradle`, `addLog`, `addBuild`, `makeZipBlob`, `openModal`, `showToast`), ensuring crash isolation.
- **Fail-Safe Persistence:** Dual `localStorage` + `IndexedDB` (`ku_android_hub_idb`) snapshotting keeps edits safe offline and recovers gracefully on low-memory tabs.
- **100% Honest Build Boundaries:** Browsers cannot execute native Android SDK/Gradle binaries directly. Exported ZIP packages are genuine, ready-to-compile Android Studio projects paired with automated GitHub Actions cloud APK/AAB pipelines.

---

## 15 Next-Gen Features — Phased Roadmap

| # | Feature | Phase | Status | Module |
|---|---------|-------|--------|--------|
| 1 | **Zero-RAM Cloud Gradle Builder** | Phase 1 | **LIVE** | `CloudBuilder` — persistent job queue, target/JDK/cache config, real `.github/workflows/build-apk.yml` + `build-aab.yml` generator |
| 2 | **Instant APK Shrinker & Compressor** | Phase 1 | **LIVE** | `ApkShrinker` — live R8/ProGuard patcher, `isShrinkResources`, `abiFilters`, `proguard-rules.pro` writer, real browser PNG/JPG → WebP compressor |
| 3 | **Self-Healing AI Build Engine** | Phase 1 | **LIVE** | `SelfHealingEngine` — Gradle/Kotlin/XML error parser (10+ diagnostics), one-click auto-patch + auto re-run build |
| 4 | **Hinglish/Hindi Voice-to-App Builder** | Phase 2 | **BETA LIVE** | Web Speech API (`hi-IN`/`en-IN`) command bar generating live UI widgets & layouts |
| 5 | **1-Click Web-to-Native APK Converter** | Phase 1 | **LIVE** | `WebToNativeConverter` — HTML/ZIP/URL wrapper with splash screen, pull-to-refresh, back navigation, offline fallback & cloud APK workflow |
| 6 | **Screenshot/Sketch-to-UI Generator** | Phase 2 | Planned | Client-side vision/upload layout analyzer → editable XML / Compose tree |
| 7 | **In-Browser Lightweight Emulator** | Phase 2 | **LIVE+** | Existing preview dock upgraded with responsive **Foldable 7.6"** toggle alongside Phone, Tablet & Wear OS |
| 8 | **Khatu Store Compliance Guard (Auto-PlayStore)** | Phase 1 | **LIVE** | `ComplianceGuard` — 12-point Android 15 / API 35 Khatu Store pre-export scanner, score/grade, 1-click Auto-Fix All & report export |
| 9 | **UPI & Indian Payment Plug-and-Play** | Phase 2 | **LIVE** | Generates customizable `UpiPaymentHelper.kt` (`upi://pay` deep-link + intent launcher + manifest query) |
| 10 | **Multi-Agent Real-Time Code Auditor** | Phase 2 | **LIVE** | 4 parallel static auditors: Security, Performance, Accessibility, Battery |
| 11 | **Crash-Before-Release Predictor** | Phase 3 | **LIVE** | Static risk scanner flagging `!!`, un-sampled `Bitmap`, main-thread sleeps, missing `exported`, & low-RAM issues |
| 12 | **Hybrid Visual Node + Pro-Code Editor** | Phase 3 | Planned | Bi-directional logic block graph synced with Kotlin event handlers |
| 13 | **Offline-First Smart Sync Engine** | Phase 3 | **BETA LIVE** | `IndexedDB` snapshot persistence + online/offline status & auto-backup |
| 14 | **Auto-Asset & Icon Studio** | Phase 3 | Planned | Single-logo uploader generating untouched mipmap densities (`mdpi`–`xxxhdpi`) & splash assets |
| 15 | **Live Share & Collaborative Link** | Phase 3 | **BETA LIVE** | Zero-server compressed `#share=` snapshot link generator + live import for team review |

---

## Security & Performance Guardrails
- Zero external runtime dependencies or trackers inside `/android-hub`.
- All user HTML/text rendered into IDE chrome is escaped via `esc()`.
- `POST /api/web-apps` Live Web Deploy remains strictly domain-gated to `khatuuniversal.in`.
- Every DOM observer and timer cleans up cleanly; heavy work runs strictly on explicit user trigger or debounced idle ticks so low-end devices stay responsive.
