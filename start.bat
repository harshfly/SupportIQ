@echo off
echo ===================================================
echo   Starting SupportIQ - AI Ticket Assistant
echo ===================================================
echo.

echo Starting Backend (FastAPI on http://localhost:8000)...
start "SupportIQ Backend" cmd /k "cd /d e:\ignatius hackethon\backend && python -m uvicorn main:app --reload --port 8000"

echo Starting Frontend (Vite on http://localhost:5173)...
start "SupportIQ Frontend" cmd /k "cd /d e:\ignatius hackethon\frontend && npm run dev"

echo.
echo All services launched!
echo Open your browser at http://localhost:5173
echo ===================================================
