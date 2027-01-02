/* KHATU UNIVERSAL — Whole-Website Layerbase PostgreSQL Cloud Sync (v3)
 * Standalone across ALL pages (/, /universe, /services, /software, /pro, /tools).
 * Automatically backs up & restores every user-data key (pins, history, notebooks,
 * notes, habits, todos, lab, software vault, pro vault, flagship presets, profile,
 * quiz, bug reports, golden box) to Layerbase PostgreSQL (/api/workspace).
 * Strictly NEVER syncs API keys, passwords, or auth/session tokens.
 */
(function () {
  "use strict";

  var SYNC_PREFIXES = [
    "ku_uni_pins_v1",
    "ku_services_favs_v1",
    "ku_services_recent_v1",
    "ku_svc_",
    "ku_pro_pins_v1",
    "ku_pro_receipts_v1",
    "ku_pro_used_utrs_v1",
    "ku_pro_single_tools_v1",
    "ku_pro_",
    "ku_software_vault_",
    "ku_software_",
    "ku_flagship_suite_",
    "ku_mobile_studio_",
    "ku_android_hub_",
    "ku_os_progress_",
    "ku_lab_notebook_pro_",
    "khatu_universal_lab_v1",
    "khatu_universal_plans_v1",
    "khatu_universal_profile_v1",
    "daily_notes",
    "ku_mini_tools_history_",
    "ku_mini_notes_",
    "ku_quiz_user_",
    "ku_quiz_leaderboard_v1",
    "ku_profile_custom_v1",
    "ku_profile_prefs_v1",
    "ku_activity_log_v1",
    "ku_golden_guard_entry_v1",
    "ku_career_",
    "ku_api_quota_v1",
    "ku_bug_reports_v1",
    "ku_recovery_requests_v1",
    "ku_search_brain_",
    "ku_agent_history_",
    "ku_store_local_subs_"
  ];

  var BLOCKED_KEYS = {
    "ku_agent_keys_v1": 1,
    "ku_api_base_url": 1,
    "ku_explicit_logout_v1": 1,
    "ku_welcome_email_sent_": 1
  };

  var _syncTimers = {};
  var _hydrating = false;

  function shouldSyncKey(k) {
    if (!k || typeof k !== "string") return false;
    if (BLOCKED_KEYS[k] || k.indexOf("ku_agent_keys") === 0 || k.indexOf("ku_welcome_email_sent_") === 0) return false;
    return SYNC_PREFIXES.some(function (p) { return k === p || k.indexOf(p) === 0; });
  }

  function readStoredProfile() {
    try {
      var raw = localStorage.getItem("khatu_universal_profile_v1");
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function isSignedIn() {
    try {
      if (localStorage.getItem("ku_explicit_logout_v1") === "1") return false;
      if (window.state && window.state.authMode === "google") return true;
      var p = readStoredProfile();
      return Boolean(p && p.email && p.authType !== "guest" && p.authType !== "skipped");
    } catch (_) { return false; }
  }

  function getAcct() {
    try {
      if (typeof window.getKuAccountKey === "function") {
        var ak = String(window.getKuAccountKey() || "").trim().toLowerCase();
        if (ak && ak !== "guest" && ak !== "skipped") return ak;
      }
      var p = readStoredProfile();
      if (p && p.email) return "g:" + String(p.email).trim().toLowerCase();
    } catch (_) {}
    return "guest";
  }

  function apiUrl(path) {
    if (typeof window.kuApiUrl === "function") return window.kuApiUrl(path);
    return "https://khatu-universal-new-website-launches.onrender.com" + path;
  }

  function setStatus(msg, ok) {
    var el = document.getElementById("ku-cloud-sync-status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = ok === true ? "#166534" : (ok === false ? "#b91c1c" : "#334155");
  }

  function queuePush(k, valStr) {
    if (_hydrating || !shouldSyncKey(k) || !isSignedIn()) return;
    var acct = getAcct();
    if (!acct || acct === "guest" || acct === "skipped") return;
    clearTimeout(_syncTimers[k]);
    _syncTimers[k] = setTimeout(function () {
      try {
        fetch(apiUrl("/api/workspace"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            accountKey: acct,
            dataKey: String(k),
            dataValue: String(valStr == null ? "" : valStr).slice(0, 260000)
          })
        }).catch(function () {});
      } catch (_) {}
    }, 450);
  }

  // Expose globally so every page shares the exact same Layerbase writer
  window.kuSyncWorkspaceKey = queuePush;
  if (typeof window.getKuAccountKey !== "function") window.getKuAccountKey = getAcct;

  // Transparently hook localStorage.setItem once so NO page/tool ever misses Layerbase sync
  if (typeof Storage !== "undefined" && !Storage.prototype.__kuLayerbaseWrapped) {
    var origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      origSetItem.call(this, k, v);
      try {
        if (this === window.localStorage && !_hydrating && shouldSyncKey(String(k))) {
          queuePush(String(k), String(v == null ? "" : v));
        }
      } catch (_) {}
    };
    Storage.prototype.__kuLayerbaseWrapped = true;
  }

  async function hydrateFromLayerbase(force) {
    if (!isSignedIn()) {
      setStatus("Cloud Sync: Sign in to back up and sync your data.", null);
      return;
    }
    var acct = getAcct();
    if (!acct || acct === "guest" || acct === "skipped") return;
    setStatus("Cloud Sync: Syncing your account data...", null);
    try {
      var res = await fetch(apiUrl("/api/workspace?key=" + encodeURIComponent(acct)), {
        method: "GET",
        credentials: "include",
        headers: { "Accept": "application/json" }
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      var json = await res.json();
      if (!json || !json.ok || !json.data) throw new Error("Bad response");
      var restored = 0;
      _hydrating = true;
      try {
        Object.keys(json.data).forEach(function (k) {
          var val = json.data[k];
          if (shouldSyncKey(k) && typeof val === "string" && val.length > 0) {
            if (force || !localStorage.getItem(k)) {
              try { localStorage.setItem(k, val); restored++; } catch (_) {}
            }
          }
        });
      } finally {
        _hydrating = false;
      }
      if (typeof window.kuSyncProProfile === "function") window.kuSyncProProfile();
      setStatus("Cloud Sync: Connected & synced (" + restored + " items).", true);
    } catch (_) {
      setStatus("Cloud Sync: Retrying connection automatically.", false);
    }
  }

  async function pushAllToLayerbase() {
    if (!isSignedIn()) {
      setStatus("Cloud Sync: Sign in first to back up your data.", false);
      return;
    }
    setStatus("Cloud Sync: Backing up all saved data...", null);
    var pushed = 0;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && shouldSyncKey(k)) {
          var v = localStorage.getItem(k);
          if (v) { queuePush(k, v); pushed++; }
        }
      }
      setStatus("Cloud Sync: Synced " + pushed + " items to your account.", true);
    } catch (_) {
      setStatus("Cloud Sync: Backup will retry on next action.", false);
    }
  }

  window.kuHydrateFromLayerbase = hydrateFromLayerbase;
  window.kuPushAllToLayerbase = pushAllToLayerbase;

  function boot() {
    var btn = document.getElementById("ku-cloud-sync-now");
    if (btn) {
      btn.addEventListener("click", function () {
        pushAllToLayerbase().then(function () { setTimeout(function () { hydrateFromLayerbase(true); }, 950); });
      });
    }
    setTimeout(function () { hydrateFromLayerbase(false); }, 850);
    document.querySelectorAll('[data-go="profile"]').forEach(function (el) {
      el.addEventListener("click", function () { setTimeout(function () { hydrateFromLayerbase(false); }, 250); });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
