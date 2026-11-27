"""Global exception handlers returning consistent JSON errors to the frontend."""

from __future__ import annotations

import logging

from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

logger = logging.getLogger("backend.errors")


def register_exception_handlers(app: FastAPI) -> None:
    """Register unified JSON error handlers on the FastAPI application."""

    @app.exception_handler(HTTPException)
    async def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
        request_id = getattr(request.state, "request_id", None)
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "detail": exc.detail,
                "status_code": exc.status_code,
                "request_id": request_id,
            },
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        request_id = getattr(request.state, "request_id", None)
        logger.warning(
            "Validation error on %s %s: %s", request.method, request.url.path, exc.errors()
        )
        return JSONResponse(
            status_code=422,
            content={
                "detail": "Invalid request payload. Please upload an image under the 'file' field.",
                "errors": exc.errors(),
                "status_code": 422,
                "request_id": request_id,
            },
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
        request_id = getattr(request.state, "request_id", None)
        logger.exception(
            "Unhandled error on %s %s [request_id=%s]: %s",
            request.method,
            request.url.path,
            request_id,
            exc,
        )
        return JSONResponse(
            status_code=500,
            content={
                "detail": "An internal server error occurred while processing the request.",
                "status_code": 500,
                "request_id": request_id,
            },
        )
