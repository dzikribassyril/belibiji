"""ML inference service for agronomic product ranking."""

from __future__ import annotations

import json
import logging
import pickle
from pathlib import Path

import numpy as np

logger = logging.getLogger(__name__)
BASE_DIR = Path(__file__).resolve().parents[1]
MODELS_DIR = BASE_DIR / "models"


class AgronomicRecommendationService:
    def __init__(self) -> None:
        self._model = None
        self._metadata: dict = {}

    def load(self) -> None:
        with (MODELS_DIR / "agronomic_suitability_model.pkl").open("rb") as handle:
            self._model = pickle.load(handle)
        with (MODELS_DIR / "agronomic_model_metadata.json").open(encoding="utf-8") as handle:
            self._metadata = json.load(handle)
        logger.info("Agronomic model loaded: %s", self._metadata.get("model_version", "unknown"))

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    @property
    def metadata(self) -> dict:
        return self._metadata

    def score(self, conditions: dict, candidates: list[dict]) -> list[dict]:
        if not self.is_loaded:
            raise RuntimeError("Agronomic model not loaded")

        rows = []
        for candidate in candidates:
            profile = candidate["profile"]
            rows.append([
                conditions["temperature"], conditions["rainfall"], conditions["altitude"], conditions["soilPh"],
                *profile["temp"], *profile["tempAbs"],
                *profile["rain"], *profile["rainAbs"],
                *profile["altitude"], *profile["altitudeAbs"],
                *profile["ph"], *profile["phAbs"],
            ])

        probabilities = self._model.predict_proba(np.asarray(rows, dtype=float))[:, 1]
        return [
            {"productId": candidate["productId"], "score": round(float(probability) * 100, 2)}
            for candidate, probability in zip(candidates, probabilities)
        ]


agronomic_recommendation_service = AgronomicRecommendationService()
