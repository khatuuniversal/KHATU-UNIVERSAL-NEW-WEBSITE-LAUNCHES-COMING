"""Automated 24/7 Live Email Service for KHATU UNIVERSAL (Python FastAPI + Gmail SMTP SSL).

Zero hardcoded secrets: reads credentials exclusively from environment variables:
  - GMAIL_SENDER_EMAIL   (e.g. yourname@gmail.com)
  - GMAIL_APP_PASSWORD   (16-character Google App Password, spaces ignored)
  - FIREBASE_PROJECT_ID  (optional — logs email events to Firestore when configured)
  - FIREBASE_API_KEY     (optional — paired with FIREBASE_PROJECT_ID for REST writes)
"""

from __future__ import annotations

import asyncio
import logging
import os
import re
import smtplib
import ssl
import time
from collections import defaultdict
from email.message import EmailMessage
from typing import Any, Literal
from urllib.parse import urlparse

import httpx
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

logger = logging.getLogger("khatu_universal.email")

router = APIRouter(prefix="/api", tags=["email"])

SMTP_HOST = "smtp.gmail.com"
SMTP_PORT = 465

EMAIL_RE = re.compile(r"^[^@\s\r\n]+@[^@\s\r\n]+\.[^@\s\r\n]{2,}$")
ALLOWED_ORIGIN_HOSTS = ("khatuuniversal.in", "www.khatuuniversal.in", "localhost", "127.0.0.1")

# Lightweight in-memory sliding-window rate limiter (IP + recipient)
_ip_hits: dict[str, list[float]] = defaultdict(list)
_to_hits: dict[str, list[float]] = defaultdict(list)
IP_LIMIT = 10
TO_LIMIT = 4
WINDOW_SEC = 600


class SendEmailRequest(BaseModel):
    to_email: str = Field(..., min_length=5, max_length=160)
    subject: str = Field(default="", max_length=160)
    template_type: Literal[
        "welcome",
        "software_activation",
        "support_reply",
        "custom_notification",
    ] = "custom_notification"
    variables: dict[str, Any] = Field(default_factory=dict)


def _clean_line(val: Any, max_len: int = 180) -> str:
    """Strip CR/LF to eliminate email header injection."""
    return re.sub(r"[\r\n]+", " ", str(val or "")).strip()[:max_len]


def _get_creds() -> tuple[str, str]:
    sender = os.getenv("GMAIL_SENDER_EMAIL", "").strip()
    app_pw = re.sub(r"\s+", "", os.getenv("GMAIL_APP_PASSWORD", ""))
    return sender, app_pw


def is_email_configured() -> bool:
    sender, app_pw = _get_creds()
    return bool(sender and app_pw and EMAIL_RE.match(sender))


def _check_origin(request: Request) -> None:
    origin = request.headers.get("origin", "").strip()
    referer = request.headers.get("referer", "").strip()
    candidate = origin or referer
    if not candidate:
        return  # Server-to-server / test client calls
    host = (urlparse(candidate).hostname or "").lower()
    if host in ALLOWED_ORIGIN_HOSTS:
        return
    raise HTTPException(status_code=403, detail="Origin not permitted to trigger email.")


def _check_rate_limit(request: Request, to_email: str) -> None:
    now = time.monotonic()
    client_ip = (
        request.headers.get("x-forwarded-for", "").split(",")[0].strip()
        or (request.client.host if request.client else "unknown")
    )
    ip_q = [t for t in _ip_hits[client_ip] if now - t < WINDOW_SEC]
    to_q = [t for t in _to_hits[to_email] if now - t < WINDOW_SEC]
    if len(ip_q) >= IP_LIMIT or len(to_q) >= TO_LIMIT:
        raise HTTPException(status_code=429, detail="Email rate limit exceeded. Please try again later.")
    ip_q.append(now)
    to_q.append(now)
    _ip_hits[client_ip] = ip_q
    _to_hits[to_email] = to_q


