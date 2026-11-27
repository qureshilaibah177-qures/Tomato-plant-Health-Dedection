"""Keras model loading, image preprocessing, and tomato disease prediction service."""

from __future__ import annotations

import io
import logging
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
from PIL import Image, UnidentifiedImageError

from backend.config import CLASS_NAMES_PATH, IMAGE_SIZE, MODEL_PATH

logger = logging.getLogger("backend.model_service")

RECOMMENDATIONS: dict[str, str] = {
    "Tomato___Bacterial_spot": (
        "Remove badly affected leaves, avoid overhead watering, and keep plants spaced for airflow."
    ),
    "Tomato___Early_blight": (
        "Remove affected lower leaves, avoid wetting foliage, and rotate crops where possible."
    ),
    "Tomato___Late_blight": (
        "Remove affected plants or leaves safely and avoid overhead irrigation. "
        "Seek local agricultural advice promptly."
    ),
    "Tomato___Leaf_Mold": (
        "Improve ventilation, reduce leaf wetness, and avoid overcrowding."
    ),
    "Tomato___Septoria_leaf_spot": (
        "Remove affected leaves, clear plant debris, and water near the soil."
    ),
    "Tomato___Spider_mites Two-spotted_spider_mite": (
        "Inspect leaf undersides, wash foliage gently, and seek locally approved mite-control advice if needed."
    ),
    "Tomato___Target_Spot": (
        "Remove affected leaves, improve airflow, and avoid overhead watering."
    ),
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": (
        "Remove severely affected plants and manage whiteflies using locally recommended methods."
    ),
    "Tomato___Tomato_mosaic_virus": (
        "Remove infected plants, disinfect tools, and avoid handling healthy plants after infected ones."
    ),
    "Tomato___healthy": (
        "The image appears healthy. Continue regular watering, monitoring, and good plant care."
    ),
}

DISCLAIMER = (
    "This is an AI prediction for the 10 tomato classes in the training dataset, "
    "not a confirmed diagnosis."
)


def format_display_name(class_name: str) -> str:
    """Convert raw dataset class name into a clean human-readable label."""
    return class_name.replace("Tomato___", "").replace("_", " ").strip()


class PlantHealthModelService:
    """Manages lifecycle and inference for the trained Keras EfficientNetB0 model."""

    def __init__(
        self,
        model_path: Path = MODEL_PATH,
        class_names_path: Path = CLASS_NAMES_PATH,
    ) -> None:
        self.model_path = Path(model_path)
        self.class_names_path = Path(class_names_path)
        self.model: Any = None
        self.class_names: list[str] = []
        self.load_error: str | None = None

    @property
    def is_loaded(self) -> bool:
        return self.model is not None and len(self.class_names) > 0

    def load(self) -> None:
        """Load class names CSV and trained Keras model into memory."""
        self.load_error = None
        try:
            if not self.class_names_path.exists():
                raise FileNotFoundError(
                    f"Class names file not found at: {self.class_names_path}"
                )
            if not self.model_path.exists():
                raise FileNotFoundError(
                    f"Keras model file not found at: {self.model_path}"
                )

            df = pd.read_csv(self.class_names_path)
            if "label" not in df.columns or "class_name" not in df.columns:
                raise ValueError(
                    "class_names.csv must contain 'label' and 'class_name' columns."
                )

            df = df.sort_values("label")
            self.class_names = df["class_name"].astype(str).tolist()

            if len(self.class_names) != 10:
                raise ValueError(
                    f"Expected 10 tomato classes in class_names.csv, found {len(self.class_names)}."
                )

            # Import TensorFlow/Keras lazily so startup errors are caught cleanly
            import tensorflow as tf

            logger.info("Loading Keras model from %s ...", self.model_path)
            self.model = tf.keras.models.load_model(self.model_path, compile=False)

            output_units = self.model.output_shape[-1]
            if output_units != len(self.class_names):
                raise ValueError(
                    f"Model output size ({output_units}) does not match "
                    f"number of classes ({len(self.class_names)})."
                )

            logger.info(
                "Model loaded successfully (%d classes, input shape %s).",
                len(self.class_names),
                self.model.input_shape,
            )
        except Exception as exc:
            self.model = None
            self.load_error = str(exc)
            logger.exception("Failed to load Keras model: %s", exc)
            raise

    @staticmethod
    def preprocess_image(image_bytes: bytes) -> np.ndarray:
        """Decode and resize raw image bytes to a (1, 224, 224, 3) float32 tensor.

        The EfficientNetB0 backbone inside plant_health_model.keras already
        includes internal Rescaling(1/255) and Normalization layers, so pixel
        values are kept in the [0, 255] float32 range.
        """
        try:
            with Image.open(io.BytesIO(image_bytes)) as img:
                rgb_image = img.convert("RGB")
                resized = rgb_image.resize(IMAGE_SIZE, Image.Resampling.BILINEAR)
                image_array = np.asarray(resized, dtype=np.float32)
        except UnidentifiedImageError as exc:
            raise ValueError("Uploaded file is not a valid image.") from exc

        return np.expand_dims(image_array, axis=0)

    def predict_image(self, image_bytes: bytes) -> dict[str, Any]:
        """Run model inference on an uploaded image and return structured results."""
        if not self.is_loaded:
            raise RuntimeError(
                self.load_error or "Keras model is not loaded on the server."
            )

        input_batch = self.preprocess_image(image_bytes)
        predictions = self.model.predict(input_batch, verbose=0)[0]

        top_indices = np.argsort(predictions)[::-1][:3]
        predicted_index = int(top_indices[0])
        predicted_class = self.class_names[predicted_index]
        score = float(predictions[predicted_index])

        top_three = [
            {
                "class_name": self.class_names[int(idx)],
                "display_name": format_display_name(self.class_names[int(idx)]),
                "confidence": round(float(predictions[idx]) * 100, 2),
            }
            for idx in top_indices
        ]

        return {
            "predicted_class": predicted_class,
            "display_name": format_display_name(predicted_class),
            "confidence": round(score * 100, 2),
            "is_healthy": predicted_class == "Tomato___healthy",
            "recommendation": RECOMMENDATIONS.get(
                predicted_class,
                "Monitor the plant and consult a local agricultural expert.",
            ),
            "top_3_predictions": top_three,
            "disclaimer": DISCLAIMER,
        }

    def get_classes(self) -> list[dict[str, Any]]:
        """Return metadata for all supported tomato classes."""
        return [
            {
                "label": idx,
                "class_name": name,
                "display_name": format_display_name(name),
            }
            for idx, name in enumerate(self.class_names)
        ]


model_service = PlantHealthModelService()
