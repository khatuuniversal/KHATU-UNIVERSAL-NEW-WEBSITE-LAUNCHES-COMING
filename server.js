require("dotenv").config();
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const { Pool } = require("pg");

const app = express();
const PORT = process.env.PORT || 3000;

app.disable("x-powered-by");
app.use(express.json({ limit: "1.5mb" }));

/* Strict CORS allowlist (no wildcard *.vercel.app regex) */
const DEFAULT_ORIGINS = [
  "https://khatuuniversal.in",
  "https://www.khatuuniversal.in",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:8000",
];
const ENV_ORIGINS = String(process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);
const ALLOWED_ORIGINS = ENV_ORIGINS.length ? ENV_ORIGINS : DEFAULT_ORIGINS;

const ADMIN_API_KEY = String(process.env.ADMIN_API_KEY || "").trim();
const ALLOW_INSECURE_DEV = String(process.env.ALLOW_INSECURE_DEV || "false").toLowerCase() === "true";
const PGSSLMODE = String(process.env.PGSSLMODE || "require").trim().toLowerCase();

const CSP_HEADER = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://accounts.google.com https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://khatu-universal-new-website-launches.onrender.com https://accounts.google.com https://challenges.cloudflare.com https://formsubmit.co https://en.wikipedia.org https://commons.wikimedia.org https://nominatim.openstreetmap.org https://photon.komoot.io https://router.project-osrm.org https://api.openai.com https://api.anthropic.com https://generativelanguage.googleapis.com",
  "frame-src 'self' https://accounts.google.com https://challenges.cloudflare.com",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

/* Lightweight sliding-window rate limiter */
const rateBuckets = new Map();
function allowRate(key, limit, windowMs) {
  const now = Date.now();
  const cutoff = now - windowMs;
  let arr = rateBuckets.get(key);
  if (!arr) {
    arr = [];
    rateBuckets.set(key, arr);
  }
  while (arr.length && arr[0] < cutoff) arr.shift();
  if (arr.length >= limit) return false;
  arr.push(now);
  return true;
}
function clientIp(req) {
  const xf = String(req.headers["x-forwarded-for"] || "");
  if (xf) return xf.split(",")[0].trim().slice(0, 64);
  return String(req.socket?.remoteAddress || "unknown").slice(0, 64);
}
function rateLimit(scope, limit, windowMs) {
  return (req, res, next) => {
    if (!allowRate(`${scope}:${clientIp(req)}`, limit, windowMs)) {
      return res.status(429).json({ ok: false, error: "Too many requests. Please wait and try again." });
    }
    next();
  };
}

function isAdmin(req) {
  if (!ADMIN_API_KEY) return false;
  const provided = String(req.headers["x-admin-key"] || "").trim();
  if (!provided || provided.length !== ADMIN_API_KEY.length) return false;
  return crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(ADMIN_API_KEY));
}
function requireAdmin(req, res, next) {
  if (!ADMIN_API_KEY) return res.status(503).json({ ok: false, error: "Admin endpoints are disabled." });
  if (!isAdmin(req)) return res.status(403).json({ ok: false, error: "Forbidden." });
  next();
}

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
  res.setHeader("Content-Security-Policy", CSP_HEADER);
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");

  const origin = String(req.headers.origin || "");
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization,X-Admin-Key");
  }
  if (req.method === "OPTIONS") return res.status(204).end();
  next();
});

app.use("/api", rateLimit("global", 120, 60_000));

if (!process.env.DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is missing. Copy .env.example to .env and add your Layerbase URL.");
  process.exit(1);
}

/* Enforce TLS certificate verification unless explicitly disabled */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: PGSSLMODE === "disable" ? false : { rejectUnauthorized: true },
  max: 10,
  idleTimeoutMillis: 15000,
  connectionTimeoutMillis: 8000,
});

function isUnsafeInput(raw) {
  const s = String(raw || "");
  return /(<\s*\/?\s*(script|iframe|object|embed|svg|math|link|style)\b|javascript\s*:|on[a-z]+\s*=)/i.test(s);
}
const EMAIL_RE = /^[^@\s]{1,64}@[^@\s]{1,253}\.[^@\s]{2,24}$/;
const TICKET_ID_RE = /^[A-Z0-9-]{4,24}$/;