def build_email_template(
    template_type: str,
    subject_override: str,
    variables: dict[str, Any],
) -> tuple[str, str]:
    """Generate clean, branded, plain-text email subject & body (zero raw HTML)."""
    name = _clean_line(variables.get("name") or "Creator", 80)
    app_name = _clean_line(variables.get("app_name") or "KHATU UNIVERSAL App", 80)
    app_slug = re.sub(r"[^a-z0-9-]", "", str(variables.get("app_slug") or "").lower())
    key_last4 = re.sub(r"[^A-Z0-9]", "", str(variables.get("key_last4") or "").upper())[-4:]
    ticket_id = _clean_line(variables.get("ticket_id") or "KU-SUPPORT", 32)
    topic = _clean_line(variables.get("topic") or "General Support", 80)
    message = str(variables.get("message") or "").strip()[:1500]
    custom_body = str(variables.get("body") or message).strip()[:2000]

    footer = (
        "\n\n--------------------------------------------------\n"
        "KHATU UNIVERSAL — AI-Powered Digital Ecosystem\n"
        "Web: https://www.khatuuniversal.in\n"
        "Software Hub: https://www.khatuuniversal.in/software\n"
        "3.3 Cr+ Tools: https://www.khatuuniversal.in/universe\n"
        "1,200+ Services: https://www.khatuuniversal.in/services\n"
        "Made in India\n"
        "--------------------------------------------------"
    )

    if template_type == "welcome":
        subj = subject_override or "Welcome to KHATU UNIVERSAL — AI-Powered Digital Ecosystem"
        body = (
            f"Hello {name},\n\n"
            "Welcome to KHATU UNIVERSAL — India's AI-Powered Digital Ecosystem!\n\n"
            "Your workspace is ready with zero API keys required:\n"
            "  - Software Hub (Top 6 Flagship Apps): https://www.khatuuniversal.in/software\n"
            "  - 3.3 Cr+ Free Futuristic Tools: https://www.khatuuniversal.in/universe\n"
            "  - 1,200+ Services Hub: https://www.khatuuniversal.in/services\n"
            "  - KUS Max Instant Search: https://www.khatuuniversal.in\n\n"
            "Every app runs our Built-In Khatu Smart Engine right out of the box.\n"
            "If you ever need help, reply via Support on khatuuniversal.in."
            + footer
        )
    elif template_type == "software_activation":
        route = f"https://www.khatuuniversal.in/software/{app_slug}" if app_slug else "https://www.khatuuniversal.in/software"
        masked_key = f"KU-ACT-XXXX-XXXX-{key_last4}" if key_last4 else "Saved in Profile -> My Software Vault"
        subj = subject_override or f"Activated: {app_name} — KHATU UNIVERSAL"
        body = (
            f"Hello {name},\n\n"
            f"Your flagship app \"{app_name}\" has been activated successfully!\n\n"
            f"  App Launch URL : {route}\n"
            f"  License Key    : {masked_key}\n"
            "  Smart Engine   : Built-In Khatu Smart Engine (No API Key Required)\n\n"
            "You can reveal, copy, deactivate, or re-launch your app anytime inside\n"
            "Profile -> My Software Vault on khatuuniversal.in."
            + footer
        )
    elif template_type == "support_reply":
        subj = subject_override or f"Support Confirmation [{ticket_id}] — KHATU UNIVERSAL"
        body = (
            f"Hello {name},\n\n"
            "Thank you for reaching out to KHATU UNIVERSAL Support.\n"
            "We have received your message and logged your ticket.\n\n"
            f"  Ticket ID : {ticket_id}\n"
            f"  Topic     : {topic}\n"
            + (f"  Summary   : {message[:400]}\n" if message else "")
            + "\nTypical response time: within 24 hours (IST).\n"
            "Keep your Ticket ID handy to track status under Support & Contact."
            + footer
        )
    else:
        subj = subject_override or "Notification from KHATU UNIVERSAL"
        body = (
            f"Hello {name},\n\n"
            + (custom_body or "You have a new notification from KHATU UNIVERSAL.")
            + footer
        )

    return _clean_line(subj, 160), body


