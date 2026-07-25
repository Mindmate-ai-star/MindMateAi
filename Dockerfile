# ---- Stage 1: Build React Frontend ----
FROM node:20-slim AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---- Stage 2: Python Backend + Serve Frontend ----
FROM python:3.11-slim
WORKDIR /app

# Install curl for the CockroachDB cert
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Copy requirements and install
COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy the whole project so module imports work (from backend.xxx)
COPY backend/ ./backend/

# Copy built frontend dist into place (backend/main.py looks at ../frontend/dist)
COPY --from=frontend-build /app/frontend/dist ./frontend/dist

# Download CockroachDB SSL cert
RUN curl -sSL -o /app/backend/root.crt \
    'https://cockroachlabs.cloud/clusters/98f6cabb-1588-408c-8577-93cb9e0ce61b/cert'

# Expose port
ENV PORT=8000
EXPOSE 8000

# Run from /app so that `from backend.xxx` imports resolve correctly
CMD uvicorn backend.main:app --host 0.0.0.0 --port ${PORT}
