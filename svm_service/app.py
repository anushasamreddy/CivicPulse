from pathlib import Path
from contextlib import asynccontextmanager
import joblib
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from train_department_model import train_and_save, MODEL_PATH, METRICS_PATH, BASE_DIR
import json
import os

# Agency model is kept from the original project. Department model is retrained
# from the bundled labeled CSV when this service starts.
agency_model = None
department_model = None
training_metrics = {}

class Complaint(BaseModel):
    title: str = ""
    description: str = ""
    address: str = ""
    location: str = ""
    ward_title: str = ""

@asynccontextmanager
async def lifespan(app: FastAPI):
    global agency_model, department_model, training_metrics
    agency_path = BASE_DIR / "civicpulse_svm_agency_model.joblib"
    if not agency_path.exists():
        raise RuntimeError(f"Agency model file not found: {agency_path}")
    agency_model = joblib.load(agency_path)
    # Set CIVICPULSE_TRAIN_ON_START=0 to use the saved department artifact only.
    if os.getenv("CIVICPULSE_TRAIN_ON_START", "1").lower() not in ("0", "false", "no"):
        department_model, training_metrics = train_and_save()
    else:
        if not MODEL_PATH.exists():
            raise RuntimeError(f"Department model file not found: {MODEL_PATH}")
        department_model = joblib.load(MODEL_PATH)
        if METRICS_PATH.exists():
            training_metrics = json.loads(METRICS_PATH.read_text(encoding="utf-8"))
    print("CivicPulse models loaded. Department predictions are ready.")
    yield

app = FastAPI(title="CivicPulse Complaint Routing ML API", version="3.0.0", lifespan=lifespan)

def department_label(raw: str, text: str) -> str:
    value = raw.lower()
    if "street lighting" in value or "streetlight" in value or "street light" in value:
        return "Electricity"
    if "road" in value or "pothole" in value or "footpath" in value:
        return "Roads & Potholes"
    if "garbage" in value or "sanitation" in value or "waste" in value or "sewerage" in value or "drain" in value:
        return "Sanitation & Waste"
    if "electric" in value or "power supply" in value:
        return "Electricity"
    if "water" in value:
        return "Water Supply"
    # The department model is trained on canonical labels. Return its output
    # instead of silently assigning an unrelated department.
    return raw

@app.get("/")
def root():
    return {"service": "CivicPulse Complaint Routing ML API", "docs": "/docs", "health": "/health"}

@app.get("/health")
def health():
    return {"status": "ok", "models": ["agency TF-IDF + LinearSVC", "department TF-IDF + LinearSVC"], "department_training_rows": training_metrics.get("rows_used")}

@app.get("/model-info")
def model_info():
    return {"model": "TF-IDF + LinearSVC", "training": training_metrics}

@app.post("/predict")
def predict(complaint: Complaint):
    if agency_model is None or department_model is None:
        raise HTTPException(status_code=503, detail="Models have not finished loading.")
    text = " ".join([complaint.title, complaint.description, complaint.address, complaint.location, complaint.ward_title]).strip()
    department_text = " ".join([complaint.title, complaint.description, complaint.address or complaint.location]).strip()
    if not text:
        raise HTTPException(status_code=422, detail="Provide a complaint title, description, or location.")
    try:
        agency = str(agency_model.predict([text])[0])
        raw_department = str(department_model.predict([department_text])[0])
        department = department_label(raw_department, text)
        return {
            "predicted_agency": agency,
            "predicted_department": department,
            "raw_department_label": raw_department,
            "model": "TF-IDF + LinearSVC",
            "prediction_source": "trained department model",
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Prediction failed: " + str(exc))
