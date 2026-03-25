@echo off
REM FloodGuard India - Complete Server Startup Script
REM This script starts both Flask backend and React frontend

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                                                            ║
echo ║         🌊 FloodGuard India - Server Startup 🌊           ║
echo ║                                                            ║
echo ║           Flood & Landslide Prediction System             ║
echo ║                                                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org
    pause
    exit /b 1
)

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Python is not installed!
    echo Please install Python from: https://www.python.org
    pause
    exit /b 1
)

echo ✅ Node.js found: 
node --version

echo ✅ Python found:
python --version
echo.

REM Create new terminals for each server
echo ⏳ Starting servers...
echo.

REM Start Flask Backend
echo 📦 Starting Flask Backend on http://localhost:5000...
start cmd /k "cd \"flood prediction project\backend\" && python -m venv venv && venv\Scripts\activate && pip install -q flask flask-cors requests python-dotenv bcrypt pyjwt werkzeug 2>nul && python app.py"

REM Wait a moment for Flask to start
timeout /t 3 /nobreak

REM Start React Frontend
echo 🚀 Starting React Frontend on http://localhost:5173...
start cmd /k "cd \"flood prediction project\frontend\" && npm install -q 2>nul && npm run dev"

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║                  SERVERS STARTING...                       ║
echo ╠════════════════════════════════════════════════════════════╣
echo ║                                                            ║
echo ║  🔵 Backend (Flask):  http://localhost:5000              ║
echo ║  🟢 Frontend (React): http://localhost:5173              ║
echo ║                                                            ║
echo ║  Opening browser in 5 seconds...                          ║
echo ║  (If not, manually open http://localhost:5173)            ║
echo ║                                                            ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Wait and open browser
timeout /t 5

REM Open browser to React app
start http://localhost:5173

echo.
echo ✅ Servers started! Check the terminal windows above.
echo.
echo 🎯 Login with:
echo    Username: risk_officer_01
echo    Password: password123
echo.
echo 📖 For more help, see QUICK_REFERENCE.md or INTEGRATION_GUIDE.md
echo.
echo Press Ctrl+C in terminal windows to stop servers
echo.
pause
