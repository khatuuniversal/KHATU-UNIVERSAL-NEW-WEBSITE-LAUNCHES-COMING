/* KHATU UNIVERSAL — Complete Layerbase PostgreSQL Data Routes for Node.js Express (server.js)
 * Provides 100% schema & endpoint parity with app.py so EVERY piece of website data
 * persists directly inside Layerbase PostgreSQL (zero missing 404 routes).
 */
const crypto = require("crypto");

const ACCOUNT_KEY_RE = /^(g:|user:)?[a-z0-9._:@+-]{2,140}$/i;
const SLUG_RE = /^[a-z0-9][a-z0-9_-]{1,63}$/;
const DATA_KEY_RE = /^[a-zA-Z0-9._:-]{1,96}$/;
const SESSION_COOKIE = "ku_session";
const SESSION_TTL_SEC = 7 * 24 * 3600;
const GOOGLE_CLIENT_ID = String(
  process.env.GOOGLE_CLIENT_ID || "898918999674-56765ppo3jh2njtsmnav671tn8hd2br8.apps.googleusercontent.com"
).trim();
const SESSION_SECRET = crypto
  .createHash("sha256")
  .update(String(process.env.SESSION_SECRET || process.env.ADMIN_API_KEY || crypto.randomBytes(32).toString("hex")))
  .digest();
const COOKIE_SECURE = String(process.env.COOKIE_SECURE || "true").toLowerCase() !== "false";

function b64uEncode(buf) {
  return Buffer.from(buf).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function b64uDecode(str) {
  let s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return Buffer.from(s, "base64");
}
function signSession(payload) {
  const full = { ...payload, exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SEC };
  const raw = b64uEncode(JSON.stringify(full));
  const sig = b64uEncode(crypto.createHmac("sha256", SESSION_SECRET).update(raw).digest());
  return `${raw}.${sig}`;
}
function parseCookies(header) {
  const out = {};
  String(header || "")
    .split(";")
    .forEach((pair) => {
      const idx = pair.indexOf("=");
      if (idx > 0) out[pair.slice(0, idx).trim()] = decodeURIComponent(pair.slice(idx + 1).trim());
    });
  return out;
}
function verifySession(req) {
  try {
    const cookies = parseCookies(req.headers.cookie);
    let tok = cookies[SESSION_COOKIE] || "";
    if (!tok) {
      const auth = String(req.headers.authorization || "");
      if (auth.toLowerCase().startsWith("bearer ")) tok = auth.slice(7).trim();
    }
    if (!tok || !tok.includes(".") || tok.length > 4096) return null;
    const [raw, sig] = tok.split(".", 2);
    const expSig = b64uEncode(crypto.createHmac("sha256", SESSION_SECRET).update(raw).digest());
    if (sig.length !== expSig.length) return null;
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expSig))) return null;
    const data = JSON.parse(b64uDecode(raw).toString("utf8"));
    if (!data || Number(data.exp || 0) < Math.floor(Date.now() / 1000)) return null;
    const sub = String(data.sub || "").trim().toLowerCase();
    if (!ACCOUNT_KEY_RE.test(sub)) return null;
    return { ...data, sub };
  } catch {
    return null;
  }
}
function setSessionCookie(req, res, token) {
  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(String(req.headers.host || ""));
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    `Max-Age=${SESSION_TTL_SEC}`,
    "Path=/",
    "HttpOnly",
    COOKIE_SECURE && !isLocal ? "SameSite=None" : "SameSite=Lax",
  ];
  if (COOKIE_SECURE && !isLocal) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}
