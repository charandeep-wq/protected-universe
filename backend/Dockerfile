# NutriMap FastAPI Backend Container Dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy dependencies list
COPY requirements.txt .

# Install Python requirements
RUN pip install --no-cache-dir -r requirements.txt \
    psycopg[binary] \
    email-validator \
    python-multipart \
    bcrypt

# Copy backend source code
COPY . .

EXPOSE 9099

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "9099"]
