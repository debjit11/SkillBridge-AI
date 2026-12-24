@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  py -3.13 -m venv .venv || exit /b 1
)
".venv\Scripts\python.exe" -m pip install -r backend\requirements.lock || exit /b 1
cd frontend
call npm.cmd ci || exit /b 1
call npm.cmd run build || exit /b 1
echo Ready. Run start.bat to launch SkillBridge AI.