function clearSessionCookie(req, res) {
  const isLocal = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(String(req.headers.host || ""));
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE}=; Max-Age=0; Path=/; HttpOnly; ${COOKIE_SECURE && !isLocal ? "SameSite=None; Secure" : "SameSite=Lax"}`
  );
}
function requireSession(req, res, next) {
  const s = verifySession(req);
  if (!s) return res.status(401).json({ ok: false, error: "Authentication required. Please sign in with Google." });
  req.kuSession = s;
  next();
}
function safeHex(val, fallback) {
  const s = String(val || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : fallback;
}
function safeSlug(val, fallback = "app") {
  const s = String(val || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return s.length >= 2 ? s : fallback;
}
function escHtml(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
function isPrivateHost(hostname) {
  const h = String(hostname || "").toLowerCase();
  if (!h || h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^0\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  if (h === "::1" || h.startsWith("fc") || h.startsWith("fd") || h.startsWith("fe80")) return true;
  return false;
}

/* Lightweight multipart/form-data field parser (zero extra npm deps) for APK/AAB submissions */
function parseRawMultipart(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const ct = String(req.headers["content-type"] || "");
    const m = ct.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
    if (!m) return resolve({ fields: req.body || {}, file: null });
    const boundary = "--" + (m[1] || m[2]);
    const chunks = [];
    let total = 0;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("error", reject);
    req.on("end", () => {
      try {
        const buf = Buffer.concat(chunks);
        const raw = buf.toString("latin1");
        const parts = raw.split(boundary);
        const fields = {};
        let file = null;
        for (const part of parts) {
          if (!part || part === "--\r\n" || part === "--") continue;
          const sep = part.indexOf("\r\n\r\n");
          if (sep === -1) continue;
          const head = part.slice(0, sep);
          const bodyLatin = part.slice(sep + 4).replace(/\r\n$/, "");
          const nm = head.match(/name="([^"]+)"/i);
          if (!nm) continue;
          const fn = head.match(/filename="([^"]*)"/i);
          if (fn && fn[1]) {
            const fbuf = Buffer.from(bodyLatin, "latin1");
            file = {
              field: nm[1],
              filename: fn[1].slice(0, 140),
              size: fbuf.length,
              sha256: crypto.createHash("sha256").update(fbuf).digest("hex"),
            };
          } else {
            fields[nm[1]] = Buffer.from(bodyLatin, "latin1").toString("utf8");
          }
        }
        resolve({ fields, file });
      } catch (e) {
        reject(e);
      }
    });
  });
}

async function initExtendedSchema(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS store_apps (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      developer TEXT DEFAULT 'KHATU UNIVERSAL',
      package_name TEXT DEFAULT '',
      category TEXT DEFAULT 'Apps',
      short_desc TEXT DEFAULT '',
      description TEXT DEFAULT '',
      icon_url TEXT DEFAULT '',
      featured BOOLEAN DEFAULT FALSE,
      latest_version_name TEXT DEFAULT '1.0.0',
      latest_version_code INTEGER DEFAULT 1,
      download_count BIGINT DEFAULT 0,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS store_app_versions (
      id SERIAL PRIMARY KEY,
      app_slug TEXT NOT NULL REFERENCES store_apps(slug) ON DELETE CASCADE,
      version_name TEXT NOT NULL,
      version_code INTEGER NOT NULL,
      changelog TEXT DEFAULT '',
      filename TEXT NOT NULL,
      size_bytes BIGINT NOT NULL DEFAULT 0,
      sha256 TEXT DEFAULT '',
      apk_bytes BYTEA,
      external_url TEXT DEFAULT '',
      is_latest BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (app_slug, version_code)
    );
    CREATE TABLE IF NOT EXISTS store_reviews (
      id SERIAL PRIMARY KEY,
      app_slug TEXT NOT NULL REFERENCES store_apps(slug) ON DELETE CASCADE,
      account_key TEXT NOT NULL,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      comment TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      UNIQUE (app_slug, account_key)
    );
    CREATE TABLE IF NOT EXISTS store_download_logs (
      id SERIAL PRIMARY KEY,
      app_slug TEXT NOT NULL,
      version_code INTEGER NOT NULL DEFAULT 1,
      downloaded_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS github_repo_sync (
      repo_full_name TEXT PRIMARY KEY,
      default_branch TEXT DEFAULT 'main',
      is_private BOOLEAN DEFAULT FALSE,
      stars INTEGER DEFAULT 0,
      open_issues INTEGER DEFAULT 0,
      pushed_at TEXT DEFAULT '',
      latest_commit_sha TEXT DEFAULT '',
      latest_commit_msg TEXT DEFAULT '',
      releases_json TEXT DEFAULT '[]',
      files_json TEXT DEFAULT '[]',
      synced_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS store_submissions (
      submission_id TEXT PRIMARY KEY,
      app_name TEXT NOT NULL,
      slug TEXT NOT NULL,
      category TEXT DEFAULT 'Apps',
      description TEXT DEFAULT '',
      disclaimer_text TEXT DEFAULT '',
      disclaimer_accepted BOOLEAN DEFAULT FALSE,
      file_name TEXT DEFAULT '',
      file_type TEXT DEFAULT '',
      file_size INTEGER DEFAULT 0,
      file_sha256 TEXT DEFAULT '',
      logo_data TEXT DEFAULT '',
      banner_data TEXT DEFAULT '',
      agent1_status TEXT DEFAULT 'pending',
      agent1_notes TEXT DEFAULT '',
      agent2_status TEXT DEFAULT 'pending',
      agent2_notes TEXT DEFAULT '',
      status TEXT DEFAULT 'in_review',
      eta_text TEXT DEFAULT '1–2 hours in review',
      submitter_key TEXT DEFAULT 'anonymous',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS published_web_apps (
      slug TEXT PRIMARY KEY,
      app_name TEXT NOT NULL,
      tagline TEXT DEFAULT '',
      theme_color TEXT DEFAULT '#0284c7',
      accent_color TEXT DEFAULT '#0d9488',
      banner_style TEXT DEFAULT 'gradient',
      header_style TEXT DEFAULT 'hero',
      card_radius INTEGER DEFAULT 14,
      font_family TEXT DEFAULT 'Inter',
      layout_mode TEXT DEFAULT 'stack',
      logo_emoji TEXT DEFAULT 'rocket',
      greeting TEXT DEFAULT 'Welcome to our official app!',
      screens_json TEXT DEFAULT '["Home","About","Updates","Contact"]',
      features_json TEXT DEFAULT '[]',
      published_url TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS khatu_ids (
      khatu_id TEXT PRIMARY KEY,
      account_key TEXT DEFAULT 'guest',
      display_name TEXT DEFAULT 'Member',
      app_name TEXT DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      last_login_at TIMESTAMPTZ DEFAULT NOW()
    );
    ALTER TABLE khatu_ids ADD COLUMN IF NOT EXISTS app_name TEXT DEFAULT '';
  `);
}

