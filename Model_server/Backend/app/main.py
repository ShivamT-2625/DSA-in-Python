from fastapi import FastAPI,Depends
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.routes.model_api import router as models_router
from app.routes.auth_route import router as authrouter
from app.routes.predict_api import router as predict_router
from app.database.database import engine
from app.model.model import Base, ModelVersion, User   

Base.metadata.create_all(bind=engine)
app=FastAPI()

@app.get("/health/db")
def db_health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    print("connected to Database")
    return {"status": "connected"}

@app.get("/")
async def hellow():
    return "hello"

app.include_router(models_router)
app.include_router(predict_router)
app.include_router(authrouter)