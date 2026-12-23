const { Pool } = require("pg");

let pool;
let schemaReady = false;

function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing in Vercel Environment Variables.");
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 5,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 8000,
    });
  }
  return pool;
}

async function ensureSchema() {
  const p = getPool();
  if (schemaReady) return p;
  await p.query(`
    CREATE TABLE IF NOT EXISTS users (account_key TEXT PRIMARY KEY, email TEXT, display_name TEXT, role TEXT DEFAULT 'Visitor', joined_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW());
    CREATE TABLE IF NOT EXISTS lab_plans (account_key TEXT PRIMARY KEY, free_tier BOOLEAN DEFAULT FALSE, updated_at TIMESTAMPTZ DEFAULT NOW());
    CREATE TABLE IF NOT EXISTS lab_experiments (id SERIAL PRIMARY KEY, account_key TEXT NOT NULL, equation TEXT NOT NULL, rx_type TEXT, items_json TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
    CREATE TABLE IF NOT EXISTS support_tickets (ticket_id TEXT PRIMARY KEY, name TEXT, email TEXT, topic TEXT, message TEXT, status TEXT DEFAULT 'Received', note TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
    CREATE TABLE IF NOT EXISTS agent_builds (id SERIAL PRIMARY KEY, account_key TEXT NOT NULL, title TEXT NOT NULL, prompt TEXT, model TEXT DEFAULT 'builtin', code_html TEXT NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW());
    CREATE TABLE IF NOT EXISTS user_workspace (account_key TEXT NOT NULL, data_key TEXT NOT NULL, data_value TEXT, updated_at TIMESTAMPTZ DEFAULT NOW(), PRIMARY KEY (account_key, data_key));
    CREATE TABLE IF NOT EXISTS activity_logs (id SERIAL PRIMARY KEY, account_key TEXT, action TEXT NOT NULL, detail TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
    CREATE TABLE IF NOT EXISTS email_logs (id SERIAL PRIMARY KEY, event_type TEXT NOT NULL, to_email TEXT, display_name TEXT, status TEXT DEFAULT 'logged', detail TEXT, created_at TIMESTAMPTZ DEFAULT NOW());
  `);
  schemaReady = true;
  return p;
}

const isUnsafe = (s) => /(<\s*\/?\s*(script|iframe|object|embed)\b|javascript\s*:)/i.test(String(s || ""));

