from pathlib import Path
from tomllib import load
from app.database.database import get_db
from app.routes.model_create import NameParam
from app.validation.schemas import PredictInput , ApiInput
from sqlalchemy.orm import Session
from app.core.versions import db_get_version
from fastapi import FastAPI , Depends , HTTPException , APIRouter
import importlib.util
import pickle
import joblib
router = APIRouter()

def load_preprocess(code_path):
    spec = importlib.util.spec_from_file_location("user_preprocess", code_path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.preprocess          


@router.post("/predict/{model_name}")
def predict_model(model_name: NameParam, body: PredictInput,
                  version: int | None = None, db: Session = Depends(get_db)):

    meta = db_get_version(db, model_name, version)
    if meta is None:
        raise HTTPException(404, "Model or version not found")

    model = joblib.load(meta.path)
    inputs = body.input_data

    if meta.helper_function:
        code_path = Path(meta.path).parent / "preprocess.py"
        func = load_preprocess(code_path)
        inputs = func(inputs)

    try:
        predicted = model.predict(inputs)
    except Exception as e:
        raise HTTPException(400, f"Prediction failed: {e}")

    return {
        "model": meta.name,
        "version": meta.version,
        "prediction": predicted.tolist(),
    }

# def api_key_generate(email:email):
    
    