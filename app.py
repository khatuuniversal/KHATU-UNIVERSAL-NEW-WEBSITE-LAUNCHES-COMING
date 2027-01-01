"""Hardened Python FastAPI backend for KHATU UNIVERSAL.

Replaces raw root static hosting of index.html + unauthenticated Express endpoints
with:
- Template rendering from templates/app.html (source code files are never exposed)
- Strict security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, COOP)
- Cryptographic Google Sign-In ID token verification + HMAC-SHA256 HttpOnly sessions
- Per-user server-side authorization (no client-trusted account keys or roles)
- Strict CORS allowlist, sliding-window rate limiting, and fail-closed Turnstile checks
- Parameterized PostgreSQL queries via psycopg3 with verified TLS
"""

from __future__ import annotations

import asyncio
import base64
import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import threading
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Literal, Optional
from urllib.parse import urlparse

import httpx
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, Request, Response, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, PlainTextResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from pydantic import BaseModel, Field, field_validator

load_dotenv()

logger = logging.getLogger("khatu_universal")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

BASE_DIR = Path(__file__).resolve().parent
TEMPLATES_DIR = BASE_DIR / "templates"
STATIC_DIR = BASE_DIR / "static"
DOWNLOADS_DIR = BASE_DIR / "downloads"

TEMPLATES_DIR.mkdir(exist_ok=True)
STATIC_DIR.mkdir(exist_ok=True)
DOWNLOADS_DIR.mkdir(exist_ok=True)

# --- Environment & Security Configuration ---
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
PGSSLMODE = os.getenv("PGSSLMODE", "require").strip().lower()
if PGSSLMODE not in {"require", "verify-ca", "verify-full", "prefer", "disable"}:
    PGSSLMODE = "require"

ALLOW_INSECURE_DEV = os.getenv("ALLOW_INSECURE_DEV", "false").lower() == "true"
ALLOW_DEV_NO_DB = os.getenv("ALLOW_DEV_NO_DB", "false").lower() == "true"
COOKIE_SECURE = os.getenv("COOKIE_SECURE", "true").lower() != "false"
SESSION_COOKIE_NAME = "ku_session"
SESSION_TTL_SECONDS = 60 * 60 * 24 * 7  # 7 days

DEFAULT_GOOGLE_CLIENT_ID = (
    "898918999674-56765ppo3jh2njtsmnav671tn8hd2br8.apps.googleusercontent.com"
)
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", DEFAULT_GOOGLE_CLIENT_ID).strip()

_raw_session_secret = os.getenv("SESSION_SECRET", "").strip()
if not _raw_session_secret:
    if ALLOW_INSECURE_DEV:
        _raw_session_secret = secrets.token_urlsafe(48)
        logger.warning("SESSION_SECRET missing; generated ephemeral dev secret.")
    else:
        logger.warning(
            "SESSION_SECRET is not set! Using ephemeral secret — sessions reset on restart. "
            "Set SESSION_SECRET in production."
        )
        _raw_session_secret = secrets.token_urlsafe(48)
SESSION_SECRET = _raw_session_secret.encode("utf-8")

ADMIN_API_KEY = os.getenv("ADMIN_API_KEY", "").strip()
TURNSTILE_SECRET_KEY = os.getenv("TURNSTILE_SECRET_KEY", "").strip()
TURNSTILE_EXPECTED_HOSTNAMES = {
    h.strip().lower()
    for h in os.getenv("TURNSTILE_EXPECTED_HOSTNAMES", "khatuuniversal.in,www.khatuuniversal.in").split(",")
    if h.strip()
}

DEFAULT_ORIGINS = [
    "https://khatuuniversal.in",
    "https://www.khatuuniversal.in",
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:8000",
]
_env_origins = [
    o.strip().rstrip("/")
    for o in os.getenv("ALLOWED_ORIGINS", "").split(",")
    if o.strip()
]
ALLOWED_ORIGINS = list(dict.fromkeys(_env_origins or DEFAULT_ORIGINS))

MAIL_FROM = os.getenv("MAIL_FROM", "noreply@khatuuniversal.in").strip()
CF_EMAIL_WEBHOOK_URL = os.getenv("CF_EMAIL_WEBHOOK_URL", "").strip()
CF_EMAIL_SECRET = os.getenv("CF_EMAIL_SECRET", "").strip()
RESEND_API_KEY = os.getenv("RESEND_API_KEY", "").strip()
GITHUB_REPO = os.getenv("GITHUB_REPO", "khatuuniversal/KHATU-UNIVERSAL-NEW-WEBSITE-LAUNCHES-COMING").strip()
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "").strip()
MAX_APK_UPLOAD_BYTES = 25 * 1024 * 1024  # 25 MB stored persistently in Layerbase 5GB PostgreSQL
SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$")
REPO_RE = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")
ALLOWED_STORE_CATEGORIES = {"Apps", "Productivity", "Education", "AI Tools", "Utilities", "Games"}

EMAIL_RE = re.compile(r"^[^@\s]{1,64}@[^@\s]{1,253}\.[^@\s]{2,24}$")
TICKET_ID_RE = re.compile(r"^[A-Z0-9-]{4,24}$")
ACCOUNT_KEY_RE = re.compile(r"^[a-z0-9._:@+-]{2,140}$")
DATA_KEY_RE = re.compile(r"^[a-zA-Z0-9._:-]{1,100}$")
UNSAFE_INPUT_RE = re.compile(
    r"(<\s*/?\s*(script|iframe|object|embed|svg|math|link|style)\b|javascript\s*:|on[a-z]+\s*=)",
    re.IGNORECASE,
)


def is_unsafe_text(value: str) -> bool:
    return bool(UNSAFE_INPUT_RE.search(value or ""))


def is_safe_https_url(raw_url: str) -> bool:
    try:
        parsed = urlparse(raw_url)
        return parsed.scheme == "https" and bool(parsed.netloc)
    except Exception:
        return False


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()[:64]
    return (request.client.host if request.client else "unknown")[:64]


# --- Thread-safe in-memory sliding-window rate limiter ---
class RateLimiter:
    def __init__(self) -> None:
        self._buckets: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()
        self._last_prune = time.monotonic()

    def allow(self, key: str, limit: int, window_seconds: int) -> bool:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            # Periodic cleanup to keep memory bounded
            if now - self._last_prune > 300:
                stale_keys = [k for k, q in self._buckets.items() if not q or q[-1] < now - 3600]
                for k in stale_keys:
                    del self._buckets[k]
                self._last_prune = now

            bucket = self._buckets[key]
            while bucket and bucket[0] < cutoff:
                bucket.popleft()
            if len(bucket) >= limit:
                return False
            bucket.append(now)
            return True


rate_limiter = RateLimiter()


def enforce_rate_limit(request: Request, scope: str, limit: int, window_seconds: int) -> None:
    ip = get_client_ip(request)
    if not rate_limiter.allow(f"{scope}:{ip}", limit, window_seconds):
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait and try again.",
        )


# --- HMAC-SHA256 Signed Session Cookies ---
def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def create_session_token(account_key: str, email: str, name: str, picture: str = "") -> str:
    payload = {
        "sub": account_key,
        "email": email,
        "name": name[:80],
        "pic": picture if picture.startswith("https://") else "",
        "exp": int(time.time()) + SESSION_TTL_SECONDS,
    }
    raw = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = _b64url_encode(hmac.new(SESSION_SECRET, raw.encode("ascii"), hashlib.sha256).digest())
    return f"{raw}.{sig}"


def verify_session_token(token: str) -> Optional[dict[str, Any]]:
    if not token or "." not in token or len(token) > 4096:
        return None
    parts = token.split(".", 1)
    if len(parts) != 2:
        return None
    raw, sig = parts
    expected = _b64url_encode(hmac.new(SESSION_SECRET, raw.encode("ascii"), hashlib.sha256).digest())
    if not hmac.compare_digest(sig, expected):
        return None
    try:
        payload = json.loads(_b64url_decode(raw).decode("utf-8"))
    except Exception:
        return None
    if not isinstance(payload, dict):
        return None
    if int(payload.get("exp", 0)) < int(time.time()):
        return None
    sub = str(payload.get("sub", "")).strip().lower()
    if not ACCOUNT_KEY_RE.match(sub):
        return None
    payload["sub"] = sub
    return payload


def get_optional_session(request: Request) -> Optional[dict[str, Any]]:
    token = request.cookies.get(SESSION_COOKIE_NAME, "")
    if not token:
        auth = request.headers.get("authorization", "")
        if auth.lower().startswith("bearer "):
            token = auth[7:].strip()
    return verify_session_token(token)


def require_session(request: Request) -> dict[str, Any]:
    session = get_optional_session(request)
    if not session:
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Please sign in with Google.",
        )
    return session


def is_admin_request(request: Request) -> bool:
    if not ADMIN_API_KEY:
        return False
    provided = request.headers.get("x-admin-key", "").strip()
    return bool(provided) and hmac.compare_digest(provided, ADMIN_API_KEY)


def require_admin(request: Request) -> None:
    if not ADMIN_API_KEY:
        raise HTTPException(status_code=503, detail="Admin endpoints are disabled.")
    if not is_admin_request(request):
        raise HTTPException(status_code=403, detail="Forbidden.")


# --- PostgreSQL Pool Management ---
db_pool: Any = None



def _load_static_catalog() -> list[dict[str, Any]]:
    cat_path = DOWNLOADS_DIR / "catalog.json"
    if not cat_path.exists():
        return []
    try:
        items = json.loads(cat_path.read_text(encoding="utf-8"))
        return items if isinstance(items, list) else []
    except Exception:
        logger.exception("Failed reading downloads/catalog.json")
        return []


def _seed_store_apps_into_db() -> None:
    if db_pool is None:
        return
    items = _load_static_catalog()
    if not items:
        return
    with db_pool.connection() as conn:
        with conn.cursor() as cur:
            for item in items:
                slug = str(item.get("slug") or "").strip().lower()
                filename = Path(str(item.get("filename") or "")).name
                if not SLUG_RE.match(slug) or not filename.lower().endswith(".apk"):
                    continue
                apk_path = DOWNLOADS_DIR / filename
                apk_bytes = apk_path.read_bytes() if apk_path.exists() else None
                if not apk_bytes:
                    continue
                sha = hashlib.sha256(apk_bytes).hexdigest()
                size = len(apk_bytes)
                ver_name = str(item.get("versionName") or "1.0.0")[:40]
                ver_code = int(item.get("versionCode") or 1)
                cur.execute(
                    """
                    INSERT INTO store_apps (
                      slug, name, developer, package_name, category, short_desc, description,
                      icon_url, featured, latest_version_name, latest_version_code, updated_at
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
                    ON CONFLICT (slug) DO NOTHING
                    """,
                    (
                        slug,
                        str(item.get("name") or slug)[:100],
                        str(item.get("developer") or "KHATU UNIVERSAL")[:80],
                        str(item.get("packageName") or "")[:120],
                        str(item.get("category") or "Apps")[:40],
                        str(item.get("shortDesc") or "")[:200],
                        str(item.get("description") or "")[:5000],
                        str(item.get("iconUrl") or "")[:500],
                        bool(item.get("featured", False)),
                        ver_name,
                        ver_code,
                    ),
                )
                cur.execute(
                    """
                    INSERT INTO store_app_versions (
                      app_slug, version_name, version_code, changelog, filename,
                      size_bytes, sha256, apk_bytes, external_url, is_latest
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, %s, %s, '', TRUE)
                    ON CONFLICT (app_slug, version_code) DO NOTHING
                    """,
                    (
                        slug,
                        ver_name,
                        ver_code,
                        str(item.get("changelog") or "Initial release")[:2000],
                        filename,
                        size,
                        sha,
                        apk_bytes,
                    ),
                )
        conn.commit()
    logger.info("Seeded %d default KHATU STORE apps into Layerbase PostgreSQL.", len(items))


