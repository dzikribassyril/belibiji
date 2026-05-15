"""
Training script for Belibiji Agricultural Product Sentiment Analysis
Trains a lightweight model that can be saved and loaded for inference.

Run this script ONCE to generate the model files:
    python scripts/train_model.py

Output files (saved to models/):
    - sentiment_model.pkl    (trained classifier)
    - tfidf_vectorizer.pkl   (fitted TF-IDF vectorizer)
    - label_encoder.pkl      (label encoder)
    - model_metadata.json    (accuracy, classes, training info)
"""

import os
import json
import pickle
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import classification_report, confusion_matrix
import re

# ─── Path config ──────────────────────────────────────────────────────────────
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_PATH = os.path.join(BASE_DIR, "data", "reviews_dataset.csv")
MODELS_DIR = os.path.join(BASE_DIR, "models")
os.makedirs(MODELS_DIR, exist_ok=True)

# ─── Text preprocessing ───────────────────────────────────────────────────────
STOPWORDS_ID = {
    "yang", "dan", "di", "ke", "dari", "ini", "itu", "dengan", "untuk",
    "tidak", "ada", "saya", "kamu", "kami", "mereka", "adalah", "pada",
    "sudah", "sudah", "juga", "bisa", "atau", "karena", "tapi", "lebih",
    "sangat", "jadi", "saja", "lagi", "nya", "nya", "telah", "harus",
    "akan", "belum", "baru", "sama", "dikirim", "yang", "paling",
}

def clean_text(text: str) -> str:
    """Lowercase, remove punctuation, remove stopwords."""
    text = text.lower()
    text = re.sub(r"[^\w\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    tokens = [w for w in text.split() if w not in STOPWORDS_ID and len(w) > 2]
    return " ".join(tokens)


# ─── Load & prepare data ──────────────────────────────────────────────────────
print("📂 Loading dataset...")
df = pd.read_csv(DATA_PATH)
print(f"   Total samples: {len(df)}")
print(f"   Sentiment distribution:\n{df['sentiment'].value_counts()}")

df["clean_text"] = df["review_text"].apply(clean_text)

X = df["clean_text"]
y = df["sentiment"]

# Encode labels: negative=0, neutral=1, positive=2
le = LabelEncoder()
y_encoded = le.fit_transform(y)
print(f"\n🏷️  Label classes: {dict(zip(le.classes_, le.transform(le.classes_)))}")

# ─── Feature extraction ───────────────────────────────────────────────────────
print("\n🔧 Fitting TF-IDF vectorizer...")
vectorizer = TfidfVectorizer(
    ngram_range=(1, 2),      # unigrams + bigrams
    max_features=5000,
    min_df=1,
    sublinear_tf=True,       # apply log normalization
)
X_vec = vectorizer.fit_transform(X)
print(f"   Vocabulary size: {len(vectorizer.vocabulary_)}")

# ─── Train / test split ───────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X_vec, y_encoded, test_size=0.2, random_state=42, stratify=y_encoded
)
print(f"\n📊 Train: {X_train.shape[0]} | Test: {X_test.shape[0]}")

# ─── Train model ──────────────────────────────────────────────────────────────
print("\n🚀 Training Logistic Regression model...")
model = LogisticRegression(
    C=1.0,
    max_iter=1000,
    solver="lbfgs",
    random_state=42,
)
model.fit(X_train, y_train)

# Cross-validation
cv_scores = cross_val_score(model, X_vec, y_encoded, cv=5, scoring="accuracy")
print(f"   CV Accuracy: {cv_scores.mean():.3f} ± {cv_scores.std():.3f}")

# Test set evaluation
y_pred = model.predict(X_test)
test_accuracy = (y_pred == y_test).mean()
print(f"   Test Accuracy: {test_accuracy:.3f}")

print("\n📋 Classification Report:")
print(classification_report(y_test, y_pred, target_names=le.classes_))

# ─── Save artifacts ───────────────────────────────────────────────────────────
print("\n💾 Saving model artifacts...")

model_path = os.path.join(MODELS_DIR, "sentiment_model.pkl")
vectorizer_path = os.path.join(MODELS_DIR, "tfidf_vectorizer.pkl")
encoder_path = os.path.join(MODELS_DIR, "label_encoder.pkl")
metadata_path = os.path.join(MODELS_DIR, "model_metadata.json")

with open(model_path, "wb") as f:
    pickle.dump(model, f)

with open(vectorizer_path, "wb") as f:
    pickle.dump(vectorizer, f)

with open(encoder_path, "wb") as f:
    pickle.dump(le, f)

metadata = {
    "model_type": "LogisticRegression + TF-IDF",
    "classes": list(le.classes_),
    "label_mapping": {str(v): k for k, v in zip(le.classes_, le.transform(le.classes_))},
    "cv_accuracy": float(cv_scores.mean()),
    "cv_std": float(cv_scores.std()),
    "test_accuracy": float(test_accuracy),
    "vocabulary_size": len(vectorizer.vocabulary_),
    "ngram_range": [1, 2],
    "training_samples": len(df),
    "features": "TF-IDF with bigrams, sublinear_tf, max_features=5000",
}

with open(metadata_path, "w") as f:
    json.dump(metadata, f, indent=2)

print(f"\n✅ Model artifacts saved to: {MODELS_DIR}")
print(f"   - sentiment_model.pkl")
print(f"   - tfidf_vectorizer.pkl")
print(f"   - label_encoder.pkl")
print(f"   - model_metadata.json")
print(f"\n🎉 Training complete! Accuracy: {test_accuracy:.1%}")
