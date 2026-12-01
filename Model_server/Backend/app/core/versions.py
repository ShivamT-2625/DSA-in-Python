from sqlalchemy import func, update
from sqlalchemy.orm import Session
from app.model.model import ModelVersion

def db_next_version(db:Session,name:str) -> int:
    latest =db.query(func.max(ModelVersion.version)).filter_by(name=name).scalar()
    return (latest or 0)+ 1

def db_get_version(db:Session, name: str, version: int | None = None):
       q= db.query(ModelVersion).filter(ModelVersion.name == name)
       if version is None:
           q = q.filter(ModelVersion.active.is_(True))
       else:
             q = q.filter(ModelVersion.version == version)
       return q.first()
def db_save_version(db: Session, row: dict, path: str, input_schema: dict) -> dict:
        db.execute(
            update(ModelVersion)
            .where(ModelVersion.name == row["name"])
            .values(active=False)
        )
    
        new = ModelVersion(
            name=row["name"],
            version=row["version"],
            path=path,
            size_bytes=row["size_bytes"],
            framework=row["framework"],
            input_schema=input_schema,
            helper_function=row["helper_function"],
            active=True,
            created_at=row["created_at"],
        )
        db.add(new)
        db.commit()
        return row