def init_db_pool() -> None:
    global db_pool
    if not DATABASE_URL:
        if ALLOW_DEV_NO_DB:
            logger.warning("Running without PostgreSQL because ALLOW_DEV_NO_DB=true.")
            return
        raise RuntimeError(
            "DATABASE_URL is missing. Set DATABASE_URL in .env (or set ALLOW_DEV_NO_DB=true for UI-only dev)."
        )
    from psycopg_pool import ConnectionPool

    db_pool = ConnectionPool(
        conninfo=DATABASE_URL,
        min_size=1,
        max_size=10,
        timeout=8.0,
        kwargs={"sslmode": PGSSLMODE, "connect_timeout": 8},
        open=True,
    )
    with db_pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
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
                """
            )
        conn.commit()
    logger.info("PostgreSQL schema initialized (sslmode=%s).", PGSSLMODE)
    _seed_store_apps_into_db()


def require_db() -> Any:
    if db_pool is None:
        raise HTTPException(status_code=503, detail="Database is not connected.")
    return db_pool


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db_pool()
    yield
    if db_pool is not None:
        db_pool.close()


# --- FastAPI Application ---
app = FastAPI(
    title="KHATU UNIVERSAL Secure API",
    version="2.0.0",
    docs_url="/api/docs" if ALLOW_INSECURE_DEV else None,
    redoc_url=None,
    openapi_url="/api/openapi.json" if ALLOW_INSECURE_DEV else None,
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "X-Admin-Key"],
)


# Security Headers + Body Size Guard
CONTENT_SECURITY_POLICY = "; ".join(
    [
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
    ]
)


@app.middleware("http")
async def security_headers_and_limits(request: Request, call_next):
    # Global lightweight rate limit for API traffic
    if request.url.path.startswith("/api/"):
        if not rate_limiter.allow(f"global:{get_client_ip(request)}", 120, 60):
            return JSONResponse(
                status_code=429,
                content={"ok": False, "error": "Too many requests."},
            )
    # Allow up to 26 MB only for multipart APK/AAB uploads on /api/store/apps and /api/store/submissions
    is_apk_upload = request.method == "POST" and request.url.path in ("/api/store/apps", "/api/store/submissions")
    max_body = (MAX_APK_UPLOAD_BYTES + 1_048_576) if is_apk_upload else 1_572_864
    content_length = request.headers.get("content-length")
    if content_length and content_length.isdigit() and int(content_length) > max_body:
        return JSONResponse(
            status_code=413,
            content={"ok": False, "error": "Payload too large."},
        )

    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(self)"
    response.headers["Cross-Origin-Opener-Policy"] = "same-origin-allow-popups"
    response.headers["Content-Security-Policy"] = CONTENT_SECURITY_POLICY
    if COOKIE_SECURE:
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    if request.url.path.startswith("/static/img/") or request.url.path.startswith("/static/store-icons/") or request.url.path.startswith("/static/css/") or request.url.path.startswith("/static/js/"):
        response.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    return response


# Only expose safe asset directories — NEVER root source files
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
app.mount("/downloads", StaticFiles(directory=str(DOWNLOADS_DIR)), name="downloads")
SERVICES_DIR = BASE_DIR / "services"
TOOLS_DIR = BASE_DIR / "tools"
DATA_DIR = BASE_DIR / "data"
if SERVICES_DIR.exists():
    app.mount("/services", StaticFiles(directory=str(SERVICES_DIR), html=True), name="services")
if TOOLS_DIR.exists():
    app.mount("/tools", StaticFiles(directory=str(TOOLS_DIR), html=True), name="tools")
if DATA_DIR.exists():
    app.mount("/data", StaticFiles(directory=str(DATA_DIR)), name="data")
UNIVERSE_DIR = BASE_DIR / "universe"
CORE_DIR = BASE_DIR / "core"
if UNIVERSE_DIR.exists():
    app.mount("/universe", StaticFiles(directory=str(UNIVERSE_DIR), html=True), name="universe")
if CORE_DIR.exists():
    app.mount("/core", StaticFiles(directory=str(CORE_DIR)), name="core")
PRO_DIR = BASE_DIR / "pro"
if PRO_DIR.exists():
    app.mount("/pro", StaticFiles(directory=str(PRO_DIR), html=True), name="pro")
SOFTWARE_DIR = BASE_DIR / "software"


@app.get("/software/sw.js")
async def serve_software_sw():
    sw_file = SOFTWARE_DIR / "sw.js"
    if not sw_file.exists():
        raise HTTPException(status_code=404, detail="Service worker not found")
    return FileResponse(
        str(sw_file),
        media_type="application/javascript",
        headers={"Cache-Control": "no-cache", "Service-Worker-Allowed": "/software/"},
    )


@app.get("/software/manifests/{filename}")
async def serve_software_manifest(filename: str):
    if ".." in filename or "/" in filename or not filename.endswith(".webmanifest"):
        raise HTTPException(status_code=404, detail="Manifest not found")
    man_file = SOFTWARE_DIR / "manifests" / filename
    if not man_file.exists():
        raise HTTPException(status_code=404, detail="Manifest not found")
    return FileResponse(str(man_file), media_type="application/manifest+json")


@app.get("/software", response_class=HTMLResponse)
@app.get("/software/{slug}", response_class=HTMLResponse)
async def serve_software_hub(slug: str = ""):
    shell = SOFTWARE_DIR / "index.html"
    if not shell.exists():
        raise HTTPException(status_code=404, detail="Software Hub not found")
    # Reject accidental .html suffixes or path traversal cleanly
    if slug and (".." in slug or "/" in slug or slug.lower().endswith(".html")):
        raise HTTPException(status_code=404, detail="Software route not found")
    return HTMLResponse(content=shell.read_text(encoding="utf-8"))


try:
    from core.ecosystem_api import router as ecosystem_router
    app.include_router(ecosystem_router)
except Exception as _eco_err:  # pragma: no cover
    logger.warning("Could not mount ecosystem_api router: %s", _eco_err)

try:
    from core.email_service import router as email_router
    app.include_router(email_router)
except Exception as _mail_err:  # pragma: no cover
    logger.warning("Could not mount email_service router: %s", _mail_err)


# --- Pydantic Request Schemas ---
class GoogleAuthRequest(BaseModel):
    credential: str = Field(..., min_length=20, max_length=4096)


class TicketCreateRequest(BaseModel):
    id: str = Field(..., min_length=4, max_length=24)
    name: str = Field(..., min_length=1, max_length=80)
    email: str = Field(default="", max_length=120)
    topic: str = Field(default="Support", max_length=80)
    msg: str = Field(..., min_length=1, max_length=2000)

    @field_validator("id")
    @classmethod
    def validate_id(cls, v: str) -> str:
        cleaned = v.strip().upper().lstrip("#")
        if not TICKET_ID_RE.match(cleaned):
            raise ValueError("Invalid ticket ID format.")
        return cleaned


class TicketAdminUpdateRequest(BaseModel):
    status: str = Field(..., min_length=1, max_length=40)
    note: str = Field(default="", max_length=300)


class ProfileUpdateRequest(BaseModel):
    displayName: str = Field(default="", max_length=80)


class ExperimentCreateRequest(BaseModel):
    eq: str = Field(..., min_length=1, max_length=200)
    type: str = Field(default="Experiment", max_length=80)
    items: list[Any] = Field(default_factory=list, max_length=8)


class AgentBuildCreateRequest(BaseModel):
    title: str = Field(default="AI Build", max_length=180)
    prompt: str = Field(default="", max_length=2000)
    model: str = Field(default="builtin", max_length=60)
    code: str = Field(..., min_length=1, max_length=250_000)


class WorkspaceUpsertRequest(BaseModel):
    dataKey: str = Field(..., min_length=1, max_length=100)
    dataValue: str = Field(default="", max_length=250_000)

    @field_validator("dataKey")
    @classmethod
    def validate_data_key(cls, v: str) -> str:
        cleaned = v.strip()
        if not DATA_KEY_RE.match(cleaned):
            raise ValueError("Invalid workspace key format.")
        return cleaned


class NotifyEmailRequest(BaseModel):
    type: Literal["login_success", "forgot_password", "forgot_email"]
    email: str = Field(default="", max_length=140)
    name: str = Field(default="User", max_length=80)
    detail: str = Field(default="", max_length=400)


class TurnstileVerifyRequest(BaseModel):
    token: str = Field(..., min_length=1, max_length=4096)


# --- Routes ---
_HOME_CACHE: dict[str, Any] = {"mtime": -1, "html": ""}


@app.get("/", response_class=HTMLResponse)
def serve_home():
    app_template = TEMPLATES_DIR / "app.html"
    if not app_template.exists():
        return HTMLResponse("<h1>Template missing</h1>", status_code=500)
    mtime = app_template.stat().st_mtime_ns
    if _HOME_CACHE["mtime"] != mtime or not _HOME_CACHE["html"]:
        _HOME_CACHE["html"] = app_template.read_text(encoding="utf-8")
        _HOME_CACHE["mtime"] = mtime
    return HTMLResponse(
        content=_HOME_CACHE["html"],
        headers={"Cache-Control": "public, max-age=60, stale-while-revalidate=300"},
    )


@app.get("/robots.txt")
def serve_robots_txt():
    path = BASE_DIR / "robots.txt"
    if not path.exists():
        return PlainTextResponse("User-agent: *\nAllow: /\n", status_code=200)
    return FileResponse(
        path,
        media_type="text/plain; charset=utf-8",
        headers={"Cache-Control": "public, max-age=3600, stale-while-revalidate=86400"},
    )


@app.get("/sitemap.xml")
def serve_sitemap_xml():
    path = BASE_DIR / "sitemap.xml"
    if not path.exists():
        return Response("<?xml version='1.0' encoding='UTF-8'?><urlset xmlns='http://www.sitemaps.org/schemas/sitemap/0.9'></urlset>", media_type="application/xml")
    return FileResponse(
        path,
        media_type="application/xml; charset=utf-8",
        headers={"Cache-Control": "public, max-age=3600, stale-while-revalidate=86400"},
    )


@app.get("/llms.txt")
def serve_llms_txt():
    path = BASE_DIR / "llms.txt"
    if not path.exists():
        return PlainTextResponse("# KHATU UNIVERSAL\nhttps://www.khatuuniversal.in/\n", status_code=200)
    return FileResponse(
        path,
        media_type="text/plain; charset=utf-8",
        headers={"Cache-Control": "public, max-age=3600, stale-while-revalidate=86400"},
    )


@app.get("/api/health")
def health_check():
    if db_pool is None:
        return JSONResponse(
            status_code=200 if ALLOW_DEV_NO_DB else 503,
            content={"ok": ALLOW_DEV_NO_DB, "db": "dev-no-db" if ALLOW_DEV_NO_DB else "disconnected"},
        )
    try:
        with db_pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1")
        return {"ok": True, "db": "layerbase-connected", "backend": "python-fastapi"}
    except Exception:
        logger.exception("Health check database query failed")
        return JSONResponse(status_code=500, content={"ok": False, "error": "Database connection failed."})


# --- Authentication (Google ID token -> signed HttpOnly session cookie) ---
@app.post("/api/auth/google")
def auth_google(body: GoogleAuthRequest, request: Request, response: Response):
    enforce_rate_limit(request, "auth_google", limit=20, window_seconds=300)
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(status_code=503, detail="Google Sign-In is not configured on the server.")
    try:
        claims = google_id_token.verify_oauth2_token(
            body.credential,
            google_requests.Request(),
            GOOGLE_CLIENT_ID,
        )
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid Google sign-in token.")

    email = str(claims.get("email", "")).strip().lower()
    email_verified = bool(claims.get("email_verified", False))
    if not email or not email_verified:
        raise HTTPException(status_code=401, detail="Verified Google email is required.")

    name = str(claims.get("name") or claims.get("given_name") or "Account").strip()[:80]
    picture = str(claims.get("picture") or "").strip()
    if picture and not is_safe_https_url(picture):
        picture = ""

    account_key = email
    token = create_session_token(account_key, email, name, picture)

    if db_pool is not None:
        try:
            with db_pool.connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO users (account_key, email, display_name, role, updated_at)
                        VALUES (%s, %s, %s, 'Visitor', NOW())
                        ON CONFLICT (account_key) DO UPDATE
                        SET email = EXCLUDED.email,
                            display_name = COALESCE(NULLIF(users.display_name, ''), EXCLUDED.display_name),
                            updated_at = NOW()
                        """,
                        (account_key, email, name),
                    )
                conn.commit()
        except Exception:
            logger.exception("Failed upserting user during Google sign-in")

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=token,
        max_age=SESSION_TTL_SECONDS,
        httponly=True,
        secure=COOKIE_SECURE,
        samesite="lax",
        path="/",
    )
    return {
        "ok": True,
        "user": {
            "accountKey": account_key,
            "email": email,
            "displayName": name,
            "picture": picture,
        },
    }


