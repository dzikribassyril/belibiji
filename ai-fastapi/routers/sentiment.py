"""
Sentiment Analysis Router
POST /api/sentiment/analyze          → single review
POST /api/sentiment/analyze-batch    → multiple reviews
GET  /api/sentiment/model-info       → model metadata
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field, validator
from typing import Optional
import time

from services.sentiment_service import sentiment_service

router = APIRouter(prefix="/api/sentiment", tags=["Sentiment Analysis"])


# ─── Schemas ──────────────────────────────────────────────────────────────────

class ReviewIn(BaseModel):
    text: str = Field(..., min_length=5, max_length=2000, description="Review text in Bahasa Indonesia")
    review_id: Optional[str] = Field(None, description="Optional review ID for tracking")

    @validator("text")
    def text_not_empty(cls, v):
        if not v.strip():
            raise ValueError("Review text cannot be empty")
        return v.strip()


class SentimentResult(BaseModel):
    review_id: Optional[str]
    text: str
    sentiment: str
    confidence: float
    probabilities: dict
    emoji: str
    color: str
    processing_time_ms: float


class BatchReviewIn(BaseModel):
    reviews: list[ReviewIn] = Field(..., min_items=1, max_items=100)


class BatchSentimentResult(BaseModel):
    total: int
    results: list[SentimentResult]
    summary: dict
    processing_time_ms: float


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/analyze", response_model=SentimentResult, summary="Analyze a single review")
async def analyze_single(payload: ReviewIn):
    """
    Analyze sentiment for a **single** review.

    Returns:
    - **sentiment**: positive | neutral | negative
    - **confidence**: model confidence (0.0–1.0)
    - **probabilities**: score for each class
    """
    if not sentiment_service.is_loaded:
        raise HTTPException(
            status_code=503,
            detail="Model not ready. Please try again in a few seconds."
        )

    start = time.perf_counter()
    result = sentiment_service.predict(payload.text)
    elapsed = (time.perf_counter() - start) * 1000

    return SentimentResult(
        review_id=payload.review_id,
        text=payload.text,
        processing_time_ms=round(elapsed, 2),
        **result,
    )


@router.post("/analyze-batch", response_model=BatchSentimentResult, summary="Analyze multiple reviews")
async def analyze_batch(payload: BatchReviewIn):
    """
    Analyze sentiment for **multiple reviews** at once (max 100).

    Also returns a quick aggregate summary (counts per sentiment).
    """
    if not sentiment_service.is_loaded:
        raise HTTPException(status_code=503, detail="Model not ready.")

    start = time.perf_counter()
    results = []

    for review in payload.reviews:
        pred = sentiment_service.predict(review.text)
        results.append(SentimentResult(
            review_id=review.review_id,
            text=review.text,
            processing_time_ms=0,  # filled below
            **pred,
        ))

    elapsed = (time.perf_counter() - start) * 1000

    # Quick aggregate
    from collections import Counter
    counts = Counter(r.sentiment for r in results)
    total = len(results)

    summary = {
        "positive": counts.get("positive", 0),
        "neutral":  counts.get("neutral", 0),
        "negative": counts.get("negative", 0),
        "positive_pct": round(counts.get("positive", 0) / total * 100, 1),
        "neutral_pct":  round(counts.get("neutral", 0)  / total * 100, 1),
        "negative_pct": round(counts.get("negative", 0) / total * 100, 1),
        "avg_confidence": round(sum(r.confidence for r in results) / total, 3),
    }

    return BatchSentimentResult(
        total=total,
        results=results,
        summary=summary,
        processing_time_ms=round(elapsed, 2),
    )


@router.get("/model-info", summary="Get model metadata")
async def model_info():
    """Return info about the currently loaded model."""
    if not sentiment_service.is_loaded:
        raise HTTPException(status_code=503, detail="Model not loaded.")
    return {
        "status": "loaded",
        **sentiment_service.metadata,
    }
