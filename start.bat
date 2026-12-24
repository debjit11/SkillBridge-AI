@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo Run setup.bat first.
  exit /b 1
)
if not exist "frontend\dist\index.html" (
  echo Frontend is missing. Run setup.bat first.
  exit /b 1
)
".venv\Scripts\python.exe" backend\start_local.py