@app.get("/api/auth/me")
def auth_me(request: Request):
    session = get_optional_session(request)
    if not session:
        return {"ok": True, "authenticated": False, "user": None}
    return {
        "ok": True,
        "authenticated": True,
        "user": {
            "accountKey": session["sub"],
            "email": session.get("email", ""),
            "displayName": session.get("name", ""),
            "picture": session.get("pic", ""),
        },
    }


@app.post("/api/auth/logout")
def auth_logout(response: Response):
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")
    return {"ok": True}


# --- Support Tickets ---
@app.get("/api/tickets")
def get_ticket(
    request: Request,
    ticket_id: str = Query(..., alias="id", min_length=1, max_length=24),
):
    enforce_rate_limit(request, "ticket_get", limit=20, window_seconds=60)
    cleaned = ticket_id.strip().upper().lstrip("#")
    if not TICKET_ID_RE.match(cleaned):
        raise HTTPException(status_code=400, detail="Invalid ticket ID.")
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            if is_admin_request(request):
                cur.execute(
                    """
                    SELECT ticket_id, name, email, topic, message, status, note, created_at
                    FROM support_tickets WHERE UPPER(ticket_id) = %s LIMIT 1
                    """,
                    (cleaned,),
                )
                row = cur.fetchone()
                if not row:
                    raise HTTPException(status_code=404, detail="Ticket not found.")
                return {
                    "ok": True,
                    "ticket": {
                        "id": row[0],
                        "name": row[1],
                        "email": row[2],
                        "topic": row[3],
                        "msg": row[4],
                        "status": row[5],
                        "note": row[6],
                        "created_at": row[7].isoformat() if row[7] else None,
                    },
                }

            # Anonymous lookups return status metadata only (no PII/message leakage)
            cur.execute(
                """
                SELECT ticket_id, topic, status, note, created_at
                FROM support_tickets WHERE UPPER(ticket_id) = %s LIMIT 1
                """,
                (cleaned,),
            )
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Ticket not found.")
            return {
                "ok": True,
                "ticket": {
                    "id": row[0],
                    "topic": row[1],
                    "status": row[2],
                    "note": row[3],
                    "created_at": row[4].isoformat() if row[4] else None,
                },
            }


@app.post("/api/tickets")
def create_ticket(body: TicketCreateRequest, request: Request):
    enforce_rate_limit(request, "ticket_create", limit=5, window_seconds=600)
    if body.email and not EMAIL_RE.match(body.email.strip()):
        raise HTTPException(status_code=400, detail="Invalid email address.")
    if is_unsafe_text(body.name) or is_unsafe_text(body.topic) or is_unsafe_text(body.msg):
        raise HTTPException(status_code=400, detail="Unsafe input blocked.")

    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            # Never overwrite an existing ticket's status or note from a public request
            cur.execute(
                """
                INSERT INTO support_tickets (ticket_id, name, email, topic, message, status, note)
                VALUES (%s, %s, %s, %s, %s, 'Received', '')
                ON CONFLICT (ticket_id) DO NOTHING
                RETURNING ticket_id
                """,
                (body.id, body.name.strip(), body.email.strip().lower(), body.topic.strip(), body.msg.strip()),
            )
            inserted = cur.fetchone()
        conn.commit()
    if not inserted:
        raise HTTPException(status_code=409, detail="Ticket ID already exists.")
    return {"ok": True, "id": body.id}


@app.put("/api/tickets/{ticket_id}")
def update_ticket_admin(
    ticket_id: str,
    body: TicketAdminUpdateRequest,
    request: Request,
    _: None = Depends(require_admin),
):
    cleaned = ticket_id.strip().upper().lstrip("#")
    if not TICKET_ID_RE.match(cleaned):
        raise HTTPException(status_code=400, detail="Invalid ticket ID.")
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "UPDATE support_tickets SET status = %s, note = %s WHERE UPPER(ticket_id) = %s RETURNING ticket_id",
                (body.status.strip(), body.note.strip(), cleaned),
            )
            updated = cur.fetchone()
        conn.commit()
    if not updated:
        raise HTTPException(status_code=404, detail="Ticket not found.")
    return {"ok": True, "id": updated[0]}


# --- User Profile (authenticated owner only; role & freeTier are server-controlled) ---
@app.get("/api/profile")
def get_profile(session: dict[str, Any] = Depends(require_session)):
    account_key = session["sub"]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT account_key, email, display_name, role, joined_at FROM users WHERE account_key = %s LIMIT 1",
                (account_key,),
            )
            u = cur.fetchone()
            cur.execute(
                "SELECT free_tier FROM lab_plans WHERE account_key = %s LIMIT 1",
                (account_key,),
            )
            p = cur.fetchone()
    profile = None
    if u:
        profile = {
            "account_key": u[0],
            "email": u[1],
            "display_name": u[2],
            "role": u[3],
            "joined_at": u[4].isoformat() if u[4] else None,
        }
    return {"ok": True, "profile": profile, "freeTier": bool(p[0]) if p else False}


@app.post("/api/profile")
def update_profile(
    body: ProfileUpdateRequest,
    request: Request,
    session: dict[str, Any] = Depends(require_session),
):
    enforce_rate_limit(request, "profile_update", limit=20, window_seconds=300)
    display_name = body.displayName.strip()
    if display_name and is_unsafe_text(display_name):
        raise HTTPException(status_code=400, detail="Unsafe input blocked.")

    account_key = session["sub"]
    email = session.get("email", "")
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO users (account_key, email, display_name, role, updated_at)
                VALUES (%s, %s, %s, 'Visitor', NOW())
                ON CONFLICT (account_key) DO UPDATE
                SET email = EXCLUDED.email,
                    display_name = COALESCE(NULLIF(EXCLUDED.display_name, ''), users.display_name),
                    updated_at = NOW()
                """,
                (account_key, email, display_name),
            )
        conn.commit()
    return {"ok": True}


# --- Science Lab Experiments (authenticated owner only) ---
@app.get("/api/experiments")
def list_experiments(session: dict[str, Any] = Depends(require_session)):
    account_key = session["sub"]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, equation, rx_type, items_json, created_at
                FROM lab_experiments
                WHERE account_key = %s
                ORDER BY id DESC LIMIT 30
                """,
                (account_key,),
            )
            rows = cur.fetchall()
    saved = []
    for row in rows:
        try:
            items = json.loads(row[3] or "[]")
        except Exception:
            items = []
        saved.append(
            {
                "id": row[0],
                "eq": row[1],
                "type": row[2],
                "items": items,
                "createdAt": row[4].isoformat() if row[4] else None,
            }
        )
    return {"ok": True, "saved": saved}


@app.post("/api/experiments")
def create_experiment(
    body: ExperimentCreateRequest,
    request: Request,
    session: dict[str, Any] = Depends(require_session),
):
    enforce_rate_limit(request, "exp_create", limit=30, window_seconds=300)
    if is_unsafe_text(body.eq) or is_unsafe_text(body.type):
        raise HTTPException(status_code=400, detail="Unsafe input blocked.")

    account_key = session["sub"]
    items_json = json.dumps(body.items[:8])
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO lab_experiments (account_key, equation, rx_type, items_json) VALUES (%s, %s, %s, %s)",
                (account_key, body.eq.strip(), body.type.strip(), items_json),
            )
        conn.commit()
    return {"ok": True}


# --- AI Agent Builds (authenticated owner only) ---
@app.get("/api/agent-builds")
def list_agent_builds(session: dict[str, Any] = Depends(require_session)):
    account_key = session["sub"]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, title, prompt, model, code_html, created_at
                FROM agent_builds
                WHERE account_key = %s
                ORDER BY id DESC LIMIT 50
                """,
                (account_key,),
            )
            rows = cur.fetchall()
    return {
        "ok": True,
        "builds": [
            {
                "id": r[0],
                "title": r[1],
                "prompt": r[2],
                "model": r[3],
                "code": r[4],
                "created_at": r[5].isoformat() if r[5] else None,
            }
            for r in rows
        ],
    }


@app.post("/api/agent-builds")
def create_agent_build(
    body: AgentBuildCreateRequest,
    request: Request,
    session: dict[str, Any] = Depends(require_session),
):
    enforce_rate_limit(request, "build_create", limit=20, window_seconds=300)
    if is_unsafe_text(body.title):
        raise HTTPException(status_code=400, detail="Unsafe title blocked.")

    account_key = session["sub"]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO agent_builds (account_key, title, prompt, model, code_html)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING id, created_at
                """,
                (account_key, body.title.strip(), body.prompt.strip(), body.model.strip(), body.code),
            )
            row = cur.fetchone()
            cur.execute(
                "INSERT INTO activity_logs (account_key, action, detail) VALUES (%s, %s, %s)",
                (account_key, "agent_build", body.title.strip()[:180]),
            )
        conn.commit()
    return {
        "ok": True,
        "id": row[0],
        "createdAt": row[1].isoformat() if row[1] else None,
    }


@app.delete("/api/agent-builds/{build_id}")
def delete_agent_build(
    build_id: int,
    session: dict[str, Any] = Depends(require_session),
):
    if build_id <= 0:
        raise HTTPException(status_code=400, detail="Invalid build ID.")
    account_key = session["sub"]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "DELETE FROM agent_builds WHERE id = %s AND account_key = %s",
                (build_id, account_key),
            )
        conn.commit()
    return {"ok": True}


# --- User Workspace (authenticated owner only) ---
@app.get("/api/workspace")
def get_workspace(
    dataKey: Optional[str] = Query(default=None, max_length=100),
    session: dict[str, Any] = Depends(require_session),
):
    account_key = session["sub"]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            if dataKey:
                cleaned_key = dataKey.strip()
                if not DATA_KEY_RE.match(cleaned_key):
                    raise HTTPException(status_code=400, detail="Invalid dataKey.")
                cur.execute(
                    """
                    SELECT data_key, data_value, updated_at
                    FROM user_workspace
                    WHERE account_key = %s AND data_key = %s LIMIT 1
                    """,
                    (account_key, cleaned_key),
                )
                row = cur.fetchone()
                if not row:
                    return {"ok": True, "item": None}
                return {
                    "ok": True,
                    "item": {
                        "data_key": row[0],
                        "data_value": row[1],
                        "updated_at": row[2].isoformat() if row[2] else None,
                    },
                }

            cur.execute(
                "SELECT data_key, data_value FROM user_workspace WHERE account_key = %s",
                (account_key,),
            )
            data = {row[0]: row[1] for row in cur.fetchall()}
    return {"ok": True, "data": data}