function registerLayerbaseRoutes(app, deps) {
  const { pool, rateLimit, isAdmin, requireAdmin, isUnsafeInput, EMAIL_RE } = deps;

  async function logActivity(accountKey, action, detail) {
    try {
      await pool.query(
        "INSERT INTO activity_logs (account_key, action, detail) VALUES ($1, $2, $3)",
        [String(accountKey || "guest").slice(0, 140), String(action || "event").slice(0, 64), String(detail || "").slice(0, 400)]
      );
    } catch {}
  }

  /* ---- AUTH: Google Sign-In + Signed HttpOnly Session Cookie ---- */
  app.post("/api/auth/google", rateLimit("auth_google", 25, 60_000), async (req, res) => {
    try {
      const cred = String((req.body && (req.body.credential || req.body.idToken)) || "").trim();
      if (!cred || cred.length < 40) return res.status(400).json({ ok: false, error: "Missing Google credential." });
      const vr = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(cred)}`);
      if (!vr.ok) return res.status(401).json({ ok: false, error: "Invalid Google ID token." });
      const info = await vr.json();
      if (!info || info.aud !== GOOGLE_CLIENT_ID || !info.email) {
        return res.status(401).json({ ok: false, error: "Google token audience mismatch." });
      }
      if (String(info.email_verified || "").toLowerCase() !== "true") {
        return res.status(401).json({ ok: false, error: "Google email is not verified." });
      }
      const email = String(info.email).trim().toLowerCase().slice(0, 140);
      const name = String(info.name || email.split("@")[0]).trim().slice(0, 80);
      const picture = String(info.picture || "").startsWith("https://") ? String(info.picture).slice(0, 300) : "";
      const accountKey = email;

      await pool.query(
        `INSERT INTO users (account_key, email, display_name, role, updated_at)
         VALUES ($1, $2, $3, 'Visitor', NOW())
         ON CONFLICT (account_key) DO UPDATE SET
           email = EXCLUDED.email,
           display_name = COALESCE(NULLIF(users.display_name, ''), EXCLUDED.display_name),
           updated_at = NOW()`,
        [accountKey, email, name]
      );
      await logActivity(accountKey, "google_login", "Verified Google Sign-In saved to Layerbase");
      const token = signSession({ sub: accountKey, email, name, pic: picture });
      setSessionCookie(req, res, token);
      res.json({ ok: true, user: { accountKey, email, name, picture, role: "Visitor" } });
    } catch {
      res.status(500).json({ ok: false, error: "Auth verification error." });
    }
  });

  app.get("/api/auth/me", (req, res) => {
    const s = verifySession(req);
    if (!s) return res.json({ ok: true, authenticated: false, user: null });
    res.json({
      ok: true,
      authenticated: true,
      user: { accountKey: s.sub, email: s.email, name: s.name, picture: s.pic || "" },
    });
  });

  app.post("/api/auth/logout", (req, res) => {
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  /* ---- PROFILE & LAB PLAN ---- */
  app.get("/api/profile", requireSession, async (req, res) => {
    try {
      const k = req.kuSession.sub;
      const u = await pool.query("SELECT account_key, email, display_name, role, joined_at, updated_at FROM users WHERE account_key = $1", [k]);
      const p = await pool.query("SELECT free_tier, updated_at FROM lab_plans WHERE account_key = $1", [k]);
      res.json({
        ok: true,
        profile: u.rows[0] || { account_key: k, email: req.kuSession.email, display_name: req.kuSession.name, role: "Visitor" },
        freeTier: Boolean(p.rows[0] && p.rows[0].free_tier),
      });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/profile", requireSession, async (req, res) => {
    try {
      const b = req.body || {};
      const k = req.kuSession.sub;
      const email = String(b.email || req.kuSession.email || "").trim().toLowerCase().slice(0, 140);
      const name = String(b.displayName || b.name || req.kuSession.name || "User").trim().slice(0, 80);
      const role = String(b.role || "Visitor").trim().slice(0, 40);
      if (isUnsafeInput(name) || isUnsafeInput(role)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });
      await pool.query(
        `INSERT INTO users (account_key, email, display_name, role, updated_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (account_key) DO UPDATE SET
           email = EXCLUDED.email, display_name = EXCLUDED.display_name, role = EXCLUDED.role, updated_at = NOW()`,
        [k, email, name, role]
      );
      if (typeof b.freeTier === "boolean") {
        await pool.query(
          `INSERT INTO lab_plans (account_key, free_tier, updated_at)
           VALUES ($1, $2, NOW())
           ON CONFLICT (account_key) DO UPDATE SET free_tier = EXCLUDED.free_tier, updated_at = NOW()`,
          [k, b.freeTier]
        );
      }
      await logActivity(k, "profile_update", `Updated profile role=${role}`);
      res.json({ ok: true, accountKey: k });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  /* ---- UNIVERSAL WORKSPACE CLOUD SYNC (Golden Box, Notes, History, Quiz, Software Vault, Pins) ---- */
  app.get("/api/workspace", requireSession, async (req, res) => {
    try {
      const acct = req.kuSession.sub;
      const r = await pool.query("SELECT data_key, data_value FROM user_workspace WHERE account_key = $1", [acct]);
      const data = {};
      for (const row of r.rows) data[row.data_key] = row.data_value;
      res.json({ ok: true, accountKey: acct, data });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/workspace", requireSession, rateLimit("workspace_write", 180, 60_000), async (req, res) => {
    try {
      const b = req.body || {};
      const acct = req.kuSession.sub;
      const dataKey = String(b.dataKey || b.key || "").trim();
      const dataVal = String(b.dataValue == null ? "" : b.dataValue).slice(0, 260_000);
      if (!DATA_KEY_RE.test(dataKey)) return res.status(400).json({ ok: false, error: "Invalid dataKey." });
      if (dataKey === "ku_agent_keys_v1") return res.status(400).json({ ok: false, error: "API keys are never stored server-side." });
      await pool.query(
        `INSERT INTO user_workspace (account_key, data_key, data_value, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (account_key, data_key) DO UPDATE SET data_value = EXCLUDED.data_value, updated_at = NOW()`,
        [acct, dataKey, dataVal]
      );
      res.json({ ok: true, accountKey: acct, dataKey });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  /* ---- KHATU UNIVERSAL ID (For Mobile Android APK Login without Google Sign-In) ---- */
  const KU_ID_RE = /^KU-[A-Z0-9_]{4,18}$/;
  function normalizeKuId(raw) {
    let s = String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    if (!s) return "";
    if (!s.startsWith("KU-")) s = "KU-" + s.replace(/^KU[-_]?/, "");
    return s.slice(0, 21);
  }
  function randomKuId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "KU-";
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  app.get("/api/khatu-id/me", async (req, res) => {
    try {
      const acct = (req.kuSession && req.kuSession.sub) || String(req.query.accountKey || "").trim().slice(0, 140);
      if (!acct) return res.json({ ok: true, khatuId: "" });
      const r = await pool.query(
        "SELECT khatu_id, display_name, app_name, created_at FROM khatu_ids WHERE account_key = $1 ORDER BY created_at DESC LIMIT 1",
        [acct]
      );
      if (!r.rows.length) return res.json({ ok: true, khatuId: "" });
      const row = r.rows[0];
      res.json({ ok: true, khatuId: row.khatu_id, displayName: row.display_name, appName: row.app_name || "", createdAt: row.created_at });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/khatu-id/create", rateLimit("khatu_id_create", 25, 60_000), async (req, res) => {
    try {
      const b = req.body || {};
      const rawCustom = String(b.customId || b.khatuId || "").trim();
      const displayName = String(b.displayName || "Member").trim().slice(0, 60) || "Member";
      const appName = String(b.appName || "").trim().slice(0, 60);
      const acct = (req.kuSession && req.kuSession.sub) || String(b.accountKey || "guest").trim().slice(0, 140) || "guest";
      if (isUnsafeInput && (isUnsafeInput(rawCustom) || isUnsafeInput(displayName) || isUnsafeInput(appName))) {
        return res.status(400).json({ ok: false, error: "Invalid characters." });
      }
      let candidate = rawCustom ? normalizeKuId(rawCustom) : randomKuId();
      if (!KU_ID_RE.test(candidate)) {
        return res.status(400).json({ ok: false, error: "ID must be 4-18 letters, numbers or underscore (e.g. KU-RAHUL27)." });
      }
      if (!rawCustom) {
        for (let i = 0; i < 6; i++) {
          const chk = await pool.query("SELECT 1 FROM khatu_ids WHERE khatu_id = $1", [candidate]);
          if (!chk.rows.length) break;
          candidate = randomKuId();
        }
      } else {
        const existing = await pool.query("SELECT khatu_id, account_key FROM khatu_ids WHERE khatu_id = $1", [candidate]);
        if (existing.rows.length && existing.rows[0].account_key !== acct && acct !== "guest") {
          return res.status(409).json({ ok: false, error: "Ye KHATU UNIVERSAL ID pehle se li ja chuki hai. Kripya koi doosri ID try karein." });
        }
        if (existing.rows.length && acct === "guest") {
          return res.status(409).json({ ok: false, error: "Ye KHATU UNIVERSAL ID pehle se exist karti hai. Kripya doosri ID chunein." });
        }
      }
      await pool.query(
        `INSERT INTO khatu_ids (khatu_id, account_key, display_name, app_name, created_at, last_login_at)
         VALUES ($1, $2, $3, $4, NOW(), NOW())
         ON CONFLICT (khatu_id) DO UPDATE SET display_name = EXCLUDED.display_name, app_name = EXCLUDED.app_name, last_login_at = NOW()`,
        [candidate, acct, displayName, appName]
      );
      await logActivity(acct, "khatu_id_created", candidate + (appName ? `:${appName}` : ""));
      res.json({ ok: true, khatuId: candidate, displayName, appName, synced: "layerbase" });
    } catch {
      res.status(500).json({ ok: false, error: "Could not save KHATU UNIVERSAL ID." });
    }
  });

  app.get("/api/khatu-id/verify", rateLimit("khatu_id_verify", 45, 60_000), async (req, res) => {
    try {
      const id = normalizeKuId(req.query.id || req.query.khatuId || "");
      if (!KU_ID_RE.test(id)) {
        return res.status(400).json({ ok: false, valid: false, error: "Valid KHATU UNIVERSAL ID enter karein (e.g. KU-XXXXXX)." });
      }
      const r = await pool.query(
        "UPDATE khatu_ids SET last_login_at = NOW() WHERE khatu_id = $1 RETURNING khatu_id, display_name, app_name, created_at",
        [id]
      );
      if (!r.rows.length) {
        return res.json({
          ok: true,
          valid: false,
          error: "Ye KHATU UNIVERSAL ID nahi mili. Pehle browser mein khatuuniversal.in ke Profile se apni ID banayein."
        });
      }
      const row = r.rows[0];
      res.json({ ok: true, valid: true, khatuId: row.khatu_id, displayName: row.display_name, appName: row.app_name || "", createdAt: row.created_at });
    } catch {
      res.status(500).json({ ok: false, valid: false, error: "Verification server busy. Kripya thodi der baad try karein." });
    }
  });

  /* ---- STUDY LAB EXPERIMENTS ---- */
  app.get("/api/experiments", requireSession, async (req, res) => {
    try {
      const r = await pool.query(
        "SELECT id, equation, rx_type, items_json, created_at FROM lab_experiments WHERE account_key = $1 ORDER BY created_at DESC LIMIT 100",
        [req.kuSession.sub]
      );
      res.json({ ok: true, experiments: r.rows });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/experiments", requireSession, rateLimit("exp_write", 40, 60_000), async (req, res) => {
    try {
      const b = req.body || {};
      const eq = String(b.equation || "").trim().slice(0, 300);
      const rx = String(b.rxType || b.rx_type || "Reaction").trim().slice(0, 80);
      const itemsJson = typeof b.items === "string" ? b.items.slice(0, 4000) : JSON.stringify(b.items || []).slice(0, 4000);
      if (!eq) return res.status(400).json({ ok: false, error: "Missing equation." });
      const r = await pool.query(
        "INSERT INTO lab_experiments (account_key, equation, rx_type, items_json) VALUES ($1, $2, $3, $4) RETURNING id, created_at",
        [req.kuSession.sub, eq, rx, itemsJson]
      );
      res.json({ ok: true, id: r.rows[0].id, created_at: r.rows[0].created_at });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  /* ---- AI CODING AGENT BUILDS ---- */
  app.get("/api/agent-builds", requireSession, async (req, res) => {
    try {
      const r = await pool.query(
        "SELECT id, title, prompt, model, code_html, created_at FROM agent_builds WHERE account_key = $1 ORDER BY created_at DESC LIMIT 50",
        [req.kuSession.sub]
      );
      res.json({ ok: true, builds: r.rows });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/agent-builds", requireSession, rateLimit("build_write", 30, 60_000), async (req, res) => {
    try {
      const b = req.body || {};
      const title = String(b.title || "Untitled Build").trim().slice(0, 120);
      const prompt = String(b.prompt || "").trim().slice(0, 2000);
      const model = String(b.model || "builtin").trim().slice(0, 40);
      const codeHtml = String(b.codeHtml || b.code_html || "").slice(0, 180_000);
      if (!codeHtml) return res.status(400).json({ ok: false, error: "Empty build code." });
      const r = await pool.query(
        "INSERT INTO agent_builds (account_key, title, prompt, model, code_html) VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at",
        [req.kuSession.sub, title, prompt, model, codeHtml]
      );
      res.json({ ok: true, id: r.rows[0].id, created_at: r.rows[0].created_at });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.delete("/api/agent-builds/:id", requireSession, async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ ok: false, error: "Invalid build ID." });
      await pool.query("DELETE FROM agent_builds WHERE id = $1 AND account_key = $2", [id, req.kuSession.sub]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  /* ---- KHATU STORE (Apps, Downloads, Reviews, Submissions) ---- */
  app.get("/api/store/apps", async (req, res) => {
    try {
      const cat = String(req.query.category || "").trim();
      const q = String(req.query.q || "").trim().toLowerCase();
      const params = [];
      let where = "WHERE 1=1";
      if (cat && cat.toLowerCase() !== "all" && cat.toLowerCase() !== "discover") {
        params.push(cat);
        where += ` AND LOWER(a.category) = LOWER($${params.length})`;
      }
      if (q) {
        params.push(`%${q}%`);
        where += ` AND (LOWER(a.name) LIKE $${params.length} OR LOWER(a.short_desc) LIKE $${params.length})`;
      }
      const r = await pool.query(
        `SELECT a.slug, a.name, a.developer, a.package_name, a.category, a.short_desc, a.description, a.icon_url,
                a.featured, a.latest_version_name, a.latest_version_code, a.download_count, a.updated_at,
                COALESCE(ROUND(AVG(rv.rating)::numeric, 1), 0) AS avg_rating,
                COUNT(rv.id)::int AS review_count
         FROM store_apps a
         LEFT JOIN store_reviews rv ON rv.app_slug = a.slug
         ${where}
         GROUP BY a.slug
         ORDER BY a.featured DESC, a.download_count DESC, a.updated_at DESC
         LIMIT 100`,
        params
      );
      res.json({ ok: true, apps: r.rows, storage: "layerbase-postgresql" });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.get("/api/store/apps/:slug", async (req, res) => {
    try {
      const slug = safeSlug(req.params.slug, "");
      if (!slug) return res.status(400).json({ ok: false, error: "Invalid slug." });
      const appRow = await pool.query("SELECT * FROM store_apps WHERE slug = $1", [slug]);
      if (!appRow.rows.length) return res.status(404).json({ ok: false, error: "App not found." });
      const vers = await pool.query(
        "SELECT id, version_name, version_code, changelog, filename, size_bytes, sha256, external_url, is_latest, created_at FROM store_app_versions WHERE app_slug = $1 ORDER BY version_code DESC",
        [slug]
      );
      const revs = await pool.query(
        "SELECT id, author_name, rating, comment, created_at FROM store_reviews WHERE app_slug = $1 ORDER BY created_at DESC LIMIT 60",
        [slug]
      );
      res.json({ ok: true, app: appRow.rows[0], versions: vers.rows, reviews: revs.rows });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.get("/api/store/apps/:slug/download", async (req, res) => {
    try {
      const slug = safeSlug(req.params.slug, "");
      if (!slug) return res.status(400).json({ ok: false, error: "Invalid slug." });
      const v = await pool.query(
        "SELECT version_code, filename, apk_bytes, external_url FROM store_app_versions WHERE app_slug = $1 AND is_latest = TRUE ORDER BY version_code DESC LIMIT 1",
        [slug]
      );
      if (!v.rows.length) return res.status(404).json({ ok: false, error: "Release not found." });
      await pool.query("UPDATE store_apps SET download_count = download_count + 1, updated_at = NOW() WHERE slug = $1", [slug]);
      await pool.query("INSERT INTO store_download_logs (app_slug, version_code) VALUES ($1, $2)", [slug, v.rows[0].version_code || 1]);
      if (v.rows[0].apk_bytes) {
        const fname = String(v.rows[0].filename || `${slug}.apk`).replace(/[^a-zA-Z0-9._-]/g, "_");
        res.setHeader("Content-Type", "application/vnd.android.package-archive");
        res.setHeader("Content-Disposition", `attachment; filename="${fname}"`);
        return res.send(v.rows[0].apk_bytes);
      }
      if (v.rows[0].external_url && /^https:\/\//i.test(v.rows[0].external_url)) {
        return res.redirect(302, v.rows[0].external_url);
      }
      res.status(404).json({ ok: false, error: "No downloadable file attached." });
    } catch {
      res.status(500).json({ ok: false, error: "Download error." });
    }
  });

  app.get("/api/store/apps/:slug/reviews", async (req, res) => {
    try {
      const slug = safeSlug(req.params.slug, "");
      const r = await pool.query(
        "SELECT id, author_name, rating, comment, created_at FROM store_reviews WHERE app_slug = $1 ORDER BY created_at DESC LIMIT 60",
        [slug]
      );
      res.json({ ok: true, reviews: r.rows });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/store/apps/:slug/reviews", requireSession, rateLimit("review_write", 10, 600_000), async (req, res) => {
    try {
      const slug = safeSlug(req.params.slug, "");
      const b = req.body || {};
      const rating = Math.min(5, Math.max(1, parseInt(b.rating, 10) || 5));
      const comment = String(b.comment || "").trim().slice(0, 600);
      const author = String(req.kuSession.name || b.authorName || "User").trim().slice(0, 60);
      if (isUnsafeInput(comment) || isUnsafeInput(author)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });
      await pool.query(
        `INSERT INTO store_reviews (app_slug, account_key, author_name, rating, comment, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         ON CONFLICT (app_slug, account_key) DO UPDATE SET
           author_name = EXCLUDED.author_name, rating = EXCLUDED.rating, comment = EXCLUDED.comment, updated_at = NOW()`,
        [slug, req.kuSession.sub, author, rating, comment]
      );
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.delete("/api/store/apps/:slug/reviews", requireSession, async (req, res) => {
    try {
      const slug = safeSlug(req.params.slug, "");
      await pool.query("DELETE FROM store_reviews WHERE app_slug = $1 AND account_key = $2", [slug, req.kuSession.sub]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/store/apps", requireAdmin, async (req, res) => {
    try {
      const b = req.body || {};
      const slug = safeSlug(b.slug || b.name, "");
      if (!slug) return res.status(400).json({ ok: false, error: "Invalid slug." });
      await pool.query(
        `INSERT INTO store_apps (slug, name, developer, category, short_desc, description, featured, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name, developer = EXCLUDED.developer, category = EXCLUDED.category,
           short_desc = EXCLUDED.short_desc, description = EXCLUDED.description, updated_at = NOW()`,
        [slug, String(b.name || slug).slice(0, 80), String(b.developer || "KHATU UNIVERSAL").slice(0, 80), String(b.category || "Apps").slice(0, 40), String(b.shortDesc || "").slice(0, 200), String(b.description || "").slice(0, 2000), Boolean(b.featured)]
      );
      res.json({ ok: true, slug });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.delete("/api/store/apps/:slug", requireAdmin, async (req, res) => {
    try {
      await pool.query("DELETE FROM store_apps WHERE slug = $1", [safeSlug(req.params.slug, "")]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  /* ---- KHATU STORE EASY SUBMISSIONS (APK / AAB 2-Stage AI Review) ---- */
  app.get("/api/store/submissions", async (req, res) => {
    try {
      const subId = String(req.query.id || "").trim();
      const r = subId
        ? await pool.query(
            "SELECT submission_id, app_name, slug, category, description, file_name, file_type, file_size, file_sha256, agent1_status, agent1_notes, agent2_status, agent2_notes, status, eta_text, created_at, updated_at FROM store_submissions WHERE submission_id = $1 LIMIT 1",
            [subId]
          )
        : await pool.query(
            "SELECT submission_id, app_name, slug, category, description, file_name, file_type, file_size, file_sha256, agent1_status, agent1_notes, agent2_status, agent2_notes, status, eta_text, created_at, updated_at FROM store_submissions ORDER BY created_at DESC LIMIT 30"
          );
      res.json({ ok: true, submissions: r.rows, storage: "layerbase-postgresql" });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/store/submissions", rateLimit("store_sub", 8, 600_000), async (req, res) => {
    try {
      const ct = String(req.headers["content-type"] || "");
      const { fields, file } = ct.includes("multipart/form-data")
        ? await parseRawMultipart(req)
        : { fields: req.body || {}, file: null };
      const appName = String(fields.app_name || fields.appName || "").trim().slice(0, 80);
      if (!appName || isUnsafeInput(appName)) return res.status(400).json({ ok: false, error: "Valid app name is required." });
      const slug = safeSlug(appName, "khatu-app");
      const category = String(fields.category || "Apps").trim().slice(0, 40);
      const description = String(fields.description || "").trim().slice(0, 1200);
      const disclaimerText = String(fields.disclaimer_text || fields.disclaimer || "").trim().slice(0, 800);
      const accepted = String(fields.disclaimer_accepted || "true").toLowerCase() !== "false";
      const fileName = String((file && file.filename) || fields.file_name || "").trim().slice(0, 140);
      const fileExt = fileName.toLowerCase().endsWith(".aab") ? "aab" : (fileName.toLowerCase().endsWith(".apk") ? "apk" : "package");
      const fileSize = (file && file.size) || Number(fields.file_size || 0) || 0;
      const sha256 = (file && file.sha256) || String(fields.file_sha256 || "").slice(0, 64);
      const logoData = String(fields.logo_data || "").slice(0, 65000);
      const bannerData = String(fields.banner_data || "").slice(0, 95000);
      const sess = verifySession(req);
      const submitter = sess ? sess.sub : String(fields.submitter_key || "guest").slice(0, 100);
      const subId = "SUB-" + crypto.randomBytes(4).toString("hex").toUpperCase();

      await pool.query(
        `INSERT INTO store_submissions (
           submission_id, app_name, slug, category, description, disclaimer_text, disclaimer_accepted,
           file_name, file_type, file_size, file_sha256, logo_data, banner_data,
           agent1_status, agent1_notes, agent2_status, agent2_notes, status, eta_text, submitter_key
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'checking','AI Agent 1 queued: manifest & runtime scan','pending','Waiting for Stage 1 pass','in_review','1–2 hours in review',$14)`,
        [subId, appName, slug, category, description, disclaimerText, accepted, fileName, fileExt, fileSize, sha256, logoData, bannerData, submitter]
      );
      await logActivity(submitter, "store_submission", `${subId} ${appName} (${fileExt})`);
      res.json({
        ok: true,
        submission_id: subId,
        slug,
        status: "in_review",
        eta_text: "1–2 hours in review",
        storage: "layerbase-postgresql",
      });
    } catch {
      res.status(500).json({ ok: false, error: "Could not save app submission." });
    }
  });

  /* ---- PUBLISHED MOBILE WEB APPS (Mobile Studio -> Live /apps/:slug) ---- */
  app.get("/api/web-apps", async (req, res) => {
    try {
      const r = await pool.query(
        "SELECT slug, app_name, tagline, theme_color, accent_color, layout_mode, published_url, updated_at FROM published_web_apps ORDER BY updated_at DESC LIMIT 60"
      );
      res.json({ ok: true, apps: r.rows, storage: "layerbase-postgresql" });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.get("/api/web-apps/:slug", async (req, res) => {
    try {
      const slug = safeSlug(req.params.slug, "");
      const r = await pool.query("SELECT * FROM published_web_apps WHERE slug = $1 LIMIT 1", [slug]);
      if (!r.rows.length) return res.status(404).json({ ok: false, error: "App not found." });
      res.json({ ok: true, app: r.rows[0] });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.post("/api/web-apps", rateLimit("webapp_pub", 15, 600_000), async (req, res) => {
    try {
      const b = req.body || {};
      const slug = safeSlug(b.slug || b.app_name || b.appName, "");
      const appName = String(b.app_name || b.appName || "").trim().slice(0, 80);
      if (!slug || !appName || isUnsafeInput(appName)) return res.status(400).json({ ok: false, error: "Valid app name & slug required." });
      const tagline = String(b.tagline || "").trim().slice(0, 180);
      const theme = safeHex(b.theme_color || b.themeColor, "#0284c7");
      const accent = safeHex(b.accent_color || b.accentColor, "#0d9488");
      const greeting = String(b.greeting || "Welcome to our official app!").trim().slice(0, 240);
      const screensJson = JSON.stringify(Array.isArray(b.screens) ? b.screens.slice(0, 10) : ["Home", "About", "Updates", "Contact"]);
      const featuresJson = JSON.stringify(Array.isArray(b.features) ? b.features.slice(0, 12) : []);
      const publishedUrl = `/apps/${slug}`;

      await pool.query(
        `INSERT INTO published_web_apps (slug, app_name, tagline, theme_color, accent_color, greeting, screens_json, features_json, published_url, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
         ON CONFLICT (slug) DO UPDATE SET
           app_name = EXCLUDED.app_name, tagline = EXCLUDED.tagline, theme_color = EXCLUDED.theme_color,
           accent_color = EXCLUDED.accent_color, greeting = EXCLUDED.greeting,
           screens_json = EXCLUDED.screens_json, features_json = EXCLUDED.features_json, updated_at = NOW()`,
        [slug, appName, tagline, theme, accent, greeting, screensJson, featuresJson, publishedUrl]
      );
      await logActivity("mobile-studio", "publish_web_app", publishedUrl);
      res.json({ ok: true, slug, published_url: publishedUrl, storage: "layerbase-postgresql" });
    } catch {
      res.status(500).json({ ok: false, error: "Database error." });
    }
  });

  app.get("/apps/:slug", async (req, res) => {
    try {
      const slug = safeSlug(req.params.slug, "");
      const r = await pool.query("SELECT * FROM published_web_apps WHERE slug = $1 LIMIT 1", [slug]);
      if (!r.rows.length) return res.status(404).send("<h1>App not found</h1>");
      const a = r.rows[0];
      const screens = (() => { try { return JSON.parse(a.screens_json || "[]"); } catch { return ["Home"]; } })();
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(a.app_name)}</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#f8fafc;color:#0f172a}.hdr{background:linear-gradient(135deg,${escHtml(a.theme_color)},${escHtml(a.accent_color)});color:#fff;padding:36px 20px;text-align:center}.wrap{max-width:720px;margin:-20px auto 40px;background:#fff;border-radius:18px;padding:24px;box-shadow:0 12px 32px rgba(15,23,42,.08)}.tabs{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}.tab{padding:8px 14px;border-radius:999px;background:#f1f5f9;font-weight:700;font-size:.85rem}</style></head><body><div class="hdr"><h1>${escHtml(a.app_name)}</h1><p>${escHtml(a.tagline)}</p></div><div class="wrap"><p>${escHtml(a.greeting)}</p><div class="tabs">${screens.map((s) => `<span class="tab">${escHtml(s)}</span>`).join("")}</div><p style="font-size:.8rem;color:#64748b">Powered by KHATU UNIVERSAL · Made in India</p></div></body></html>`);
    } catch {
      res.status(500).send("Server error");
    }
  });

  /* ---- LIVE SITE DOCTOR AUDITOR (SSRF-safe real HTTP header & meta check with fallbacks) ---- */
  app.post("/api/site-audit", rateLimit("site_audit", 40, 60_000), async (req, res) => {
    try {
      let rawUrl = String((req.body && req.body.url) || "")
        .replace(/[\u200B-\u200D\uFEFF]/g, "")
        .replace(/^["'\s]+|["'\s]+$/g, "");
      if (!rawUrl) return res.status(400).json({ ok: false, error: "Please enter a valid domain or URL." });
      if (!/^https?:\/\//i.test(rawUrl)) rawUrl = "https://" + rawUrl;
      let parsed;
      try { parsed = new URL(rawUrl); } catch { return res.status(400).json({ ok: false, error: "Invalid URL format." }); }
      if (!["http:", "https:"].includes(parsed.protocol) || isPrivateHost(parsed.hostname) || !parsed.hostname.includes(".")) {
        return res.status(400).json({ ok: false, error: "Only public HTTP/HTTPS domains can be audited." });
      }

      const bareHost = parsed.hostname.replace(/^www\./i, "");
      const pathAndQuery = (parsed.pathname || "/") + (parsed.search || "");
      const candidates = [parsed.toString()];
      if (!parsed.hostname.toLowerCase().startsWith("www.")) candidates.push(`https://www.${bareHost}${pathAndQuery}`);
      candidates.push(`http://${bareHost}${pathAndQuery}`);
      if (!parsed.hostname.toLowerCase().startsWith("www.")) candidates.push(`http://www.${bareHost}${pathAndQuery}`);
      const uniqueUrls = Array.from(new Set(candidates));

      let resp = null;
      let finalUrl = parsed.toString();
      let ms = 0;
      let lastErr = null;
      for (const candidate of uniqueUrls) {
        const t0 = Date.now();
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5500);
        try {
          const r = await fetch(candidate, {
            signal: ctrl.signal,
            redirect: "follow",
            headers: {
              "User-Agent": "Mozilla/5.0 (compatible; KhatuSiteDoctor/3.0; +https://www.khatuuniversal.in)",
              "Accept": "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
              "Accept-Language": "en-US,en;q=0.9",
            },
          });
          ms = Date.now() - t0;
          resp = r;
          finalUrl = r.url || candidate;
          break;
        } catch (err) {
          lastErr = err;
          const causeCode = (err && err.cause && err.cause.code) || (err && err.code) || "";
          if (causeCode === "ENOTFOUND" || causeCode === "EAI_AGAIN") {
            if (candidate.includes("://www.")) break;
          }
        } finally {
          clearTimeout(timer);
        }
      }
      if (!resp) {
        const causeCode = (lastErr && lastErr.cause && lastErr.cause.code) || (lastErr && lastErr.code) || "";
        const errMsg = (causeCode === "ENOTFOUND" || causeCode === "EAI_AGAIN")
          ? `Domain "${bareHost}" was not found. Check spelling and try again.`
          : `Could not reach "${bareHost}" right now (${String((lastErr && lastErr.name) || "network error")}).`;
        return res.status(502).json({ ok: false, error: errMsg });
      }

      const html = (await resp.text()).slice(0, 260_000);
      const getAttr = (tagName, attrVal) => {
        const re1 = new RegExp(`<meta[^>]+${tagName}\\s*=\\s*["']${attrVal}["'][^>]+content\\s*=\\s*["']([^"']*)["']`, "i");
        const re2 = new RegExp(`<meta[^>]+content\\s*=\\s*["']([^"']*)["'][^>]+${tagName}\\s*=\\s*["']${attrVal}["']`, "i");
        const m = html.match(re1) || html.match(re2);
        return m ? m[1].trim().slice(0, 240) : "";
      };
      const titleM = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title = titleM ? titleM[1].replace(/\s+/g, " ").trim().slice(0, 160) : "";
      const desc = getAttr("name", "description");
      const ogTitle = getAttr("property", "og:title");
      const ogImage = getAttr("property", "og:image");
      const twitterCard = getAttr("name", "twitter:card");
      const canonical = /<link[^>]+rel\s*=\s*["']canonical["']/i.test(html);
      const viewport = /<meta[^>]+name\s*=\s*["']viewport["']/i.test(html);
      const hasH1 = /<h1[\s>]/i.test(html);
      const hasLang = /<html[^>]+lang\s*=\s*["'][a-z-]+["']/i.test(html);
      const hasFavicon = /<link[^>]+rel\s*=\s*["'][^"']*icon[^"']*["']/i.test(html);
      const jsonLdCount = (html.match(/type\s*=\s*["']application\/ld\+json["']/gi) || []).length;
      const hasFaqSchema = /FAQPage/i.test(html);
      const h = resp.headers;
      const isHttps = String(finalUrl).toLowerCase().startsWith("https://");
      const sec = {
        https: isHttps,
        hsts: Boolean(h.get("strict-transport-security")),
        csp: Boolean(h.get("content-security-policy")),
        nosniff: String(h.get("x-content-type-options") || "").toLowerCase().includes("nosniff"),
        xfo: Boolean(h.get("x-frame-options")),
        referrer: Boolean(h.get("referrer-policy")),
      };

      const seoScore =
        (title ? 22 : 0) +
        (desc ? 22 : 0) +
        (ogTitle ? 14 : 0) +
        (ogImage ? 14 : 0) +
        (canonical ? 14 : 0) +
        (hasH1 ? 7 : 0) +
        (twitterCard ? 7 : 0);
      const aeoScore = (jsonLdCount > 0 ? 55 : 0) + (hasFaqSchema ? 25 : 0) + (desc ? 20 : 0);
      const mobileScore = (viewport ? 75 : 20) + (hasLang ? 15 : 0) + (hasFavicon ? 10 : 0);
      const perfScore = ms < 600 ? 96 : ms < 1400 ? 84 : ms < 2800 ? 68 : 48;
      const secCount = Object.values(sec).filter(Boolean).length;
      const secScore = Math.round((secCount / 6) * 100);

      const checks = [
        { label: "Page Title", ok: Boolean(title), val: title ? title.slice(0, 60) : "Missing <title>" },
        { label: "Meta Description", ok: Boolean(desc), val: desc ? desc.slice(0, 72) : "Missing meta description" },
        { label: "Open Graph Title", ok: Boolean(ogTitle), val: ogTitle ? "Present" : "Missing og:title" },
        { label: "Open Graph Image", ok: Boolean(ogImage), val: ogImage ? "Present" : "Missing og:image" },
        { label: "Canonical URL", ok: canonical, val: canonical ? "Configured" : "Missing rel=canonical" },
        { label: "Mobile Viewport", ok: viewport, val: viewport ? "Responsive" : "Missing viewport meta" },
        { label: "Main H1 Heading", ok: hasH1, val: hasH1 ? "Found" : "Missing <h1>" },
        { label: "JSON-LD Schema (AEO)", ok: jsonLdCount > 0, val: jsonLdCount > 0 ? `${jsonLdCount} block(s)` : "Missing JSON-LD" },
        { label: "FAQ Schema", ok: hasFaqSchema, val: hasFaqSchema ? "Present" : "Missing FAQPage" },
        { label: "HTTPS Encryption", ok: sec.https, val: sec.https ? "Secure" : "Not HTTPS" },
        { label: "HSTS Header", ok: sec.hsts, val: sec.hsts ? "Enabled" : "Missing" },
        { label: "CSP / X-Frame / nosniff", ok: sec.csp || sec.nosniff, val: `CSP:${sec.csp ? "✓" : "×"} XFO:${sec.xfo ? "✓" : "×"} nosniff:${sec.nosniff ? "✓" : "×"}` },
      ];

      res.json({
        ok: true,
        url: finalUrl,
        status: resp.status,
        responseMs: ms,
        scores: {
          overall: Math.round((seoScore + aeoScore + mobileScore + perfScore + secScore) / 5),
          seo: Math.min(100, seoScore),
          aeo: Math.min(100, aeoScore),
          mobile: Math.min(100, mobileScore),
          performance: perfScore,
          security: secScore,
        },
        details: { title, desc, ogTitle: Boolean(ogTitle), ogImage: Boolean(ogImage), canonical, viewport, hasH1, hasLang, hasFavicon, twitterCard: Boolean(twitterCard), jsonLdCount, hasFaqSchema, sec },
        checks,
      });
    } catch {
      res.status(502).json({ ok: false, error: "Could not reach that URL right now. Check the domain and try again." });
    }
  });

  /* ---- LIGHTWEIGHT /api/search FALLBACK (Wikipedia summary) ---- */
  app.get("/api/search", rateLimit("api_search", 30, 60_000), async (req, res) => {
    const q = String(req.query.q || "").trim().slice(0, 120);
    if (!q) return res.json({ ok: true, results: [] });
    try {
      const r = await fetch(`https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=6&format=json`);
      const d = await r.json();
      const titles = d[1] || [], descs = d[2] || [], urls = d[3] || [];
      const results = titles.map((t, i) => ({ title: t, snippet: descs[i] || "", url: urls[i] || "" }));
      res.json({ ok: true, query: q, results });
    } catch {
      res.json({ ok: true, query: q, results: [] });
    }
  });

  /* ---- GITHUB SYNC STATUS (Read-only from Layerbase) ---- */
  app.get("/api/github/status", async (req, res) => {
    try {
      const r = await pool.query("SELECT repo_full_name, default_branch, stars, pushed_at, latest_commit_sha, synced_at FROM github_repo_sync ORDER BY synced_at DESC LIMIT 1");
      res.json({ ok: true, connected: Boolean(r.rows.length), repo: r.rows[0] || null });
    } catch {
      res.json({ ok: true, connected: false, repo: null });
    }
  });
}

module.exports = { registerLayerbaseRoutes, initExtendedSchema };
