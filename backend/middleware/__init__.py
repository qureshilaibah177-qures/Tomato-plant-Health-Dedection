"""Middleware registration in the correct ASGI execution order."""

from __future__ import annotations

from fastapi import FastAPI

from backend.middleware.cors import add_cors_middleware
from backend.middleware.error_handler import register_exception_handlers
from backend.middleware.request_logger import RequestLoggerMiddleware
from backend.middleware.upload_validator import UploadValidatorMiddleware


def register_middlewares(app: FastAPI) -> None:
    """Attach exception handlers and HTTP middlewares to the FastAPI app.

    Middleware in Starlette/FastAPI executes in reverse registration order
    (last added = outermost). CORS is added last so that even error responses
    from inner middleware (e.g. 413 Payload Too Large) include CORS headers.
    """
    register_exception_handlers(app)
    app.add_middleware(UploadValidatorMiddleware)
    app.add_middleware(RequestLoggerMiddleware)
    add_cors_middleware(app)