@app.post("/api/workspace")
def upsert_workspace(
    body: WorkspaceUpsertRequest,
    request: Request,
    session: dict[str, Any] = Depends(require_session),
):
    enforce_rate_limit(request, "workspace_upsert", limit=40, window_seconds=300)
    account_key = session["sub"]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO user_workspace (account_key, data_key, data_value, updated_at)
                VALUES (%s, %s, %s, NOW())
                ON CONFLICT (account_key, data_key) DO UPDATE
                SET data_value = EXCLUDED.data_value, updated_at = NOW()
                """,
                (account_key, body.dataKey, body.dataValue),
            )
        conn.commit()
    return {"ok": True}


# --- Admin Stats (protected by X-Admin-Key) ---
@app.get("/api/db-stats")
def db_stats(_: None = Depends(require_admin)):
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                  (SELECT COUNT(*) FROM users)::int,
                  (SELECT COUNT(*) FROM support_tickets)::int,
                  (SELECT COUNT(*) FROM lab_experiments)::int,
                  (SELECT COUNT(*) FROM agent_builds)::int,
                  (SELECT COUNT(*) FROM user_workspace)::int,
                  (SELECT COUNT(*) FROM activity_logs)::int,
                  (SELECT COUNT(*) FROM email_logs)::int,
                  (SELECT COUNT(*) FROM store_apps)::int,
                  (SELECT COUNT(*) FROM store_app_versions)::int,
                  (SELECT COUNT(*) FROM store_reviews)::int,
                  (SELECT COUNT(*) FROM store_download_logs)::int,
                  (SELECT COUNT(*) FROM github_repo_sync)::int
                """
            )
            row = cur.fetchone()
    return {
        "ok": True,
        "stats": {
            "users": row[0],
            "tickets": row[1],
            "experiments": row[2],
            "agent_builds": row[3],
            "workspace_items": row[4],
            "logs": row[5],
            "email_logs": row[6],
            "store_apps": row[7],
            "store_versions": row[8],
            "store_reviews": row[9],
            "store_downloads": row[10],
            "github_synced_repos": row[11],
        },
    }


# --- Email Notifications (strictly rate-limited & protected against open relay abuse) ---
@app.post("/api/notify-email")
async def notify_email(body: NotifyEmailRequest, request: Request):
    enforce_rate_limit(request, "notify_email", limit=3, window_seconds=600)
    if is_unsafe_text(body.name) or is_unsafe_text(body.detail):
        raise HTTPException(status_code=400, detail="Unsafe input blocked.")

    to_email = body.email.strip().lower()
    if body.type == "login_success":
        session = require_session(request)
        to_email = str(session.get("email", "")).strip().lower()
    elif not to_email or not EMAIL_RE.match(to_email):
        raise HTTPException(status_code=400, detail="Valid email address required.")

    subjects = {
        "login_success": "KHATU UNIVERSAL — Login Alert",
        "forgot_password": "KHATU UNIVERSAL — Password Reset Request",
        "forgot_email": "KHATU UNIVERSAL — Account Email Recovery",
    }
    subject = subjects[body.type]
    delivery_status = "logged-awaiting-mail-provider"
    sent = False
    now_iso = datetime.now(timezone.utc).isoformat()

    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            if CF_EMAIL_WEBHOOK_URL and is_safe_https_url(CF_EMAIL_WEBHOOK_URL):
                headers = {"Content-Type": "application/json"}
                if CF_EMAIL_SECRET:
                    headers["X-KU-Secret"] = CF_EMAIL_SECRET
                resp = await client.post(
                    CF_EMAIL_WEBHOOK_URL,
                    headers=headers,
                    json={
                        "type": body.type,
                        "from": MAIL_FROM,
                        "to": to_email,
                        "name": body.name.strip(),
                        "subject": subject,
                        "detail": body.detail.strip(),
                        "timestamp": now_iso,
                    },
                )
                if resp.is_success:
                    delivery_status = "sent-via-cloudflare-worker"
                    sent = True
                else:
                    delivery_status = f"cloudflare-webhook-error-{resp.status_code}"
            elif RESEND_API_KEY:
                resp = await client.post(
                    "https://api.resend.com/emails",
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {RESEND_API_KEY}",
                    },
                    json={
                        "from": MAIL_FROM,
                        "to": [to_email],
                        "subject": subject,
                        "text": (
                            f"Hello {body.name.strip()},\n\n"
                            f"{subject}\n"
                            f"{body.detail.strip() or 'Event recorded on KHATU UNIVERSAL.'}\n"
                            f"Time: {now_iso}\n\n"
                            "— KHATU UNIVERSAL Security"
                        ),
                    },
                )
                if resp.is_success:
                    delivery_status = "sent-via-resend"
                    sent = True
                else:
                    delivery_status = f"resend-error-{resp.status_code}"
    except Exception:
        logger.exception("Email notification provider error")
        delivery_status = "provider-unreachable"

    if db_pool is not None:
        with db_pool.connection() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    "INSERT INTO email_logs (event_type, to_email, display_name, status, detail) VALUES (%s, %s, %s, %s, %s)",
                    (body.type, to_email, body.name.strip(), delivery_status, body.detail.strip()),
                )
                cur.execute(
                    "INSERT INTO activity_logs (account_key, action, detail) VALUES (%s, %s, %s)",
                    (to_email or "guest", f"email:{body.type}", delivery_status),
                )
            conn.commit()

    return {"ok": True, "sent": sent, "status": delivery_status, "type": body.type}


# --- Cloudflare Turnstile Verification (fail-closed in production) ---
@app.post("/api/verify-turnstile")
async def verify_turnstile(body: TurnstileVerifyRequest, request: Request):
    enforce_rate_limit(request, "turnstile", limit=15, window_seconds=300)
    if not TURNSTILE_SECRET_KEY:
        if ALLOW_INSECURE_DEV:
            return {"ok": True, "mode": "dev-bypass"}
        raise HTTPException(
            status_code=503,
            detail="Turnstile verification is not configured on the server.",
        )

    client_ip = get_client_ip(request)
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(
                "https://challenges.cloudflare.com/turnstile/v0/siteverify",
                data={
                    "secret": TURNSTILE_SECRET_KEY,
                    "response": body.token.strip(),
                    "remoteip": client_ip,
                },
            )
            data = resp.json()
    except Exception:
        logger.exception("Turnstile verification request failed")
        raise HTTPException(status_code=502, detail="Verification service error.")

    if not data or data.get("success") is not True:
        return JSONResponse(status_code=403, content={"ok": False, "error": "Verification failed."})

    hostname = str(data.get("hostname") or "").strip().lower()
    if TURNSTILE_EXPECTED_HOSTNAMES and hostname and hostname not in TURNSTILE_EXPECTED_HOSTNAMES:
        return JSONResponse(status_code=403, content={"ok": False, "error": "Hostname mismatch."})

    return {"ok": True}


# ==============================================================================
# KHATU STORE (Play Store Alternative backed by Layerbase 5GB PostgreSQL)
# ==============================================================================
class StoreReviewRequest(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(default="", max_length=1000)


def _format_size(num_bytes: int) -> str:
    if num_bytes <= 0:
        return "0 B"
    if num_bytes < 1024 * 1024:
        return f"{num_bytes / 1024:.1f} KB"
    return f"{num_bytes / (1024 * 1024):.1f} MB"


def _safe_apk_filename(raw: str, fallback_slug: str, version_name: str) -> str:
    base = Path(raw or "").name
    cleaned = re.sub(r"[^A-Za-z0-9._-]", "_", base)
    if not cleaned.lower().endswith(".apk"):
        safe_ver = re.sub(r"[^A-Za-z0-9._-]", "", version_name) or "1.0.0"
        cleaned = f"{fallback_slug}-v{safe_ver}.apk"
    return cleaned[:120]


@app.get("/api/store/apps")
def list_store_apps(
    q: str = Query(default="", max_length=100),
    category: str = Query(default="", max_length=40),
):
    if db_pool is None:
        items = _load_static_catalog()
        return {"ok": True, "apps": items, "db": "dev-no-db"}

    search = q.strip().lower()
    cat = category.strip()
    if cat == "All":
        cat = ""

    with db_pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                  a.slug, a.name, a.developer, a.package_name, a.category,
                  a.short_desc, a.description, a.icon_url, a.featured,
                  a.latest_version_name, a.latest_version_code, a.download_count,
                  a.updated_at,
                  COALESCE(v.filename, ''), COALESCE(v.size_bytes, 0), COALESCE(v.sha256, ''),
                  COALESCE(v.changelog, ''), COALESCE(v.external_url, ''),
                  (v.apk_bytes IS NOT NULL) AS has_apk_blob,
                  COALESCE(ROUND(AVG(r.rating)::numeric, 1), 0)::float AS avg_rating,
                  COUNT(r.id)::int AS review_count
                FROM store_apps a
                LEFT JOIN store_app_versions v ON v.app_slug = a.slug AND v.is_latest = TRUE
                LEFT JOIN store_reviews r ON r.app_slug = a.slug
                GROUP BY
                  a.slug, a.name, a.developer, a.package_name, a.category,
                  a.short_desc, a.description, a.icon_url, a.featured,
                  a.latest_version_name, a.latest_version_code, a.download_count,
                  a.updated_at, v.filename, v.size_bytes, v.sha256, v.changelog,
                  v.external_url, v.apk_bytes
                ORDER BY a.featured DESC, a.download_count DESC, a.updated_at DESC
                """
            )
            rows = cur.fetchall()

    apps = []
    for row in rows:
        app_cat = row[4] or "Apps"
        if cat and app_cat.lower() != cat.lower():
            continue
        haystack = f"{row[1]} {row[2]} {row[5]} {row[6]} {app_cat}".lower()
        if search and search not in haystack:
            continue
        size_bytes = int(row[14] or 0)
        apps.append(
            {
                "slug": row[0],
                "name": row[1],
                "developer": row[2],
                "packageName": row[3],
                "category": app_cat,
                "shortDesc": row[5],
                "description": row[6],
                "iconUrl": row[7] if (row[7] and (row[7].startswith("https://") or row[7].startswith("/static/"))) else "",
                "featured": bool(row[8]),
                "versionName": row[9],
                "versionCode": int(row[10] or 1),
                "downloads": int(row[11] or 0),
                "updatedAt": row[12].isoformat() if row[12] else None,
                "filename": row[13],
                "sizeBytes": size_bytes,
                "sizeLabel": _format_size(size_bytes),
                "sha256": row[15],
                "changelog": row[16],
                "hasDownload": bool(row[18]) or bool(row[17]),
                "avgRating": float(row[19] or 0),
                "reviewCount": int(row[20] or 0),
            }
        )
    return {"ok": True, "apps": apps, "db": "layerbase-5gb"}


@app.get("/api/store/apps/{slug}")
def get_store_app(slug: str):
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=400, detail="Invalid app slug.")
    if db_pool is None:
        for item in _load_static_catalog():
            if item.get("slug") == clean_slug:
                a_copy = dict(item)
                a_copy["versions"] = [{
                    "versionName": item.get("versionName", "1.0.0"),
                    "versionCode": int(item.get("versionCode", 1)),
                    "changelog": item.get("changelog", "Initial release"),
                    "filename": item.get("filename", ""),
                    "sizeBytes": int(item.get("sizeBytes", 0)),
                    "sizeLabel": item.get("sizeLabel", "APK"),
                    "sha256": item.get("sha256", ""),
                    "hasDownload": True,
                    "isLatest": True,
                    "createdAt": None,
                }]
                return {"ok": True, "app": a_copy}
        raise HTTPException(status_code=404, detail="App not found.")
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT slug, name, developer, package_name, category, short_desc, description,
                       icon_url, featured, latest_version_name, latest_version_code,
                       download_count, created_at, updated_at
                FROM store_apps WHERE slug = %s LIMIT 1
                """,
                (clean_slug,),
            )
            a = cur.fetchone()
            if not a:
                raise HTTPException(status_code=404, detail="App not found.")
            cur.execute(
                """
                SELECT version_name, version_code, changelog, filename, size_bytes, sha256,
                       (apk_bytes IS NOT NULL) AS has_blob, external_url, is_latest, created_at
                FROM store_app_versions
                WHERE app_slug = %s
                ORDER BY version_code DESC
                LIMIT 20
                """,
                (clean_slug,),
            )
            versions = cur.fetchall()
            cur.execute(
                """
                SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0)::float, COUNT(*)::int
                FROM store_reviews WHERE app_slug = %s
                """,
                (clean_slug,),
            )
            rstat = cur.fetchone()
    return {
        "ok": True,
        "app": {
            "slug": a[0],
            "name": a[1],
            "developer": a[2],
            "packageName": a[3],
            "category": a[4],
            "shortDesc": a[5],
            "description": a[6],
            "iconUrl": a[7] if (a[7] and (a[7].startswith("https://") or a[7].startswith("/static/"))) else "",
            "featured": bool(a[8]),
            "versionName": a[9],
            "versionCode": int(a[10] or 1),
            "downloads": int(a[11] or 0),
            "createdAt": a[12].isoformat() if a[12] else None,
            "updatedAt": a[13].isoformat() if a[13] else None,
            "avgRating": float(rstat[0] or 0),
            "reviewCount": int(rstat[1] or 0),
            "versions": [
                {
                    "versionName": v[0],
                    "versionCode": int(v[1]),
                    "changelog": v[2],
                    "filename": v[3],
                    "sizeBytes": int(v[4] or 0),
                    "sizeLabel": _format_size(int(v[4] or 0)),
                    "sha256": v[5],
                    "hasDownload": bool(v[6]) or bool(v[7]),
                    "isLatest": bool(v[8]),
                    "createdAt": v[9].isoformat() if v[9] else None,
                }
                for v in versions
            ],
        },
    }


