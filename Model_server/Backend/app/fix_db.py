from sqlalchemy import text
from database.database import engine

with engine.begin() as conn:
    conn.execute(text(
        "ALTER TABLE model_versions "
        "ADD COLUMN IF NOT EXISTS helper_function BOOLEAN NOT NULL DEFAULT FALSE"
    ))
print("done")