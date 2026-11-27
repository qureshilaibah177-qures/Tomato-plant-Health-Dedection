"""FastAPI application entrypoint connecting the Keras model to the website."""

from __future__ import annotations

import logging
import sys
from contextlib import asynccontextmanager
from pathlib import Path

# Allow running from project root (`uvicorn backend.main:app`)
# OR from inside backend/ (`uvicorn main:app`)
_PROJECT_ROOT = str(Path(__file__).resolve().parent.parent)
if _PROJECT_ROOT not in sys.path:
    sys.path.insert(0, _PROJECT_ROOT)

from fastapi import FastAPI

from backend.config import APP_TITLE, APP_VERSION, HOST, PORT
from backend.middleware import register_middlewares
from backend.routes import router
from backend.services.model_service import model_service

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("backend.main")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Load the trained Keras model on startup."""
    try:
        model_service.load()
    except Exception as exc:
        # Keep the server up so /health clearly reports why model loading failed
        logger.error("Server started in degraded mode (model not loaded): %s", exc)
    yield


app = FastAPI(
    title=APP_TITLE,
    version=APP_VERSION,
    lifespan=lifespan,
)

register_middlewares(app)
app.include_router(router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend.main:app", host=HOST, port=PORT, reload=True)
