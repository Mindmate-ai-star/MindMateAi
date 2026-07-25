FROM python:3.11-slim
# Working dir is /app (project root equivalent) so "from backend.xxx" imports work
WORKDIR /app

# Install system deps
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy the backend code into a "backend" subfolder (mirrors repo structure)
COPY . ./backend/

# Download CockroachDB SSL cert into the backend folder
RUN curl -sSL -o /app/backend/root.crt \
    'https://cockroachlabs.cloud/clusters/98f6cabb-1588-408c-8577-93cb9e0ce61b/cert'

EXPOSE 8000

# Run from /app so "from backend.xxx" resolves correctly
CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT:-8000}
