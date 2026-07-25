from backend.database import engine
from backend.models import Base
from sqlalchemy import text, inspect

inspector = inspect(engine)
columns = [col['name'] for col in inspector.get_columns('users')]
print("Current users columns:", columns)

if 'personality_mode' not in columns:
    try:
        with engine.connect() as conn:
            conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS personality_mode VARCHAR NOT NULL DEFAULT 'Friendly Friend'"))
            conn.commit()
        print("Added personality_mode column successfully")
    except Exception as e:
        print(f"Migration error: {e}")
else:
    print("personality_mode column already exists - OK")

Base.metadata.create_all(bind=engine)
print("DB OK")
