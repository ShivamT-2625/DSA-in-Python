from sqlalchemy import Boolean, Column, DateTime, Integer, JSON, String, UniqueConstraint
from sqlalchemy.orm import declarative_base,relationship
from datetime import datetime,timezone
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    api_key = Column(String(255),nullable=True)

    
#For MVP i am making it for single owner stuff

class ModelVersion(Base):
    __tablename__ = "model_versions"
    __table_args__ = (UniqueConstraint("name", "version"),)   # no duplicate versions

    id = Column(Integer, primary_key=True)
    name = Column(String, index=True, nullable=False)
    version = Column(Integer, nullable=False)
    path = Column(String, nullable=False)          # where the file lives in the volume
    size_bytes = Column(Integer, nullable=False)
    framework = Column(String, nullable=False)
    input_schema = Column(JSON, nullable=False)
    active = Column(Boolean, default=False)
    helper_function = Column(Boolean,default=False,nullable=False)
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))



