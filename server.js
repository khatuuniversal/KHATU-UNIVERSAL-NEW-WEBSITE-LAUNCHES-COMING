require("dotenv").config();
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const express = require("express");
const { Pool } = require("pg");
let nodemailer = null;
try {
  nodemailer = require("nodemailer");
} catch (_) {
  nodemailer = null;
}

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

const { registerLayerbaseRoutes, initExtendedSchema } = require("./core/layerbase_routes");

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
  await initExtendedSchema(pool);
  console.log("PostgreSQL schema ready (all 15 tables).");
}

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, db: "layerbase-connected", backend: "node-express-hardened", tables: 15, parity: "full" });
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

registerLayerbaseRoutes(app, { pool, rateLimit, isAdmin, requireAdmin, clientIp, isUnsafeInput, EMAIL_RE, ALLOWED_ORIGINS });

app.get("/api/db-stats", requireAdmin, async (req, res) => {
  try {
    const counts = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM users)::int AS users,
        (SELECT COUNT(*) FROM lab_plans)::int AS lab_plans,
        (SELECT COUNT(*) FROM lab_experiments)::int AS experiments,
        (SELECT COUNT(*) FROM support_tickets)::int AS tickets,
        (SELECT COUNT(*) FROM agent_builds)::int AS agent_builds,
        (SELECT COUNT(*) FROM user_workspace)::int AS workspace_items,
        (SELECT COUNT(*) FROM activity_logs)::int AS logs,
        (SELECT COUNT(*) FROM email_logs)::int AS email_logs,
        (SELECT COUNT(*) FROM store_apps)::int AS store_apps,
        (SELECT COUNT(*) FROM store_app_versions)::int AS store_app_versions,
        (SELECT COUNT(*) FROM store_reviews)::int AS store_reviews,
        (SELECT COUNT(*) FROM store_download_logs)::int AS store_download_logs,
        (SELECT COUNT(*) FROM store_submissions)::int AS store_submissions,
        (SELECT COUNT(*) FROM published_web_apps)::int AS published_web_apps,
        (SELECT COUNT(*) FROM github_repo_sync)::int AS github_repo_sync
    `);
    res.json({ ok: true, db: "layerbase-postgresql", stats: counts.rows[0] });
  } catch {
    res.status(500).json({ ok: false, error: "Database error." });
  }
});

/* Ecosystem manifest (keeps Node.js and Python FastAPI API parity) */
const ECOSYSTEM_FLAGSHIP_APPS = [
  { slug: "ai-video-studio-lite", name: "AI Video Studio Lite", route: "/software/ai-video-studio-lite", category: "Video Studio", engine: "built-in-smart-engine" },
  { slug: "script-storyboard-generator", name: "Script & Storyboard Generator", route: "/software/script-storyboard-generator", category: "Creator Suite", engine: "built-in-smart-engine" },
  { slug: "legacy-pc-booster", name: "Legacy PC Booster", route: "/software/legacy-pc-booster", category: "System Utility", engine: "built-in-smart-engine" },
  { slug: "document-pdf-master", name: "Document & PDF Master", route: "/software/document-pdf-master", category: "Docs & PDF", engine: "built-in-smart-engine" },
  { slug: "audio-voice-studio", name: "Audio & Voice Studio", route: "/software/audio-voice-studio", category: "Audio Lab", engine: "built-in-smart-engine" },
  { slug: "code-assistant", name: "Code Assistant", route: "/software/code-assistant", category: "Dev Workspace", engine: "built-in-smart-engine" },
];
const ECOSYSTEM_ROUTES = [
  { name: "Home", route: "/", status: "live" },
  { name: "Flagship Software Hub (Top 6)", route: "/software", status: "live" },
  { name: "3.3 Cr+ Tools Universe", route: "/universe", status: "live" },
  { name: "1,200+ Services Hub", route: "/services", status: "live" },
  { name: "Pro Future Vault", route: "/pro", status: "maintenance" },
  { name: "Daily Tools", route: "/tools", status: "live" },
];

app.get("/api/ecosystem", (req, res) => {
  res.json({
    ok: true,
    platform: "KHATU UNIVERSAL",
    theme: "Digital Platform",
    edition: "2027 Enterprise Redesign",
    requiresUserApiKeys: false,
    smartEngine: "Built-In Khatu Smart Engine",
    metrics: {
      flagshipApps: ECOSYSTEM_FLAGSHIP_APPS.length,
      freeToolsLabel: "3.3 Cr+",
      curatedServicesLabel: "1,200+",
      userApiKeysRequired: 0,
    },
    routes: ECOSYSTEM_ROUTES,
    flagshipApps: ECOSYSTEM_FLAGSHIP_APPS,
  });
});

/* Automated 24/7 Live Gmail SMTP SSL Email Service (zero hardcoded secrets) */
const EMAIL_SERVICE_ENABLED = String(process.env.EMAIL_SERVICE_ENABLED || "false").toLowerCase() === "true";
const SMTP_HOST = "smtp.gmail.com";
const SMTP_PORT = 465;
const EMAIL_ALLOWED_HOSTS = new Set(["khatuuniversal.in", "www.khatuuniversal.in", "localhost", "127.0.0.1"]);
const EMAIL_TEMPLATES = ["welcome", "software_activation", "support_reply", "custom_notification"];

function cleanEmailLine(val, maxLen = 180) {
  return String(val == null ? "" : val).replace(/[\r\n]+/g, " ").trim().slice(0, maxLen);
}

function getGmailCreds() {
  const sender = String(process.env.GMAIL_SENDER_EMAIL || "").trim();
  const appPassword = String(process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  return { sender, appPassword };
}

function isGmailConfigured() {
  const { sender, appPassword } = getGmailCreds();
  return Boolean(nodemailer && sender && appPassword && EMAIL_RE.test(sender));
}

function isOriginAllowedForEmail(req) {
  const candidate = String(req.headers.origin || req.headers.referer || "").trim();
  if (!candidate) return true; // Server-to-server / direct health test
  try {
    const host = new URL(candidate).hostname.toLowerCase();
    return EMAIL_ALLOWED_HOSTS.has(host);
  } catch {
    return false;
  }
}

function buildEmailTemplate(templateType, subjectOverride, variables) {
  const vars = variables && typeof variables === "object" ? variables : {};
  const name = cleanEmailLine(vars.name || "Creator", 80);
  const appName = cleanEmailLine(vars.app_name || "KHATU UNIVERSAL App", 80);
  const appSlug = String(vars.app_slug || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  const keyLast4 = String(vars.key_last4 || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(-4);
  const ticketId = cleanEmailLine(vars.ticket_id || "KU-SUPPORT", 32);
  const topic = cleanEmailLine(vars.topic || "General Support", 80);
  const message = String(vars.message || "").trim().slice(0, 1500);
  const customBody = String(vars.body || message).trim().slice(0, 2000);

  const footer =
    "\n\n--------------------------------------------------\n" +
    "KHATU UNIVERSAL\n" +
    "Web: https://www.khatuuniversal.in\n" +
    "Software Hub: https://www.khatuuniversal.in/software\n" +
    "3.3 Cr+ Tools: https://www.khatuuniversal.in/universe\n" +
    "1,200+ Services: https://www.khatuuniversal.in/services\n" +
    "Made in India\n" +
    "--------------------------------------------------";

  let subject;
  let body;
  if (templateType === "welcome") {
    subject = subjectOverride || "Welcome to KHATU UNIVERSAL";
    body =
      `Hello ${name},\n\n` +
      "Welcome to KHATU UNIVERSAL — India's KHATU UNIVERSAL!\n\n" +
      "Your workspace is ready with zero API keys required:\n" +
      "  - Software Hub (Top 6 Flagship Apps): https://www.khatuuniversal.in/software\n" +
      "  - 3.3 Cr+ Free Futuristic Tools: https://www.khatuuniversal.in/universe\n" +
      "  - 1,200+ Services Hub: https://www.khatuuniversal.in/services\n" +
      "  - KUS Max Instant Search: https://www.khatuuniversal.in\n\n" +
      "Every app runs our Built-In Khatu Smart Engine right out of the box.\n" +
      "If you ever need help, reply via Support on khatuuniversal.in." +
      footer;
  } else if (templateType === "software_activation") {
    const route = appSlug ? `https://www.khatuuniversal.in/software/${appSlug}` : "https://www.khatuuniversal.in/software";
    const maskedKey = keyLast4 ? `KU-ACT-XXXX-XXXX-${keyLast4}` : "Saved in Profile -> My Software Vault";
    subject = subjectOverride || `Activated: ${appName} — KHATU UNIVERSAL`;
    body =
      `Hello ${name},\n\n` +
      `Your flagship app "${appName}" has been activated successfully!\n\n` +
      `  App Launch URL : ${route}\n` +
      `  License Key    : ${maskedKey}\n` +
      "  Smart Engine   : Built-In Khatu Smart Engine (No API Key Required)\n\n" +
      "You can reveal, copy, deactivate, or re-launch your app anytime inside\n" +
      "Profile -> My Software Vault on khatuuniversal.in." +
      footer;
  } else if (templateType === "support_reply") {
    subject = subjectOverride || `Support Confirmation [${ticketId}] — KHATU UNIVERSAL`;
    body =
      `Hello ${name},\n\n` +
      "Thank you for reaching out to KHATU UNIVERSAL Support.\n" +
      "We have received your message and logged your ticket.\n\n" +
      `  Ticket ID : ${ticketId}\n` +
      `  Topic     : ${topic}\n` +
      (message ? `  Summary   : ${message.slice(0, 400)}\n` : "") +
      "\nTypical response time: within 24 hours (IST).\n" +
      "Keep your Ticket ID handy to track status under Support & Contact." +
      footer;
  } else {
    subject = subjectOverride || "Notification from KHATU UNIVERSAL";
    body =
      `Hello ${name},\n\n` +
      (customBody || "You have a new notification from KHATU UNIVERSAL.") +
      footer;
  }
  return { subject: cleanEmailLine(subject, 160), body };
}

