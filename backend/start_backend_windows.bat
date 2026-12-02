@echo off
setlocal
cd /d "%~dp0"
where mvn >nul 2>nul
if errorlevel 1 (
  echo Maven was not found. Install Apache Maven and add its bin folder to PATH.
  echo Then reopen this terminal and run this file again.
  pause
  exit /b 1
)
where java >nul 2>nul
if errorlevel 1 (
  echo Java was not found. Install Java 17 or newer and add it to PATH.
  pause
  exit /b 1
)
echo Starting CivicPulse Spring Boot backend on port 8080...
mvn spring-boot:run
pause
