@echo off
REM SmartTask AI Planner - Development Startup Batch File
REM This script starts both backend and frontend servers in separate terminals

echo.
echo ======================================================
echo 🚀 SmartTask AI Planner - Startup
echo ======================================================
echo.

REM Backend
echo 📦 Starting Backend (Django) on http://127.0.0.1:8000...
start "SmartTask Backend" cmd /k "cd backend\smarttask && set DATABASE_URL=sqlite:///db.sqlite3 && python manage.py runserver 0.0.0.0:8000"
timeout /t 2 /nobreak

REM Frontend
echo ⚛️  Starting Frontend (React/Vite) on http://localhost:5173+...
start "SmartTask Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ======================================================
echo ✅ Both servers are starting!
echo ======================================================
echo.
echo 📍 Backend API: http://127.0.0.1:8000
echo 🎨 Frontend App: http://localhost:5173 (auto-shifted if needed)
echo.
echo ℹ️  Each server is running in its own terminal window.
echo 🛑 Close the terminal windows to stop the servers.
echo.
pause
