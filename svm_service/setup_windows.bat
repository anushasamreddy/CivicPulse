@echo off
setlocal
cd /d "%~dp0"
echo === CivicPulse Python SVM setup ===
where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher 'py' was not found. Install Python 3.10 or newer from https://www.python.org/downloads/windows/
  echo During installation, enable "Add python.exe to PATH".
  pause
  exit /b 1
)
py -3 -m venv .venv
if errorlevel 1 goto failed
call .venv\Scripts\activate.bat
python -m pip install --upgrade pip
if errorlevel 1 goto failed
python -m pip install -r requirements.txt
if errorlevel 1 goto failed
echo.
echo Setup completed. Run start_svm_windows.bat to start the service.
pause
exit /b 0
:failed
echo Setup failed. Read the error above, check your internet connection and Python installation.
pause
exit /b 1
