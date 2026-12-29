"""One-shot manual test script to verify GMAIL_SENDER_EMAIL + GMAIL_APP_PASSWORD delivery.

Usage:
  GMAIL_SENDER_EMAIL=you@gmail.com GMAIL_APP_PASSWORD=xxxx \
    python3 scripts/send_test_email.py recipient@example.com
"""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from core.email_service import build_email_template, is_email_configured, send_via_gmail_smtp


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python3 scripts/send_test_email.py <recipient_email>")
        return 1
    if not is_email_configured():
        print("ERROR: Set GMAIL_SENDER_EMAIL and GMAIL_APP_PASSWORD environment variables first.")
        return 2
    to_email = sys.argv[1].strip().lower()
    subject, body = build_email_template(
        "welcome",
        "Test Email — KHATU UNIVERSAL 24/7 Email System",
        {"name": "Nitin"},
    )
    res = send_via_gmail_smtp(to_email, subject, body)
    print("Result:", res)
    return 0 if res.get("sent") else 3


if __name__ == "__main__":
    raise SystemExit(main())
