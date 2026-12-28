# KHATU UNIVERSAL — Official Website & Hardened Python Backend

This repository now includes a **hardened Python (FastAPI) backend** (`app.py`) alongside the patched frontend template (`templates/app.html`) and a hardened fallback `server.js`.

## What Was Fixed & Upgraded

### Critical Security Fixes
1. **No Source-Code Exposure**: Previously `server.js` ran `express.static(__dirname)`, which allowed anyone to download `server.js`, `package.json`, and other root files. Now only `/static` and `/downloads` are mounted; the HTML app is served from `templates/app.html`.
2. **Real Authentication & Authorization (`app.py`)**:
   - Cryptographically verifies Google Sign-In ID tokens via `POST /api/auth/google` using `google-auth`.
   - Issues an **HMAC-SHA256 signed `HttpOnly`, `Secure`, `SameSite=Lax` session cookie**.
   - Protects `/api/profile`, `/api/experiments`, `/api/agent-builds`, and `/api/workspace` so users can only access **their own** data (derived from the verified session, never trusted from client query/body parameters).
   - Server ignores client-supplied `role` and `freeTier` fields (fixes privilege escalation).
3. **Support Ticket & Email Relay Protection**:
   - Public `POST /api/tickets` can no longer overwrite existing ticket statuses/notes (`ON CONFLICT DO NOTHING`).
   - Anonymous `GET /api/tickets` returns status metadata only (no email/name/message PII leakage). Admin updates use `PUT /api/tickets/{id}` with `X-Admin-Key`.
   - `GET /api/db-stats` requires `X-Admin-Key`.
   - `POST /api/notify-email` is strictly rate-limited (3 requests / 10 min per IP), and `login_success` requires an authenticated session.
4. **Database TLS & Injection Safety**:
   - Removed `ssl: { rejectUnauthorized: false }` — enforces verified TLS (`PGSSLMODE=require` by default).
   - All SQL queries remain strictly parameterized.
5. **Turnstile Fail-Closed**:
   - Both `app.py` and the frontend now **fail closed** on production (`khatuuniversal.in`) if `TURNSTILE_SECRET_KEY` is missing or verification fails/errors.
6. **Frontend XSS & `postMessage` Fixes**:
   - Fixed unescaped `innerHTML` sinks in `checkTicketInline`, `runBuildStream`, `runPreviewWithConsole`, `runUnifiedBuild`, and `kuTriggerLabBoom`.
   - Added `ev.source === iframe.contentWindow` verification to both `postMessage` listeners.
   - Replaced unsafe inline `onclick="alert('...')"` with a safe DOM event listener in auto-converted cards.
   - Defaulted API base URL to same-origin when running on Render or localhost.
7. **HTTP Security Headers & Strict CORS**:
   - Added `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, and `Strict-Transport-Security`.
   - Removed wildcard `*.vercel.app` CORS regex; only exact origins in `ALLOWED_ORIGINS` are permitted.
   - Added sliding-window rate limiting and 1.5 MB payload size guard.

---

## Important Note About `index.html` vs Python
Browsers always render **HTML, CSS, and JavaScript** — even when powered by Python. Moving the backend to **Python (FastAPI)** improves security not by hiding HTML from the browser, but by keeping **authentication, authorization, database credentials, API keys, validation, rate limiting, and security headers** strictly on the server.

---

## Running Locally (Python FastAPI)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your DATABASE_URL, SESSION_SECRET, ADMIN_API_KEY, TURNSTILE_SECRET_KEY
uvicorn app:app --host 0.0.0.0 --port 8000
```

For quick UI-only local preview without PostgreSQL:
```bash
ALLOW_DEV_NO_DB=true ALLOW_INSECURE_DEV=true COOKIE_SECURE=false uvicorn app:app --port 8000
```

## Deploying on Render (Recommended)
A `render.yaml` Blueprint is included:
- **Runtime**: Python 3.12
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn app:app --host 0.0.0.0 --port $PORT`
- **Required Env Vars**: `DATABASE_URL`, `SESSION_SECRET`, `ADMIN_API_KEY`, `TURNSTILE_SECRET_KEY`, `ALLOWED_ORIGINS`

> **Note about GitHub Pages (`CNAME`):** GitHub Pages only serves static files (`index.html`). It cannot run Python (`app.py`) or Node.js (`server.js`). Point `khatuuniversal.in` to your Render Python service to activate full server-side security.

> **Security Follow-Up:** Since the repo was previously made public for review, make sure to **switch it back to Private** after merging and rotate any API keys/secrets stored outside this repo if needed.

---

## खाटू स्टोर (KHATU STORE) & Layerbase 5GB Database Sync

All website data, **KHATU STORE** apps/APKs (up to 25 MB per APK stored directly in PostgreSQL `BYTEA` so downloads persist across Render restarts), version updates, user reviews, download counts, and **GitHub repository metadata** are stored in **Layerbase 5GB PostgreSQL** (`DATABASE_URL`).

### New Tables (auto-created by `app.py` on startup)
- `store_apps` — app catalog, category, description, latest version, download count
- `store_app_versions` — version history, changelog, SHA-256 checksum, `.apk` bytes or HTTPS URL
- `store_reviews` — authenticated 1–5 star user ratings & reviews (1 per user per app)
- `store_download_logs` — download audit log
- `github_repo_sync` — synced GitHub repo info, latest commit, releases, and file inventory

### New Endpoints
- `GET /api/store/apps` — search & filter catalog
- `GET /api/store/apps/{slug}` — app details & version history
- `GET /api/store/apps/{slug}/reviews` — list reviews
- `POST /api/store/apps/{slug}/reviews` — add/update review (requires Google Sign-In session)
- `GET /api/store/apps/{slug}/download` — real `.apk` download (`application/vnd.android.package-archive` + `X-APK-SHA256`)
- `POST /api/store/apps` — admin-only (`X-Admin-Key`) multipart `.apk` upload / update publisher
- `GET /api/github/status` & `POST /api/github/sync` (`X-Admin-Key`) — sync GitHub metadata to Layerbase 5GB DB