"""
Sentiment Analysis Service
Loads the pre-trained TF-IDF + Logistic Regression model for inference.
"""

import os
import re
import json
import pickle
import logging
from functools import lru_cache
from typing import Optional

import numpy as np

logger = logging.getLogger(__name__)

# ─── Paths ────────────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")

STOPWORDS_ID = {
    "yang", "dan", "di", "ke", "dari", "ini", "itu", "dengan", "untuk",
    "tidak", "ada", "saya", "kamu", "kami", "mereka", "adalah", "pada",
    "sudah", "juga", "bisa", "atau", "karena", "tapi", "lebih",
    "sangat", "jadi", "saja", "lagi", "telah", "harus", "akan",
    "belum", "baru", "sama", "dikirim", "paling",
}

# Sentiment emojis & colors for response enrichment
SENTIMENT_META = {
    "positive": {"emoji": "😊", "color": "#22c55e", "score_range": (0.6, 1.0)},
    "neutral":  {"emoji": "😐", "color": "#f59e0b", "score_range": (0.3, 0.6)},
    "negative": {"emoji": "😞", "color": "#ef4444", "score_range": (0.0, 0.3)},
}

STRONG_POSITIVE_KEYWORDS = {
    "bagus", "mantap", "puas", "recommended", "terbaik", "luar biasa",
    "istimewa", "sempurna", "keren", "hebat",
}

STRONG_NEGATIVE_KEYWORDS = {
    "jelek", "buruk", "parah", "mengecewakan", "kecewa", "sangat buruk",
    "tidak layak", "rusak", "busuk",
}

NEGATION_PHRASES = {
    "tidak jelek", "tidak buruk", "tidak parah", "tidak mengecewakan",
}


def clean_text(text: str) -> str:
    """Same preprocessing as during training."""
    text = text.lower()
    text = re.sub(r"[^\w\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    tokens = [w for w in text.split() if w not in STOPWORDS_ID and len(w) > 2]
    return " ".join(tokens)


def _keyword_override(text: str) -> Optional[str]:
    """Heuristic override for strong sentiment phrases in short inputs."""
    text_lower = text.lower()
    if any(phrase in text_lower for phrase in NEGATION_PHRASES):
        return None

    has_pos = any(kw in text_lower for kw in STRONG_POSITIVE_KEYWORDS)
    has_neg = any(kw in text_lower for kw in STRONG_NEGATIVE_KEYWORDS)

    if has_neg and not has_pos:
        return "negative"
    if has_pos and not has_neg:
        return "positive"
    return None


class SentimentService:
    """Loads pre-trained model once and serves predictions."""

    def __init__(self):
        self._model = None
        self._vectorizer = None
        self._label_encoder = None
        self._metadata = None
        self._loaded = False

    def load(self):
        """Load all model artifacts from disk. Call this at app startup."""
        try:
            model_path     = os.path.join(MODELS_DIR, "sentiment_model.pkl")
            vectorizer_path = os.path.join(MODELS_DIR, "tfidf_vectorizer.pkl")
            encoder_path   = os.path.join(MODELS_DIR, "label_encoder.pkl")
            metadata_path  = os.path.join(MODELS_DIR, "model_metadata.json")

            with open(model_path, "rb") as f:
                self._model = pickle.load(f)
            with open(vectorizer_path, "rb") as f:
                self._vectorizer = pickle.load(f)
            with open(encoder_path, "rb") as f:
                self._label_encoder = pickle.load(f)
            with open(metadata_path, "r") as f:
                self._metadata = json.load(f)

            self._loaded = True
            logger.info(
                f"✅ Model loaded | type={self._metadata['model_type']} "
                f"| accuracy={self._metadata['test_accuracy']:.3f}"
            )
        except FileNotFoundError as e:
            logger.error(
                f"❌ Model files not found: {e}\n"
                "Run: python scripts/train_model.py  to generate model files."
            )
            raise

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    @property
    def metadata(self) -> dict:
        return self._metadata or {}

    def predict(self, text: str) -> dict:
        """
        Returns:
            {
                "sentiment": "positive" | "neutral" | "negative",
                "confidence": float (0-1),
                "probabilities": {"positive": float, "neutral": float, "negative": float},
                "emoji": str,
                "color": str,
            }
        """
        if not self._loaded:
            raise RuntimeError("Model not loaded. Call .load() first.")

        clean = clean_text(text)
        if not clean:
            return {
                "sentiment": "neutral",
                "confidence": 0.0,
                "probabilities": {"positive": 0.0, "neutral": 1.0, "negative": 0.0},
                "emoji": "😐",
                "color": "#f59e0b",
            }

        X = self._vectorizer.transform([clean])
        proba = self._model.predict_proba(X)[0]  # shape: (n_classes,)
        classes = self._label_encoder.classes_   # ['negative', 'neutral', 'positive']

        proba_dict = {cls: float(p) for cls, p in zip(classes, proba)}
        predicted_label = classes[int(np.argmax(proba))]
        confidence = float(np.max(proba))

        override = _keyword_override(text)
        if override and proba_dict.get(override, 0.0) >= 0.2 and predicted_label != override:
            predicted_label = override
            confidence = max(proba_dict.get(override, 0.0), 0.7)

        meta = SENTIMENT_META[predicted_label]
        return {
            "sentiment": predicted_label,
            "confidence": confidence,
            "probabilities": proba_dict,
            "emoji": meta["emoji"],
            "color": meta["color"],
        }

    def predict_batch(self, texts: list[str]) -> list[dict]:
        """Batch predict for multiple reviews."""
        return [self.predict(t) for t in texts]


# ─── Singleton instance ───────────────────────────────────────────────────────
sentiment_service = SentimentService()
