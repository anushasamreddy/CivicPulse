"""Train CivicPulse's department SVM from the bundled real complaint CSV.

Uses category_title as the verified target and maps relevant source categories to
the app's four department classes. Unmapped categories are excluded rather than
assigned an arbitrary department.
"""
from pathlib import Path
import csv, json
import joblib
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.svm import LinearSVC
from sklearn.metrics import accuracy_score, classification_report

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "civicpulse_original_complaints_dataset.csv"
MODEL_PATH = BASE_DIR / "civicpulse_department_svm.joblib"
METRICS_PATH = BASE_DIR / "department_training_metrics.json"

def map_department(category):
    c = (category or "").strip().lower()
    # Specific categories first, before general infrastructure terms.
    if any(k in c for k in ("street lighting", "streetlights", "street light")):
        return "Electricity"
    if any(k in c for k in ("water supply", "water services", "water and")):
        return "Water Supply"
    if any(k in c for k in ("sewerage", "drain", "sanitary", "public toilet")):
        return "Sanitation & Waste"
    if any(k in c for k in ("garbage", "unsanitary", "yellow spot", "waste")):
        return "Sanitation & Waste"
    if any(k in c for k in ("electricity", "power supply")):
        return "Electricity"
    if any(k in c for k in ("road", "footpath", "mobility", "traffic and road")):
        return "Roads & Potholes"
    return None

def row_text(row):
    return " ".join(str(row.get(k) or "") for k in
                    ("title", "description", "address", "location", "ward_title")).strip()

def load_rows():
    if not DATA_PATH.exists():
        raise FileNotFoundError(f"Training dataset not found: {DATA_PATH}")
    texts, labels = [], []
    with DATA_PATH.open("r", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            text = row_text(row)
            label = map_department(row.get("category_title"))
            if text and label:
                texts.append(text)
                labels.append(label)
    if len(texts) < 10 or len(set(labels)) < 2:
        raise ValueError("Not enough labeled rows. Check category_title values in dataset.")
    return texts, labels

def build_model():
    return Pipeline([
        ("tfidf", TfidfVectorizer(ngram_range=(1, 2), lowercase=True,
                                  strip_accents="unicode", sublinear_tf=True,
                                  max_features=100000)),
        ("classifier", LinearSVC(class_weight="balanced", random_state=42)),
    ])

def train_and_save():
    texts, labels = load_rows()
    X_train, X_test, y_train, y_test = train_test_split(
        texts, labels, test_size=0.2, random_state=42, stratify=labels
    )
    evaluator = build_model()
    evaluator.fit(X_train, y_train)
    preds = evaluator.predict(X_test)
    metrics = {
        "dataset": DATA_PATH.name,
        "target_source_column": "category_title mapped to CivicPulse department",
        "rows_used": len(texts),
        "departments": sorted(set(labels)),
        "holdout_size": len(y_test),
        "holdout_accuracy": round(float(accuracy_score(y_test, preds)), 4),
        "classification_report": classification_report(y_test, preds, output_dict=True, zero_division=0),
        "note": "Random stratified 80/20 holdout. Category-to-department mapping is heuristic; validate against independently labeled complaints before operational use."
    }
    model = build_model()
    model.fit(texts, labels)
    joblib.dump(model, MODEL_PATH)
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(f"Department SVM trained on {len(texts)} mapped complaints from {DATA_PATH.name}")
    print(f"Departments: {', '.join(metrics['departments'])}")
    print(f"Holdout accuracy: {metrics['holdout_accuracy']:.3f} (sanity check, not a real-world guarantee)")
    print(f"Saved model: {MODEL_PATH}")
    return model, metrics

if __name__ == "__main__":
    train_and_save()
