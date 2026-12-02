@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo Python environment not found. First run setup_windows.bat.
  pause
  exit /b 1
)
echo Starting CivicPulse SVM API on http://127.0.0.1:8000
.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8000
echo SVM service stopped. Review any error shown above.
pause
