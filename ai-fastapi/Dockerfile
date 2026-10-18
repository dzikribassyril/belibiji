FROM python:3.11-slim

WORKDIR /app

# Install dependencies
COPY ai-fastapi/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy source
COPY ai-fastapi/ .
COPY belibiji-api/src/data/ecocrop-products.csv /reference/ecocrop-products.csv

# Train model on build (so the image ships with model files)
RUN python scripts/train_model.py
RUN python scripts/train_agronomic_model.py --data /reference/ecocrop-products.csv

# Expose port
EXPOSE 8001

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8001/health')" || exit 1

# Run
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001", "--workers", "2"]
