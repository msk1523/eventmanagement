# Campus Events Mobile App Startup Script (PowerShell)
Write-Host "🚀 Starting Campus Events Mobile App..." -ForegroundColor Green

# Check if we're in the mobile directory
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Error: Not in mobile directory. Please run this script from the mobile folder." -ForegroundColor Red
    exit 1
}

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
    npm install
}

# Check for required dependencies
Write-Host "🔍 Checking dependencies..." -ForegroundColor Cyan

# Check for Expo CLI
try {
    expo --version | Out-Null
    Write-Host "✅ Expo CLI found" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Expo CLI not found. Installing globally..." -ForegroundColor Yellow
    npm install -g @expo/cli
}

# Start the Expo development server
Write-Host "`n🎯 Starting Expo development server..." -ForegroundColor Green
Write-Host ""
Write-Host "📱 Instructions:" -ForegroundColor Cyan
Write-Host "   1. Install 'Expo Go' app on your phone" -ForegroundColor White
Write-Host "   2. Scan the QR code to run the app" -ForegroundColor White
Write-Host "   3. For simulators:" -ForegroundColor White
Write-Host "      - Press 'i' for iOS simulator" -ForegroundColor White
Write-Host "      - Press 'a' for Android emulator" -ForegroundColor White
Write-Host ""
Write-Host "🌐 Backend should be running on: http://localhost:8000" -ForegroundColor Yellow
Write-Host ""

# Start Expo
npm start