async function fetchWithTimeout(url, options, timeoutMs = 8000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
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
  console.log("PostgreSQL schema ready.");
}

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "layerbase-connected", backend: "node-express-hardened" });
  } catch {
    res.status(500).json({ ok: false, error: "Database connection failed." });
  }
});

/* Support Tickets (anonymous lookups return status metadata only; public POST cannot overwrite) */
app.get("/api/tickets", rateLimit("ticket_get", 20, 60_000), async (req, res) => {
  try {
    const id = String(req.query.id || "").trim().toUpperCase().replace(/^#/, "").slice(0, 24);
    if (!TICKET_ID_RE.test(id)) return res.status(400).json({ ok: false, error: "Invalid ticket ID." });
    const cols = isAdmin(req)
      ? "ticket_id AS id, name, email, topic, message AS msg, status, note, created_at"
      : "ticket_id AS id, topic, status, note, created_at";
    const r = await pool.query(`SELECT ${cols} FROM support_tickets WHERE UPPER(ticket_id) = $1 LIMIT 1`, [id]);
    if (!r.rows.length) return res.status(404).json({ ok: false, error: "Ticket not found." });
    res.json({ ok: true, ticket: r.rows[0] });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.post("/api/tickets", rateLimit("ticket_create", 5, 600_000), async (req, res) => {
  try {
    const b = req.body || {};
    const id = String(b.id || "").trim().toUpperCase().replace(/^#/, "").slice(0, 24);
    const name = String(b.name || "").trim().slice(0, 80);
    const email = String(b.email || "").trim().toLowerCase().slice(0, 120);
    const topic = String(b.topic || "Support").trim().slice(0, 80);
    const msg = String(b.msg || "").trim().slice(0, 2000);
    if (!TICKET_ID_RE.test(id) || !name || !msg) return res.status(400).json({ ok: false, error: "Missing or invalid required fields." });
    if (email && !EMAIL_RE.test(email)) return res.status(400).json({ ok: false, error: "Invalid email address." });
    if (isUnsafeInput(name) || isUnsafeInput(topic) || isUnsafeInput(msg)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });

    const r = await pool.query(
      `INSERT INTO support_tickets (ticket_id, name, email, topic, message, status, note)
       VALUES ($1, $2, $3, $4, $5, 'Received', '')
       ON CONFLICT (ticket_id) DO NOTHING
       RETURNING ticket_id`,
      [id, name, email, topic, msg]
    );
    if (!r.rows.length) return res.status(409).json({ ok: false, error: "Ticket ID already exists." });
    res.json({ ok: true, id });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

app.put("/api/tickets/:id", requireAdmin, async (req, res) => {
  try {
    const id = String(req.params.id || "").trim().toUpperCase().replace(/^#/, "").slice(0, 24);
    const status = String((req.body && req.body.status) || "").trim().slice(0, 40);
    const note = String((req.body && req.body.note) || "").trim().slice(0, 300);
    if (!TICKET_ID_RE.test(id) || !status) return res.status(400).json({ ok: false, error: "Invalid input." });
    const r = await pool.query(
      "UPDATE support_tickets SET status = $1, note = $2 WHERE UPPER(ticket_id) = $3 RETURNING ticket_id",
      [status, note, id]
    );
    if (!r.rows.length) return res.status(404).json({ ok: false, error: "Ticket not found." });
    res.json({ ok: true, id: r.rows[0].ticket_id });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* NOTE: For full Google Sign-In session verification & per-user authorization, use the Python FastAPI backend (app.py). */
app.get("/api/db-stats", requireAdmin, async (req, res) => {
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
    res.json({ ok: true, stats: counts.rows[0] });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* Email notifications (strictly rate-limited) */
app.post("/api/notify-email", rateLimit("notify_email", 3, 600_000), async (req, res) => {
  try {
    const b = req.body || {};
    const type = String(b.type || "").trim().toLowerCase();
    const allowed = ["forgot_password", "forgot_email"];
    if (!allowed.includes(type)) return res.status(400).json({ ok: false, error: "Invalid or unauthorized email event type." });

    const toEmail = String(b.email || "").trim().toLowerCase().slice(0, 140);
    const name = String(b.name || "User").trim().slice(0, 80);
    const detail = String(b.detail || "").trim().slice(0, 400);
    if (!EMAIL_RE.test(toEmail)) return res.status(400).json({ ok: false, error: "Valid email required." });
    if (isUnsafeInput(name) || isUnsafeInput(detail)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });

    const subjects = {
      forgot_password: "KHATU UNIVERSAL — Password Reset Request",
      forgot_email: "KHATU UNIVERSAL — Account Email Recovery",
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
      const cfResp = await fetchWithTimeout(webhookUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({ type, from: fromAddr, to: toEmail, name, subject, detail, timestamp: new Date().toISOString() }),
      });
      if (cfResp.ok) { deliveryStatus = "sent-via-cloudflare-worker"; sent = true; }
      else { deliveryStatus = "cloudflare-webhook-error-" + cfResp.status; }
    } else if (resendKey) {
      const rResp = await fetchWithTimeout("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + resendKey },
        body: JSON.stringify({
          from: fromAddr,
          to: [toEmail],
          subject,
          text: `Hello ${name},\n\n${subject}\n${detail || "Event recorded on KHATU UNIVERSAL."}\nTime: ${new Date().toISOString()}\n\n— KHATU UNIVERSAL Security`,
        }),
      });
      if (rResp.ok) { deliveryStatus = "sent-via-resend"; sent = true; }
      else { deliveryStatus = "resend-error-" + rResp.status; }
    }

    await pool.query(
      "INSERT INTO email_logs (event_type, to_email, display_name, status, detail) VALUES ($1, $2, $3, $4, $5)",
      [type, toEmail, name, deliveryStatus, detail]
    );
    res.json({ ok: true, sent, status: deliveryStatus, type });
  } catch {
    res.status(500).json({ ok: false, error: "Email notification service error." });
  }
});

/* Cloudflare Turnstile Server-Side Verification (fail-closed in production) */
app.post("/api/verify-turnstile", rateLimit("turnstile", 15, 300_000), async (req, res) => {
  try {
    const token = String((req.body && req.body.token) || "").trim();
    const secret = process.env.TURNSTILE_SECRET_KEY || "";
    if (!secret) {
      if (ALLOW_INSECURE_DEV) return res.json({ ok: true, mode: "dev-bypass" });
      return res.status(503).json({ ok: false, error: "Turnstile verification is not configured on the server." });
    }
    if (!token) return res.status(400).json({ ok: false, error: "Missing verification token." });
    const body = new URLSearchParams({ secret, response: token, remoteip: clientIp(req) });
    const cfRes = await fetchWithTimeout("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const cfData = await cfRes.json();
    if (!cfData || cfData.success !== true) {
      return res.status(403).json({ ok: false, error: "Verification failed." });
    }
    res.json({ ok: true });
  } catch {
    res.status(502).json({ ok: false, error: "Verification service error." });
  }
});

/* Serve ONLY safe directories — NEVER expose __dirname (server.js, package.json, .env, etc.) */
const appTemplatePath = path.join(__dirname, "templates", "app.html");
const fallbackIndexPath = path.join(__dirname, "index.html");

app.use("/static", express.static(path.join(__dirname, "static"), { dotfiles: "ignore" }));
app.use("/downloads", express.static(path.join(__dirname, "downloads"), { dotfiles: "ignore" }));

app.get("/", (req, res) => {
  const target = fs.existsSync(appTemplatePath) ? appTemplatePath : fallbackIndexPath;
  res.sendFile(target);
});

initSchema()
  .then(() => {
    app.listen(PORT, () => console.log(`KHATU UNIVERSAL server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to initialize PostgreSQL:", err.message);
    process.exit(1);
  });
