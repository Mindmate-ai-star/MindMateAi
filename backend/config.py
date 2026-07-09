import os
from dotenv import load_dotenv

# Load .env from the backend directory
_backend_dir = os.path.dirname(os.path.abspath(__file__))
load_dotenv(os.path.join(_backend_dir, '.env'))

# Resolve APPDATA placeholders for Windows CockroachDB SSL cert path
_raw_db_url = os.getenv("DATABASE_URL", "sqlite:///./mindmate.db")
_appdata = os.environ.get("APPDATA", "").replace("\\", "/")
DATABASE_URL = _raw_db_url.replace("${APPDATA}", _appdata)

JWT_SECRET = os.getenv("JWT_SECRET", "mindmate_super_secret_key_change_in_production_987654321")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