@app.get("/api/store/apps/{slug}/reviews")
def list_store_reviews(slug: str):
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=400, detail="Invalid app slug.")
    if db_pool is None:
        return {"ok": True, "reviews": []}
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, author_name, rating, comment, updated_at
                FROM store_reviews
                WHERE app_slug = %s
                ORDER BY updated_at DESC LIMIT 100
                """,
                (clean_slug,),
            )
            rows = cur.fetchall()
    return {
        "ok": True,
        "reviews": [
            {
                "id": r[0],
                "authorName": r[1],
                "rating": int(r[2]),
                "comment": r[3],
                "updatedAt": r[4].isoformat() if r[4] else None,
            }
            for r in rows
        ],
    }


@app.post("/api/store/apps/{slug}/reviews")
def upsert_store_review(
    slug: str,
    body: StoreReviewRequest,
    request: Request,
    session: dict[str, Any] = Depends(require_session),
):
    enforce_rate_limit(request, "store_review", limit=10, window_seconds=600)
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=400, detail="Invalid app slug.")
    comment = body.comment.strip()
    if is_unsafe_text(comment):
        raise HTTPException(status_code=400, detail="Unsafe input blocked.")

    account_key = session["sub"]
    author_name = str(session.get("name") or "User").strip()[:80]
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 FROM store_apps WHERE slug = %s LIMIT 1", (clean_slug,))
            if not cur.fetchone():
                raise HTTPException(status_code=404, detail="App not found.")
            cur.execute(
                """
                INSERT INTO store_reviews (app_slug, account_key, author_name, rating, comment, updated_at)
                VALUES (%s, %s, %s, %s, %s, NOW())
                ON CONFLICT (app_slug, account_key) DO UPDATE
                SET author_name = EXCLUDED.author_name,
                    rating = EXCLUDED.rating,
                    comment = EXCLUDED.comment,
                    updated_at = NOW()
                """,
                (clean_slug, account_key, author_name, body.rating, comment),
            )
            cur.execute(
                "INSERT INTO activity_logs (account_key, action, detail) VALUES (%s, %s, %s)",
                (account_key, "store_review", f"{clean_slug} ({body.rating}★)"),
            )
        conn.commit()
    return {"ok": True}


@app.delete("/api/store/apps/{slug}/reviews")
def delete_store_review(slug: str, session: dict[str, Any] = Depends(require_session)):
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=400, detail="Invalid app slug.")
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "DELETE FROM store_reviews WHERE app_slug = %s AND account_key = %s",
                (clean_slug, session["sub"]),
            )
        conn.commit()
    return {"ok": True}


@app.get("/api/store/apps/{slug}/download")
def download_store_apk(slug: str, request: Request, version: Optional[int] = Query(default=None, ge=1)):
    enforce_rate_limit(request, "store_download", limit=30, window_seconds=300)
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=400, detail="Invalid app slug.")

    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            if version is not None:
                cur.execute(
                    """
                    SELECT version_code, filename, apk_bytes, external_url, sha256
                    FROM store_app_versions
                    WHERE app_slug = %s AND version_code = %s LIMIT 1
                    """,
                    (clean_slug, version),
                )
            else:
                cur.execute(
                    """
                    SELECT version_code, filename, apk_bytes, external_url, sha256
                    FROM store_app_versions
                    WHERE app_slug = %s AND is_latest = TRUE
                    ORDER BY version_code DESC LIMIT 1
                    """,
                    (clean_slug,),
                )
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="APK version not found.")

            ver_code, filename, apk_bytes, external_url, sha256_hex = row
            if not apk_bytes and not external_url:
                raise HTTPException(status_code=404, detail="No APK file uploaded for this version yet.")

            cur.execute(
                "UPDATE store_apps SET download_count = download_count + 1, updated_at = updated_at WHERE slug = %s",
                (clean_slug,),
            )
            cur.execute(
                "INSERT INTO store_download_logs (app_slug, version_code) VALUES (%s, %s)",
                (clean_slug, int(ver_code)),
            )
        conn.commit()

    if external_url and is_safe_https_url(external_url) and not apk_bytes:
        return RedirectResponse(url=external_url, status_code=302)

    safe_name = _safe_apk_filename(filename, clean_slug, str(ver_code))
    headers = {
        "Content-Disposition": f'attachment; filename="{safe_name}"',
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=300",
    }
    if sha256_hex:
        headers["X-APK-SHA256"] = sha256_hex
    return Response(
        content=bytes(apk_bytes),
        media_type="application/vnd.android.package-archive",
        headers=headers,
    )


@app.post("/api/store/apps")
async def publish_store_app(
    request: Request,
    slug: str = Form(...),
    name: str = Form(...),
    developer: str = Form("KHATU UNIVERSAL"),
    package_name: str = Form(""),
    category: str = Form("Apps"),
    short_desc: str = Form(""),
    description: str = Form(""),
    icon_url: str = Form(""),
    featured: bool = Form(False),
    version_name: str = Form("1.0.0"),
    version_code: int = Form(1),
    changelog: str = Form(""),
    external_url: str = Form(""),
    apk_file: Optional[UploadFile] = File(None),
    _: None = Depends(require_admin),
):
    enforce_rate_limit(request, "store_publish", limit=15, window_seconds=600)
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=400, detail="Slug must be lowercase letters, numbers, and hyphens (3-64 chars).")
    if version_code < 1:
        raise HTTPException(status_code=400, detail="version_code must be >= 1.")

    clean_name = name.strip()[:100]
    clean_dev = developer.strip()[:80] or "KHATU UNIVERSAL"
    clean_pkg = package_name.strip()[:120]
    clean_cat = category.strip() if category.strip() in ALLOWED_STORE_CATEGORIES else "Apps"
    clean_short = short_desc.strip()[:200]
    clean_desc = description.strip()[:5000]
    clean_icon = icon_url.strip()[:500]
    if clean_icon and not (is_safe_https_url(clean_icon) or clean_icon.startswith("/static/")):
        raise HTTPException(status_code=400, detail="icon_url must be HTTPS or /static/ path.")
    clean_ver = version_name.strip()[:40] or "1.0.0"
    clean_log = changelog.strip()[:2000]
    clean_ext = external_url.strip()[:1000]
    if clean_ext and not is_safe_https_url(clean_ext):
        raise HTTPException(status_code=400, detail="external_url must use HTTPS.")

    for txt in (clean_name, clean_dev, clean_short, clean_desc, clean_log):
        if is_unsafe_text(txt):
            raise HTTPException(status_code=400, detail="Unsafe input blocked.")

    apk_bytes: Optional[bytes] = None
    size_bytes = 0
    sha256_hex = ""
    safe_filename = _safe_apk_filename("", clean_slug, clean_ver)

    if apk_file is not None and apk_file.filename:
        if not apk_file.filename.lower().endswith(".apk"):
            raise HTTPException(status_code=400, detail="Only .apk files are allowed.")
        data = await apk_file.read(MAX_APK_UPLOAD_BYTES + 1)
        if len(data) > MAX_APK_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail="APK exceeds 25 MB DB upload limit. Use HTTPS external_url for larger APKs.")
        if len(data) < 22 or not data.startswith(b"PK\x03\x04"):
            raise HTTPException(status_code=400, detail="Invalid APK file signature (expected valid ZIP/APK archive).")
        apk_bytes = data
        size_bytes = len(data)
        sha256_hex = hashlib.sha256(data).hexdigest()
        safe_filename = _safe_apk_filename(apk_file.filename, clean_slug, clean_ver)
    elif not clean_ext:
        raise HTTPException(status_code=400, detail="Provide either an .apk file or an HTTPS external_url.")

    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO store_apps (
                  slug, name, developer, package_name, category, short_desc, description,
                  icon_url, featured, latest_version_name, latest_version_code, updated_at
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
                ON CONFLICT (slug) DO UPDATE SET
                  name = EXCLUDED.name,
                  developer = EXCLUDED.developer,
                  package_name = EXCLUDED.package_name,
                  category = EXCLUDED.category,
                  short_desc = EXCLUDED.short_desc,
                  description = EXCLUDED.description,
                  icon_url = COALESCE(NULLIF(EXCLUDED.icon_url, ''), store_apps.icon_url),
                  featured = EXCLUDED.featured,
                  latest_version_name = CASE WHEN EXCLUDED.latest_version_code >= store_apps.latest_version_code THEN EXCLUDED.latest_version_name ELSE store_apps.latest_version_name END,
                  latest_version_code = GREATEST(store_apps.latest_version_code, EXCLUDED.latest_version_code),
                  updated_at = NOW()
                """,
                (clean_slug, clean_name, clean_dev, clean_pkg, clean_cat, clean_short, clean_desc, clean_icon, featured, clean_ver, version_code),
            )
            cur.execute("UPDATE store_app_versions SET is_latest = FALSE WHERE app_slug = %s", (clean_slug,))
            cur.execute(
                """
                INSERT INTO store_app_versions (
                  app_slug, version_name, version_code, changelog, filename,
                  size_bytes, sha256, apk_bytes, external_url, is_latest
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, TRUE)
                ON CONFLICT (app_slug, version_code) DO UPDATE SET
                  version_name = EXCLUDED.version_name,
                  changelog = EXCLUDED.changelog,
                  filename = EXCLUDED.filename,
                  size_bytes = EXCLUDED.size_bytes,
                  sha256 = EXCLUDED.sha256,
                  apk_bytes = EXCLUDED.apk_bytes,
                  external_url = EXCLUDED.external_url,
                  is_latest = TRUE
                """,
                (clean_slug, clean_ver, version_code, clean_log, safe_filename, size_bytes, sha256_hex, apk_bytes, clean_ext),
            )
            # Keep is_latest strictly on the highest version_code
            cur.execute(
                """
                UPDATE store_app_versions SET is_latest = (
                  version_code = (SELECT MAX(version_code) FROM store_app_versions WHERE app_slug = %s)
                ) WHERE app_slug = %s
                """,
                (clean_slug, clean_slug),
            )
            cur.execute(
                "INSERT INTO activity_logs (account_key, action, detail) VALUES ('admin', 'store_publish', %s)",
                (f"{clean_slug} v{clean_ver} (code {version_code})",),
            )
        conn.commit()
    return {
        "ok": True,
        "slug": clean_slug,
        "versionName": clean_ver,
        "versionCode": version_code,
        "sizeBytes": size_bytes,
        "sha256": sha256_hex,
        "downloadUrl": f"/api/store/apps/{clean_slug}/download",
    }


