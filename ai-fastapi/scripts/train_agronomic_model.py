"""Train the agronomic suitability model from the EcoCrop reference dataset.

The reference data describes each crop's optimal and absolute environmental
ranges.  It does not contain recorded harvest outcomes, so this script creates
reproducible simulated observations around those ranges.  The model therefore
learns an EcoCrop-derived suitability signal; it must be retrained on real farm
outcomes once those are collected.

Run locally (from ai-fastapi):
    python scripts/train_agronomic_model.py --data ../belibiji-api/src/data/ecocrop-products.csv
"""

from __future__ import annotations

import argparse
import csv
import json
import pickle
from pathlib import Path

import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import GroupShuffleSplit


BASE_DIR = Path(__file__).resolve().parents[1]
MODELS_DIR = BASE_DIR / "models"
RANDOM_STATE = 42
RANGE_COLUMNS = (
    ("temperature", "temp_opt_min", "temp_opt_max", "temp_abs_min", "temp_abs_max"),
    ("rainfall", "rain_opt_min", "rain_opt_max", "rain_abs_min", "rain_abs_max"),
    ("altitude", "alt_min", "alt_max", "alt_min", "alt_max"),
    ("soilPh", "ph_opt_min", "ph_opt_max", "ph_abs_min", "ph_abs_max"),
)
FEATURE_NAMES = ["temperature", "rainfall", "altitude", "soilPh"] + [
    f"{name}_{bound}"
    for name, *_ in RANGE_COLUMNS
    for bound in ("opt_min", "opt_max", "abs_min", "abs_max")
]


def load_profiles(data_path: Path) -> list[dict]:
    """Read distinct valid crop profiles, ignoring packaging/brand duplicates."""
    profiles: dict[str, dict] = {}
    with data_path.open(encoding="utf-8-sig", newline="") as handle:
        for row in csv.DictReader(handle):
            try:
                ranges = {
                    name: tuple(float(row[column]) for column in columns)
                    for name, *columns in RANGE_COLUMNS
                }
            except (KeyError, TypeError, ValueError):
                continue

            if any(opt_min > opt_max or abs_min > abs_max or abs_min > opt_min or opt_max > abs_max
                   for opt_min, opt_max, abs_min, abs_max in ranges.values()):
                continue

            key = row.get("commodity_id") or row.get("commodity") or row.get("product_id")
            profiles.setdefault(key, {"id": key, "ranges": ranges})
    if not profiles:
        raise ValueError("No valid EcoCrop profiles were found")
    return list(profiles.values())


def suitability(value: float, opt_min: float, opt_max: float, abs_min: float, abs_max: float) -> float:
    """Continuous EcoCrop-derived target between zero and one."""
    if value < abs_min or value > abs_max:
        return 0.0
    if opt_min <= value <= opt_max:
        return 1.0
    if value < opt_min:
        return (value - abs_min) / max(opt_min - abs_min, 1e-6)
    return (abs_max - value) / max(abs_max - opt_max, 1e-6)


def sample_for_profile(profile: dict, rng: np.random.Generator, count: int = 96) -> tuple[list[list[float]], list[int], list[str]]:
    """Generate conditions both inside and outside a crop's known ranges."""
    rows: list[list[float]] = []
    labels: list[int] = []
    groups: list[str] = []
    for _ in range(count):
        values = []
        component_scores = []
        for opt_min, opt_max, abs_min, abs_max in profile["ranges"].values():
            span = max(abs_max - abs_min, opt_max - opt_min, 1.0)
            # A broad distribution makes unsuitable conditions visible to the model.
            value = rng.uniform(abs_min - span * 0.4, abs_max + span * 0.4)
            values.append(value)
            component_scores.append(suitability(value, opt_min, opt_max, abs_min, abs_max))

        # The geometric mean penalizes a single limiting environmental factor.
        probability = float(np.prod(component_scores) ** (1 / len(component_scores)))
        labels.append(int(rng.random() < probability))
        bounds = [bound for ranges in profile["ranges"].values() for bound in ranges]
        rows.append(values + bounds)
        groups.append(profile["id"])
    return rows, labels, groups


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, required=True, help="Path to ecocrop-products.csv")
    args = parser.parse_args()

    profiles = load_profiles(args.data)
    rng = np.random.default_rng(RANDOM_STATE)
    samples = [sample_for_profile(profile, rng) for profile in profiles]
    x = np.asarray([row for rows, _, _ in samples for row in rows], dtype=float)
    y = np.asarray([label for _, labels, _ in samples for label in labels], dtype=int)
    groups = np.asarray([group for _, _, profile_groups in samples for group in profile_groups])

    splitter = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=RANDOM_STATE)
    train_idx, test_idx = next(splitter.split(x, y, groups=groups))
    model = RandomForestClassifier(
        n_estimators=300,
        max_depth=18,
        min_samples_leaf=3,
        class_weight="balanced",
        random_state=RANDOM_STATE,
        n_jobs=-1,
    )
    model.fit(x[train_idx], y[train_idx])
    test_auc = roc_auc_score(y[test_idx], model.predict_proba(x[test_idx])[:, 1])

    MODELS_DIR.mkdir(exist_ok=True)
    with (MODELS_DIR / "agronomic_suitability_model.pkl").open("wb") as handle:
        pickle.dump(model, handle)

    metadata = {
        "model_type": "RandomForestClassifier",
        "model_version": "ecocrop-synthetic-v1",
        "training_source": "EcoCrop profiles with reproducibly simulated conditions",
        "training_profiles": len(profiles),
        "training_samples": int(len(y)),
        "test_roc_auc_grouped_by_commodity": round(float(test_auc), 4),
        "feature_names": FEATURE_NAMES,
        "random_state": RANDOM_STATE,
        "limitation": "Labels are simulated from EcoCrop ranges, not real planting outcomes.",
    }
    with (MODELS_DIR / "agronomic_model_metadata.json").open("w", encoding="utf-8") as handle:
        json.dump(metadata, handle, indent=2)

    print(f"Trained {metadata['model_type']} on {len(profiles)} crop profiles and {len(y)} samples")
    print(f"Grouped holdout ROC-AUC: {test_auc:.3f}")


if __name__ == "__main__":
    main()