function stripEnvQuotes(raw) {
  return String(raw || "").trim().replace(/^["']+|["']+$/g, "").trim();
}

function getWebhookConfig() {
  const gmailUrl = stripEnvQuotes(process.env.GMAIL_WEBHOOK_URL);
  const cfUrl = stripEnvQuotes(process.env.CF_EMAIL_WEBHOOK_URL);
  const source = gmailUrl ? "GMAIL_WEBHOOK_URL" : (cfUrl ? "CF_EMAIL_WEBHOOK_URL" : null);
  const url = gmailUrl || cfUrl || "";
  const rawSecret = stripEnvQuotes(process.env.GMAIL_WEBHOOK_SECRET || process.env.CF_EMAIL_SECRET);
  return { source, url, secret: rawSecret };
}

function getHttpEmailProvider() {
  const { url: webhookUrl } = getWebhookConfig();
  const brevoKey = stripEnvQuotes(process.env.BREVO_API_KEY);
  const resendKey = stripEnvQuotes(process.env.RESEND_API_KEY);
  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) return "https_webhook";
  if (brevoKey) return "brevo_api";
  if (resendKey) return "resend_api";
  return null;
}

function getActiveEmailProvider() {
  return getHttpEmailProvider() || (isGmailConfigured() ? "gmail_smtp_ssl" : null);
}

async function sendViaHttpEmailProvider(toEmail, subject, text, meta) {
  const { sender } = getGmailCreds();
  const fromEmail = stripEnvQuotes(process.env.MAIL_FROM || sender || "noreply@khatuuniversal.in");
  const { url: webhookUrl, secret: webhookSecret } = getWebhookConfig();
  const brevoKey = stripEnvQuotes(process.env.BREVO_API_KEY);
  const resendKey = stripEnvQuotes(process.env.RESEND_API_KEY);

  if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
    const headers = { "Content-Type": "application/json" };
    if (webhookSecret) headers["X-KU-Secret"] = webhookSecret;
    const resp = await fetchWithTimeout(webhookUrl, {
      method: "POST",
      headers,
      redirect: "follow",
      body: JSON.stringify({
        to: toEmail,
        to_email: toEmail,
        from: fromEmail,
        subject,
        text,
        body: text,
        secret: webhookSecret || undefined,
        template_type: meta?.templateType || "custom_notification",
        timestamp: new Date().toISOString(),
      }),
    }, 12000);
    if (!resp.ok) {
      const err = new Error("Webhook HTTP " + resp.status);
      err.code = "WEBHOOK_" + resp.status;
      throw err;
    }
    const respText = await resp.text().catch(() => "");
    if (/^\s*forbidden\s*$/i.test(respText) || /"ok"\s*:\s*false/i.test(respText)) {
      const err = new Error("Webhook rejected secret");
      err.code = "WEBHOOK_AUTH_FAILED";
      throw err;
    }
    return { sent: true, provider: "https_webhook", from: fromEmail };
  }

  if (brevoKey) {
    const resp = await fetchWithTimeout("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": brevoKey,
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: { name: "KHATU UNIVERSAL", email: sender || fromEmail },
        to: [{ email: toEmail, name: meta?.name || "Creator" }],
        subject,
        textContent: text,
      }),
    }, 10000);
    if (!resp.ok) {
      const err = new Error("Brevo HTTP " + resp.status);
      err.code = "BREVO_" + resp.status;
      throw err;
    }
    return { sent: true, provider: "brevo_api", from: sender || fromEmail };
  }

  if (resendKey) {
    const resp = await fetchWithTimeout("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + resendKey,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        text,
      }),
    }, 10000);
    if (!resp.ok) {
      const err = new Error("Resend HTTP " + resp.status);
      err.code = "RESEND_" + resp.status;
      throw err;
    }
    return { sent: true, provider: "resend_api", from: fromEmail };
  }

  return null;
}