module.exports = async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") return res.status(204).end();

  const urlPath = String(req.url || "").split("?")[0].replace(/\/+$/, "");
  const route = urlPath.replace(/^\/api/, "") || "/health";

  try {
    // Turnstile (no DB needed)
    if (route === "/verify-turnstile" && req.method === "POST") {
      const token = String((req.body && req.body.token) || "").trim();
      const secret = process.env.TURNSTILE_SECRET_KEY || "";
      if (!secret) return res.status(200).json({ ok: true, mode: "sitekey-only" });
      if (!token) return res.status(400).json({ ok: false, error: "Missing token" });
      const cf = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
      });
      const data = await cf.json();
      return res.status(200).json({ ok: Boolean(data && data.success) });
    }

    const db = await ensureSchema();
    const b = req.body || {};

    if (route === "/health") {
      await db.query("SELECT 1");
      return res.status(200).json({ ok: true, db: "layerbase-5gb-connected", runtime: "vercel-single-api" });
    }

    if (route === "/db-stats") {
      const r = await db.query(`SELECT
        (SELECT COUNT(*) FROM users)::int AS users,
        (SELECT COUNT(*) FROM support_tickets)::int AS tickets,
        (SELECT COUNT(*) FROM lab_experiments)::int AS experiments,
        (SELECT COUNT(*) FROM agent_builds)::int AS agent_builds,
        (SELECT COUNT(*) FROM user_workspace)::int AS workspace_items,
        (SELECT COUNT(*) FROM email_logs)::int AS email_logs`);
      return res.status(200).json({ ok: true, stats: r.rows[0] });
    }

    if (route === "/tickets") {
      if (req.method === "GET") {
        const id = String(req.query.id || "").trim().toUpperCase().replace(/^#/, "").slice(0, 20);
        if (!id) return res.status(400).json({ ok: false, error: "Ticket ID required." });
        const r = await db.query("SELECT ticket_id AS id, name, topic, message AS msg, status, note, created_at FROM support_tickets WHERE UPPER(ticket_id) = $1 LIMIT 1", [id]);
        if (!r.rows.length) return res.status(404).json({ ok: false, error: "Ticket not found." });
        return res.status(200).json({ ok: true, ticket: r.rows[0] });
      }
      if (req.method === "POST") {
        const id = String(b.id || "").trim().toUpperCase().slice(0, 20);
        const name = String(b.name || "").trim().slice(0, 80);
        const msg = String(b.msg || "").trim().slice(0, 2000);
        if (!id || !name || !msg || isUnsafe(name) || isUnsafe(msg)) return res.status(400).json({ ok: false, error: "Invalid ticket input." });
        await db.query(
          "INSERT INTO support_tickets (ticket_id, name, email, topic, message, status, note) VALUES ($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (ticket_id) DO UPDATE SET status=EXCLUDED.status, note=EXCLUDED.note",
          [id, name, String(b.email || "").slice(0, 120), String(b.topic || "Support").slice(0, 80), msg, String(b.status || "Received").slice(0, 40), String(b.note || "").slice(0, 300)]
        );
        return res.status(200).json({ ok: true, id });
      }
    }

    if (route === "/profile") {
      if (req.method === "GET") {
        const key = String(req.query.key || "").trim().toLowerCase().slice(0, 140);
        if (!key) return res.status(400).json({ ok: false, error: "Account key required." });
        const u = await db.query("SELECT account_key, email, display_name, role, joined_at FROM users WHERE account_key=$1 LIMIT 1", [key]);
        const p = await db.query("SELECT free_tier FROM lab_plans WHERE account_key=$1 LIMIT 1", [key]);
        return res.status(200).json({ ok: true, profile: u.rows[0] || null, freeTier: p.rows.length ? Boolean(p.rows[0].free_tier) : false });
      }
      if (req.method === "POST") {
        const key = String(b.accountKey || "").trim().toLowerCase().slice(0, 140);
        if (!key) return res.status(400).json({ ok: false, error: "Account key required." });
        if (b.displayName || b.email) {
          await db.query(
            "INSERT INTO users (account_key, email, display_name, role, updated_at) VALUES ($1,$2,$3,$4,NOW()) ON CONFLICT (account_key) DO UPDATE SET display_name=COALESCE(NULLIF(EXCLUDED.display_name,''), users.display_name), role=EXCLUDED.role, updated_at=NOW()",
            [key, String(b.email || "").slice(0, 120), String(b.displayName || "").slice(0, 80), String(b.role || "Visitor").slice(0, 40)]
          );
        }
        if (typeof b.freeTier === "boolean") {
          await db.query("INSERT INTO lab_plans (account_key, free_tier, updated_at) VALUES ($1,$2,NOW()) ON CONFLICT (account_key) DO UPDATE SET free_tier=EXCLUDED.free_tier, updated_at=NOW()", [key, b.freeTier]);
        }
        return res.status(200).json({ ok: true });
      }
    }

    if (route === "/experiments") {
      if (req.method === "GET") {
        const key = String(req.query.key || "").trim().toLowerCase().slice(0, 140);
        const r = await db.query("SELECT id, equation AS eq, rx_type AS type, items_json, created_at FROM lab_experiments WHERE account_key=$1 ORDER BY id DESC LIMIT 30", [key]);
        return res.status(200).json({ ok: true, saved: r.rows.map((row) => ({ id: row.id, eq: row.eq, type: row.type, items: JSON.parse(row.items_json || "[]"), createdAt: row.created_at })) });
      }
      if (req.method === "POST") {
        const key = String(b.accountKey || "").trim().toLowerCase().slice(0, 140);
        const eq = String(b.eq || "").trim().slice(0, 200);
        if (!key || !eq) return res.status(400).json({ ok: false, error: "Missing fields." });
        await db.query("INSERT INTO lab_experiments (account_key, equation, rx_type, items_json) VALUES ($1,$2,$3,$4)", [key, eq, String(b.type || "Experiment").slice(0, 80), JSON.stringify(Array.isArray(b.items) ? b.items.slice(0, 8) : [])]);
        return res.status(200).json({ ok: true });
      }
    }

    if (route === "/agent-builds" || route.startsWith("/agent-builds/")) {
      if (req.method === "GET") {
        const key = String(req.query.key || "guest").trim().toLowerCase().slice(0, 140);
        const r = await db.query("SELECT id, title, prompt, model, code_html AS code, created_at FROM agent_builds WHERE account_key=$1 ORDER BY id DESC LIMIT 50", [key]);
        return res.status(200).json({ ok: true, builds: r.rows });
      }
      if (req.method === "POST") {
        const key = String(b.accountKey || "guest").trim().toLowerCase().slice(0, 140);
        const code = String(b.code || "").slice(0, 500000);
        if (!code) return res.status(400).json({ ok: false, error: "Code required." });
        const r = await db.query("INSERT INTO agent_builds (account_key, title, prompt, model, code_html) VALUES ($1,$2,$3,$4,$5) RETURNING id, created_at", [key, String(b.title || "AI Build").slice(0, 180), String(b.prompt || "").slice(0, 2000), String(b.model || "builtin").slice(0, 60), code]);
        return res.status(200).json({ ok: true, id: r.rows[0].id, createdAt: r.rows[0].created_at });
      }
      if (req.method === "DELETE") {
        const id = parseInt(route.split("/")[2] || req.query.id || "", 10);
        const key = String(req.query.key || "guest").trim().toLowerCase().slice(0, 140);
        if (!Number.isFinite(id) || id <= 0) return res.status(400).json({ ok: false, error: "Invalid ID." });
        await db.query("DELETE FROM agent_builds WHERE id=$1 AND account_key=$2", [id, key]);
        return res.status(200).json({ ok: true });
      }
    }

    if (route === "/workspace") {
      if (req.method === "GET") {
        const key = String(req.query.key || "guest").trim().toLowerCase().slice(0, 140);
        const r = await db.query("SELECT data_key, data_value FROM user_workspace WHERE account_key=$1", [key]);
        const map = {}; r.rows.forEach((row) => { map[row.data_key] = row.data_value; });
        return res.status(200).json({ ok: true, data: map });
      }
      if (req.method === "POST") {
        const key = String(b.accountKey || "guest").trim().toLowerCase().slice(0, 140);
        const dataKey = String(b.dataKey || "").trim().slice(0, 100);
        if (!dataKey) return res.status(400).json({ ok: false, error: "dataKey required." });
        await db.query("INSERT INTO user_workspace (account_key, data_key, data_value, updated_at) VALUES ($1,$2,$3,NOW()) ON CONFLICT (account_key, data_key) DO UPDATE SET data_value=EXCLUDED.data_value, updated_at=NOW()", [key, dataKey, String(b.dataValue ?? "").slice(0, 500000)]);
        return res.status(200).json({ ok: true });
      }
    }

    if (route === "/notify-email" && req.method === "POST") {
      const type = String(b.type || "").trim().toLowerCase();
      if (!["login_success", "forgot_password", "forgot_email"].includes(type)) return res.status(400).json({ ok: false, error: "Invalid event type." });
      const toEmail = String(b.email || "").trim().toLowerCase().slice(0, 140);
      const name = String(b.name || "User").trim().slice(0, 80);
      const detail = String(b.detail || "").trim().slice(0, 400);
      const subjects = { login_success: "KHATU UNIVERSAL — Login Alert", forgot_password: "KHATU UNIVERSAL — Password Reset Request", forgot_email: "KHATU UNIVERSAL — Account Email Recovery" };
      const subject = subjects[type];
      const fromAddr = process.env.MAIL_FROM || "noreply@khatuuniversal.in";
      const webhookUrl = (process.env.CF_EMAIL_WEBHOOK_URL || "").trim();
      const resendKey = (process.env.RESEND_API_KEY || "").trim();
      let deliveryStatus = "logged-awaiting-mail-provider", sent = false;

      if (webhookUrl && /^https:\/\//i.test(webhookUrl)) {
        const headers = { "Content-Type": "application/json" };
        if (process.env.CF_EMAIL_SECRET) headers["X-KU-Secret"] = process.env.CF_EMAIL_SECRET;
        const cf = await fetch(webhookUrl, { method: "POST", headers, body: JSON.stringify({ type, from: fromAddr, to: toEmail || undefined, name, subject, detail, timestamp: new Date().toISOString() }) });
        deliveryStatus = cf.ok ? "sent-via-cloudflare-worker" : "cloudflare-error-" + cf.status;
        sent = cf.ok;
      } else if (resendKey && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(toEmail)) {
        const rr = await fetch("https://api.resend.com/emails", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + resendKey }, body: JSON.stringify({ from: fromAddr, to: [toEmail], subject, text: `Hello ${name},\n\n${subject}\n${detail}\n\n— KHATU UNIVERSAL` }) });
        deliveryStatus = rr.ok ? "sent-via-resend" : "resend-error-" + rr.status;
        sent = rr.ok;
      }

      await db.query("INSERT INTO email_logs (event_type, to_email, display_name, status, detail) VALUES ($1,$2,$3,$4,$5)", [type, toEmail, name, deliveryStatus, detail]);
      return res.status(200).json({ ok: true, sent, status: deliveryStatus, type });
    }

    return res.status(404).json({ ok: false, error: "API route not found: " + route });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Server/Database error." });
  }
};
