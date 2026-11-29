from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker , DeclarativeBase
import os 
from dotenv import load_dotenv
from pathlib import Path

env_path = Path(__file__).resolve().parents[2] / ".env.local"
load_dotenv(env_path)
DATABASE_URL=os.getenv("DATABASE_URL")

engine =create_engine(DATABASE_URL)

SessionLocal = sessionmaker(bind=engine)

Base = DeclarativeBase()

class Base(DeclarativeBase):
    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()