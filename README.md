# Tomato Plant Health Detection

Organized full-stack project connecting a trained Keras EfficientNetB0 model (`plant_health_model.keras`) to a React + Vite website through a modular FastAPI backend and middleware layer.

## Folder Structure

```text
Sir Irfan/
├── backend/
│   ├── main.py                       # FastAPI entrypoint (loads Keras model on startup)
│   ├── config.py                     # Paths to model/, upload limits, and CORS origins
│   ├── requirements.txt              # Python dependencies
│   ├── middleware/
│   │   ├── __init__.py               # Registers all middlewares in proper ASGI order
│   │   ├── cors.py                   # CORS middleware for Vite/React frontend
│   │   ├── error_handler.py          # Unified JSON error responses
│   │   ├── request_logger.py         # Request ID + response latency headers & logs
│   │   └── upload_validator.py       # Multipart & file size guard for /predict
│   ├── routes/
│   │   ├── __init__.py
│   │   └── predict.py                # /, /health, /classes, /predict (+ /api/* aliases)
│   └── services/
│       ├── __init__.py
│       └── model_service.py          # Loads Keras model & class_names.csv, runs inference
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js                # Dev server proxy -> http://127.0.0.1:8000
│   ├── eslint.config.js
│   └── src/                          # Paste your React src/ folder here
├── model/
│   ├── plant_health_model.keras      # Trained EfficientNetB0 Keras 3 model (224x224 RGB)
│   └── class_names.csv               # Ordered mapping for the 10 tomato classes
└── notebooks/                        # Place your training/evaluation .ipynb notebooks here
```

## Setup & Running

### 1. Backend (FastAPI + Keras Model)

> **Note:** TensorFlow requires Python 3.10–3.12 (recommended: Python 3.11 or 3.12 virtual environment).

```bash
# Create and activate a virtual environment
python -m venv .venv
.venv\Scripts\activate

# Install backend dependencies
pip install -r backend/requirements.txt

# Start the API server (works from project root OR inside backend/)
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Verify the model loaded properly by opening `http://localhost:8000/health` (or interactive API docs at `http://localhost:8000/docs`).

### 2. Frontend (React + Vite)

Copy your `src/` folder into `frontend/src/`, then run directly from the **main project folder**:

```bash
npm run install:frontend
npm run dev
```

*(You can also start the backend from the main folder once `.venv` is activated with `npm run backend`, or run `cd frontend && npm install && npm run dev` directly inside `frontend/`.)*

Vite runs on `http://localhost:5173` and automatically proxies `/predict`, `/health`, `/classes`, and `/api/*` to `http://127.0.0.1:8000`. Direct calls to `http://localhost:8000/predict` are also allowed by CORS middleware.

## API Contract

- **`GET /health`** (alias: `GET /api/health`) — confirms whether `model/plant_health_model.keras` and all 10 classes loaded.
- **`GET /classes`** (alias: `GET /api/classes`) — returns the 10 supported tomato classes.
- **`POST /predict`** (alias: `POST /api/predict`) — accepts `multipart/form-data` with field `file` (JPG, PNG, or WEBP, max 10 MB) and returns:

```json
{
  "predicted_class": "Tomato___Early_blight",
  "display_name": "Early blight",
  "confidence": 96.42,
  "is_healthy": false,
  "recommendation": "Remove affected lower leaves, avoid wetting foliage, and rotate crops where possible.",
  "top_3_predictions": [
    {
      "class_name": "Tomato___Early_blight",
      "display_name": "Early blight",
      "confidence": 96.42
    }
  ],
  "disclaimer": "This is an AI prediction for the 10 tomato classes in the training dataset, not a confirmed diagnosis."
}
```