async function sendViaGmailSmtp(toEmail, subject, text) {
  const { sender, appPassword } = getGmailCreds();
  if (!nodemailer || !sender || !appPassword) {
    return { sent: false, reason: "gmail_not_configured" };
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: true,
    auth: { user: sender, pass: appPassword },
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 6000,
  });
  await transporter.sendMail({
    from: `KHATU UNIVERSAL <${sender}>`,
    to: toEmail,
    subject,
    text,
  });
  return { sent: true, provider: "gmail_smtp_ssl", from: sender };
}

async function dispatchEmailSmart(toEmail, subject, text, meta) {
  const httpRes = await sendViaHttpEmailProvider(toEmail, subject, text, meta);
  if (httpRes) return httpRes;
  return sendViaGmailSmtp(toEmail, subject, text);
}

async function logEmailToFirebase(event) {
  const projectId = String(process.env.FIREBASE_PROJECT_ID || "").trim();
  const apiKey = String(process.env.FIREBASE_API_KEY || "").trim();
  if (!projectId || !apiKey) return false;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/email_logs?key=${encodeURIComponent(apiKey)}`;
  try {
    const resp = await fetchWithTimeout(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: {
            to_email: { stringValue: cleanEmailLine(event.to_email, 160) },
            template_type: { stringValue: cleanEmailLine(event.template_type, 48) },
            subject: { stringValue: cleanEmailLine(event.subject, 160) },
            status: { stringValue: cleanEmailLine(event.status, 32) },
            timestamp: { stringValue: new Date().toISOString() },
          },
        }),
      },
      5000
    );
    return resp.ok;
  } catch {
    return false;
  }
}

app.get("/api/email/status", (req, res) => {
  const active = getActiveEmailProvider();
  const wh = getWebhookConfig();
  let webhookHost = null;
  if (wh.url) {
    try { webhookHost = new URL(wh.url).hostname; } catch { webhookHost = "invalid_url"; }
  }
  res.json({
    ok: true,
    enabled: EMAIL_SERVICE_ENABLED,
    paused: !EMAIL_SERVICE_ENABLED,
    backend: "node-express",
    provider: active || "gmail_smtp_ssl",
    active_provider: EMAIL_SERVICE_ENABLED ? active : null,
    http_provider: getHttpEmailProvider(),
    webhook_env_source: wh.source,
    webhook_host: webhookHost,
    webhook_url_len: wh.url.length,
    webhook_ends_with_exec: /\/exec$/i.test(wh.url),
    webhook_has_whitespace: /\s/.test(wh.url),
    webhook_secret_set: Boolean(wh.secret),
    smtp_host: SMTP_HOST,
    smtp_port: SMTP_PORT,
    nodemailer_ready: Boolean(nodemailer),
    configured: EMAIL_SERVICE_ENABLED && Boolean(active),
    smtp_configured: isGmailConfigured(),
    db_logging: true,
    firebase_logging: Boolean(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_API_KEY),
    templates: EMAIL_TEMPLATES,
  });
});

app.post("/api/send-email", async (req, res) => {
  try {
    if (!EMAIL_SERVICE_ENABLED) {
      return res.json({
        ok: true,
        sent: false,
        paused: true,
        status: "paused",
        message: "Email service is currently paused. Set EMAIL_SERVICE_ENABLED=true on Render to re-enable.",
      });
    }
    if (!isOriginAllowedForEmail(req)) {
      return res.status(403).json({ ok: false, error: "Origin not permitted to trigger email." });
    }
    const b = req.body || {};
    const toEmail = String(b.to_email || "").trim().toLowerCase().slice(0, 160);
    if (!EMAIL_RE.test(toEmail) || /[\r\n]/.test(toEmail)) {
      return res.status(400).json({ ok: false, error: "Invalid recipient email address." });
    }
    if (!allowRate(`send_email_ip:${clientIp(req)}`, 10, 600_000) || !allowRate(`send_email_to:${toEmail}`, 4, 600_000)) {
      return res.status(429).json({ ok: false, error: "Email rate limit exceeded. Please try again later." });
    }
    const rawType = String(b.template_type || "custom_notification").trim().toLowerCase();
    const templateType = EMAIL_TEMPLATES.includes(rawType) ? rawType : "custom_notification";
    const subjectOverride = cleanEmailLine(b.subject || "", 160);
    const senderName = cleanEmailLine((b.variables && b.variables.name) || "Creator", 80);
    const { subject, body } = buildEmailTemplate(templateType, subjectOverride, b.variables);

    let result;
    try {
      result = await dispatchEmailSmart(toEmail, subject, body, { templateType, name: senderName });
    } catch (deliveryErr) {
      const code = String(deliveryErr?.code || "UNKNOWN").slice(0, 32);
      const respCode = Number(deliveryErr?.responseCode || 0);
      if (code === "EAUTH" || respCode === 535) {
        return res.status(502).json({
          ok: false,
          error_code: "EAUTH",
          error: "Gmail authentication failed. Verify GMAIL_SENDER_EMAIL and 16-character GMAIL_APP_PASSWORD.",
        });
      }
      if (code === "ETIMEDOUT" || code === "ECONNECTION" || code === "ENETUNREACH" || code === "ESOCKET") {
        return res.status(502).json({
          ok: false,
          error_code: code,
          error: "Outbound SMTP port 465 timed out (blocked on Render Free Tier). Add GMAIL_WEBHOOK_URL (Apps Script), BREVO_API_KEY, or RESEND_API_KEY to send over HTTPS port 443.",
        });
      }
      return res.status(502).json({ ok: false, error_code: code, error: "Email delivery failed." });
    }

    const statusLabel = result.sent ? "sent" : "queued_unconfigured";
    try {
      await pool.query(
        "INSERT INTO email_logs (event_type, to_email, display_name, status, detail) VALUES ($1, $2, $3, $4, $5)",
        [templateType, toEmail, senderName, statusLabel, subject]
      );
    } catch {
      /* Do not fail email confirmation if audit log insert hits a transient DB error */
    }
    await logEmailToFirebase({ to_email: toEmail, template_type: templateType, subject, status: statusLabel });

    return res.json({
      ok: true,
      sent: Boolean(result.sent),
      provider: result.provider || null,
      status: statusLabel,
      template_type: templateType,
      subject,
      to_email: toEmail,
      message: result.sent
        ? "Email sent successfully via " + (result.provider || "email provider") + "."
        : "Email logged safely. Configure GMAIL_WEBHOOK_URL, BREVO_API_KEY, RESEND_API_KEY, or Gmail SMTP to enable live dispatch.",
    });
  } catch {
    return res.status(500).json({ ok: false, error: "Email service error." });
  }
});

/* Email notifications (strictly rate-limited; uses HTTPS providers first, then Gmail SMTP SSL) */
app.post("/api/notify-email", rateLimit("notify_email", 6, 600_000), async (req, res) => {
  try {
    const b = req.body || {};
    const type = String(b.type || "").trim().toLowerCase();
    const allowed = ["forgot_password", "forgot_email", "login_success"];
    if (!allowed.includes(type)) return res.status(400).json({ ok: false, error: "Invalid or unauthorized email event type." });

    const toEmail = String(b.email || "").trim().toLowerCase().slice(0, 140);
    const name = cleanEmailLine(b.name || "User", 80);
    const detail = cleanEmailLine(b.detail || "", 400);
    if (!EMAIL_RE.test(toEmail)) return res.status(400).json({ ok: false, error: "Valid email required." });
    if (isUnsafeInput(name) || isUnsafeInput(detail)) return res.status(400).json({ ok: false, error: "Unsafe input blocked." });

    const subjects = {
      forgot_password: "KHATU UNIVERSAL — Password Reset Request",
      forgot_email: "KHATU UNIVERSAL — Account Email Recovery",
      login_success: "KHATU UNIVERSAL — Welcome / Sign-In Notification",
    };
    const subject = subjects[type];
    const bodyText = `Hello ${name},\n\n${subject}\n${detail || "Event recorded on KHATU UNIVERSAL."}\nTime: ${new Date().toISOString()}\n\n— KHATU UNIVERSAL Security`;

    let deliveryStatus = EMAIL_SERVICE_ENABLED ? "logged-awaiting-mail-provider" : "paused";
    let sent = false;
    if (EMAIL_SERVICE_ENABLED) {
      try {
        const r = await dispatchEmailSmart(toEmail, subject, bodyText, { templateType: type, name });
        if (r && r.sent) {
          deliveryStatus = "sent-via-" + (r.provider || "provider");
          sent = true;
        }
      } catch (e) {
        deliveryStatus = "delivery-error-" + String(e?.code || "unknown").slice(0, 24);
      }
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
