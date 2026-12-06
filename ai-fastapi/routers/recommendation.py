"""Endpoints used internally by the marketplace recommendation API."""

from typing import Annotated

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, conlist

from services.agronomic_recommendation_service import agronomic_recommendation_service

Range = Annotated[conlist(float, min_length=2, max_length=2), Field(description="[minimum, maximum]")]
router = APIRouter(prefix="/api/recommendations", tags=["Agronomic Recommendation"])


class Conditions(BaseModel):
    temperature: float = Field(ge=-10, le=60)
    rainfall: float = Field(ge=0, le=5000)
    altitude: float = Field(ge=0, le=9000)
    soilPh: float = Field(ge=0, le=14)


class CropProfile(BaseModel):
    temp: Range
    tempAbs: Range
    rain: Range
    rainAbs: Range
    altitude: Range
    altitudeAbs: Range
    ph: Range
    phAbs: Range


class Candidate(BaseModel):
    productId: str = Field(min_length=1, max_length=100)
    profile: CropProfile


class AgronomicScoreRequest(BaseModel):
    conditions: Conditions
    candidates: conlist(Candidate, min_length=1, max_length=100)


@router.post("/agronomic-score")
async def agronomic_score(payload: AgronomicScoreRequest):
    if not agronomic_recommendation_service.is_loaded:
        raise HTTPException(status_code=503, detail="Agronomic model not ready")
    return {
        "model": agronomic_recommendation_service.metadata.get("model_version"),
        "scores": agronomic_recommendation_service.score(
            payload.conditions.dict(), [candidate.dict() for candidate in payload.candidates]
        ),
    }


@router.get("/agronomic-model-info")
async def agronomic_model_info():
    if not agronomic_recommendation_service.is_loaded:
        raise HTTPException(status_code=503, detail="Agronomic model not ready")
    return {"status": "loaded", **agronomic_recommendation_service.metadata}
