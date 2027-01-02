/* =====================================================================
   KHATU ANDROID HUB — Full Browser Android Studio IDE Engine
   Pure vanilla JS, zero external dependencies, localStorage persistence,
   real client-side ZIP project exporter with CRC-32.
   ===================================================================== */
(function () {
  "use strict";

  const STORAGE_KEY = "ku_android_hub_state_v1";

  // ------------------------------------------------------------------
  // 1. Starter Templates & Default Project Files
  // ------------------------------------------------------------------
  const TEMPLATES = {
    empty: {
      name: "Empty Views Activity",
      desc: "Classic Kotlin + XML layout with live counter & button.",
      primary: "#3574f0",
      appName: "MyKhatuApp",
      pkg: "com.khatu.myapp",
      widgets: [
        { id: "w1", type: "TextView", text: "Welcome to MyKhatuApp", size: 17, color: "#0f172a", bold: true },
        { id: "w2", type: "TextView", text: "Built inside Khatu Android Hub — edit XML, Kotlin, or design visually.", size: 12, color: "#475569", bold: false },
        { id: "w3", type: "CardView", text: "Live Counter Card", sub: "Tap the button below to test interactive state." },
        { id: "w4", type: "Button", text: "Tap to Celebrate (0)", bg: "#3574f0", fg: "#ffffff", toast: "Button clicked in emulator!", isCounter: true },
        { id: "w5", type: "Switch", text: "Enable Notifications", checked: true }
      ]
    },
    compose: {
      name: "Jetpack Compose (M3)",
      desc: "Modern Material 3 declarative UI starter.",
      primary: "#0d9488",
      appName: "ComposeStarter",
      pkg: "com.khatu.compose",
      widgets: [
        { id: "c1", type: "Chip", text: "Material 3 · API 35", bg: "#ccfbf1", fg: "#0f766e" },
        { id: "c2", type: "TextView", text: "Hello, Jetpack Compose!", size: 18, color: "#0f172a", bold: true },
        { id: "c3", type: "CardView", text: "Adaptive Dashboard Card", sub: "Smooth edge-to-edge UI ready for Android 15." },
        { id: "c4", type: "ProgressBar", text: "Project Readiness", value: 78 },
        { id: "c5", type: "Button", text: "Run Action", bg: "#0d9488", fg: "#ffffff", toast: "Compose action triggered!" }
      ]
    },
    login: {
      name: "Login & Auth Screen",
      desc: "Clean sign-in form with email, password & action button.",
      primary: "#2563eb",
      appName: "KhatuLogin",
      pkg: "com.khatu.auth",
      widgets: [
        { id: "l1", type: "TextView", text: "Sign In", size: 20, color: "#0f172a", bold: true },
        { id: "l2", type: "TextView", text: "Enter your KHATU UNIVERSAL ID credentials", size: 11.5, color: "#64748b", bold: false },
        { id: "l3", type: "EditText", text: "you@example.com", label: "Email or Phone" },
        { id: "l4", type: "EditText", text: "••••••••", label: "Password" },
        { id: "l5", type: "Switch", text: "Remember this device", checked: true },
        { id: "l6", type: "Button", text: "Continue Securely", bg: "#2563eb", fg: "#ffffff", toast: "Signed in successfully!" }
      ]
    },
    store: {
      name: "E-Commerce Store App",
      desc: "Product showcase with featured card & add-to-cart button.",
      primary: "#d97706",
      appName: "KhatuShop",
      pkg: "com.khatu.shop",
      widgets: [
        { id: "s1", type: "Chip", text: "Trending Deals", bg: "#fef3c7", fg: "#92400e" },
        { id: "s2", type: "ImagePlaceholder", text: "Featured Product Banner" },
        { id: "s3", type: "CardView", text: "Pro Smart Watch", sub: "₹1,999 · Free Delivery · 4.8★" },
        { id: "s4", type: "Button", text: "Add to Cart (0)", bg: "#d97706", fg: "#ffffff", toast: "Added to cart!", isCounter: true },
        { id: "s5", type: "FAB", text: "🛒", bg: "#0f172a", toast: "Opening shopping cart…" }
      ]
    },
    utility: {
      name: "Counter & Utility Tool",
      desc: "Fast daily utility with counter, progress & toggles.",
      primary: "#16a34a",
      appName: "DailyCounter",
      pkg: "com.khatu.utility",
      widgets: [
        { id: "u1", type: "TextView", text: "Daily Tally Counter", size: 18, color: "#0f172a", bold: true },
        { id: "u2", type: "ProgressBar", text: "Daily Goal (100)", value: 45 },
        { id: "u3", type: "Button", text: "+1 Count (0)", bg: "#16a34a", fg: "#ffffff", toast: "Count updated!", isCounter: true },
        { id: "u4", type: "Switch", text: "Vibration Feedback", checked: false },
        { id: "u5", type: "EditText", text: "Add quick note…", label: "Note" }
      ]
    },
    webview: {
      name: "KHATU WebView Wrapper",
      desc: "Turn khatuuniversal.in or any URL into an Android app.",
      primary: "#0284c7",
      appName: "KhatuWebApp",
      pkg: "com.khatu.webview",
      widgets: [
        { id: "v1", type: "Chip", text: "WebView · Offline Cache", bg: "#e0f2fe", fg: "#0369a1" },
        { id: "v2", type: "CardView", text: "https://www.khatuuniversal.in", sub: "JavaScript enabled · Pull-to-refresh · Safe browsing" },
        { id: "v3", type: "ProgressBar", text: "Page Load Progress", value: 100 },
        { id: "v4", type: "Button", text: "Open Website", bg: "#0284c7", fg: "#ffffff", toast: "Loaded https://www.khatuuniversal.in" }
      ]
    }
  };

  const PALETTE_ITEMS = [
    { type: "TextView", label: "TextView", defaults: { text: "New Heading", size: 14, color: "#0f172a", bold: true } },
    { type: "Button", label: "Button", defaults: { text: "Click Me", bg: "#3574f0", fg: "#ffffff", toast: "Clicked!" } },
    { type: "EditText", label: "EditText (Input)", defaults: { label: "Input Label", text: "Type here…" } },
    { type: "CardView", label: "CardView", defaults: { text: "Card Title", sub: "Card description text goes here." } },
    { type: "ImagePlaceholder", label: "ImageView", defaults: { text: "Image Preview" } },
    { type: "Switch", label: "Switch", defaults: { text: "Toggle Option", checked: true } },
    { type: "ProgressBar", label: "ProgressBar", defaults: { text: "Loading Progress", value: 65 } },
    { type: "Chip", label: "Material Chip", defaults: { text: "New Badge", bg: "#e0f2fe", fg: "#0369a1" } },
    { type: "Divider", label: "Divider", defaults: { text: "" } },
    { type: "FAB", label: "Floating Action Btn", defaults: { text: "+", bg: "#3574f0", toast: "FAB tapped!" } }
  ];

  const SDK_PACKAGES = [
    { id: "api35", name: "Android 15 (API 35) SDK Platform", size: "68 MB", installed: true },
    { id: "api34", name: "Android 14 (API 34) SDK Platform", size: "64 MB", installed: true },
    { id: "api33", name: "Android 13 (API 33) SDK Platform", size: "61 MB", installed: false },
    { id: "bt35", name: "Android SDK Build-Tools 35.0.0", size: "52 MB", installed: true },
    { id: "pt", name: "Android SDK Platform-Tools (adb)", size: "14 MB", installed: true },
    { id: "compose", name: "Jetpack Compose Compiler & BOM", size: "28 MB", installed: true },
    { id: "ndk", name: "NDK (Side by side) 27.0", size: "420 MB", installed: false }
  ];

  function buildFilesFromMeta(appName, pkg, primary, widgets) {
    const pkgPath = pkg.replace(/\./g, "/");
    const layoutXml = generateLayoutXml(widgets, primary);
    return {
      "app/manifests/AndroidManifest.xml": `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher_foreground"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.KhatuApp">
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`,
      [`app/kotlin+java/${pkgPath}/MainActivity.kt`]: `package ${pkg}

import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

// TODO: Add your custom business logic or API calls here
class MainActivity : AppCompatActivity() {

    private var counter = 0

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        title = getString(R.string.app_name)
    }

    private fun showMessage(msg: String) {
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()
    }
}
`,
      [`app/kotlin+java/${pkgPath}/HomeScreen.kt`]: `package ${pkg}

// Optional Compose screen generated by Khatu Android Hub
object HomeScreenConfig {
    const val APP_NAME = "${appName}"
    const val PRIMARY_HEX = "${primary}"
    const val WIDGET_COUNT = ${widgets.length}
}
`,
      [`app/kotlin+java/${pkgPath}/Theme.kt`]: `package ${pkg}

object AppTheme {
    const val BRAND_PRIMARY = "${primary}"
    const val SURFACE_LIGHT = "#F8FAFC"
    const val SURFACE_DARK = "#0F172A"
}
`,
      "app/res/layout/activity_main.xml": layoutXml,
      "app/res/values/strings.xml": `<resources>
    <string name="app_name">${escapeXml(appName)}</string>
    <string name="welcome_msg">Welcome to ${escapeXml(appName)}</string>
    <string name="action_continue">Continue</string>
</resources>
`,
      "app/res/values/colors.xml": `<resources>
    <color name="primary">${primary}</color>
    <color name="surface_light">#F8FAFC</color>
    <color name="surface_dark">#0F172A</color>
    <color name="ink_primary">#0F172A</color>
    <color name="ink_secondary">#475569</color>
</resources>
`,
      "app/res/values/themes.xml": `<resources>
    <style name="Theme.KhatuApp" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">@color/primary</item>
        <item name="android:statusBarColor">@color/primary</item>
    </style>
</resources>
`,
      "app/res/drawable/ic_launcher_foreground.xml": `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path android:fillColor="${primary}" android:pathData="M12,2L2,7l10,5 10,-5 -10,-5z" />
    <path android:fillColor="#3DDC84" android:pathData="M2,17l10,5 10,-5M2,12l10,5 10,-5" />
</vector>
`,
      "Gradle Scripts/build.gradle.kts (Module :app)": `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${pkg}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${pkg}"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"))
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`,
      "Gradle Scripts/build.gradle.kts (Project)": `// Top-level build file generated by Khatu Android Hub
plugins {
    id("com.android.application") version "8.7.0" apply false
    id("org.jetbrains.kotlin.android") version "2.0.20" apply false
}
`,
      "Gradle Scripts/settings.gradle.kts": `rootProject.name = "${appName}"
include(":app")
`,
      "Gradle Scripts/gradle.properties": `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
`
    };
  }

  function escapeXml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function generateLayoutXml(widgets, primary) {
    const lines = [
      `<?xml version="1.0" encoding="utf-8"?>`,
      `<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"`,
      `    android:layout_width="match_parent"`,
      `    android:layout_height="match_parent"`,
      `    android:orientation="vertical"`,
      `    android:padding="16dp">`
    ];
    widgets.forEach(w => {
      lines.push("");
      if (w.type === "TextView") {
        lines.push(`    <TextView`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="wrap_content"`);
        lines.push(`        android:text="${escapeXml(w.text)}"`);
        lines.push(`        android:textSize="${w.size || 14}sp"`);
        lines.push(`        android:textColor="${w.color || "#0f172a"}"${w.bold ? `\n        android:textStyle="bold"` : ""} />`);
      } else if (w.type === "Button") {
        lines.push(`    <Button`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="wrap_content"`);
        lines.push(`        android:backgroundTint="${w.bg || primary}"`);
        lines.push(`        android:text="${escapeXml(w.text)}" />`);
      } else if (w.type === "EditText") {
        lines.push(`    <EditText`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="wrap_content"`);
        lines.push(`        android:hint="${escapeXml(w.text)}" />`);
      } else if (w.type === "CardView") {
        lines.push(`    <androidx.cardview.widget.CardView`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="wrap_content">`);
        lines.push(`        <!-- ${escapeXml(w.text)}: ${escapeXml(w.sub || "")} -->`);
        lines.push(`    </androidx.cardview.widget.CardView>`);
      } else if (w.type === "Switch") {
        lines.push(`    <Switch`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="wrap_content"`);
        lines.push(`        android:checked="${Boolean(w.checked)}"`);
        lines.push(`        android:text="${escapeXml(w.text)}" />`);
      } else if (w.type === "ProgressBar") {
        lines.push(`    <ProgressBar`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        style="?android:attr/progressBarStyleHorizontal"`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="wrap_content"`);
        lines.push(`        android:progress="${w.value ?? 60}" />`);
      } else if (w.type === "Chip") {
        lines.push(`    <com.google.android.material.chip.Chip`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="wrap_content"`);
        lines.push(`        android:layout_height="wrap_content"`);
        lines.push(`        android:text="${escapeXml(w.text)}" />`);
      } else if (w.type === "ImagePlaceholder") {
        lines.push(`    <ImageView`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="120dp"`);
        lines.push(`        android:contentDescription="${escapeXml(w.text)}" />`);
      } else if (w.type === "Divider") {
        lines.push(`    <View`);
        lines.push(`        android:layout_width="match_parent"`);
        lines.push(`        android:layout_height="1dp"`);
        lines.push(`        android:background="#E2E8F0" />`);
      } else if (w.type === "FAB") {
        lines.push(`    <com.google.android.material.floatingactionbutton.FloatingActionButton`);
        lines.push(`        android:id="@+id/${w.id}"`);
        lines.push(`        android:layout_width="wrap_content"`);
        lines.push(`        android:layout_height="wrap_content"`);
        lines.push(`        android:contentDescription="${escapeXml(w.text)}" />`);
      }
    });
    lines.push("", `</LinearLayout>`, "");
    return lines.join("\n");
  }

  // ------------------------------------------------------------------
  // 2. State Management + Persistence
  // ------------------------------------------------------------------
  function createDefaultState(tplKey) {
    const t = TEMPLATES[tplKey || "empty"] || TEMPLATES.empty;
    const widgets = JSON.parse(JSON.stringify(t.widgets));
    const files = buildFilesFromMeta(t.appName, t.pkg, t.primary, widgets);
    const firstKt = Object.keys(files).find(k => k.endsWith("MainActivity.kt"));
    return {
      appName: t.appName,
      pkg: t.pkg,
      primary: t.primary,
      widgets,
      files,
      openTabs: [firstKt, "app/res/layout/activity_main.xml", "app/manifests/AndroidManifest.xml"],
      activeFile: firstKt,
      dirty: {},
      sideTab: "project",
      mode: "split",
      lightTheme: false,
      appDark: false,
      device: "pixel9",
      landscape: false,
      selectedWidget: widgets[0] ? widgets[0].id : null,
      counter: 0,
      sdk: SDK_PACKAGES.map(s => ({ ...s })),
      avds: [
        { id: "pixel9", name: "Test · Pixel 9 Pro", api: "API 35", res: "1280×2856", ram: "12 GB" },
        { id: "galaxy25", name: "Test · Galaxy S25", api: "API 35", res: "1080×2340", ram: "12 GB" },
        { id: "oneplus13", name: "Test · OnePlus 13", api: "API 35", res: "1440×3168", ram: "12 GB" },
        { id: "redmi14", name: "Test · Redmi Note 14", api: "API 34", res: "1080×2400", ram: "8 GB" },
        { id: "medium", name: "Test · Medium Phone", api: "API 34", res: "1080×2400", ram: "4 GB" }
      ]
    };
  }

  function normalizeTestDeviceNames(st) {
    const mobilePresets = [
      { id: "pixel9", name: "Test · Pixel 9 Pro", api: "API 35", res: "1280×2856", ram: "12 GB" },
      { id: "galaxy25", name: "Test · Galaxy S25", api: "API 35", res: "1080×2340", ram: "12 GB" },
      { id: "oneplus13", name: "Test · OnePlus 13", api: "API 35", res: "1440×3168", ram: "12 GB" },
      { id: "redmi14", name: "Test · Redmi Note 14", api: "API 34", res: "1080×2400", ram: "8 GB" },
      { id: "medium", name: "Test · Medium Phone", api: "API 34", res: "1080×2400", ram: "4 GB" }
    ];
    if (st) {
      const blocked = new Set(["tablet", "wear", "foldable"]);
      if (!Array.isArray(st.avds) || st.avds.some(a => blocked.has(a?.id))) {
        st.avds = mobilePresets;
      } else {
        st.avds = st.avds.filter(a => a && !blocked.has(a.id));
        mobilePresets.forEach(p => { if (!st.avds.some(a => a.id === p.id)) st.avds.push(p); });
        st.avds.forEach(a => {
          if (a && a.name && !/^Test\s*·/i.test(a.name)) a.name = "Test · " + a.name;
        });
      }
      if (blocked.has(st.device) || !st.avds.some(a => a.id === st.device)) st.device = "pixel9";
    }
    return st;
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.files && parsed.widgets) return normalizeTestDeviceNames(parsed);
      }
    } catch (e) {}
    return createDefaultState("empty");
  }

  let state = loadState();
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
    const sb = document.getElementById("ah-sb-save");
    if (sb) sb.textContent = "Saved";
  }

  // ------------------------------------------------------------------
  // 3. DOM Helpers & Logging
  // ------------------------------------------------------------------
  const $ = id => document.getElementById(id);
  const logcatEntries = [];
  const buildLines = [];

  function nowTime() {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  }

  function addLog(level, tag, msg) {
    logcatEntries.push({ t: nowTime(), level, tag, msg });
    if (logcatEntries.length > 200) logcatEntries.shift();
    renderLogcat();
  }

  function addBuild(cls, text) {
    buildLines.push({ cls, text });
    if (buildLines.length > 160) buildLines.shift();
    const box = $("ah-build-log");
    if (!box) return;
    const div = document.createElement("div");
    div.className = "ah-log-line " + (cls || "");
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function clearBuild() {
    buildLines.length = 0;
    const box = $("ah-build-log");
    if (box) box.innerHTML = "";
  }

  function renderLogcat() {
    const box = $("ah-logcat-lines");
    if (!box) return;
    const lvl = ($("ah-log-level") || {}).value || "ALL";
    const q = (($("ah-log-filter") || {}).value || "").trim().toLowerCase();
    box.innerHTML = "";
    logcatEntries.forEach(e => {
      if (lvl !== "ALL" && e.level !== lvl) return;
      const line = `${e.t} ${e.level}/${e.tag}: ${e.msg}`;
      if (q && !line.toLowerCase().includes(q)) return;
      const div = document.createElement("div");
      div.className = `ah-log-line ah-log-${e.level}`;
      div.textContent = line;
      box.appendChild(div);
    });
    box.scrollTop = box.scrollHeight;
  }

  function switchBottomTab(name) {
    const bottom = $("ah-bottom");
    if (bottom) bottom.classList.remove("collapsed");
    document.querySelectorAll(".ah-btab").forEach(b => b.classList.toggle("active", b.dataset.btab === name));
    document.querySelectorAll(".ah-bpanel").forEach(p => p.classList.toggle("active", p.id === "ah-bp-" + name));
    if (name === "problems") runLinter();
    if (name === "todo") renderTodos();
  }

  // ------------------------------------------------------------------
  // 4. Sidebar Rendering (Project / Templates / Resources / Gradle)
  // ------------------------------------------------------------------
  function fileBadge(name) {
    if (name.endsWith(".kt")) return `<span class="ah-f-ico kt">KT</span>`;
    if (name.endsWith(".xml")) return `<span class="ah-f-ico xml">XML</span>`;
    if (name.endsWith(".kts") || name.includes("gradle")) return `<span class="ah-f-ico gr">GR</span>`;
    return `<span class="ah-f-ico md">F</span>`;
  }

  function renderSidebar() {
    const body = $("ah-side-body");
    const title = $("ah-side-title");
    if (!body || !title) return;
    body.innerHTML = "";

    document.querySelectorAll(".ah-rail-btn[data-side]").forEach(b => {
      b.classList.toggle("active", b.dataset.side === state.sideTab);
    });

    if (state.sideTab === "project") {
      title.textContent = "Project · Android";
      const groups = {};
      Object.keys(state.files).sort().forEach(path => {
        const parts = path.split("/");
        const file = parts.pop();
        const dir = parts.join("/");
        if (!groups[dir]) groups[dir] = [];
        groups[dir].push({ path, file });
      });

      Object.keys(groups).forEach(dir => {
        const folderBtn = document.createElement("button");
        folderBtn.type = "button";
        folderBtn.className = "ah-tree-folder";
        folderBtn.innerHTML = `<span class="ah-f-ico dir">▾</span><strong>${dir}</strong>`;
        const grp = document.createElement("div");
        grp.className = "ah-tree-group";
        folderBtn.addEventListener("click", () => {
          const closed = grp.classList.toggle("closed");
          folderBtn.querySelector(".dir").textContent = closed ? "▸" : "▾";
        });
        groups[dir].forEach(item => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "ah-tree-file" + (state.activeFile === item.path ? " active" : "");
          b.innerHTML = `${fileBadge(item.file)}<span>${item.file}</span>`;
          b.title = item.path;
          b.addEventListener("click", () => {
            openFile(item.path);
            setMobileView("editor");
          });
          grp.appendChild(b);
        });
        body.appendChild(folderBtn);
        body.appendChild(grp);
      });
    } else if (state.sideTab === "templates") {
      title.textContent = "Starter Templates";
      Object.keys(TEMPLATES).forEach(key => {
        const t = TEMPLATES[key];
        const card = document.createElement("button");
        card.type = "button";
        card.className = "ah-tpl-card";
        card.innerHTML = `<strong>${t.name}</strong><span>${t.desc}</span>`;
        card.addEventListener("click", () => {
          state = createDefaultState(key);
          state.sideTab = "project";
          saveState();
          refreshAll();
          runGradleTask("Sync Project (" + t.name + ")", true);
          addLog("I", "Templates", `Loaded starter template: ${t.name}`);
          showToast(`Loaded: ${t.name}`);
        });
        body.appendChild(card);
      });
    } else if (state.sideTab === "resources") {
      title.textContent = "Resource Manager";
      const colors = [
        { name: "primary", hex: state.primary },
        { name: "surface_light", hex: "#F8FAFC" },
        { name: "surface_dark", hex: "#0F172A" },
        { name: "accent_green", hex: "#3DDC84" }
      ];
      colors.forEach(c => {
        const row = document.createElement("div");
        row.className = "ah-swatch-row";
        row.innerHTML = `<span class="ah-swatch" style="background:${c.hex};"></span><div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:0.75rem;">${c.name}</div><div style="font-size:0.68rem;color:var(--ah-muted);font-family:var(--ah-mono);">${c.hex}</div></div>`;
        if (c.name === "primary") {
          const pick = document.createElement("input");
          pick.type = "color";
          pick.value = state.primary;
          pick.style.cssText = "width:28px;height:24px;border:0;background:transparent;cursor:pointer;";
          pick.addEventListener("input", () => {
            state.primary = pick.value;
            row.querySelector(".ah-swatch").style.background = pick.value;
            row.querySelector("div div:last-child").textContent = pick.value;
            updateColorsXml();
            renderEmulator();
            saveState();
          });
          row.appendChild(pick);
        }
        body.appendChild(row);
      });
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ah-tpl-card";
      btn.style.marginTop = "8px";
      btn.innerHTML = `<strong>Edit strings.xml</strong><span>Change app name &amp; UI text labels</span>`;
      btn.addEventListener("click", () => { openFile("app/res/values/strings.xml"); setMobileView("editor"); });
      body.appendChild(btn);
    } else if (state.sideTab === "gradle") {
      title.textContent = "Gradle Tasks";
      [
        ["assembleDebug", "Build debug APK structure & verify resources"],
        ["assembleRelease", "Run release checks & prepare export bundle"],
        ["clean", "Clean build cache & temp logs"],
        ["testDebugUnitTest", "Run Kotlin/XML smoke checks"],
        ["lint", "Inspect Manifest, XML & code issues"]
      ].forEach(([task, desc]) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "ah-tpl-card";
        card.innerHTML = `<strong style="font-family:var(--ah-mono);color:var(--ah-info);">:${task}</strong><span>${desc}</span>`;
        card.addEventListener("click", () => runGradleTask(task));
        body.appendChild(card);
      });
    }
  }

  function updateColorsXml() {
    if (state.files["app/res/values/colors.xml"]) {
      state.files["app/res/values/colors.xml"] = state.files["app/res/values/colors.xml"].replace(
        /<color name="primary">.*?<\/color>/,
        `<color name="primary">${state.primary}</color>`
      );
    }
  }

  // ------------------------------------------------------------------
  // 5. Editor Tabs, Line Numbers, Editing & View Modes
  // ------------------------------------------------------------------
  function openFile(path) {
    if (!(path in state.files)) return;
    if (!state.openTabs.includes(path)) state.openTabs.push(path);
    state.activeFile = path;
    saveState();
    renderTabs();
    renderEditor();
    renderSidebar();
  }

  function closeTab(path) {
    state.openTabs = state.openTabs.filter(p => p !== path);
    if (state.activeFile === path) {
      state.activeFile = state.openTabs[state.openTabs.length - 1] || Object.keys(state.files)[0];
      if (state.activeFile && !state.openTabs.includes(state.activeFile)) state.openTabs.push(state.activeFile);
    }
    saveState();
    renderTabs();
    renderEditor();
  }

  function renderTabs() {
    const bar = $("ah-tabs");
    if (!bar) return;
    bar.innerHTML = "";
    state.openTabs.forEach(path => {
      const name = path.split("/").pop();
      const tab = document.createElement("div");
      tab.className = "ah-tab" + (state.activeFile === path ? " active" : "");
      tab.innerHTML = `${fileBadge(name)}<span>${name}</span>${state.dirty[path] ? `<span class="ah-dirty-dot"></span>` : ""}`;
      tab.addEventListener("click", e => {
        if (e.target.classList.contains("ah-tab-close")) return;
        openFile(path);
      });
      const x = document.createElement("button");
      x.type = "button";
      x.className = "ah-tab-close";
      x.textContent = "×";
      x.setAttribute("aria-label", "Close tab " + name);
      x.addEventListener("click", e => { e.stopPropagation(); closeTab(path); });
      tab.appendChild(x);
      bar.appendChild(tab);
    });
  }

  function updateGutter() {
    const ta = $("ah-textarea");
    const g = $("ah-gutter");
    if (!ta || !g) return;
    const count = ta.value.split("\n").length;
    let out = "";
    for (let i = 1; i <= count; i++) out += i + "\n";
    g.textContent = out;
    g.scrollTop = ta.scrollTop;
  }

  function updateCursorPos() {
    const ta = $("ah-textarea");
    const el = $("ah-sb-pos");
    if (!ta || !el) return;
    const before = ta.value.slice(0, ta.selectionStart);
    const lines = before.split("\n");
    el.textContent = `Ln ${lines.length}, Col ${lines[lines.length - 1].length + 1}`;
  }

  function renderEditor() {
    const ta = $("ah-textarea");
    if (!ta) return;
    const code = state.files[state.activeFile] || "";
    if (ta.value !== code) ta.value = code;
    updateGutter();
    updateCursorPos();
    const lang = state.activeFile.endsWith(".kt") ? "Kotlin"
      : state.activeFile.endsWith(".xml") ? "XML"
      : state.activeFile.includes("gradle") ? "Gradle Kotlin DSL" : "Text";
    if ($("ah-sb-lang")) $("ah-sb-lang").textContent = lang;
    if ($("ah-sb-pkg")) $("ah-sb-pkg").textContent = state.pkg;
    if ($("ah-proj-name")) $("ah-proj-name").textContent = state.appName;
    if ($("ah-proj-badge")) {
      $("ah-proj-badge").textContent = state.appName.slice(0, 2).toUpperCase();
      $("ah-proj-badge").style.background = state.primary;
    }
    applyEditorMode();
  }

  function applyEditorMode() {
    const cp = $("ah-code-pane");
    const dp = $("ah-design-pane");
    if (cp) cp.classList.toggle("hidden", state.mode === "design");
    if (dp) dp.classList.toggle("hidden", state.mode === "code");
    document.querySelectorAll(".ah-mode-btn").forEach(b => b.classList.toggle("active", b.dataset.mode === state.mode));
  }

  // ------------------------------------------------------------------
  // 6. Visual Layout Designer (Palette + Tree + Inspector)
  // ------------------------------------------------------------------
  function syncXmlFromWidgets() {
    state.files["app/res/layout/activity_main.xml"] = generateLayoutXml(state.widgets, state.primary);
    if (state.activeFile === "app/res/layout/activity_main.xml") {
      const ta = $("ah-textarea");
      if (ta) { ta.value = state.files[state.activeFile]; updateGutter(); }
    }
  }

  function renderPalette() {
    const list = $("ah-palette-list");
    if (!list) return;
    list.innerHTML = "";
    PALETTE_ITEMS.forEach(item => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "ah-pal-item";
      b.innerHTML = `<span>${item.label}</span><span class="ah-pal-add">+</span>`;
      b.addEventListener("click", () => {
        const id = "w" + Math.floor(Date.now() % 100000);
        const w = { id, type: item.type, ...JSON.parse(JSON.stringify(item.defaults)) };
        state.widgets.push(w);
        state.selectedWidget = id;
        syncXmlFromWidgets();
        saveState();
        renderDesigner();
        renderEmulator();
        addLog("D", "LayoutEditor", `Added <${item.type} id="${id}">`);
      });
      list.appendChild(b);
    });
  }

  function renderDesigner() {
    const tree = $("ah-comp-tree");
    const prop = $("ah-prop-editor");
    if (!tree || !prop) return;
    tree.innerHTML = "";

    state.widgets.forEach((w, idx) => {
      const row = document.createElement("div");
      row.className = "ah-comp-row" + (state.selectedWidget === w.id ? " active" : "");
      const lbl = w.text ? `${w.type} · ${w.text.slice(0, 14)}` : w.type;
      row.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${lbl}</span>`;
      const acts = document.createElement("div");
      acts.className = "ah-comp-actions";
      const up = document.createElement("button");
      up.type = "button"; up.className = "ah-mini-btn"; up.textContent = "↑"; up.title = "Move Up";
      up.addEventListener("click", e => {
        e.stopPropagation();
        if (idx === 0) return;
        const tmp = state.widgets[idx - 1]; state.widgets[idx - 1] = w; state.widgets[idx] = tmp;
        syncXmlFromWidgets(); saveState(); renderDesigner(); renderEmulator();
      });
      const dn = document.createElement("button");
      dn.type = "button"; dn.className = "ah-mini-btn"; dn.textContent = "↓"; dn.title = "Move Down";
      dn.addEventListener("click", e => {
        e.stopPropagation();
        if (idx >= state.widgets.length - 1) return;
        const tmp = state.widgets[idx + 1]; state.widgets[idx + 1] = w; state.widgets[idx] = tmp;
        syncXmlFromWidgets(); saveState(); renderDesigner(); renderEmulator();
      });
      const del = document.createElement("button");
      del.type = "button"; del.className = "ah-mini-btn del"; del.textContent = "×"; del.title = "Delete Widget";
      del.addEventListener("click", e => {
        e.stopPropagation();
        state.widgets.splice(idx, 1);
        if (state.selectedWidget === w.id) state.selectedWidget = state.widgets[0] ? state.widgets[0].id : null;
        syncXmlFromWidgets(); saveState(); renderDesigner(); renderEmulator();
      });
      acts.append(up, dn, del);
      row.appendChild(acts);
      row.addEventListener("click", () => {
        state.selectedWidget = w.id;
        renderDesigner();
      });
      tree.appendChild(row);
    });

    const sel = state.widgets.find(w => w.id === state.selectedWidget);
    if (!sel) {
      prop.innerHTML = `<p style="font-size:0.74rem;color:var(--ah-muted);margin:10px 0 0;">Click any widget above or add one from the Palette.</p>`;
      return;
    }

    prop.innerHTML = `<div class="ah-prop-grid" id="ah-pg"></div>`;
    const pg = $("ah-pg");
    function addField(label, key, type = "text") {
      const wrap = document.createElement("div");
      wrap.className = "ah-prop-field";
      const lb = document.createElement("label");
      lb.textContent = label;
      const inp = document.createElement("input");
      inp.type = type;
      inp.value = sel[key] !== undefined ? sel[key] : "";
      inp.addEventListener("input", () => {
        sel[key] = type === "number" ? Number(inp.value) : inp.value;
        syncXmlFromWidgets();
        saveState();
        renderEmulator();
      });
      wrap.append(lb, inp);
      pg.appendChild(wrap);
    }
    if (sel.type !== "Divider") addField("android:text", "text");
    if (sel.type === "CardView") addField("Subtitle", "sub");
    if (sel.type === "EditText") addField("Field Label", "label");
    if (sel.type === "TextView") { addField("textSize (sp)", "size", "number"); addField("textColor", "color", "color"); }
    if (sel.type === "Button" || sel.type === "FAB") {
      addField("backgroundTint", "bg", "color");
      addField("Toast onClick Message", "toast");
    }
    if (sel.type === "Chip") { addField("chipBg", "bg", "color"); addField("chipTextColor", "fg", "color"); }
    if (sel.type === "ProgressBar") addField("progress (0-100)", "value", "number");
  }

  // ------------------------------------------------------------------
  // 7. Interactive Android Emulator
  // ------------------------------------------------------------------
  function showToast(msg) {
    const el = $("ah-emu-toast");
    if (el) {
      el.textContent = msg;
      el.classList.add("show");
      clearTimeout(showToast._t);
      showToast._t = setTimeout(() => el.classList.remove("show"), 1900);
    }
    let ideToast = $("ah-ide-toast");
    if (!ideToast && document.body) {
      ideToast = document.createElement("div");
      ideToast.id = "ah-ide-toast";
      ideToast.setAttribute("role", "status");
      ideToast.style.cssText = "position:fixed;top:54px;left:50%;transform:translateX(-50%) translateY(-8px);z-index:12000;padding:8px 16px;border-radius:999px;background:rgba(15,23,42,0.94);color:#86efac;border:1px solid rgba(34,197,94,0.55);font-size:0.78rem;font-weight:800;letter-spacing:0.02em;box-shadow:0 12px 28px rgba(0,0,0,0.45);pointer-events:none;opacity:0;transition:opacity .16s ease,transform .16s ease;";
      document.body.appendChild(ideToast);
    }
    if (ideToast) {
      ideToast.textContent = msg;
      ideToast.style.opacity = "1";
      ideToast.style.transform = "translateX(-50%) translateY(0)";
      clearTimeout(showToast._it);
      showToast._it = setTimeout(() => {
        ideToast.style.opacity = "0";
        ideToast.style.transform = "translateX(-50%) translateY(-8px)";
      }, 1900);
    }
  }

  function renderEmulator() {
    const dev = $("ah-device");
    const scr = $("ah-screen");
    const bar = $("ah-app-bar");
    const body = $("ah-app-body");
    const titleEl = $("ah-emu-app-title");
    const hdrEl = $("ah-emu-title");
    if (!dev || !scr || !bar || !body) return;

    dev.className = "ah-device";
    if (state.landscape) dev.classList.add("landscape");
    if (state.emuZoom) dev.classList.add("zoomed");

    scr.classList.toggle("dark-app", Boolean(state.appDark));
    bar.style.background = state.primary;
    if (titleEl) titleEl.textContent = state.appName;
    const foundAvd = state.avds.find(a => a.id === state.device);
    const devLabel = foundAvd ? foundAvd.name : "Test · Pixel 9 Pro";
    if (hdrEl) hdrEl.textContent = devLabel.startsWith("Test") ? devLabel : ("Test · " + devLabel);

    const now = new Date();
    if ($("ah-emu-clock")) $("ah-emu-clock").textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    body.innerHTML = "";
    const textCol = state.appDark ? "#f1f5f9" : "#0f172a";
    const subCol = state.appDark ? "#94a3b8" : "#475569";
    const cardBg = state.appDark ? "#1e293b" : "#ffffff";

    state.widgets.forEach(w => {
      let el = null;
      if (w.type === "TextView") {
        el = document.createElement("div");
        el.textContent = w.text || "TextView";
        el.style.cssText = `font-size:${Math.min(20, Number(w.size) || 13)}px;font-weight:${w.bold ? 800 : 500};color:${state.appDark ? textCol : (w.color || textCol)};line-height:1.35;`;
      } else if (w.type === "Button") {
        el = document.createElement("button");
        el.type = "button";
        el.textContent = w.isCounter ? String(w.text || "Tap (0)").replace(/\(\d+\)/, `(${state.counter})`) : (w.text || "Button");
        el.style.cssText = `width:100%;border:0;border-radius:10px;padding:9px 12px;font-size:12px;font-weight:700;cursor:pointer;background:${w.bg || state.primary};color:${w.fg || "#fff"};box-shadow:0 3px 10px rgba(0,0,0,0.16);`;
        el.addEventListener("click", () => {
          if (w.isCounter) state.counter++;
          const msg = w.isCounter ? `${w.toast || "Updated"} (${state.counter})` : (w.toast || `${w.text} clicked!`);
          showToast(msg);
          addLog("I", "MainActivity", `onClick(${w.id}) -> ${msg}`);
          if (w.isCounter) renderEmulator();
        });
      } else if (w.type === "EditText") {
        el = document.createElement("div");
        el.innerHTML = w.label ? `<div style="font-size:10px;font-weight:700;color:${subCol};margin-bottom:3px;">${w.label}</div>` : "";
        const inp = document.createElement("input");
        inp.type = "text";
        inp.placeholder = w.text || "Enter text";
        inp.style.cssText = `width:100%;padding:7px 9px;border-radius:8px;border:1px solid ${state.appDark ? "#334155" : "#cbd5e1"};background:${cardBg};color:${textCol};font-size:11.5px;outline:none;`;
        el.appendChild(inp);
      } else if (w.type === "CardView") {
        el = document.createElement("div");
        el.style.cssText = `padding:10px 11px;border-radius:12px;background:${cardBg};border:1px solid ${state.appDark ? "#334155" : "#e2e8f0"};box-shadow:0 3px 10px rgba(15,23,42,0.06);`;
        el.innerHTML = `<div style="font-size:12.5px;font-weight:800;color:${textCol};">${w.text || "Card"}</div><div style="font-size:10.5px;color:${subCol};margin-top:3px;line-height:1.35;">${w.sub || ""}</div>`;
      } else if (w.type === "Switch") {
        el = document.createElement("label");
        el.style.cssText = `display:flex;align-items:center;justify-content:space-between;font-size:11.5px;font-weight:600;color:${textCol};padding:4px 0;cursor:pointer;`;
        el.innerHTML = `<span>${w.text || "Toggle"}</span>`;
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = Boolean(w.checked);
        cb.addEventListener("change", () => {
          w.checked = cb.checked;
          showToast(`${w.text}: ${cb.checked ? "ON" : "OFF"}`);
          addLog("D", "Switch", `${w.id} -> ${cb.checked}`);
          saveState();
        });
        el.appendChild(cb);
      } else if (w.type === "ProgressBar") {
        const val = Math.max(0, Math.min(100, Number(w.value) || 0));
        el = document.createElement("div");
        el.innerHTML = `<div style="display:flex;justify-content:space-between;font-size:10.5px;color:${subCol};margin-bottom:4px;"><span>${w.text || "Progress"}</span><span>${val}%</span></div><div style="height:6px;border-radius:99px;background:${state.appDark ? "#334155" : "#e2e8f0"};overflow:hidden;"><div style="width:${val}%;height:100%;background:${state.primary};border-radius:99px;"></div></div>`;
      } else if (w.type === "Chip") {
        el = document.createElement("span");
        el.textContent = w.text || "Badge";
        el.style.cssText = `align-self:flex-start;padding:3px 9px;border-radius:99px;font-size:10px;font-weight:800;background:${w.bg || "#e0f2fe"};color:${w.fg || "#0369a1"};`;
      } else if (w.type === "ImagePlaceholder") {
        el = document.createElement("div");
        el.textContent = w.text || "ImageView";
        el.style.cssText = `height:76px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;background:linear-gradient(135deg,${state.primary},#0f172a);`;
      } else if (w.type === "Divider") {
        el = document.createElement("div");
        el.style.cssText = `height:1px;background:${state.appDark ? "#334155" : "#e2e8f0"};margin:2px 0;`;
      } else if (w.type === "FAB") {
        el = document.createElement("button");
        el.type = "button";
        el.textContent = w.text || "+";
        el.style.cssText = `align-self:flex-end;width:38px;height:38px;border-radius:12px;border:0;background:${w.bg || state.primary};color:#fff;font-size:16px;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.22);margin-top:auto;`;
        el.addEventListener("click", () => {
          showToast(w.toast || "FAB tapped!");
          addLog("I", "FAB", w.toast || "Clicked");
        });
      }
      if (el) body.appendChild(el);
    });
  }

  // ------------------------------------------------------------------
  // 8. Gradle Build Simulator, Linter & TODO Scanner
  // ------------------------------------------------------------------
  function runGradleTask(taskName, silentSwitch) {
    if (!silentSwitch) switchBottomTab("build");
    const badge = $("ah-build-badge");
    if (badge) { badge.textContent = "..."; badge.className = "ah-badge"; }
    if ($("ah-sb-status")) $("ah-sb-status").textContent = `Running :${taskName}…`;
    addBuild("ah-log-I", `> Executing Gradle task ':${taskName}'…`);
    addLog("I", "Gradle", `Started task :${taskName}`);

    const steps = taskName === "clean"
      ? ["> Task :app:clean", "BUILD SUCCESSFUL in 0.6s"]
      : [
          "> Task :app:preBuild UP-TO-DATE",
          "> Task :app:mergeDebugResources",
          "> Task :app:processDebugManifest",
          "> Task :app:compileDebugKotlin",
          "> Task :app:packageDebug",
          `BUILD SUCCESSFUL in ${(1.2 + Math.random() * 1.4).toFixed(1)}s`
        ];

    steps.forEach((s, idx) => {
      setTimeout(() => {
        const isDone = s.startsWith("BUILD SUCCESSFUL");
        addBuild(isDone ? "ah-log-S" : "ah-log-D", s);
        if (isDone) {
          if (badge) { badge.textContent = "OK"; badge.className = "ah-badge ok"; }
          if ($("ah-sb-status")) $("ah-sb-status").textContent = "Ready · Gradle synced";
          addLog("I", "Gradle", s);
          runLinter();
        }
      }, (idx + 1) * 260);
    });
  }

  function runLinter() {
    const probs = [];
    Object.entries(state.files).forEach(([path, content]) => {
      if (path.endsWith(".kt")) {
        const opens = (content.match(/\{/g) || []).length;
        const closes = (content.match(/\}/g) || []).length;
        if (opens !== closes) probs.push({ sev: "E", path, msg: `Unbalanced braces in Kotlin file ({:${opens}, }:${closes})` });
      }
      if (path.endsWith("AndroidManifest.xml") && !content.includes("<activity")) {
        probs.push({ sev: "W", path, msg: "No <activity> declared in AndroidManifest.xml" });
      }
      if (path.endsWith("strings.xml") && !content.includes("app_name")) {
        probs.push({ sev: "E", path, msg: "Missing required string resource: app_name" });
      }
    });
    const list = $("ah-problems-list");
    const badge = $("ah-prob-badge");
    if (badge) {
      badge.textContent = String(probs.length);
      badge.style.display = probs.length ? "inline-block" : "none";
    }
    if (!list) return;
    list.innerHTML = "";
    if (!probs.length) {
      list.innerHTML = `<div class="ah-log-S">✓ No problems found across ${Object.keys(state.files).length} files.</div>`;
      return;
    }
    probs.forEach(p => {
      const d = document.createElement("div");
      d.className = `ah-log-line ah-log-${p.sev}`;
      d.style.cursor = "pointer";
      d.textContent = `[${p.sev}] ${p.path}: ${p.msg}`;
      d.addEventListener("click", () => openFile(p.path));
      list.appendChild(d);
    });
  }

  function renderTodos() {
    const list = $("ah-todo-list");
    if (!list) return;
    list.innerHTML = "";
    let count = 0;
    Object.entries(state.files).forEach(([path, content]) => {
      content.split("\n").forEach((line, idx) => {
        if (/TODO/i.test(line)) {
          count++;
          const d = document.createElement("div");
          d.className = "ah-log-line ah-log-W";
          d.style.cursor = "pointer";
          d.textContent = `${path}:${idx + 1}  ${line.trim()}`;
          d.addEventListener("click", () => openFile(path));
          list.appendChild(d);
        }
      });
    });
    if (!count) list.innerHTML = `<div class="ah-log-D">No TODO items found in project.</div>`;
  }

  // ------------------------------------------------------------------
  // 9. Built-In Interactive Terminal
  // ------------------------------------------------------------------
  function termPrint(text, cls) {
    const out = $("ah-term-out");
    if (!out) return;
    const d = document.createElement("div");
    d.className = "ah-log-line " + (cls || "");
    d.textContent = text;
    out.appendChild(d);
    out.scrollTop = out.scrollHeight;
  }

  function execTerminal(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    termPrint(`khatu@android-hub:~/${state.appName}$ ${cmd}`, "ah-log-I");
    const [bin, ...args] = cmd.split(/\s+/);
    if (bin === "help") {
      termPrint("Commands: help, ls, tree, cat <file>, touch <file>, pwd, whoami, adb devices, adb logcat, ./gradlew assembleDebug, ./gradlew clean, clear", "ah-log-D");
    } else if (bin === "clear") {
      $("ah-term-out").innerHTML = "";
    } else if (bin === "pwd") {
      termPrint(`/home/khatu/AndroidStudioProjects/${state.appName}`);
    } else if (bin === "whoami") {
      termPrint("khatu-developer");
    } else if (bin === "ls" || bin === "tree") {
      Object.keys(state.files).sort().forEach(p => termPrint("  " + p, "ah-log-D"));
    } else if (bin === "cat") {
      const target = args[0] || "";
      const key = Object.keys(state.files).find(k => k === target || k.endsWith("/" + target));
      if (key) termPrint(state.files[key]);
      else termPrint(`cat: ${target}: No such file`, "ah-log-E");
    } else if (bin === "touch" && args[0]) {
      const p = args[0].includes("/") ? args[0] : `app/res/values/${args[0]}`;
      if (!state.files[p]) {
        state.files[p] = `// Created via Khatu Android Hub Terminal\n`;
        saveState(); renderSidebar(); openFile(p);
        termPrint(`Created ${p}`, "ah-log-S");
      } else termPrint(`File exists: ${p}`, "ah-log-W");
    } else if (cmd === "adb devices") {
      termPrint("List of devices attached");
      termPrint(`emulator-5554\tdevice (${state.device})`);
    } else if (cmd === "adb logcat") {
      logcatEntries.slice(-8).forEach(e => termPrint(`${e.t} ${e.level}/${e.tag}: ${e.msg}`, `ah-log-${e.level}`));
    } else if (bin === "./gradlew" || bin === "gradlew") {
      const task = args[0] || "assembleDebug";
      runGradleTask(task, true);
      termPrint(`Triggered Gradle task :${task} (see Build tab)`, "ah-log-S");
    } else {
      termPrint(`command not found: ${bin}. Type 'help' for commands.`, "ah-log-E");
    }
  }

  // ------------------------------------------------------------------
  // 10. Real Client-Side ZIP Exporter (Pure JS + CRC-32)
  // ------------------------------------------------------------------
  const CRC_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[i] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  function makeZipBlob(entries) {
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;

    entries.forEach(([name, content]) => {
      const nameB = enc.encode(name);
      const dataB = enc.encode(content);
      const crc = crc32(dataB);

      const lh = new ArrayBuffer(30);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0, true);
      lv.setUint16(8, 0, true); // store (uncompressed, universally supported)
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataB.length, true);
      lv.setUint32(22, dataB.length, true);
      lv.setUint16(26, nameB.length, true);
      lv.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh), nameB, dataB);

      const ch = new ArrayBuffer(46);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataB.length, true);
      cv.setUint32(24, dataB.length, true);
      cv.setUint16(28, nameB.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      central.push(new Uint8Array(ch), nameB);

      offset += 30 + nameB.length + dataB.length;
    });

    const cdSize = central.reduce((s, a) => s + a.length, 0);
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob([...parts, ...central, new Uint8Array(eocd)], { type: "application/zip" });
  }

  function exportProjectZip() {
    const entries = Object.entries(state.files).map(([k, v]) => {
      // Map Gradle Scripts neatly into root for real Android Studio import
      const mapped = k.startsWith("Gradle Scripts/")
        ? k.replace("Gradle Scripts/", "").replace(" (Module :app)", "").replace(" (Project)", "")
        : k.replace("app/manifests/", "app/src/main/")
           .replace("app/kotlin+java/", "app/src/main/java/")
           .replace("app/res/", "app/src/main/res/");
      return [`${state.appName}/${mapped}`, v];
    });
    entries.push([`${state.appName}/README.md`, `# ${state.appName}\n\nGenerated with **Khatu Android Hub** (https://www.khatuuniversal.in/android-hub).\n\nPackage: \`${state.pkg}\`\n\n## Open in Desktop Android Studio\n1. Extract this ZIP.\n2. Open Android Studio → File → Open → select \`${state.appName}\`.\n3. Let Gradle sync and click ▶ Run.\n`]);

    const blob = makeZipBlob(entries);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${state.appName}-AndroidStudio-Project.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    addBuild("ah-log-S", `Exported ${entries.length} files -> ${state.appName}-AndroidStudio-Project.zip`);
    addLog("I", "Export", `Downloaded ${state.appName}-AndroidStudio-Project.zip`);
    showToast("ZIP downloaded!");
  }

  // ------------------------------------------------------------------
  // 11. Reusable Modals (New Project / New File / AVD / SDK / Help)
  // ------------------------------------------------------------------
  function openModal(title, bodyHtml, footBtns) {
    const titleEl = $("ah-modal-title");
    const tStr = String(title == null ? "" : title);
    if (tStr.trim().startsWith("<svg")) titleEl.innerHTML = tStr;
    else titleEl.textContent = tStr;
    $("ah-modal-body").innerHTML = bodyHtml;
    const foot = $("ah-modal-foot");
    foot.innerHTML = "";
    (footBtns || [{ label: "Close", cls: "ah-ic-btn", fn: closeModal }]).forEach(btn => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = btn.cls || "ah-ic-btn";
      b.textContent = btn.label;
      b.addEventListener("click", btn.fn || closeModal);
      foot.appendChild(b);
    });
    $("ah-modal-bg").classList.add("open");
  }
  function closeModal() { $("ah-modal-bg").classList.remove("open"); }

  function openNewProjectModal() {
    openModal(
      "Create New Android Project",
      `<div class="ah-form-row"><label>App Name</label><input id="m-app-name" value="${state.appName}"></div>
       <div class="ah-form-row"><label>Package Name</label><input id="m-app-pkg" value="${state.pkg}"></div>
       <div class="ah-form-row"><label>Template</label><select id="m-app-tpl">${Object.entries(TEMPLATES).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select></div>`,
      [
        { label: "Cancel", cls: "ah-ic-btn", fn: closeModal },
        {
          label: "Create Project", cls: "ah-ic-btn primary", fn: () => {
            const name = ($("m-app-name").value || "MyKhatuApp").trim().replace(/[^\w\- ]/g, "");
            const pkg = ($("m-app-pkg").value || "com.khatu.myapp").trim();
            const tpl = $("m-app-tpl").value;
            state = createDefaultState(tpl);
            state.appName = name || "MyKhatuApp";
            state.pkg = pkg || "com.khatu.myapp";
            state.files = buildFilesFromMeta(state.appName, state.pkg, state.primary, state.widgets);
            state.activeFile = Object.keys(state.files).find(k => k.endsWith("MainActivity.kt"));
            state.openTabs = [state.activeFile, "app/res/layout/activity_main.xml", "app/manifests/AndroidManifest.xml"];
            saveState(); refreshAll(); closeModal();
            runGradleTask("Sync Project");
          }
        }
      ]
    );
  }

  function openNewFileModal() {
    openModal(
      "New File / Kotlin Activity",
      `<div class="ah-form-row"><label>File Path</label><input id="m-file-path" value="app/kotlin+java/${state.pkg.replace(/\./g, "/")}/SecondActivity.kt"></div>
       <p style="font-size:0.74rem;color:var(--ah-text-2);margin:0;">Supports .kt, .xml, .kts, .md, and .properties files.</p>`,
      [
        { label: "Cancel", cls: "ah-ic-btn", fn: closeModal },
        {
          label: "Create File", cls: "ah-ic-btn primary", fn: () => {
            const p = ($("m-file-path").value || "").trim();
            if (!p) return;
            state.files[p] = p.endsWith(".kt")
              ? `package ${state.pkg}\n\nclass ${p.split("/").pop().replace(".kt", "")} {\n    // TODO: Implement\n}\n`
              : p.endsWith(".xml") ? `<?xml version="1.0" encoding="utf-8"?>\n<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android" />\n` : "";
            saveState(); closeModal(); openFile(p);
          }
        }
      ]
    );
  }

  function openAvdModal() {
    const playSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
    const listHtml = state.avds.map(a =>
      `<div class="ah-sdk-row"><div><strong>${a.name}</strong><div style="font-size:0.72rem;color:var(--ah-text-2);">${a.api} · ${a.res} · ${a.ram}</div></div><button type="button" class="ah-ic-btn run" data-launch-avd="${a.id}">${playSvg} Launch</button></div>`
    ).join("");
    openModal("Test Device Manager (Virtual AVD)", listHtml + `<p style="font-size:0.74rem;color:var(--ah-muted);margin:8px 0 0;">All items above are simulated <strong>Test Devices</strong> (not physical phones). Click Launch to switch your emulator immediately.</p>`);
    document.querySelectorAll("[data-launch-avd]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.device = btn.dataset.launchAvd;
        if ($("ah-device-select")) $("ah-device-select").value = state.device;
        $("ah-emulator")?.classList.remove("collapsed");
        syncEmuRestoreBtn();
        saveState(); renderEmulator(); closeModal(); setMobileView("run");
        addLog("I", "AVD", `Launched test device: ${state.device}`);
      });
    });
  }

  function openSdkModal() {
    const html = state.sdk.map((s, idx) =>
      `<label class="ah-sdk-row" style="cursor:pointer;"><div><strong>${s.name}</strong><div style="font-size:0.72rem;color:var(--ah-text-2);">${s.size}</div></div><input type="checkbox" data-sdk-idx="${idx}" ${s.installed ? "checked" : ""}></label>`
    ).join("");
    openModal("SDK Manager", html, [
      { label: "Close", cls: "ah-ic-btn", fn: closeModal },
      { label: "Apply Changes", cls: "ah-ic-btn primary", fn: () => {
          document.querySelectorAll("[data-sdk-idx]").forEach(cb => {
            state.sdk[Number(cb.dataset.sdkIdx)].installed = cb.checked;
          });
          saveState(); closeModal();
          addLog("I", "SDKManager", "Updated SDK package configuration.");
          showToast("SDK updated");
        }
      }
    ]);
  }

  function openHelpModal() {
    openModal("Khatu Android Hub · Guide & Shortcuts",
      `<div style="font-size:0.8rem;line-height:1.65;color:var(--ah-text-2);">
        <p><strong style="color:var(--ah-text);">Khatu Android Hub</strong> works just like desktop Android Studio inside your browser:</p>
        <ul style="padding-left:18px;margin:8px 0;">
          <li><strong>Code / Split / Design:</strong> Edit Kotlin/XML directly or add UI widgets visually and see instant updates.</li>
          <li><strong>Live Emulator:</strong> Tap buttons, flip switches, type inputs, rotate device, and switch Dark/Light theme.</li>
          <li><strong>Build / Logcat / Terminal:</strong> Run Gradle tasks, inspect real-time logs, check XML/Kotlin problems, or run commands like <code>./gradlew assembleDebug</code> &amp; <code>adb devices</code>.</li>
          <li><strong>Export ZIP:</strong> Downloads a real, ready-to-open Android Studio project ZIP (Gradle, Kotlin, XML, Manifest).</li>
        </ul>
        <p><strong>Shortcuts:</strong> <code>Ctrl+S</code> Save · <code>Ctrl+F</code> Find · <code>Ctrl+N</code> New Project · <code>Tab</code> Indent</p>
      </div>`
    );
  }

  // ------------------------------------------------------------------
  // 12. Mobile Switcher & Menu Actions
  // ------------------------------------------------------------------
  function setMobileView(view) {
    const app = $("ah-app");
    if (app) app.setAttribute("data-mview", view);
    document.querySelectorAll(".ah-mtab").forEach(b => b.classList.toggle("active", b.dataset.mview === view));
  }

  function handleAction(act) {
    closeMenus();
    if (act === "new-project") openNewProjectModal();
    else if (act === "new-file") openNewFileModal();
    else if (act === "save-all") { state.dirty = {}; saveState(); renderTabs(); showToast("Saved successfully"); }
    else if (act === "export-zip" || act === "build-release") exportProjectZip();
    else if (act === "go-home") window.location.href = "/";
    else if (act === "find") { $("ah-findbar").classList.add("open"); $("ah-find-input").focus(); }
    else if (act === "format") {
      const ta = $("ah-textarea");
      if (ta) {
        ta.value = ta.value.replace(/[ \t]+$/gm, "");
        state.files[state.activeFile] = ta.value;
        saveState(); showToast("Code formatted");
      }
    } else if (act === "copy-code") {
      navigator.clipboard?.writeText(state.files[state.activeFile] || "").then(() => showToast("File copied!"));
    } else if (act === "toggle-sidebar") $("ah-sidebar").classList.toggle("collapsed");
    else if (act === "toggle-emu") { $("ah-emulator").classList.toggle("collapsed"); syncEmuRestoreBtn(); }
    else if (act === "toggle-bottom") $("ah-bottom").classList.toggle("collapsed");
    else if (act === "toggle-theme") {
      state.lightTheme = !state.lightTheme;
      document.body.classList.toggle("ah-light", state.lightTheme);
      saveState();
    } else if (act === "sync-gradle") runGradleTask("sync");
    else if (act === "build-debug") runGradleTask("assembleDebug");
    else if (act === "clean-project") runGradleTask("clean");
    else if (act === "open-avd") openAvdModal();
    else if (act === "open-sdk") openSdkModal();
    else if (act === "open-templates") { state.sideTab = "templates"; $("ah-sidebar").classList.remove("collapsed"); renderSidebar(); setMobileView("files"); }
    else if (act === "open-help") openHelpModal();
    else if (act === "reset-demo") {
      state = createDefaultState("empty");
      saveState(); refreshAll();
      addLog("I", "IDE", "Project reset to default template.");
      showToast("Reset complete");
    }
  }

  function syncEmuRestoreBtn() {
    const app = $("ah-app");
    const emu = $("ah-emulator");
    const btn = $("ah-btn-restore-emu");
    const wrap = $("ah-dev-pick-wrap");
    const sel = $("ah-device-select");
    const hidden = Boolean(emu && emu.classList.contains("collapsed"));
    if (app) app.classList.toggle("emu-collapsed", hidden);
    if (btn) btn.style.display = hidden ? "inline-flex" : "none";
    if (wrap) wrap.style.display = hidden ? "none" : "inline-flex";
    else if (sel) sel.style.display = hidden ? "none" : "";
  }

  function closeMenus() {
    document.querySelectorAll(".ah-dropdown.open").forEach(d => d.classList.remove("open"));
    document.querySelectorAll(".ah-menu-btn.open").forEach(b => b.classList.remove("open"));
  }

  function refreshAll() {
    document.body.classList.toggle("ah-light", Boolean(state.lightTheme));
    if ($("ah-device-select")) $("ah-device-select").value = state.device;
    renderSidebar();
    renderTabs();
    renderEditor();
    renderPalette();
    renderDesigner();
    renderEmulator();
    runLinter();
    syncEmuRestoreBtn();
  }

  // ------------------------------------------------------------------
  // 13. Wire Events & Boot
  // ------------------------------------------------------------------
  function bindEvents() {
    document.querySelectorAll(".ah-menu-btn").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const target = $("ah-menu-" + btn.dataset.menu);
        const wasOpen = target && target.classList.contains("open");
        closeMenus();
        if (!wasOpen && target) {
          target.classList.add("open");
          btn.classList.add("open");
        }
      });
    });
    document.addEventListener("click", closeMenus);
    document.querySelectorAll(".ah-dd-item[data-act]").forEach(item => {
      item.addEventListener("click", () => handleAction(item.dataset.act));
    });

    document.querySelectorAll(".ah-rail-btn[data-side]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.sideTab = btn.dataset.side;
        $("ah-sidebar").classList.remove("collapsed");
        renderSidebar();
      });
    });
    $("ah-rail-avd")?.addEventListener("click", openAvdModal);
    $("ah-rail-sdk")?.addEventListener("click", openSdkModal);
    $("ah-proj-btn")?.addEventListener("click", openNewProjectModal);
    $("ah-new-file-btn")?.addEventListener("click", openNewFileModal);
    $("ah-collapse-side")?.addEventListener("click", () => $("ah-sidebar").classList.add("collapsed"));
    $("ah-collapse-emu")?.addEventListener("click", () => {
      $("ah-emulator").classList.add("collapsed");
      syncEmuRestoreBtn();
      showToast("Emulator hidden — click 'Show Device' at top to restore");
    });
    $("ah-btn-restore-emu")?.addEventListener("click", () => {
      $("ah-emulator").classList.remove("collapsed");
      syncEmuRestoreBtn();
      renderEmulator();
      if (window.innerWidth <= 1024) setMobileView("run");
      showToast("Test Device restored");
    });
    $("ah-toggle-bottom")?.addEventListener("click", () => $("ah-bottom").classList.toggle("collapsed"));

    document.querySelectorAll(".ah-mode-btn").forEach(b => {
      b.addEventListener("click", () => { state.mode = b.dataset.mode; saveState(); applyEditorMode(); });
    });
    document.querySelectorAll(".ah-mtab").forEach(b => {
      b.addEventListener("click", () => setMobileView(b.dataset.mview));
    });
    document.querySelectorAll(".ah-btab").forEach(b => {
      b.addEventListener("click", () => switchBottomTab(b.dataset.btab));
    });

    // Top Toolbar actions
    $("ah-device-select")?.addEventListener("change", e => {
      state.device = e.target.value;
      $("ah-emulator")?.classList.remove("collapsed");
      syncEmuRestoreBtn();
      saveState(); renderEmulator();
      addLog("I", "AVD", `Switched test device to ${state.device}`);
    });
    $("ah-btn-save")?.addEventListener("click", () => handleAction("save-all"));
    $("ah-btn-run")?.addEventListener("click", () => {
      $("ah-emulator")?.classList.remove("collapsed");
      syncEmuRestoreBtn();
      runGradleTask("assembleDebug");
      renderEmulator();
      showToast("App running on Test Device!");
      if (window.innerWidth <= 1024) setMobileView("run");
    });
    $("ah-btn-stop")?.addEventListener("click", () => {
      showToast("App stopped");
      addLog("W", "Run", "Process terminated by user.");
    });
    $("ah-btn-sync")?.addEventListener("click", () => runGradleTask("sync"));
    $("ah-btn-theme")?.addEventListener("click", () => handleAction("toggle-theme"));
    $("ah-btn-export")?.addEventListener("click", exportProjectZip);

    // Bottom Dock Buttons
    $("ah-b-sync")?.addEventListener("click", () => runGradleTask("sync"));
    $("ah-b-make")?.addEventListener("click", () => runGradleTask("assembleDebug"));
    $("ah-b-zip")?.addEventListener("click", exportProjectZip);
    $("ah-b-clear")?.addEventListener("click", clearBuild);
    $("ah-log-clear")?.addEventListener("click", () => { logcatEntries.length = 0; renderLogcat(); });
    $("ah-log-level")?.addEventListener("change", renderLogcat);
    $("ah-log-filter")?.addEventListener("input", renderLogcat);

    // Upgraded 7 Emulator controls
    $("ah-emu-back")?.addEventListener("click", () => { showToast("Back pressed"); addLog("D", "Emulator", "KEYCODE_BACK dispatched"); });
    $("ah-emu-home")?.addEventListener("click", () => { renderEmulator(); showToast("Home screen refreshed"); addLog("D", "Emulator", "KEYCODE_HOME dispatched"); });
    $("ah-emu-rotate")?.addEventListener("click", () => { state.landscape = !state.landscape; saveState(); renderEmulator(); });
    $("ah-emu-dark")?.addEventListener("click", () => { state.appDark = !state.appDark; saveState(); renderEmulator(); });
    $("ah-emu-zoom")?.addEventListener("click", () => { state.emuZoom = !state.emuZoom; saveState(); renderEmulator(); showToast(state.emuZoom ? "Zoom: 114%" : "Zoom: 100%"); });
    $("ah-emu-shot")?.addEventListener("click", () => {
      try {
        const cv = document.createElement("canvas");
        cv.width = 540; cv.height = 960;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = state.appDark ? "#0f172a" : "#f8fafc";
        ctx.fillRect(0, 0, 540, 960);
        ctx.fillStyle = state.primary;
        ctx.fillRect(0, 0, 540, 110);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 34px system-ui, sans-serif";
        ctx.fillText(state.appName, 32, 68);
        let y = 160;
        state.widgets.slice(0, 8).forEach(w => {
          ctx.fillStyle = w.type === "Button" ? (w.bg || state.primary) : (state.appDark ? "#1e293b" : "#e2e8f0");
          ctx.fillRect(32, y, 476, w.type === "CardView" ? 96 : 62);
          ctx.fillStyle = w.type === "Button" ? "#ffffff" : (state.appDark ? "#f8fafc" : "#0f172a");
          ctx.font = "bold 22px system-ui, sans-serif";
          ctx.fillText(String(w.text || w.type).slice(0, 28), 52, y + 40);
          y += (w.type === "CardView" ? 116 : 80);
        });
        cv.toBlob(b => {
          if (!b) return;
          const u = URL.createObjectURL(b);
          const a = document.createElement("a");
          a.href = u; a.download = `${state.appName}-preview.png`; a.click();
          setTimeout(() => URL.revokeObjectURL(u), 1500);
          showToast("Preview screenshot saved!");
        }, "image/png");
      } catch (_) { showToast("Screenshot failed"); }
    });
    $("ah-emu-reload")?.addEventListener("click", () => { renderEmulator(); showToast("Test device reloaded"); addLog("I", "Emulator", "Cold reloaded app UI."); });

    // Code Editor live binding
    const ta = $("ah-textarea");
    if (ta) {
      ta.addEventListener("input", () => {
        state.files[state.activeFile] = ta.value;
        state.dirty[state.activeFile] = true;
        updateGutter();
        if ($("ah-sb-save")) $("ah-sb-save").textContent = "Modified";
        renderTabs();
        clearTimeout(ta._saveT);
        ta._saveT = setTimeout(() => { saveState(); }, 400);
      });
      ta.addEventListener("scroll", () => { if ($("ah-gutter")) $("ah-gutter").scrollTop = ta.scrollTop; });
      ta.addEventListener("click", updateCursorPos);
      ta.addEventListener("keyup", updateCursorPos);
      ta.addEventListener("keydown", e => {
        if (e.key === "Tab") {
          e.preventDefault();
          const s = ta.selectionStart, end = ta.selectionEnd;
          ta.value = ta.value.slice(0, s) + "    " + ta.value.slice(end);
          ta.selectionStart = ta.selectionEnd = s + 4;
          ta.dispatchEvent(new Event("input"));
        }
      });
    }

    // Find Bar
    $("ah-find-close")?.addEventListener("click", () => $("ah-findbar").classList.remove("open"));
    $("ah-find-next")?.addEventListener("click", () => {
      const q = ($("ah-find-input").value || "").toLowerCase();
      const ta2 = $("ah-textarea");
      if (!q || !ta2) return;
      const idx = ta2.value.toLowerCase().indexOf(q, ta2.selectionEnd);
      const hit = idx >= 0 ? idx : ta2.value.toLowerCase().indexOf(q);
      const matches = ta2.value.toLowerCase().split(q).length - 1;
      $("ah-find-count").textContent = matches ? `${matches} match${matches > 1 ? "es" : ""}` : "No matches";
      if (hit >= 0) {
        ta2.focus();
        ta2.setSelectionRange(hit, hit + q.length);
      }
    });

    // Terminal input
    $("ah-term-in")?.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        execTerminal(e.target.value);
        e.target.value = "";
      }
    });

    // Modal close
    $("ah-modal-close")?.addEventListener("click", closeModal);
    $("ah-modal-bg")?.addEventListener("click", e => { if (e.target === $("ah-modal-bg")) closeModal(); });

    // Global keyboard shortcuts
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault(); handleAction("save-all");
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault(); handleAction("find");
      } else if (e.key === "Escape") {
        closeMenus(); closeModal();
        $("ah-drawer-bg")?.classList.remove("open");
      }
    });
  }

  function boot() {
    refreshAll();
    bindEvents();
    addBuild("ah-log-I", `Khatu Android Hub IDE ready — Project: ${state.appName} (${state.pkg})`);
    addBuild("ah-log-S", "BUILD SUCCESSFUL in 0.8s (Gradle 8.7 · Kotlin 2.0 · API 35)");
    addLog("I", "IDE", `Initialized Khatu Android Hub (${Object.keys(state.files).length} files)`);
    addLog("I", "Emulator", `Connected to test device: ${state.device}`);
    termPrint("Welcome to Khatu Android Hub Terminal. Type 'help' for available commands.", "ah-log-S");
    setInterval(() => {
      const now = new Date();
      if ($("ah-emu-clock")) $("ah-emu-clock").textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    }, 30000);
  }

  window.KUAndroidHub = {
    getState: () => state,
    setState: (next) => { state = next; saveState(); refreshAll(); },
    save: saveState,
    refresh: refreshAll,
    openFile,
    runGradle: runGradleTask,
    addLog,
    addBuild,
    showToast,
    openModal,
    closeModal,
    makeZipBlob,
    buildFilesFromMeta,
    generateLayoutXml,
    setMobileView,
    runLinter,
    switchBottomTab,
    openAvdModal,
    openSdkModal,
    openHelpModal,
    openNewProjectModal,
    handleAction,
    syncEmuRestoreBtn
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
