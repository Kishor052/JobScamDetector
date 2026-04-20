"""
ml/train_model.py — Train and save the job scam classifier.

Uses TF-IDF vectorization + Logistic Regression (fast, interpretable,
works well on text classification with limited data).

Run:
    cd backend
    python ml/train_model.py

Outputs:
    ml/model.pkl
    ml/vectorizer.pkl
"""

import csv
import sys
import os
from pathlib import Path

# Add parent directory to path so we can import from utils
sys.path.insert(0, str(Path(__file__).parent.parent))

import joblib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.pipeline import Pipeline


# ─── Load dataset ────────────────────────────────────────────────

def load_dataset(csv_path: str):
    texts, labels = [], []
    with open(csv_path, encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            text  = row["text"].strip()
            label = row["label"].strip()
            if text and label in ("scam", "legit"):
                texts.append(text)
                labels.append(label)
    return texts, labels


# ─── Train ───────────────────────────────────────────────────────

def train():
    csv_path = Path(__file__).parent / "sample_dataset.csv"
    if not csv_path.exists():
        print(f"❌  Dataset not found: {csv_path}")
        sys.exit(1)

    texts, labels = load_dataset(str(csv_path))
    print(f"[DATA] Loaded {len(texts)} samples  ({labels.count('scam')} scam / {labels.count('legit')} legit)")

    # TF-IDF vectorizer
    vectorizer = TfidfVectorizer(
        ngram_range=(1, 2),       # unigrams + bigrams
        max_features=5000,
        sublinear_tf=True,        # apply log(1+tf)
        strip_accents="unicode",
        lowercase=True,
    )

    # Classifier
    clf = LogisticRegression(
        C=1.0,
        max_iter=1000,
        class_weight="balanced",  # handles class imbalance
        random_state=42,
    )

    # Pipeline
    pipeline = Pipeline([
        ("tfidf", vectorizer),
        ("clf",   clf),
    ])

    # Train / test split
    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )

    pipeline.fit(X_train, y_train)

    # Evaluate
    y_pred = pipeline.predict(X_test)
    print("\n[EVAL] Classification Report:")
    print(classification_report(y_test, y_pred))
    print("Confusion Matrix:")
    print(confusion_matrix(y_test, y_pred))

    # Cross-validation
    cv_scores = cross_val_score(pipeline, texts, labels, cv=5, scoring="f1_macro")
    print(f"\n[CV]  5-Fold CV F1 (macro): {cv_scores.mean():.3f} +/- {cv_scores.std():.3f}")

    # Save artifacts
    out_dir = Path(__file__).parent
    model_path = out_dir / "model.pkl"
    vec_path   = out_dir / "vectorizer.pkl"

    # Save the fitted vectorizer and classifier separately
    # (so nlp_service.py can use them without the pipeline wrapper)
    joblib.dump(clf,        model_path)
    joblib.dump(vectorizer, vec_path)

    # Also fit vectorizer separately for the saved model
    X_all_vec = vectorizer.fit_transform(texts)
    clf.fit(X_all_vec, labels)
    joblib.dump(clf,        model_path)
    joblib.dump(vectorizer, vec_path)

    print(f"\n[OK]  Model saved to:      {model_path}")
    print(f"[OK]  Vectorizer saved to: {vec_path}")


if __name__ == "__main__":
    train()
