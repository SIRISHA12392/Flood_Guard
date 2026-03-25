@echo off
REM Start Both Backend and Frontend
REM This script opens two terminals and starts the servers

echo Starting Flood Prediction App...
echo.

REM Open Backend terminal
start cmd /k "cd flood prediction project\backend && python app.py"

REM Wait 3 seconds
timeout /t 3 /nobreak

REM Open Frontend terminal
start cmd /k "cd flood prediction project\frontend && npm run dev"

echo.
echo ✓ Backend started on port 5000
echo ✓ Frontend starting on port 3000
echo.
echo Open browser: http://localhost:3000
pause