@app.delete("/api/store/apps/{slug}")
def delete_store_app(slug: str, _: None = Depends(require_admin)):
    clean_slug = slug.strip().lower()
    if not SLUG_RE.match(clean_slug):
        raise HTTPException(status_code=400, detail="Invalid app slug.")
    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM store_apps WHERE slug = %s RETURNING slug", (clean_slug,))
            deleted = cur.fetchone()
        conn.commit()
    if not deleted:
        raise HTTPException(status_code=404, detail="App not found.")
    return {"ok": True, "slug": clean_slug}


# ==============================================================================
# GitHub Repository Metadata -> Layerbase 5GB PostgreSQL Sync
# ==============================================================================
@app.get("/api/github/status")
def github_sync_status():
    if db_pool is None:
        return {"ok": True, "synced": None, "repo": GITHUB_REPO, "db": "dev-no-db"}
    with db_pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT repo_full_name, default_branch, is_private, stars, open_issues,
                       pushed_at, latest_commit_sha, latest_commit_msg,
                       releases_json, files_json, synced_at
                FROM github_repo_sync
                WHERE repo_full_name = %s LIMIT 1
                """,
                (GITHUB_REPO,),
            )
            row = cur.fetchone()
    if not row:
        return {"ok": True, "synced": None, "repo": GITHUB_REPO}
    try:
        releases = json.loads(row[8] or "[]")
    except Exception:
        releases = []
    try:
        files = json.loads(row[9] or "[]")
    except Exception:
        files = []
    return {
        "ok": True,
        "synced": {
            "repo": row[0],
            "defaultBranch": row[1],
            "isPrivate": bool(row[2]),
            "stars": int(row[3] or 0),
            "openIssues": int(row[4] or 0),
            "pushedAt": row[5],
            "latestCommitSha": row[6],
            "latestCommitMsg": row[7],
            "releases": releases,
            "files": files,
            "syncedAt": row[10].isoformat() if row[10] else None,
        },
    }


@app.post("/api/github/sync")
async def sync_github_to_layerbase(request: Request, _: None = Depends(require_admin)):
    enforce_rate_limit(request, "github_sync", limit=5, window_seconds=300)
    if not REPO_RE.match(GITHUB_REPO):
        raise HTTPException(status_code=400, detail="Invalid GITHUB_REPO configuration.")

    headers = {
        "Accept": "application/vnd.github+json",
        "User-Agent": "KHATU-UNIVERSAL-Layerbase-Sync/2.0",
    }
    if GITHUB_TOKEN:
        headers["Authorization"] = f"Bearer {GITHUB_TOKEN}"

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            repo_res = await client.get(f"https://api.github.com/repos/{GITHUB_REPO}", headers=headers)
            if not repo_res.is_success:
                raise HTTPException(status_code=502, detail=f"GitHub API returned {repo_res.status_code}.")
            repo = repo_res.json()
            default_branch = str(repo.get("default_branch") or "main")

            commits_res = await client.get(
                f"https://api.github.com/repos/{GITHUB_REPO}/commits",
                params={"sha": default_branch, "per_page": 1},
                headers=headers,
            )
            latest_sha = ""
            latest_msg = ""
            if commits_res.is_success:
                clist = commits_res.json()
                if isinstance(clist, list) and clist:
                    latest_sha = str(clist[0].get("sha") or "")[:40]
                    latest_msg = str(((clist[0].get("commit") or {}).get("message")) or "").splitlines()[0][:240]

            rel_res = await client.get(
                f"https://api.github.com/repos/{GITHUB_REPO}/releases",
                params={"per_page": 10},
                headers=headers,
            )
            releases = []
            if rel_res.is_success and isinstance(rel_res.json(), list):
                for rel in rel_res.json()[:10]:
                    releases.append(
                        {
                            "tag": rel.get("tag_name"),
                            "name": rel.get("name"),
                            "publishedAt": rel.get("published_at"),
                            "url": rel.get("html_url"),
                        }
                    )

            contents_res = await client.get(
                f"https://api.github.com/repos/{GITHUB_REPO}/contents",
                params={"ref": default_branch},
                headers=headers,
            )
            files = []
            if contents_res.is_success and isinstance(contents_res.json(), list):
                for item in contents_res.json()[:100]:
                    files.append(
                        {
                            "name": item.get("name"),
                            "type": item.get("type"),
                            "size": item.get("size"),
                        }
                    )
    except HTTPException:
        raise
    except Exception:
        logger.exception("GitHub sync failed")
        raise HTTPException(status_code=502, detail="Failed reaching GitHub API.")

    pool = require_db()
    with pool.connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO github_repo_sync (
                  repo_full_name, default_branch, is_private, stars, open_issues,
                  pushed_at, latest_commit_sha, latest_commit_msg,
                  releases_json, files_json, synced_at
                )
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, NOW())
                ON CONFLICT (repo_full_name) DO UPDATE SET
                  default_branch = EXCLUDED.default_branch,
                  is_private = EXCLUDED.is_private,
                  stars = EXCLUDED.stars,
                  open_issues = EXCLUDED.open_issues,
                  pushed_at = EXCLUDED.pushed_at,
                  latest_commit_sha = EXCLUDED.latest_commit_sha,
                  latest_commit_msg = EXCLUDED.latest_commit_msg,
                  releases_json = EXCLUDED.releases_json,
                  files_json = EXCLUDED.files_json,
                  synced_at = NOW()
                """,
                (
                    GITHUB_REPO,
                    default_branch,
                    bool(repo.get("private")),
                    int(repo.get("stargazers_count") or 0),
                    int(repo.get("open_issues_count") or 0),
                    str(repo.get("pushed_at") or ""),
                    latest_sha,
                    latest_msg,
                    json.dumps(releases),
                    json.dumps(files),
                ),
            )
            cur.execute(
                "INSERT INTO activity_logs (account_key, action, detail) VALUES ('admin', 'github_sync', %s)",
                (f"{GITHUB_REPO} @ {latest_sha[:7]}",),
            )
        conn.commit()

    return {"ok": True, "repo": GITHUB_REPO, "latestCommitSha": latest_sha, "fileCount": len(files)}


# ==============================================================================
# KHATU UNIVERSAL SEARCH (KUS) — Fast Cached Aggregated Search Engine
# ==============================================================================
_SEARCH_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_SEARCH_CACHE_TTL = 300  # 5 minutes


@app.get("/api/search")
async def kus_aggregated_search(
    request: Request,
    q: str = Query(..., min_length=1, max_length=160),
):
    enforce_rate_limit(request, "kus_search", limit=30, window_seconds=60)
    query = q.strip()
    if not query:
        raise HTTPException(status_code=400, detail="Search query required.")
    if is_unsafe_text(query):
        raise HTTPException(status_code=400, detail="Unsafe query blocked.")

    cache_key = query.lower()
    now = time.monotonic()
    cached = _SEARCH_CACHE.get(cache_key)
    if cached and (now - cached[0]) < _SEARCH_CACHE_TTL:
        return dict(cached[1], cached=True)

    t0 = time.monotonic()
    results: list[dict[str, Any]] = []
    instant_answer: Optional[dict[str, str]] = None

    async def fetch_wikipedia(client: httpx.AsyncClient):
        try:
            r = await client.get(
                "https://en.wikipedia.org/w/api.php",
                params={
                    "action": "query",
                    "list": "search",
                    "srsearch": query,
                    "srlimit": 8,
                    "format": "json",
                    "utf8": 1,
                },
                headers={"User-Agent": "KHATU-UNIVERSAL-Search/2.0 (https://khatuuniversal.in)"},
            )
            if r.is_success:
                return r.json()
        except Exception:
            pass
        return None

    async def fetch_ddg(client: httpx.AsyncClient):
        try:
            r = await client.get(
                "https://api.duckduckgo.com/",
                params={"q": query, "format": "json", "no_html": 1, "skip_disambig": 1},
                headers={"User-Agent": "KHATU-UNIVERSAL-Search/2.0"},
            )
            if r.is_success:
                return r.json()
        except Exception:
            pass
        return None

    async with httpx.AsyncClient(timeout=4.5) as client:
        wp_data, ddg_data = await asyncio.gather(fetch_wikipedia(client), fetch_ddg(client))

    if isinstance(ddg_data, dict):
        abstract = str(ddg_data.get("AbstractText") or "").strip()
        heading = str(ddg_data.get("Heading") or query).strip()
        abs_url = str(ddg_data.get("AbstractURL") or "").strip()
        if abstract:
            instant_answer = {
                "title": heading,
                "summary": abstract[:600],
                "source": str(ddg_data.get("AbstractSource") or "DuckDuckGo"),
                "url": abs_url if is_safe_https_url(abs_url) else "",
            }
        for topic in (ddg_data.get("RelatedTopics") or [])[:6]:
            if isinstance(topic, dict) and topic.get("Text") and topic.get("FirstURL"):
                furl = str(topic["FirstURL"])
                if is_safe_https_url(furl):
                    txt = str(topic["Text"])
                    results.append(
                        {
                            "title": txt.split(" - ")[0][:100],
                            "url": furl,
                            "snippet": txt[:260],
                            "source": "Web",
                        }
                    )

    if isinstance(wp_data, dict):
        for item in ((wp_data.get("query") or {}).get("search") or [])[:8]:
            title = str(item.get("title") or "").strip()
            if not title:
                continue
            raw_snip = re.sub(r"<[^>]+>", "", str(item.get("snippet") or "")).strip()
            url = f"https://en.wikipedia.org/wiki/{title.replace(' ', '_')}"
            results.append(
                {
                    "title": title,
                    "url": url,
                    "snippet": raw_snip[:280],
                    "source": "Wikipedia",
                }
            )

    # Deduplicate by normalized URL
    deduped = []
    seen_urls = set()
    for r in results:
        u = r["url"].lower()
        if u not in seen_urls:
            seen_urls.add(u)
            deduped.append(r)

    elapsed_ms = int((time.monotonic() - t0) * 1000)
    payload = {
        "ok": True,
        "query": query,
        "instant": instant_answer,
        "results": deduped[:12],
        "count": len(deduped[:12]),
        "tookMs": elapsed_ms,
        "engine": "KUS-Python-FastAPI",
    }

    if len(_SEARCH_CACHE) >= 200:
        oldest_key = min(_SEARCH_CACHE, key=lambda k: _SEARCH_CACHE[k][0])
        _SEARCH_CACHE.pop(oldest_key, None)
    _SEARCH_CACHE[cache_key] = (now, payload)
    return payload


# ==============================================================================
# KHATU STORE — Easy App Submission & 2-Stage Automated Review Pipeline
# ==============================================================================
import io
import zipfile
import html as _html_lib

_DEV_SUBMISSIONS: list[dict[str, Any]] = []
_DEV_WEB_APPS: dict[str, dict[str, Any]] = {}


def _safe_image_data_uri(val: str, max_len: int = 350_000) -> str:
    s = (val or "").strip()
    if not s:
        return ""
    if len(s) > max_len:
        return ""
    if re.match(r"^data:image/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$", s):
        return s
    return ""


