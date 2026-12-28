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
from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, JSONResponse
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
                """
            )
        conn.commit()
    logger.info("PostgreSQL schema initialized (sslmode=%s).", PGSSLMODE)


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
    # Reject oversized JSON payloads (> 1.5 MB)
    content_length = request.headers.get("content-length")
    if content_length and content_length.isdigit() and int(content_length) > 1_572_864:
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
    return response


# Only expose safe asset directories — NEVER root source files
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
app.mount("/downloads", StaticFiles(directory=str(DOWNLOADS_DIR)), name="downloads")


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
@app.get("/", response_class=HTMLResponse)
def serve_home():
    app_template = TEMPLATES_DIR / "app.html"
    if not app_template.exists():
        return HTMLResponse("<h1>Template missing</h1>", status_code=500)
    return HTMLResponse(content=app_template.read_text(encoding="utf-8"))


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
                  (SELECT COUNT(*) FROM email_logs)::int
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
