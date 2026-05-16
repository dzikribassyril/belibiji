"""
Summary Service
Generates intelligent summaries from a collection of reviews.
Groups by product, seed variety, or supplier and produces insights.
"""

import re
import math
from collections import Counter
from typing import Optional


# ─── Keyword dictionaries ─────────────────────────────────────────────────────
POSITIVE_KEYWORDS = [
    "segar", "manis", "enak", "bagus", "baik", "luar biasa", "sempurna",
    "recommended", "puas", "istimewa", "premium", "berkualitas", "harum",
    "renyah", "tebal", "bersih", "padat", "matang", "fresh", "mantap",
    "juicy", "lezat", "top", "terbaik",
]

NEGATIVE_KEYWORDS = [
    "layu", "busuk", "keriput", "rusak", "berjamur", "tengik", "buruk",
    "kecewa", "tidak layak", "mengecewakan", "bau", "lembek", "pecah",
    "hancur", "menyusut", "jelek", "parah", "tidak fresh", "mati",
]

QUALITY_ASPECTS = {
    "kesegaran":  ["segar", "fresh", "layu", "kering", "mengering", "lembek"],
    "rasa":       ["manis", "asam", "pahit", "enak", "lezat", "tidak enak"],
    "ukuran":     ["besar", "kecil", "ukuran", "seragam", "tidak seragam"],
    "aroma":      ["harum", "wangi", "bau", "tengik", "apek", "aroma"],
    "kemasan":    ["packaging", "kemasan", "pengiriman", "dikirim"],
    "kebersihan": ["bersih", "kotor", "kotoran", "hama", "ulat", "berlubang"],
}


def _extract_keywords(text: str) -> list[str]:
    """Find quality-related keywords in a review."""
    text_lower = text.lower()
    found = []
    for kw in POSITIVE_KEYWORDS + NEGATIVE_KEYWORDS:
        if kw in text_lower:
            found.append(kw)
    return found


def _score_aspect(reviews: list[str], aspect_keywords: list[str]) -> Optional[str]:
    """Return 'baik' / 'buruk' / None based on keyword frequency."""
    pos = sum(
        1 for r in reviews
        for kw in POSITIVE_KEYWORDS if kw in r.lower() and any(ak in r.lower() for ak in aspect_keywords)
    )
    neg = sum(
        1 for r in reviews
        for kw in NEGATIVE_KEYWORDS if kw in r.lower() and any(ak in r.lower() for ak in aspect_keywords)
    )
    if pos == 0 and neg == 0:
        return None
    return "baik" if pos >= neg else "perlu diperbaiki"


def _build_summary_text(
    entity_name: str,
    entity_type: str,
    total: int,
    sentiment_counts: dict,
    top_keywords: list[tuple],
    aspect_notes: dict,
    score: float,
) -> str:
    """Build a human-readable summary paragraph."""
    pos = sentiment_counts.get("positive", 0)
    neg = sentiment_counts.get("negative", 0)
    neu = sentiment_counts.get("neutral", 0)

    # Headline
    if score >= 0.65:
        headline = f"secara keseluruhan mendapat respons yang sangat positif"
        overall = "Pelanggan umumnya puas"
    elif score >= 0.45:
        headline = f"mendapat respons yang cukup baik namun masih ada ruang perbaikan"
        overall = "Sebagian pelanggan puas"
    else:
        headline = f"mendapat banyak keluhan dari pelanggan"
        overall = "Banyak pelanggan tidak puas"

    summary = (
        f"{entity_name} {headline} dari {total} ulasan yang diterima. "
        f"{overall} ({pos} positif, {neu} netral, {neg} negatif). "
    )

    # Add aspect notes
    good_aspects = [k for k, v in aspect_notes.items() if v == "baik"]
    bad_aspects  = [k for k, v in aspect_notes.items() if v == "perlu diperbaiki"]

    if good_aspects:
        summary += f"Aspek yang mendapat pujian: {', '.join(good_aspects)}. "
    if bad_aspects:
        summary += f"Aspek yang perlu diperbaiki: {', '.join(bad_aspects)}. "

    # Add top keywords
    if top_keywords:
        kws = ", ".join([f"'{k}'" for k, _ in top_keywords[:5]])
        summary += f"Kata kunci yang sering disebut: {kws}."

    return summary


