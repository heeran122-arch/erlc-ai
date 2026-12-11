"""Train a small ERLC task classifier from examples.jsonl.

This is a task-routing model, not a generative language model.
Run: python -m pip install -r training/requirements.txt
     python training/train.py
"""
from __future__ import annotations

import json
from pathlib import Path
from collections import Counter

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
import joblib

ROOT = Path(__file__).resolve().parents[1]
DATA_PATH = ROOT / "training" / "examples.jsonl"
MODEL_DIR = ROOT / "training" / "artifacts"
MODEL_PATH = MODEL_DIR / "erlc-task-classifier.joblib"


def load_examples():
    rows = []
    for line_number, raw in enumerate(DATA_PATH.read_text(encoding="utf-8").splitlines(), 1):
        if not raw.strip():
            continue
        try:
            item = json.loads(raw)
        except json.JSONDecodeError as exc:
            raise ValueError(f"Invalid JSON on line {line_number}: {exc}") from exc
        text, label = item.get("text"), item.get("label")
        if not isinstance(text, str) or not text.strip():
            raise ValueError(f"Line {line_number} needs non-empty text.")
        if not isinstance(label, str) or not label.strip():
            raise ValueError(f"Line {line_number} needs a label.")
        rows.append((text.strip(), label.strip()))
    if len(rows) < 20:
        raise ValueError("Add at least 20 labeled examples before training.")
    counts = Counter(label for _, label in rows)
    rare = [label for label, count in counts.items() if count < 2]
    if rare:
        raise ValueError(f"Each label needs at least 2 examples. Too few: {rare}")
    return rows


def main():
    rows = load_examples()
    texts = [text for text, _ in rows]
    labels = [label for _, label in rows]

    model = Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), strip_accents="unicode",
                                  lowercase=True, sublinear_tf=True)),
        ("classifier", LogisticRegression(max_iter=1500, class_weight="balanced")),
    ])

    counts = Counter(labels)
    can_split = len(rows) >= 12 and min(counts.values()) >= 2
    if can_split:
        x_train, x_test, y_train, y_test = train_test_split(
            texts, labels, test_size=0.25, random_state=42, stratify=labels
        )
        model.fit(x_train, y_train)
        predictions = model.predict(x_test)
        print(f"Holdout accuracy: {accuracy_score(y_test, predictions):.3f}")
        print(classification_report(y_test, predictions, zero_division=0))
        model.fit(texts, labels)
    else:
        model.fit(texts, labels)
        print("Not enough examples for a reliable holdout split; trained on all rows.")

    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    print(f"Saved model: {MODEL_PATH}")
    print(f"Training examples: {len(rows)}")
    print(f"Labels: {dict(sorted(counts.items()))}")
    print("Note: this classifier predicts task categories; it does not generate answers.")


if __name__ == "__main__":
    main()
