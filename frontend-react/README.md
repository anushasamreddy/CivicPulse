# CivicPulse React Frontend

This React/Vite frontend keeps the original CivicPulse UI/UX, styles, page layouts, and existing page interactions. The original page markup and styles are retained under `public/legacy` to avoid redesigning the site during the frontend migration; React owns page loading, navigation lifecycle, and mounts each view. The existing Spring Boot API and Python SVM service remain unchanged.

## Requirements
- Node.js 18+ (Node.js 20 LTS recommended)
- Java 17 and Maven
- Python installed for the SVM service

## Start the services

### 1. Python SVM service — terminal 1
From the project root:

```cmd
cd svm_service
python -m pip install -r requirements.txt
python -m uvicorn app:app --host 127.0.0.1 --port 8000
```

Keep this terminal open. If port 8000 is already occupied by the running CivicPulse SVM service, do not start a duplicate instance.

### 2. Spring Boot backend — terminal 2
From the project root:

```cmd
cd backend
mvn spring-boot:run
```

Keep this terminal open. The backend listens on `http://localhost:8080`. If port 8080 is already occupied by the running CivicPulse backend, reuse that running instance rather than starting a duplicate.

### 3. React frontend — terminal 3
From the project root:

```cmd
cd frontend-react
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://127.0.0.1:5173/`.

The Vite development server proxies `/api` requests to Spring Boot at port 8080. The React app serves the existing pages with the same styles and preserves links to `dashboard.html`, `report-issue.html`, `my-issues.html`, and `map-vote.html`.

## Production build

```cmd
cd frontend-react
npm install
npm run build
```

The optimized build is generated in `frontend-react/dist`. To deploy it, configure the web server to serve the `dist` folder and proxy `/api` to the Spring Boot backend.
