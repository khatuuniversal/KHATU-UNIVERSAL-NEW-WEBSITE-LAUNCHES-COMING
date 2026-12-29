"""Unified Python catalog & clean extensionless route metadata for the KHATU UNIVERSAL AI-Powered Digital Ecosystem."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter

router = APIRouter(prefix="/api", tags=["ecosystem"])

FLAGSHIP_APPS: list[dict[str, str]] = [
    {
        "slug": "ai-video-studio-lite",
        "name": "AI Video Studio Lite",
        "route": "/software/ai-video-studio-lite",
        "category": "Video Studio",
        "engine": "built-in-smart-engine",
    },
    {
        "slug": "script-storyboard-generator",
        "name": "Script & Storyboard Generator",
        "route": "/software/script-storyboard-generator",
        "category": "Creator Suite",
        "engine": "built-in-smart-engine",
    },
    {
        "slug": "legacy-pc-booster",
        "name": "Legacy PC Booster",
        "route": "/software/legacy-pc-booster",
        "category": "System Utility",
        "engine": "built-in-smart-engine",
    },
    {
        "slug": "document-pdf-master",
        "name": "Document & PDF Master",
        "route": "/software/document-pdf-master",
        "category": "Docs & PDF",
        "engine": "built-in-smart-engine",
    },
    {
        "slug": "audio-voice-studio",
        "name": "Audio & Voice Studio",
        "route": "/software/audio-voice-studio",
        "category": "Audio Lab",
        "engine": "built-in-smart-engine",
    },
    {
        "slug": "code-assistant",
        "name": "Code Assistant",
        "route": "/software/code-assistant",
        "category": "Dev Workspace",
        "engine": "built-in-smart-engine",
    },
]

ECOSYSTEM_ROUTES: list[dict[str, Any]] = [
    {"name": "Home", "route": "/", "status": "live"},
    {"name": "Flagship Software Hub (Top 6)", "route": "/software", "status": "live"},
    {"name": "3.3 Cr+ Tools Universe", "route": "/universe", "status": "live"},
    {"name": "1,200+ Services Hub", "route": "/services", "status": "live"},
    {"name": "Pro Future Vault", "route": "/pro", "status": "maintenance"},
    {"name": "Daily Tools", "route": "/tools", "status": "live"},
]


@router.get("/ecosystem")
async def get_ecosystem_manifest() -> dict[str, Any]:
    """Return clean, extensionless ecosystem catalog metadata powered by Python FastAPI."""
    return {
        "ok": True,
        "platform": "KHATU UNIVERSAL",
        "theme": "AI-Powered Digital Ecosystem",
        "edition": "2027 Enterprise Redesign",
        "requiresUserApiKeys": False,
        "smartEngine": "Built-In Khatu Smart Engine",
        "searchEngine": "KUS Max",
        "metrics": {
            "flagshipApps": len(FLAGSHIP_APPS),
            "freeToolsLabel": "3.3 Cr+",
            "curatedServicesLabel": "1,200+",
            "userApiKeysRequired": 0,
        },
        "routes": ECOSYSTEM_ROUTES,
        "flagshipApps": FLAGSHIP_APPS,
    }
