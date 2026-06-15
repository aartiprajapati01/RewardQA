@echo off
echo Starting RewardQA...
echo.
echo [1] Starting Backend (FastAPI)...
start cmd /k "cd /d %~dp0 && python -m venv venv && venv\Scripts\pip install -r requirements.txt && venv\Scripts\uvicorn app.main:app --reload"
echo.
echo [2] Starting Frontend (React)...
start cmd /k "cd /d %~dp0frontend && npm install && npm run dev"
echo.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:8000/docs
