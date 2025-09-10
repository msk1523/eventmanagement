@echo off
echo Starting Campus Event Management Platform...
echo.

echo Step 1: Installing backend dependencies...
cd backend
pip install fastapi uvicorn sqlalchemy psycopg2-binary python-jose passlib python-multipart pydantic-settings email-validator python-dotenv
echo Backend dependencies installed.
echo.

echo Step 2: Starting FastAPI backend...
start "Backend Server" cmd /k "uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
cd ..
echo Backend server starting on http://localhost:8000
echo.

echo Step 3: Installing frontend dependencies...
cd frontend
npm install
echo Frontend dependencies installed.
echo.

echo Step 4: Starting Next.js frontend...
start "Frontend Server" cmd /k "npm run dev"
cd ..
echo Frontend server starting on http://localhost:3000
echo.

echo =================================================
echo Campus Event Management Platform is starting!
echo =================================================
echo Backend API: http://localhost:8000
echo API Docs: http://localhost:8000/docs
echo Frontend: http://localhost:3000
echo =================================================
echo.
echo Default login credentials:
echo Admin: admin@example.com / password
echo Student: student@example.com / password
echo.
echo Press any key to continue...
pause