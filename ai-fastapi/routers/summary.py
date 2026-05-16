"""
Summary Router
POST /api/summary/product       → summarize reviews for a product
POST /api/summary/seed-variety  → summarize reviews for a seed/biji variety
POST /api/summary/supplier      → summarize reviews for a supplier
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional

from services.sentiment_service import sentiment_service
from services.summary_service import generate_summary

router = APIRouter(prefix="/api/summary", tags=["Review Summary"])


# ─── Shared schemas ───────────────────────────────────────────────────────────

class ReviewItem(BaseModel):
    """A single review with pre-computed or to-be-computed sentiment."""
    text: str = Field(..., min_length=3)
    sentiment: Optional[str] = Field(None, description="If omitted, will be auto-analyzed")
    confidence: Optional[float] = None
    review_id: Optional[str] = None


class SummaryRequest(BaseModel):
    entity_name: str = Field(..., description="Product / variety / supplier name")
    reviews: list[ReviewItem] = Field(..., min_items=1, max_items=500)
    auto_analyze: bool = Field(
        True,
        description="If True, runs sentiment analysis on reviews without a sentiment field"
    )


# ─── Helper ───────────────────────────────────────────────────────────────────

def _prepare_reviews(payload: SummaryRequest) -> list[dict]:
    """Run sentiment analysis on reviews that don't have it yet."""
    prepared = []
    for r in payload.reviews:
        if payload.auto_analyze and not r.sentiment:
            if not sentiment_service.is_loaded:
                raise HTTPException(status_code=503, detail="Sentiment model not loaded.")
            pred = sentiment_service.predict(r.text)
            prepared.append({
                "text": r.text,
                "sentiment": pred["sentiment"],
                "confidence": pred["confidence"],
            })
        else:
            prepared.append({
                "text": r.text,
                "sentiment": r.sentiment or "neutral",
                "confidence": r.confidence or 0.5,
            })
    return prepared


# ─── Endpoints ────────────────────────────────────────────────────────────────

@router.post("/product", summary="Summarize reviews for a product")
async def summarize_product(payload: SummaryRequest):
    """
    Generate a sentiment summary for a **product**.

    Pass reviews as a list. If `auto_analyze=true` (default), reviews without
    a `sentiment` field will be analyzed automatically.
    """
    reviews = _prepare_reviews(payload)
    result = generate_summary(
        entity_name=payload.entity_name,
        entity_type="product",
        reviews=reviews,
    )
    return result


@router.post("/seed-variety", summary="Summarize reviews for a seed/biji variety")
async def summarize_seed_variety(payload: SummaryRequest):
    """
    Generate a sentiment summary for a **seed variety** (varietas benih/biji).

    Useful for comparing different varieties of the same crop.
    """
    reviews = _prepare_reviews(payload)
    result = generate_summary(
        entity_name=payload.entity_name,
        entity_type="seed_variety",
        reviews=reviews,
    )
    return result


@router.post("/supplier", summary="Summarize reviews for a supplier")
async def summarize_supplier(payload: SummaryRequest):
    """
    Generate a sentiment summary for a **supplier / pemasok**.

    Aggregates all product reviews from one supplier to give an overall rating.
    """
    reviews = _prepare_reviews(payload)
    result = generate_summary(
        entity_name=payload.entity_name,
        entity_type="supplier",
        reviews=reviews,
    )
    return result


@router.post("/bulk", summary="Summarize multiple entities at once")
async def summarize_bulk(
    entities: list[SummaryRequest],
):
    """
    Summarize **multiple entities** in a single call.

    Useful for generating a dashboard overview.
    Max 20 entities per call.
    """
    if len(entities) > 20:
        raise HTTPException(status_code=400, detail="Max 20 entities per bulk request.")

    results = []
    for entity in entities:
        reviews = _prepare_reviews(entity)
        summary = generate_summary(
            entity_name=entity.entity_name,
            entity_type="product",
            reviews=reviews,
        )
        results.append(summary)

    return {
        "total_entities": len(results),
        "results": results,
    }