def send_via_gmail_smtp(to_email: str, subject: str, body: str) -> dict[str, Any]:
    """Send a clean UTF-8 email using Gmail SMTP over SSL (smtp.gmail.com:465)."""
    sender, app_pw = _get_creds()
    if not sender or not app_pw:
        return {"sent": False, "reason": "gmail_not_configured"}

    msg = EmailMessage()
    msg["From"] = f"KHATU UNIVERSAL <{sender}>"
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)

    context = ssl.create_default_context()
    with smtplib.SMTP_SSL(SMTP_HOST, SMTP_PORT, context=context, timeout=15) as server:
        server.login(sender, app_pw)
        server.send_message(msg)
    return {"sent": True, "provider": "gmail_smtp_ssl", "from": sender}


async def log_event_to_firebase(event: dict[str, Any]) -> bool:
    """Optionally log email events to Firestore via REST API when Firebase env vars are set."""
    project_id = os.getenv("FIREBASE_PROJECT_ID", "").strip()
    api_key = os.getenv("FIREBASE_API_KEY", "").strip()
    if not project_id or not api_key:
        return False
    url = f"https://firestore.googleapis.com/v1/projects/{project_id}/databases/(default)/documents/email_logs?key={api_key}"
    doc = {
        "fields": {
            "to_email": {"stringValue": _clean_line(event.get("to_email"), 160)},
            "template_type": {"stringValue": _clean_line(event.get("template_type"), 48)},
            "subject": {"stringValue": _clean_line(event.get("subject"), 160)},
            "status": {"stringValue": _clean_line(event.get("status"), 32)},
            "timestamp": {"stringValue": _clean_line(event.get("timestamp"), 40)},
        }
    }
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            r = await client.post(url, json=doc)
            return 200 <= r.status_code < 300
    except Exception:
        return False


@router.get("/email/status")
async def email_status() -> dict[str, Any]:
    """Return safe configuration state without exposing any credentials."""
    configured = is_email_configured()
    return {
        "ok": True,
        "provider": "gmail_smtp_ssl",
        "smtp_host": SMTP_HOST,
        "smtp_port": SMTP_PORT,
        "configured": configured,
        "firebase_logging": bool(os.getenv("FIREBASE_PROJECT_ID") and os.getenv("FIREBASE_API_KEY")),
        "templates": ["welcome", "software_activation", "support_reply", "custom_notification"],
    }


@router.post("/send-email")
async def send_email_endpoint(payload: SendEmailRequest, request: Request) -> dict[str, Any]:
    """Send an automated clean email via Gmail SMTP SSL using environment variables."""
    _check_origin(request)
    to_email = payload.to_email.strip().lower()
    if not EMAIL_RE.match(to_email):
        raise HTTPException(status_code=400, detail="Invalid recipient email address.")
    _check_rate_limit(request, to_email)

    subject, body = build_email_template(
        payload.template_type,
        _clean_line(payload.subject, 160),
        payload.variables or {},
    )

    try:
        result = await asyncio.to_thread(send_via_gmail_smtp, to_email, subject, body)
    except smtplib.SMTPAuthenticationError as exc:
        logger.warning("Gmail SMTP auth failed: %s", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="Gmail authentication failed. Verify GMAIL_SENDER_EMAIL and 16-character GMAIL_APP_PASSWORD.",
        ) from exc
    except Exception as exc:
        logger.warning("Gmail SMTP delivery error: %s", type(exc).__name__)
        raise HTTPException(status_code=502, detail="Email delivery failed.") from exc

    status_label = "sent" if result.get("sent") else "queued_unconfigured"
    await log_event_to_firebase(
        {
            "to_email": to_email,
            "template_type": payload.template_type,
            "subject": subject,
            "status": status_label,
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        }
    )

    return {
        "ok": True,
        "sent": bool(result.get("sent")),
        "status": status_label,
        "template_type": payload.template_type,
        "subject": subject,
        "to_email": to_email,
        "message": (
            "Email sent successfully via Gmail SMTP SSL."
            if result.get("sent")
            else "Email logged safely. Set GMAIL_SENDER_EMAIL and GMAIL_APP_PASSWORD in Vercel/Render env vars to enable 24/7 live dispatch."
        ),
    }
