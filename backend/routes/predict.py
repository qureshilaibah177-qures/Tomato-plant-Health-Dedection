"""Prediction, health check, and class-listing routes for the Tomato Disease API."""

from __future__ import annotations

from pathlib import Path

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool

from backend.config import (
    ALLOWED_IMAGE_EXTENSIONS,
    ALLOWED_IMAGE_TYPES,
    MAX_UPLOAD_SIZE_BYTES,
    MAX_UPLOAD_SIZE_MB,
)
from backend.services.model_service import model_service

router = APIRouter()


def _is_allowed_image(file: UploadFile) -> bool:
    """Validate uploaded file MIME type with filename extension fallback."""
    content_type = (file.content_type or "").lower()
    if content_type in ALLOWED_IMAGE_TYPES:
        return True

    if content_type in ("", "application/octet-stream") and file.filename:
        ext = Path(file.filename).suffix.lower()
        return ext in ALLOWED_IMAGE_EXTENSIONS

    return False


@router.get("/")
def home() -> dict:
    return {
        "message": "Tomato Plant Health Detection API is running.",
        "model_loaded": model_service.is_loaded,
        "endpoints": {
            "health": "/health",
            "classes": "/classes",
            "predict": "/predict",
        },
    }


@router.get("/health")
@router.get("/api/health")
def health() -> dict:
    return {
        "status": "ok" if model_service.is_loaded else "degraded",
        "model_loaded": model_service.is_loaded,
        "number_of_classes": len(model_service.class_names),
        "model_path": str(model_service.model_path.name),
        "error": model_service.load_error,
    }


@router.get("/classes")
@router.get("/api/classes")
def list_classes() -> dict:
    return {
        "count": len(model_service.class_names),
        "classes": model_service.get_classes(),
    }


@router.post("/predict")
@router.post("/api/predict")
async def predict(file: UploadFile = File(...)) -> dict:
    if not _is_allowed_image(file):
        raise HTTPException(
            status_code=400,
            detail="Please upload a JPG, PNG, or WEBP image.",
        )

    contents = await file.read()

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty.",
        )

    if len(contents) > MAX_UPLOAD_SIZE_BYTES:
        raise HTTPException(
            status_code=413,
            detail=f"Image must be smaller than {MAX_UPLOAD_SIZE_MB} MB.",
        )

    if not model_service.is_loaded:
        raise HTTPException(
            status_code=503,
            detail=f"AI model is currently unavailable: {model_service.load_error or 'not loaded'}",
        )

    try:
        return await run_in_threadpool(model_service.predict_image, contents)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not process image: {error}",
        ) from error