# ─── Main summary generator ───────────────────────────────────────────────────

def generate_summary(
    entity_name: str,
    entity_type: str,   # "product" | "seed_variety" | "supplier"
    reviews: list[dict],   # each: {text: str, sentiment: str, confidence: float}
) -> dict:
    """
    Generate a comprehensive summary from a list of reviews.

    Args:
        entity_name:  e.g. "Bayam Segar", "Kopi Arabika Aceh", "CV Tani Makmur"
        entity_type:  "product" | "seed_variety" | "supplier"
        reviews:      list of {text, sentiment, confidence}

    Returns:
        {
            "entity_name": str,
            "entity_type": str,
            "total_reviews": int,
            "sentiment_counts": {...},
            "sentiment_percentages": {...},
            "overall_score": float,      # 0-1 weighted score
            "star_rating": float,        # 1-5 scale
            "top_positive_keywords": [...],
            "top_negative_keywords": [...],
            "aspect_analysis": {...},
            "summary_text": str,
            "recommendation": str,
        }
    """
    if not reviews:
        return {
            "entity_name": entity_name,
            "entity_type": entity_type,
            "total_reviews": 0,
            "summary_text": f"Belum ada ulasan untuk {entity_name}.",
            "recommendation": "Belum cukup data",
        }

    total = len(reviews)
    sentiment_counts = Counter(r["sentiment"] for r in reviews)

    # Weighted score: positive=1, neutral=0.5, negative=0
    weight_sum = (
        sentiment_counts.get("positive", 0) * 1.0
        + sentiment_counts.get("neutral", 0)  * 0.5
        + sentiment_counts.get("negative", 0) * 0.0
    )
    overall_score = weight_sum / total
    star_rating = round(1 + overall_score * 4, 1)  # maps 0-1 → 1-5

    # Keyword extraction
    all_texts = [r["text"] for r in reviews]
    pos_texts = [r["text"] for r in reviews if r["sentiment"] == "positive"]
    neg_texts = [r["text"] for r in reviews if r["sentiment"] == "negative"]

    pos_kw_counter = Counter()
    neg_kw_counter = Counter()

    for t in pos_texts:
        for kw in POSITIVE_KEYWORDS:
            if kw in t.lower():
                pos_kw_counter[kw] += 1

    for t in neg_texts:
        for kw in NEGATIVE_KEYWORDS:
            if kw in t.lower():
                neg_kw_counter[kw] += 1

    top_pos_kw = pos_kw_counter.most_common(5)
    top_neg_kw = neg_kw_counter.most_common(5)

    # Aspect analysis
    aspect_analysis = {}
    for aspect, keywords in QUALITY_ASPECTS.items():
        result = _score_aspect(all_texts, keywords)
        if result:
            aspect_analysis[aspect] = result

    # Percentages
    sentiment_pct = {
        k: round(v / total * 100, 1)
        for k, v in sentiment_counts.items()
    }

    # Recommendation
    if overall_score >= 0.7:
        recommendation = "Sangat Direkomendasikan ⭐⭐⭐⭐⭐"
    elif overall_score >= 0.55:
        recommendation = "Direkomendasikan ⭐⭐⭐⭐"
    elif overall_score >= 0.4:
        recommendation = "Cukup Baik ⭐⭐⭐"
    elif overall_score >= 0.25:
        recommendation = "Perlu Perbaikan ⭐⭐"
    else:
        recommendation = "Tidak Direkomendasikan ⭐"

    summary_text = _build_summary_text(
        entity_name=entity_name,
        entity_type=entity_type,
        total=total,
        sentiment_counts=dict(sentiment_counts),
        top_keywords=top_pos_kw + top_neg_kw,
        aspect_notes=aspect_analysis,
        score=overall_score,
    )

    return {
        "entity_name": entity_name,
        "entity_type": entity_type,
        "total_reviews": total,
        "sentiment_counts": dict(sentiment_counts),
        "sentiment_percentages": sentiment_pct,
        "overall_score": round(overall_score, 3),
        "star_rating": star_rating,
        "top_positive_keywords": [{"keyword": k, "count": c} for k, c in top_pos_kw],
        "top_negative_keywords": [{"keyword": k, "count": c} for k, c in top_neg_kw],
        "aspect_analysis": aspect_analysis,
        "summary_text": summary_text,
        "recommendation": recommendation,
    }
