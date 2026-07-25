# Build frontend
FROM node:18 AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# Build backend and serve
FROM python:3.10-slim
WORKDIR /app

# Copy built frontend
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

# Install backend dependencies
COPY backend/requirements.txt backend/
RUN pip install --no-cache-dir -r backend/requirements.txt

# Copy backend source
COPY backend/ backend/

# Set environment variable for CockroachDB root cert download if necessary
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*
RUN curl -o backend/root.crt 'https://cockroachlabs.cloud/clusters/98f6cabb-1588-408c-8577-93cb9e0ce61b/cert'

# Run the backend
ENV PORT=8000
EXPOSE $PORT
CMD ["sh", "-c", "cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT"]
