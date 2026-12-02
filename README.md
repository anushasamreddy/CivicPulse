# CivicPulse — Spring Boot + embedded H2 + SVM

This version removes the old Node.js/MySQL backend and replaces it with a Java Spring Boot backend using a local embedded H2 database. The trained TF-IDF + LinearSVC model remains in the Python FastAPI service.

## Architecture
- `backend/` — Spring Boot REST API and the frontend static files. Java 17+ and Maven required.
- `svm_service/` — Python FastAPI wrapper and trained SVM `.joblib` model. Python 3.10+ recommended.
- Database — embedded H2 file database stored under `backend/data/`; no external database server or database credentials are required.

## Run on Windows

### 1. Start the SVM service
Open PowerShell in the project root:

On Windows, double-click `svm_service\setup_windows.bat` once to install the Python dependencies. Then double-click `svm_service\start_svm_windows.bat` and keep its window open. The API health check is `http://127.0.0.1:8000/health`.

You can also run these commands in PowerShell from the project root:
```powershell
cd svm_service
py -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Keep this terminal open. Test at `http://127.0.0.1:8000/health`.

### 2. Start Spring Boot
Open a second PowerShell terminal in the project root:

Double-click `backend\start_backend_windows.bat`, or run:
```powershell
cd backend
mvn spring-boot:run
```

Open `http://localhost:8080` in your browser. The frontend and API are served from Spring Boot, so the API uses relative `/api/...` URLs.

## Run on macOS/Linux

Terminal 1:

```bash
cd svm_service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 8000
```

Terminal 2:

```bash
cd backend
mvn spring-boot:run
```

Open `http://localhost:8080`.

## API endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/issues/categories`
- `GET /api/issues/stats`
- `GET /api/issues/my-issues`
- `GET /api/issues/map`
- `POST /api/issues/predict-agency`
- `POST /api/issues`
- `POST /api/issues/{id}/vote`
- `GET /api/health`

Most issue endpoints require `Authorization: Bearer <token>` returned by login.

## Notes
- User passwords are hashed with BCrypt.
- The demo session tokens are held in memory; restarting Spring Boot logs everyone out.
- H2 stores records locally in `backend/data/` and persists between restarts.
- The SVM service should be running for model-based predictions. If it is unavailable, the backend now saves the complaint using a transparent keyword-based fallback and marks the routing source; this fallback is not an ML prediction.
- The included model was trained on historical complaint data. Evaluate it on new, representative data before production use.

## React frontend (same UI/UX)
A React/Vite frontend is included in `frontend-react`. Start the Python SVM service on port 8000 and Spring Boot on port 8080 as usual, then run `cd frontend-react`, `npm install`, and `npm run dev`. Open `http://127.0.0.1:5173/`. See `frontend-react/README.md` for details.


## Admin and officer workflow
- Complaints are sent to the Python SVM service and the predicted department is saved on submission. The original agency suggestion is retained separately.
- Admin dashboard: `http://localhost:8080/admin-dashboard.html`. Admin registration no longer requires a registration key. **Important:** anyone who can access the registration page can create an Admin account; use this setting only for a local/demo environment or add an alternative admin-approval control before public deployment.
- Officer dashboard: `http://localhost:8080/officer-dashboard.html`. Officers register with one of the five departments and can update routed complaints to In Progress or Resolved.
- The model's training data has four source department labels, including one combined electricity/streetlights class. The API maps this to the five app departments; validate predictions on fresh real complaints before operational deployment.


## ML training and prediction flow (updated)

The `svm_service` now trains the department TF-IDF + LinearSVC pipeline from `civicpulse_harder_department_dataset.csv` on startup, saves it as `civicpulse_department_svm.joblib`, and uses it to predict each submitted complaint. The existing agency model is preserved. See `svm_service/README.md` and `svm_service/train_department_model.py`. Training is performed on labeled historical rows; a new complaint is inference-only until a verified department label is available.


## Dataset and SVM prediction demo
The `svm_service/civicpulse_original_complaints_dataset.csv` file is included and is the source dataset used by `svm_service/train_department_model.py`. The training script derives five department labels from `category_title`, trains TF-IDF + LinearSVC, and saves `civicpulse_department_svm.joblib`. Run `python test_prediction.py` inside `svm_service` while the API is running to see a concrete input and the model's actual output. Prediction code is in `svm_service/app.py` under `@app.post("/predict")`; the report form sends inputs through `frontend-react/public/legacy/report-issue.js` to the Spring Boot `/api/issues/predict-agency` endpoint.


## Four department command centers and officer assignment

The admin command center now displays four department cards: **Electricity Department**, **Water Supply Department**, **Garbage Department** (stored internally as `Sanitation & Waste`), and **Road Department** (stored internally as `Roads & Potholes`). Use **View complaints** on a card to filter the admin complaint list.

A separate **Department Authority** login role is available. When registering this role, select one department. The authority account opens `department-dashboard.html`, sees only complaints routed to that department, and can assign them only to officers registered in that same department. The backend validates the authority's department and officer's department before accepting an assignment.

### Create department authority and officers
1. Start the Python SVM service, Spring Boot backend, and React frontend as described in this README.
2. From the login screen choose **Create an account** and select **Department Authority**. Choose one of Electricity, Water Supply, Garbage, or Road.
3. Register officers with the matching department using the **Officer** role. For Garbage, select `Sanitation & Waste`; for Road, select `Roads & Potholes`.
4. Log in using the Department Authority role and assign the department's complaints to matching officers.

Department-authority registration is enabled for development/demo use. For production deployment, restrict authority-account creation to administrators or provision these accounts through a secure admin workflow.


## Automatic complaint routing
The citizen report form no longer asks for an issue category. On submission, Spring Boot sends the complaint title and description (plus location context) to the Python TF-IDF + LinearSVC service. The predicted class is normalized to Electricity, Water Supply, Sanitation & Waste (Garbage), or Roads & Potholes and stored as the complaint department. If the SVM service is unavailable or does not return a supported department, the complaint is not saved; this prevents silent category-based routing. Street-lighting labels are grouped into Electricity.


## Troubleshooting: SVM service unavailable
1. Install Python 3.10+ and enable the PATH option in the installer.
2. Run `svm_service\setup_windows.bat` once.
3. Run `svm_service\start_svm_windows.bat` and leave that terminal open. Wait until Uvicorn says it is running on `127.0.0.1:8000`.
4. Open `http://127.0.0.1:8000/health`. A JSON health response means the service started.
5. Start the Java backend separately with `backend\start_backend_windows.bat`. Start the frontend with `cd frontend-react`, `npm install`, and `npm run dev`.
6. If the ML service is stopped, complaint submission remains available through a clearly identified keyword fallback. For actual SVM predictions, keep the Python service running.

The Java backend requires Java 17+ and Maven. The startup batch file checks for both; it does not install them automatically.
