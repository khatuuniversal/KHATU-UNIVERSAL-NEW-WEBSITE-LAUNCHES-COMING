require("dotenv").config();
const path = require("path");
const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "2mb" }));
const ALLOWED_ORIGINS = [
  "https://khatuuniversal.in",
  "https://www.khatuuniversal.in",
  "http://localhost:3000",
  "http://localhost:5173"
];
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  const origin = String(req.headers.origin || "");
  if (ALLOWED_ORIGINS.includes(origin) || /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});

if (!process.env.DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is missing. Copy .env.example to .env and add your Layerbase URL.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 15000,
  connectionTimeoutMillis: 8000,
});

function isUnsafeInput(raw) {
  const s = String(raw || "");
  return /(<\s*\/?\s*(script|iframe|object|embed)\b|javascript\s*:)/i.test(s);
}

async function initSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      account_key TEXT PRIMARY KEY,
      email TEXT,
      display_name TEXT,
      role TEXT DEFAULT 'Visitor',
      joined_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS lab_plans (
      account_key TEXT PRIMARY KEY,
      free_tier BOOLEAN DEFAULT FALSE,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS lab_experiments (
      id SERIAL PRIMARY KEY,
      account_key TEXT NOT NULL,
      equation TEXT NOT NULL,
      rx_type TEXT,
      items_json TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS support_tickets (
      ticket_id TEXT PRIMARY KEY,
      name TEXT,
      email TEXT,
      topic TEXT,
      message TEXT,
      status TEXT DEFAULT 'Received',
      note TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS agent_builds (
      id SERIAL PRIMARY KEY,
      account_key TEXT NOT NULL,
      title TEXT NOT NULL,
      prompt TEXT,
      model TEXT DEFAULT 'builtin',
      code_html TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS user_workspace (
      account_key TEXT NOT NULL,
      data_key TEXT NOT NULL,
      data_value TEXT,
      updated_at TIMESTAMPTZ DEFAULT NOW(),
      PRIMARY KEY (account_key, data_key)
    );
    CREATE TABLE IF NOT EXISTS activity_logs (
      id SERIAL PRIMARY KEY,
      account_key TEXT,
      action TEXT NOT NULL,
      detail TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS email_logs (
      id SERIAL PRIMARY KEY,
      event_type TEXT NOT NULL,
      to_email TEXT,
      display_name TEXT,
      status TEXT DEFAULT 'logged',
      detail TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    );
  `);

  console.log("Layerbase 5GB PostgreSQL schema ready (users, lab_plans, lab_experiments, support_tickets, agent_builds, user_workspace, activity_logs, email_logs).");
}

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "layerbase-5gb-connected" });
  } catch (err) {
    res.status(500).json({ ok: false, error: "Database connection failed." });
  }
});

/* Support Tickets -> Layerbase PostgreSQL */
app.get("/api/tickets", async (req, res) => {
  try {
    const id = String(req.query.id || "").trim().toUpperCase().replace(/^#/, "").slice(0, 20);
    if (!id) return res.status(400).json({ ok: false, error: "Ticket ID required." });
    const r = await pool.query(
      "SELECT ticket_id AS id, name, topic, message AS msg, status, note, created_at FROM support_tickets WHERE UPPER(ticket_id) = $1 LIMIT 1",
      [id]
    );
    if (!r.rows.length) return res.status(404).json({ ok: false, error: "Ticket not found." });
    res.json({ ok: true, ticket: r.rows[0] });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.post("/api/tickets", async (req, res) => {
  try {
    const b = req.body || {};
    const id = String(b.id || "").trim().toUpperCase().slice(0, 20);
    const name = String(b.name || "").trim().slice(0, 80);
    const email = String(b.email || "").trim().slice(0, 120);
    const topic = String(b.topic || "Support").trim().slice(0, 80);
    const msg = String(b.msg || "").trim().slice(0, 2000);
    const status = String(b.status || "Received").trim().slice(0, 40);
    const note = String(b.note || "").trim().slice(0, 300);
    if (!id || !name || !msg) return res.status(400).json({ ok: false, error: "Missing required fields." });
    if (isUnsafeInput(name) || isUnsafeInput(msg)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });

    await pool.query(
      `INSERT INTO support_tickets (ticket_id, name, email, topic, message, status, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (ticket_id) DO UPDATE SET status = EXCLUDED.status, note = EXCLUDED.note`,
      [id, name, email, topic, msg, status, note]
    );
    res.json({ ok: true, id });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* User Profile & Per-Account Free Tier -> Layerbase PostgreSQL */
app.get("/api/profile", async (req, res) => {
  try {
    const key = String(req.query.key || "").trim().toLowerCase().slice(0, 140);
    if (!key) return res.status(400).json({ ok: false, error: "Account key required." });
    const u = await pool.query("SELECT account_key, email, display_name, role, joined_at FROM users WHERE account_key = $1 LIMIT 1", [key]);
    const p = await pool.query("SELECT free_tier FROM lab_plans WHERE account_key = $1 LIMIT 1", [key]);
    res.json({ ok: true, profile: u.rows[0] || null, freeTier: p.rows.length ? Boolean(p.rows[0].free_tier) : false });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.post("/api/profile", async (req, res) => {
  try {
    const b = req.body || {};
    const key = String(b.accountKey || "").trim().toLowerCase().slice(0, 140);
    const email = String(b.email || "").trim().toLowerCase().slice(0, 120);
    const displayName = String(b.displayName || "").trim().slice(0, 80);
    const role = String(b.role || "Visitor").trim().slice(0, 40);
    if (!key) return res.status(400).json({ ok: false, error: "Account key required." });
    if (isUnsafeInput(displayName) || isUnsafeInput(role)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });

    if (displayName || email) {
      await pool.query(
        `INSERT INTO users (account_key, email, display_name, role, updated_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (account_key) DO UPDATE
         SET display_name = COALESCE(NULLIF(EXCLUDED.display_name, ''), users.display_name),
             role = EXCLUDED.role, updated_at = NOW()`,
        [key, email, displayName, role]
      );
    }
    if (typeof b.freeTier === "boolean") {
      await pool.query(
        `INSERT INTO lab_plans (account_key, free_tier, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (account_key) DO UPDATE SET free_tier = EXCLUDED.free_tier, updated_at = NOW()`,
        [key, b.freeTier]
      );
    }
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* Science Lab Experiments -> Layerbase PostgreSQL */
app.get("/api/experiments", async (req, res) => {
  try {
    const key = String(req.query.key || "").trim().toLowerCase().slice(0, 140);
    if (!key) return res.status(400).json({ ok: false, error: "Account key required." });
    const r = await pool.query(
      "SELECT id, equation AS eq, rx_type AS type, items_json, created_at FROM lab_experiments WHERE account_key = $1 ORDER BY id DESC LIMIT 30",
      [key]
    );
    const saved = r.rows.map(row => {
      let items = [];
      try { items = JSON.parse(row.items_json || "[]"); } catch {}
      return { id: row.id, eq: row.eq, type: row.type, items, createdAt: row.created_at };
    });
    res.json({ ok: true, saved });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.post("/api/experiments", async (req, res) => {
  try {
    const b = req.body || {};
    const key = String(b.accountKey || "").trim().toLowerCase().slice(0, 140);
    const eq = String(b.eq || "").trim().slice(0, 200);
    const type = String(b.type || "Experiment").trim().slice(0, 80);
    const itemsJson = JSON.stringify(Array.isArray(b.items) ? b.items.slice(0, 8) : []);
    if (!key || !eq) return res.status(400).json({ ok: false, error: "Missing required fields." });
    if (isUnsafeInput(eq) || isUnsafeInput(type)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });

    await pool.query(
      "INSERT INTO lab_experiments (account_key, equation, rx_type, items_json) VALUES ($1, $2, $3, $4)",
      [key, eq, type, itemsJson]
    );
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* AI Agent Builds (Full HTML/CSS/JS) -> 5GB Layerbase PostgreSQL */
app.get("/api/agent-builds", async (req, res) => {
  try {
    const key = String(req.query.key || "guest").trim().toLowerCase().slice(0, 140);
    const r = await pool.query(
      "SELECT id, title, prompt, model, code_html AS code, created_at FROM agent_builds WHERE account_key = $1 ORDER BY id DESC LIMIT 50",
      [key]
    );
    res.json({ ok: true, builds: r.rows });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.post("/api/agent-builds", async (req, res) => {
  try {
    const b = req.body || {};
    const key = String(b.accountKey || "guest").trim().toLowerCase().slice(0, 140);
    const title = String(b.title || "AI Build").trim().slice(0, 180);
    const prompt = String(b.prompt || "").trim().slice(0, 2000);
    const model = String(b.model || "builtin").trim().slice(0, 60);
    const code = String(b.code || "").slice(0, 500000);
    if (!code) return res.status(400).json({ ok: false, error: "Code content required." });

    const r = await pool.query(
      "INSERT INTO agent_builds (account_key, title, prompt, model, code_html) VALUES ($1, $2, $3, $4, $5) RETURNING id, created_at",
      [key, title, prompt, model, code]
    );
    await pool.query(
      "INSERT INTO activity_logs (account_key, action, detail) VALUES ($1, $2, $3)",
      [key, "agent_build", title]
    );
    res.json({ ok: true, id: r.rows[0].id, createdAt: r.rows[0].created_at, db: "layerbase-5gb" });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.delete("/api/agent-builds/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const key = String(req.query.key || "guest").trim().toLowerCase().slice(0, 140);
    if (!Number.isFinite(id) || id <= 0) return res.status(400).json({ ok: false, error: "Invalid build ID." });
    await pool.query("DELETE FROM agent_builds WHERE id = $1 AND account_key = $2", [id, key]);
    res.json({ ok: true });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* User Workspace (Notes, Search History, Preferences, Tools Data) -> 5GB Layerbase PostgreSQL */
app.get("/api/workspace", async (req, res) => {
  try {
    const key = String(req.query.key || "guest").trim().toLowerCase().slice(0, 140);
    const dataKey = String(req.query.dataKey || "").trim().slice(0, 100);
    if (dataKey) {
      const r = await pool.query(
        "SELECT data_key, data_value, updated_at FROM user_workspace WHERE account_key = $1 AND data_key = $2 LIMIT 1",
        [key, dataKey]
      );
      return res.json({ ok: true, item: r.rows[0] || null });
    }
    const r = await pool.query(
      "SELECT data_key, data_value, updated_at FROM user_workspace WHERE account_key = $1",
      [key]
    );
    const map = {};
    r.rows.forEach(row => { map[row.data_key] = row.data_value; });
    res.json({ ok: true, data: map });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.post("/api/workspace", async (req, res) => {
  try {
    const b = req.body || {};
    const key = String(b.accountKey || "guest").trim().toLowerCase().slice(0, 140);
    const dataKey = String(b.dataKey || "").trim().slice(0, 100);
    const dataValue = String(b.dataValue === undefined || b.dataValue === null ? "" : b.dataValue).slice(0, 500000);
    if (!dataKey) return res.status(400).json({ ok: false, error: "dataKey required." });

    await pool.query(
      `INSERT INTO user_workspace (account_key, data_key, data_value, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (account_key, data_key) DO UPDATE
       SET data_value = EXCLUDED.data_value, updated_at = NOW()`,
      [key, dataKey, dataValue]
    );
    res.json({ ok: true, db: "layerbase-5gb" });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* Database Stats & Activity Logs -> 5GB Layerbase PostgreSQL */
app.get("/api/db-stats", async (req, res) => {
  try {
    const counts = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users)::int AS users,
        (SELECT COUNT(*) FROM support_tickets)::int AS tickets,
        (SELECT COUNT(*) FROM lab_experiments)::int AS experiments,
        (SELECT COUNT(*) FROM agent_builds)::int AS agent_builds,
        (SELECT COUNT(*) FROM user_workspace)::int AS workspace_items,
        (SELECT COUNT(*) FROM activity_logs)::int AS logs,
        (SELECT COUNT(*) FROM email_logs)::int AS email_logs
    `);
    res.json({ ok: true, db: "layerbase-5gb", stats: counts.rows[0] });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* Login Alert, Forgot Password & Forgot Email -> 5GB DB Log + Cloudflare Email Worker Webhook */
app.post("/api/notify-email", async (req, res) => {
  try {
    const b = req.body || {};
    const type = String(b.type || "").trim().toLowerCase();
    const allowed = ["login_success", "forgot_password", "forgot_email"];
    if (!allowed.includes(type)) return res.status(400).json({ ok: false, error: "Invalid email event type." });

    const toEmail = String(b.email || "").trim().toLowerCase().slice(0, 140);
    const name = String(b.name || "User").trim().slice(0, 80);
    const detail = String(b.detail || "").trim().slice(0, 400);
    if (isUnsafeInput(name) || isUnsafeInput(detail)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });

    const subjects = {
      login_success: "KHATU UNIVERSAL — Login Alert",
      forgot_password: "KHATU UNIVERSAL — Password Reset Request",
      forgot_email: "KHATU UNIVERSAL — Account Email Recovery"
    };
    const subject = subjects[type];
    const fromAddr = process.env.MAIL_FROM || "noreply@khatuuniversal.in";
    const webhookUrl = (process.env.CF_EMAIL_WEBHOOK_URL || "").trim();
    const webhookSecret = (process.env.CF_EMAIL_SECRET || "").trim();
    const resendKey = (process.env.RESEND_API_KEY || "").trim();

    let deliveryStatus = "logged-awaiting-mail-provider";
    let sent = false;

    if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
      const headers = { "Content-Type": "application/json" };
      if (webhookSecret) headers["X-KU-Secret"] = webhookSecret;
      const cfResp = await fetch(webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          type,
          from: fromAddr,
          to: toEmail || undefined,
          name,
          subject,
          detail,
          timestamp: new Date().toISOString()
        })
      });
      if (cfResp.ok) { deliveryStatus = "sent-via-cloudflare-worker"; sent = true; }
      else { deliveryStatus = "cloudflare-webhook-error-" + cfResp.status; }
    } else if (resendKey && toEmail && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(toEmail)) {
      const rResp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + resendKey },
        body: JSON.stringify({
          from: fromAddr,
          to: [toEmail],
          subject,
          text: `Hello ${name},\n\n${subject}\n${detail || "Event recorded on KHATU UNIVERSAL."}\nTime: ${new Date().toISOString()}\n\n— KHATU UNIVERSAL Security`
        })
      });
      if (rResp.ok) { deliveryStatus = "sent-via-resend"; sent = true; }
      else { deliveryStatus = "resend-error-" + rResp.status; }
    }

    await pool.query(
      "INSERT INTO email_logs (event_type, to_email, display_name, status, detail) VALUES ($1, $2, $3, $4, $5)",
      [type, toEmail, name, deliveryStatus, detail]
    );
    await pool.query(
      "INSERT INTO activity_logs (account_key, action, detail) VALUES ($1, $2, $3)",
      [toEmail || "guest", "email:" + type, deliveryStatus]
    );

    res.json({ ok: true, sent, status: deliveryStatus, type });
  } catch {
    res.status(500).json({ ok: false, error: "Email notification service error." });
  }
});

/* Cloudflare Turnstile Server-Side Verification (uses TURNSTILE_SECRET_KEY env var) */
app.post("/api/verify-turnstile", async (req, res) => {
  try {
    const token = String((req.body && req.body.token) || "").trim();
    const secret = process.env.TURNSTILE_SECRET_KEY || "";
    if (!secret) {
      return res.json({ ok: true, mode: "sitekey-only" });
    }
    if (!token) return res.status(400).json({ ok: false, error: "Missing verification token." });
    const body = new URLSearchParams({ secret, response: token });
    const cfRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body
    });
    const cfData = await cfRes.json();
    res.json({ ok: Boolean(cfData && cfData.success) });
  } catch {
    res.status(500).json({ ok: false, error: "Verification service error." });
  }
});

/* Serve /downloads for APK files */
app.use("/downloads", express.static(path.join(__dirname, "downloads"), { dotfiles: "ignore" }));

/* Serve index.html directly */
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.use(express.static(__dirname, { index: "index.html", dotfiles: "ignore" }));

initSchema()
  .then(() => {
    app.listen(PORT, () => console.log(`KHATU UNIVERSAL server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("Failed to initialize Layerbase PostgreSQL:", err.message);
    process.exit(1);
  });
