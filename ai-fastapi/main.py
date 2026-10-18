"""
Belibiji AI Service — FastAPI
Sentiment analysis + review summarization for agricultural products.

Run locally:
    uvicorn main:app --reload --port 8001

Or via Docker:
    docker-compose up ai-fastapi
"""

import logging
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from services.sentiment_service import sentiment_service
from services.agronomic_recommendation_service import agronomic_recommendation_service
from routers import recommendation, sentiment, summary

# ─── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


# ─── Lifespan (startup / shutdown) ────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 Starting Belibiji AI Service...")
    try:
        sentiment_service.load()
        agronomic_recommendation_service.load()
        logger.info("✅ All models loaded and ready.")
    except Exception as e:
        logger.error(f"❌ Failed to load model: {e}")
        logger.warning("⚠️  Service running WITHOUT model — train first with: python scripts/train_model.py")
    yield
    logger.info("🛑 Shutting down Belibiji AI Service.")


# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Belibiji AI Service",
    description="""
## 🌾 Belibiji AI — Sentiment & Review Analysis

AI-powered sentiment analysis and review summarization for agricultural products.

### Features
- **Sentiment Analysis**: Classify any review as positive / neutral / negative
- **Batch Analysis**: Analyze up to 100 reviews in one request
- **Product Summary**: Aggregate review insights per product
- **Seed Variety Summary**: Compare varieties by customer sentiment
- **Supplier Summary**: Overall supplier performance from reviews

### Usage
1. Train the model first (one-time): `python scripts/train_model.py`
2. Start the server: `uvicorn main:app --port 8001`
3. Call the API from your Next.js or Express.js backend
    """,
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)


# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",   # Next.js dev
        "http://localhost:5000",   # Express.js dev
        "http://belibiji-app:3000",
        "http://belibiji-api:5000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─── Request timing middleware ─────────────────────────────────────────────────
@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed = (time.perf_counter() - start) * 1000
    response.headers["X-Process-Time-Ms"] = str(round(elapsed, 2))
    return response


# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(sentiment.router)
app.include_router(summary.router)
app.include_router(recommendation.router)


# ─── Root & Health ────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def root():
    return {
        "service": "Belibiji AI Service",
        "version": "1.0.0",
        "status": "running",
        "model_loaded": sentiment_service.is_loaded,
        "agronomic_model_loaded": agronomic_recommendation_service.is_loaded,
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {
        "status": "healthy" if sentiment_service.is_loaded and agronomic_recommendation_service.is_loaded else "degraded",
        "model_loaded": sentiment_service.is_loaded,
        "agronomic_model_loaded": agronomic_recommendation_service.is_loaded,
        "model_info": sentiment_service.metadata if sentiment_service.is_loaded else None,
        "agronomic_model_info": agronomic_recommendation_service.metadata if agronomic_recommendation_service.is_loaded else None,
    }


# ─── Global error handler ─────────────────────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.url}: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error. Please check the logs."},
    )
