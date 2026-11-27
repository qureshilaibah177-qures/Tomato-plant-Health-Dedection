"""Upload validation middleware enforcing content type and payload limits."""

from __future__ import annotations

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse, Response

from backend.config import (
    MAX_UPLOAD_SIZE_BYTES,
    MAX_UPLOAD_SIZE_MB,
    MULTIPART_OVERHEAD_BYTES,
)

PROTECTED_UPLOAD_PATHS = {"/predict", "/api/predict"}


class UploadValidatorMiddleware(BaseHTTPMiddleware):
    """Guard prediction endpoints against oversized or non-multipart requests.

    Inspects headers only (never consumes the request stream) so FastAPI's
    UploadFile streaming remains intact.
    """

    async def dispatch(self, request: Request, call_next) -> Response:
        if request.method == "POST" and request.url.path in PROTECTED_UPLOAD_PATHS:
            content_type = request.headers.get("content-type", "").lower()
            if "multipart/form-data" not in content_type:
                return JSONResponse(
                    status_code=415,
                    content={
                        "detail": "Expected 'multipart/form-data' request with an uploaded image file.",
                        "status_code": 415,
                    },
                )

            content_length_header = request.headers.get("content-length")
            if content_length_header:
                try:
                    content_length = int(content_length_header)
                except ValueError:
                    return JSONResponse(
                        status_code=400,
                        content={
                            "detail": "Invalid Content-Length header.",
                            "status_code": 400,
                        },
                    )

                if content_length > MAX_UPLOAD_SIZE_BYTES + MULTIPART_OVERHEAD_BYTES:
                    return JSONResponse(
                        status_code=413,
                        content={
                            "detail": f"Image must be smaller than {MAX_UPLOAD_SIZE_MB} MB.",
                            "status_code": 413,
                        },
                    )

        return await call_next(request)
