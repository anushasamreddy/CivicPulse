"""Send a sample complaint to the running CivicPulse SVM API.

Start the service first: python -m uvicorn app:app --host 127.0.0.1 --port 8000
Then run: python test_prediction.py
"""
import json
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError

payload = {
    "title": "Garbage has not been collected",
    "description": "Garbage bags are piling up near the bus stop and causing a bad smell.",
    "address": "Main Road near the bus stop",
    "location": "Ward 12",
    "ward_title": "Ward 12"
}
request = Request(
    "http://127.0.0.1:8000/predict",
    data=json.dumps(payload).encode("utf-8"),
    headers={"Content-Type": "application/json"},
    method="POST"
)
try:
    with urlopen(request, timeout=15) as response:
        result = json.loads(response.read().decode("utf-8"))
        print("INPUT SENT TO SVM:")
        print(json.dumps(payload, indent=2))
        print("\\nMODEL PREDICTION:")
        print(json.dumps(result, indent=2))
except (URLError, HTTPError) as exc:
    print("Could not reach the SVM API. Start uvicorn on port 8000 first.")
    print(exc)