def _run_two_stage_app_review(
    app_name: str,
    description: str,
    disclaimer_text: str,
    disclaimer_accepted: bool,
    file_name: str,
    file_bytes: bytes,
    logo_data: str,
    banner_data: str,
) -> dict[str, Any]:
    """Run two real automated static checks on an uploaded APK/AAB submission."""
    a1_errors: list[str] = []
    a2_errors: list[str] = []
    a1_passed: list[str] = []
    a2_passed: list[str] = []

    fname = (file_name or "").strip()
    low = fname.lower()
    ftype = "apk" if low.endswith(".apk") else ("aab" if low.endswith(".aab") else "unknown")
    sha256_hex = hashlib.sha256(file_bytes).hexdigest() if file_bytes else ""

    # ---- AGENT 1: Initial File, Metadata & Policy Check ----
    if len(app_name.strip()) < 2:
        a1_errors.append("App name must be at least 2 characters.")
    elif is_unsafe_text(app_name):
        a1_errors.append("App name contains unsafe characters.")
    else:
        a1_passed.append("App name format OK")

    if ftype not in ("apk", "aab"):
        a1_errors.append("Only .apk or .aab files are accepted.")
    else:
        a1_passed.append(f"Valid extension (.{ftype})")

    if not file_bytes or len(file_bytes) < 64:
        a1_errors.append("Uploaded file is empty or too small.")
    elif len(file_bytes) > MAX_APK_UPLOAD_BYTES:
        a1_errors.append("File exceeds 25 MB limit.")
    elif not file_bytes[:4] == b"PK\x03\x04":
        a1_errors.append("Invalid archive header — not a real APK/AAB package.")
    else:
        a1_passed.append(f"Archive header valid ({round(len(file_bytes) / 1024, 1)} KB)")

    if not disclaimer_accepted:
        a1_errors.append("Disclaimer checkbox must be accepted.")
    else:
        a1_passed.append("Disclaimer accepted")

    if is_unsafe_text(description) or is_unsafe_text(disclaimer_text):
        a1_errors.append("Unsafe HTML/script detected in description or disclaimer.")
    else:
        a1_passed.append("Metadata XSS scan clean")

    if a1_errors:
        return {
            "fileType": ftype,
            "fileSha256": sha256_hex,
            "agent1Status": "rejected",
            "agent1Notes": "; ".join(a1_errors),
            "agent2Status": "skipped",
            "agent2Notes": "Skipped because Agent 1 rejected the submission.",
            "status": "rejected",
            "etaText": "Rejected — please fix errors and resubmit.",
        }

    # ---- AGENT 2: Strict Archive Structure & Security Audit ----
    if len(description.strip()) < 10:
        a2_errors.append("Description is too short (minimum 10 characters required).")
    else:
        a2_passed.append("Description quality OK")

    if len(disclaimer_text.strip()) < 8:
        a2_errors.append("Please provide a short disclaimer statement (min 8 chars).")
    else:
        a2_passed.append("Disclaimer text verified")

    try:
        with zipfile.ZipFile(io.BytesIO(file_bytes), "r") as zf:
            infos = zf.infolist()
            names = [i.filename for i in infos]
            if len(infos) > 5000:
                a2_errors.append("Archive contains too many entries (security limit).")
            total_uncomp = sum(i.file_size for i in infos)
            if total_uncomp > 250 * 1024 * 1024:
                a2_errors.append("Uncompressed size exceeds safety limit (250 MB).")
            if any(".." in n or n.startswith("/") for n in names):
                a2_errors.append("Unsafe path traversal entry detected in archive.")

            if ftype == "apk":
                if "AndroidManifest.xml" not in names:
                    a2_errors.append("APK missing AndroidManifest.xml.")
                else:
                    a2_passed.append("AndroidManifest.xml found")
                if not any(n.endswith(".dex") for n in names):
                    a2_errors.append("APK missing compiled .dex bytecode (classes.dex).")
                else:
                    a2_passed.append("Compiled DEX bytecode found")
            elif ftype == "aab":
                if "BundleConfig.pb" not in names and "base/manifest/AndroidManifest.xml" not in names:
                    a2_errors.append("AAB missing BundleConfig.pb / base manifest.")
                else:
                    a2_passed.append("AAB bundle structure verified")
    except zipfile.BadZipFile:
        a2_errors.append("Corrupted APK/AAB archive — failed strict integrity check.")

    if logo_data:
        a2_passed.append("Custom logo attached")
    if banner_data:
        a2_passed.append("Background banner attached")

    if a2_errors:
        return {
            "fileType": ftype,
            "fileSha256": sha256_hex,
            "agent1Status": "passed",
            "agent1Notes": "; ".join(a1_passed),
            "agent2Status": "rejected",
            "agent2Notes": "; ".join(a2_errors),
            "status": "rejected",
            "etaText": "Rejected by strict check — fix issues & resubmit.",
        }

    return {
        "fileType": ftype,
        "fileSha256": sha256_hex,
        "agent1Status": "passed",
        "agent1Notes": "; ".join(a1_passed),
        "agent2Status": "passed",
        "agent2Notes": "; ".join(a2_passed) + f" · SHA-256: {sha256_hex[:12]}…",
        "status": "approved_live",
        "etaText": "Passed both automated checks — Review window 1–2 hours before public listing.",
    }


@app.post("/api/store/submissions")
async def submit_store_app_easy(
    request: Request,
    appName: str = Form(..., min_length=2, max_length=100),
    category: str = Form("Apps", max_length=40),
    description: str = Form("", max_length=3000),
    disclaimer: str = Form("", max_length=1000),
    disclaimerAccepted: str = Form("false"),
    logoData: str = Form("", max_length=400_000),
    bannerData: str = Form("", max_length=400_000),
    appFile: UploadFile = File(...),
):
    enforce_rate_limit(request, "store_submit", limit=10, window_seconds=300)
    clean_name = app_name_clean = appName.strip()
    clean_cat = category.strip() or "Apps"
    clean_desc = description.strip()
    clean_disc = disclaimer.strip()
    accepted = str(disclaimerAccepted).lower() in ("true", "1", "yes", "on")
    safe_logo = _safe_image_data_uri(logoData)
    safe_banner = _safe_image_data_uri(bannerData)

    raw_bytes = await appFile.read(MAX_APK_UPLOAD_BYTES + 1)
    fname = re.sub(r"[^A-Za-z0-9._-]", "_", (appFile.filename or "app.apk"))[:120]

    review = _run_two_stage_app_review(
        app_name=app_name_clean,
        description=clean_desc,
        disclaimer_text=clean_disc,
        disclaimer_accepted=accepted,
        file_name=fname,
        file_bytes=raw_bytes,
        logo_data=safe_logo,
        banner_data=safe_banner,
    )

    sub_id = "KS-" + secrets.token_hex(3).upper()
    slug = re.sub(r"[^a-z0-9]+", "-", clean_name.lower()).strip("-")[:48] or sub_id.lower()
    sess = get_optional_session(request)
    submitter = sess["email"] if sess and sess.get("email") else "community"

    record = {
        "submissionId": sub_id,
        "appName": clean_name,
        "slug": slug,
        "category": clean_cat,
        "description": clean_desc,
        "disclaimerText": clean_disc,
        "disclaimerAccepted": accepted,
        "fileName": fname,
        "fileType": review["fileType"],
        "fileSize": len(raw_bytes),
        "fileSha256": review["fileSha256"],
        "hasLogo": bool(safe_logo),
        "hasBanner": bool(safe_banner),
        "agent1Status": review["agent1Status"],
        "agent1Notes": review["agent1Notes"],
        "agent2Status": review["agent2Status"],
        "agent2Notes": review["agent2Notes"],
        "status": review["status"],
        "etaText": review["etaText"],
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }

    if db_pool is not None:
        try:
            with db_pool.connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO store_submissions (
                          submission_id, app_name, slug, category, description,
                          disclaimer_text, disclaimer_accepted, file_name, file_type,
                          file_size, file_sha256, logo_data, banner_data,
                          agent1_status, agent1_notes, agent2_status, agent2_notes,
                          status, eta_text, submitter_key
                        ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                        """,
                        (
                            sub_id, clean_name, slug, clean_cat, clean_desc,
                            clean_disc, accepted, fname, review["fileType"],
                            len(raw_bytes), review["fileSha256"], safe_logo, safe_banner,
                            review["agent1Status"], review["agent1Notes"],
                            review["agent2Status"], review["agent2Notes"],
                            review["status"], review["etaText"], submitter,
                        ),
                    )
                conn.commit()
        except Exception as exc:
            logger.warning("store_submissions DB insert failed: %s", exc)
            _DEV_SUBMISSIONS.insert(0, record)
    else:
        _DEV_SUBMISSIONS.insert(0, record)
        del _DEV_SUBMISSIONS[50:]

    return {"ok": True, "submission": record}


@app.get("/api/store/submissions")
def list_store_submissions(id: Optional[str] = Query(None, max_length=32)):
    if db_pool is not None:
        try:
            with db_pool.connection() as conn:
                with conn.cursor() as cur:
                    if id:
                        cur.execute(
                            """
                            SELECT submission_id, app_name, slug, category, file_name, file_type,
                                   file_size, file_sha256, agent1_status, agent1_notes,
                                   agent2_status, agent2_notes, status, eta_text, created_at
                            FROM store_submissions WHERE submission_id = %s LIMIT 1
                            """,
                            (id.strip().upper(),),
                        )
                    else:
                        cur.execute(
                            """
                            SELECT submission_id, app_name, slug, category, file_name, file_type,
                                   file_size, file_sha256, agent1_status, agent1_notes,
                                   agent2_status, agent2_notes, status, eta_text, created_at
                            FROM store_submissions ORDER BY created_at DESC LIMIT 20
                            """
                        )
                    rows = cur.fetchall()
            items = [
                {
                    "submissionId": r[0],
                    "appName": r[1],
                    "slug": r[2],
                    "category": r[3],
                    "fileName": r[4],
                    "fileType": r[5],
                    "fileSize": r[6],
                    "fileSha256": r[7],
                    "agent1Status": r[8],
                    "agent1Notes": r[9],
                    "agent2Status": r[10],
                    "agent2Notes": r[11],
                    "status": r[12],
                    "etaText": r[13],
                    "createdAt": r[14].isoformat() if r[14] else "",
                }
                for r in rows
            ]
            return {"ok": True, "submissions": items}
        except Exception as exc:
            logger.warning("store_submissions DB read failed: %s", exc)

    items = _DEV_SUBMISSIONS
    if id:
        items = [x for x in items if x["submissionId"] == id.strip().upper()]
    return {"ok": True, "submissions": items[:20]}


# ==============================================================================
# MOBILE APP STUDIO — Publish Live Chrome-Ready Web Apps on khatuuniversal.in/apps/{slug}
# ==============================================================================
class PublishWebAppBody(BaseModel):
    slug: str = Field(..., min_length=3, max_length=40)
    appName: str = Field(..., min_length=2, max_length=60)
    tagline: str = Field("", max_length=140)
    themeColor: str = Field("#0284c7", max_length=16)
    accentColor: str = Field("#0d9488", max_length=16)
    bannerStyle: str = Field("gradient", max_length=24)
    headerStyle: str = Field("hero", max_length=24)
    cardRadius: int = Field(14, ge=4, le=28)
    fontFamily: str = Field("Inter", max_length=40)
    layoutMode: str = Field("stack", max_length=16)
    logoEmoji: str = Field("rocket", max_length=16)
    greeting: str = Field("Welcome to our official app!", max_length=140)
    screens: list[str] = Field(default_factory=lambda: ["Home", "About", "Updates", "Contact"])
    features: list[str] = Field(default_factory=list)


def _safe_hex(c: str, fallback: str) -> str:
    return c if re.match(r"^#[0-9a-fA-F]{6}$", (c or "").strip()) else fallback


@app.post("/api/web-apps")
def publish_web_app(request: Request, body: PublishWebAppBody):
    enforce_rate_limit(request, "web_app_publish", limit=15, window_seconds=300)
    clean_slug = re.sub(r"[^a-z0-9-]+", "-", body.slug.strip().lower()).strip("-")
    if not re.match(r"^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$", clean_slug):
        raise HTTPException(status_code=400, detail="Slug must be 3–40 lowercase letters, numbers, or hyphens.")
    if is_unsafe_text(body.appName) or is_unsafe_text(body.tagline) or is_unsafe_text(body.greeting):
        raise HTTPException(status_code=400, detail="Unsafe text rejected.")

    allowed_fonts = {"Inter", "Outfit", "Plus Jakarta Sans", "Space Grotesk", "system-ui"}
    safe_font = body.fontFamily if body.fontFamily in allowed_fonts else "Inter"
    safe_banner = body.bannerStyle if body.bannerStyle in ("gradient", "aurora", "solid", "midnight") else "gradient"
    safe_header = body.headerStyle if body.headerStyle in ("hero", "compact", "centered") else "hero"
    safe_layout = body.layoutMode if body.layoutMode in ("stack", "grid") else "stack"
    safe_screens = [s.strip()[:16] for s in body.screens[:5] if s.strip() and not is_unsafe_text(s)] or ["Home", "About", "Contact"]
    safe_feats = [f.strip()[:24] for f in body.features[:10] if f.strip() and not is_unsafe_text(f)]
    theme_hex = _safe_hex(body.themeColor, "#0284c7")
    accent_hex = _safe_hex(body.accentColor, "#0d9488")
    pub_url = f"https://www.khatuuniversal.in/apps/{clean_slug}"

    record = {
        "slug": clean_slug,
        "appName": body.appName.strip(),
        "tagline": body.tagline.strip(),
        "themeColor": theme_hex,
        "accentColor": accent_hex,
        "bannerStyle": safe_banner,
        "headerStyle": safe_header,
        "cardRadius": int(body.cardRadius),
        "fontFamily": safe_font,
        "layoutMode": safe_layout,
        "logoEmoji": (re.sub(r"[^a-zA-Z0-9_-]", "", (body.logoEmoji or "rocket"))[:16] or "rocket"),
        "greeting": body.greeting.strip(),
        "screens": safe_screens,
        "features": safe_feats,
        "publishedUrl": pub_url,
        "chromePath": f"/apps/{clean_slug}",
    }

    if db_pool is not None:
        try:
            with db_pool.connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        INSERT INTO published_web_apps (
                          slug, app_name, tagline, theme_color, accent_color, banner_style,
                          header_style, card_radius, font_family, layout_mode, logo_emoji,
                          greeting, screens_json, features_json, published_url, updated_at
                        ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,NOW())
                        ON CONFLICT (slug) DO UPDATE SET
                          app_name=EXCLUDED.app_name, tagline=EXCLUDED.tagline,
                          theme_color=EXCLUDED.theme_color, accent_color=EXCLUDED.accent_color,
                          banner_style=EXCLUDED.banner_style, header_style=EXCLUDED.header_style,
                          card_radius=EXCLUDED.card_radius, font_family=EXCLUDED.font_family,
                          layout_mode=EXCLUDED.layout_mode, logo_emoji=EXCLUDED.logo_emoji,
                          greeting=EXCLUDED.greeting, screens_json=EXCLUDED.screens_json,
                          features_json=EXCLUDED.features_json, updated_at=NOW()
                        """,
                        (
                            clean_slug, record["appName"], record["tagline"], theme_hex, accent_hex,
                            safe_banner, safe_header, record["cardRadius"], safe_font, safe_layout,
                            record["logoEmoji"], record["greeting"],
                            json.dumps(safe_screens), json.dumps(safe_feats), pub_url,
                        ),
                    )
                conn.commit()
        except Exception as exc:
            logger.warning("published_web_apps upsert failed: %s", exc)
            _DEV_WEB_APPS[clean_slug] = record
    else:
        _DEV_WEB_APPS[clean_slug] = record

    return {"ok": True, "app": record}


