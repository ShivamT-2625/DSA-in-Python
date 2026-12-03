from sqlalchemy import text
from database.database import engine

with engine.begin() as conn:
    conn.execute(text(
       "ALTER TABLE users DROP COLUMN IF EXISTS api_key"
    ))
print("done")

