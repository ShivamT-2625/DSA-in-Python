# Model Server Frontend (Vite + React)

React + Vite frontend console for the FastAPI Model Server.

## Features

- **Live Health Monitoring**: Checks `GET /` and `GET /health/db` via the Vite `/api` proxy.
- **Model Upload & Versioning**: Multipart upload to `POST /upload/{name}/versions` supporting `.joblib`, `.pkl`, and `.onnx` artifacts plus optional `preprocess.py` helpers.
- **Prediction Playground**: Interactive inference against `POST /predict/{model_name}` with both line-based text input and JSON array mode for tabular models.
- **Local Upload History**: Remembers uploaded model versions in `localStorage` for quick selection.

## Getting Started

```bash
pnpm install
pnpm dev
```

By default, Vite proxies `/api/*` requests to `http://127.0.0.1:8000` (configured in `vite.config.js` and overridable with `VITE_API_TARGET` in `.env`).
