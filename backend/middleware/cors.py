"""CORS middleware configuration for connecting the React/Vite frontend."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.config import ALLOWED_ORIGINS


def add_cors_middleware(app: FastAPI) -> None:
    """Enable Cross-Origin Resource Sharing for configured frontend origins."""
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["X-Process-Time-Ms", "X-Request-ID"],
    )
