Write-Host "🚀 Starting Campus Event Management Platform..." -ForegroundColor Green
Write-Host ""

# Check if Python is available
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✅ Python found: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python not found. Please install Python first." -ForegroundColor Red
    exit 1
}

# Check if Node.js is available
try {
    $nodeVersion = node --version 2>&1
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js first." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "📦 Installing backend dependencies..." -ForegroundColor Yellow
Set-Location backend

# Install minimal required packages for a quick start
pip install fastapi uvicorn sqlalchemy python-jose passlib python-multipart pydantic-settings

Write-Host ""
Write-Host "🔧 Starting FastAPI backend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

Set-Location ..

Write-Host ""
Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location frontend

npm install

Write-Host ""
Write-Host "🌐 Starting Next.js frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev"

Set-Location ..

Write-Host ""
Write-Host "🎉 Campus Event Management Platform is starting!" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "🔧 Backend API: http://localhost:8000" -ForegroundColor White
Write-Host "📚 API Docs: http://localhost:8000/docs" -ForegroundColor White
Write-Host "🌐 Frontend: http://localhost:3000" -ForegroundColor White
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🔑 Default login credentials:" -ForegroundColor Yellow
Write-Host "   Admin: admin@example.com / password" -ForegroundColor White
Write-Host "   Student: student@example.com / password" -ForegroundColor White
Write-Host ""
Write-Host "⏳ Please wait for both services to start..." -ForegroundColor Yellow
Write-Host "Press Ctrl+C to stop this script (services will continue running)" -ForegroundColor Gray

# Keep the script running
try {
    while ($true) {
        Start-Sleep 1
    }
} catch {
    Write-Host "Script interrupted." -ForegroundColor Gray
}