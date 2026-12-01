from pydoc import importfile
from app.model.model import ModelVersion, User
from app.validation.schemas import UploadMeta,PredictInput
from fastapi import FastAPI , APIRouter ,Depends ,UploadFile,Form,File,HTTPException
from app.core.versions import db_next_version,db_save_version
# from app.core.cloudinary import upload_model
router = APIRouter()
from pathlib import Path
from app.database.database import get_db
from datetime import datetime,timezone
import joblib   
import shutil
import pickle
import os
from typing import Annotated
from fastapi import Path as PathParam
from pydantic import ValidationError
from sqlalchemy.orm import Session




STORAGE = Path(os.getenv("MODEL_STORE_DIR", "model_store"))
MAX_SIZE = 200 * 1024 * 1024
FRAMEWORKS = {".joblib": "sklearn", ".pkl": "sklearn", ".onnx": "onnx"}

NameParam = Annotated[str, PathParam(pattern=r"^[a-z0-9][a-z0-9-]{1,48}$")]

@router.post("/upload/{name}/versions", status_code=201)
def upload_model(
    name: NameParam,
    meta: Annotated[UploadMeta, Form()],
    file: UploadFile = File(...),
    code: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    model_ext = Path(file.filename).suffix.lower()
    if model_ext not in FRAMEWORKS:
        raise HTTPException(400, "Only .joblib, .pkl or .onnx files")
    
    version = db_next_version(db, name)
    store = STORAGE / name / f"v{version}" / f"model{model_ext}"
    store.parent.mkdir(parents=True, exist_ok=True)
    helper = False
    if code is not None:
            if not code.filename.endswith(".py"):
                    raise HTTPException(400, "Code file must be a .py file")
            with open(store.parent / "preprocess.py", "wb") as c:
             helper =True
             shutil.copyfileobj(code.file, c)
    
    with open(store, "wb") as t:
        shutil.copyfileobj(file.file, t)

    row = {
        "name": name,
        "version": version,
        "size_bytes": store.stat().st_size,
        "framework": FRAMEWORKS[model_ext],
        "active": True,                      # newest upload goes live
        "helper_function":helper,
        "created_at": datetime.now(timezone.utc),
    }

    db_save_version(db, row, path=str(store), input_schema={"type": meta.input_type})
    return row