def _load_web_app_record(slug: str) -> Optional[dict[str, Any]]:
    clean_slug = re.sub(r"[^a-z0-9-]+", "", (slug or "").lower())
    if not clean_slug:
        return None
    if db_pool is not None:
        try:
            with db_pool.connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        """
                        SELECT slug, app_name, tagline, theme_color, accent_color, banner_style,
                               header_style, card_radius, font_family, layout_mode, logo_emoji,
                               greeting, screens_json, features_json, published_url
                        FROM published_web_apps WHERE slug = %s LIMIT 1
                        """,
                        (clean_slug,),
                    )
                    r = cur.fetchone()
            if r:
                return {
                    "slug": r[0],
                    "appName": r[1],
                    "tagline": r[2],
                    "themeColor": r[3],
                    "accentColor": r[4],
                    "bannerStyle": r[5],
                    "headerStyle": r[6],
                    "cardRadius": r[7],
                    "fontFamily": r[8],
                    "layoutMode": r[9],
                    "logoEmoji": r[10],
                    "greeting": r[11],
                    "screens": json.loads(r[12] or "[]"),
                    "features": json.loads(r[13] or "[]"),
                    "publishedUrl": r[14],
                }
        except Exception as exc:
            logger.warning("published_web_apps fetch failed: %s", exc)
    return _DEV_WEB_APPS.get(clean_slug)


@app.get("/api/web-apps")
def list_web_apps():
    if db_pool is not None:
        try:
            with db_pool.connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(
                        "SELECT slug, app_name, tagline, theme_color, logo_emoji, published_url FROM published_web_apps ORDER BY updated_at DESC LIMIT 30"
                    )
                    rows = cur.fetchall()
            return {
                "ok": True,
                "apps": [
                    {
                        "slug": r[0],
                        "appName": r[1],
                        "tagline": r[2],
                        "themeColor": r[3],
                        "logoEmoji": r[4],
                        "publishedUrl": r[5],
                    }
                    for r in rows
                ],
            }
        except Exception as exc:
            logger.warning("list_web_apps failed: %s", exc)
    return {"ok": True, "apps": list(_DEV_WEB_APPS.values())[:30]}


@app.get("/api/web-apps/{slug}")
def get_web_app_json(slug: str):
    rec = _load_web_app_record(slug)
    if not rec:
        raise HTTPException(status_code=404, detail="Web app not found.")
    return {"ok": True, "app": rec}


_KU_APP_ICON_SVGS = {
    "rocket": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/></svg>',
    "bolt": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    "smartphone": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    "book": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    "bag": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    "shield": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    "globe": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    "layers": '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
}


def _safe_app_icon_svg(val: str) -> str:
    k = str(val or "rocket").strip().lower()
    return _KU_APP_ICON_SVGS.get(k, _KU_APP_ICON_SVGS["smartphone"])


@app.get("/apps/{slug}", response_class=HTMLResponse)
def render_live_web_app(slug: str):
    rec = _load_web_app_record(slug)
    if not rec:
        return HTMLResponse(
            "<h1>App Not Found</h1><p>This app has not been published on khatuuniversal.in yet.</p><p><a href='/'>← Back to KHATU UNIVERSAL</a></p>",
            status_code=404,
        )
    e = _html_lib.escape
    name = e(rec["appName"])
    tag = e(rec["tagline"])
    greet = e(rec["greeting"])
    logo = _safe_app_icon_svg(rec.get("logoEmoji", "rocket"))
    c1 = _safe_hex(rec["themeColor"], "#0284c7")
    c2 = _safe_hex(rec["accentColor"], "#0d9488")
    rad = int(rec.get("cardRadius", 14))
    is_dark = "dark" in (rec.get("features") or [])
    bg = "#050e1c" if is_dark else "#f1f7fc"
    surf = "#0b1c33" if is_dark else "#ffffff"
    ink = "#f0f9ff" if is_dark else "#0b2545"
    muted = "#9eb8d4" if is_dark else "#475569"
    banner_bg = (
        c1 if rec["bannerStyle"] == "solid"
        else "#050e1c" if rec["bannerStyle"] == "midnight"
        else f"linear-gradient(135deg, #0b2545 0%, {c1} 45%, {c2} 78%, #38bdf8 100%)" if rec["bannerStyle"] == "aurora"
        else f"linear-gradient(135deg, {c1} 0%, {c2} 100%)"
    )
    grid_css = "grid-template-columns: repeat(2, minmax(0, 1fr));" if rec["layoutMode"] == "grid" else "grid-template-columns: 1fr;"
    align_css = "text-align:center;" if rec["headerStyle"] == "centered" else "text-align:left;"
    head_pad = "14px 16px" if rec["headerStyle"] == "compact" else "24px 18px"
    screens_html = "".join(
        f'<button type="button" class="tab{" active" if i == 0 else ""}" data-s="{e(s)}">{e(s)}</button>'
        for i, s in enumerate(rec["screens"][:5])
    )
    feats_html = "".join(f'<span class="pill">{e(f)}</span>' for f in rec.get("features", [])[:8])

    page_html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="{c1}">
<title>{name} · khatuuniversal.in</title>
<style>
  *{{box-sizing:border-box}} body{{margin:0;font-family:{e(rec['fontFamily'])},system-ui,sans-serif;background:{bg};color:{ink};padding-bottom:74px}}
  .ku-bar{{background:#0b2545;color:#e0f2fe;font-size:12px;font-weight:700;padding:6px 14px;display:flex;justify-content:space-between;align-items:center}}
  .ku-bar a{{color:#7dd3fc;text-decoration:none}}
  header{{background:{banner_bg};color:#fff;padding:{head_pad};{align_css}}}
  .logo{{font-size:32px;display:inline-flex;align-items:center;justify-content:center;width:54px;height:54px;border-radius:{rad}px;background:rgba(255,255,255,0.18);margin-bottom:8px}}
  h1{{margin:0;font-size:1.55rem}} .tag{{margin:6px 0 0;opacity:.92;font-size:.95rem}}
  main{{max-width:720px;margin:16px auto;padding:0 14px;display:grid;gap:12px;{grid_css}}}
  .card{{background:{surf};border:1px solid rgba(125,211,252,0.22);border-radius:{rad}px;padding:16px;box-shadow:0 8px 24px rgba(2,6,23,.08)}}
  .card h2{{margin:0 0 6px;font-size:1.05rem}} .card p{{margin:0;color:{muted};font-size:.9rem;line-height:1.5}}
  .pill{{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(2,132,199,0.14);color:{c1};font-size:12px;font-weight:700;margin:3px 4px 0 0}}
  nav{{position:fixed;bottom:0;left:0;right:0;background:{surf};border-top:1px solid rgba(148,163,184,0.25);display:flex;justify-content:space-around;padding:8px}}
  .tab{{border:none;background:transparent;color:{muted};font-weight:700;font-size:13px;padding:7px 12px;border-radius:999px;cursor:pointer}}
  .tab.active{{background:{c1};color:#fff}}
</style>
</head>
<body data-app-name="{name}">
<div class="ku-bar"><span>khatuuniversal.in/apps/{e(rec['slug'])}</span><a href="/">KHATU UNIVERSAL</a></div>
<header>
  <div class="logo">{logo}</div>
  <h1>{name}</h1>
  <p class="tag">{tag}</p>
</header>
<main id="app-main">
  <div class="card"><h2 id="scr-title">{e(rec['screens'][0])}</h2><p id="scr-body">{greet}</p></div>
  <div class="card"><h2>Enabled Capabilities</h2><div>{feats_html or '<span class="pill">Chrome Ready</span>'}</div></div>
</main>
<nav>{screens_html}</nav>
<script src="/static/js/live-webapp.js" defer></script>
</body>
</html>"""
    return HTMLResponse(page_html)

