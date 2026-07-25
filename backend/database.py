import os
from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv

# Load .env from the backend directory
_backend_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(_backend_dir, '.env'))

# Resolve APPDATA in the DATABASE_URL for Windows CockroachDB cert path
_raw_url = os.getenv("DATABASE_URL", "sqlite:///./mindmate.db")

# Fix cert path for cross-platform compatibility
if "${APPDATA}" in _raw_url:
    _appdata = os.environ.get("APPDATA", "").replace("\\", "/")
    _raw_url = _raw_url.replace("${APPDATA}", _appdata)

# On Linux (production/Railway), replace the cert path with the one downloaded by Dockerfile
if "sslrootcert=" in _raw_url and not os.name == "nt":
    # Find the backend directory and use the root.crt placed there
    _cert_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "root.crt")
    import re
    _raw_url = re.sub(r"sslrootcert=[^&]*", f"sslrootcert={_cert_path}", _raw_url)

DATABASE_URL = _raw_url


# Configure engine based on database type
connect_args = {}
engine_kwargs = {}

if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
elif "cockroachdb" in DATABASE_URL or "postgresql" in DATABASE_URL:
    # CockroachDB / PostgreSQL - no special connect_args needed
    # Use pool settings appropriate for CockroachDB
    engine_kwargs = {
        "pool_pre_ping": True,       # Verify connections before use
        "pool_recycle": 3600,        # Recycle connections every hour
        "pool_size": 5,
        "max_overflow": 10,
    }

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    **engine_kwargs
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
