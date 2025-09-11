# Flutter Mobile App Runner Script
# This script helps you run the Flutter campus events app

Write-Host "🚀 Starting Campus Events Flutter App..." -ForegroundColor Green

# Check if Flutter is installed
try {
    flutter --version | Out-Null
    Write-Host "✅ Flutter is installed" -ForegroundColor Green
} catch {
    Write-Host "❌ Flutter is not installed. Please install Flutter first." -ForegroundColor Red
    exit 1
}

# Check if we're in the right directory
if (-not (Test-Path "pubspec.yaml")) {
    Write-Host "❌ Please run this script from the flutter_mobile directory" -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
flutter pub get

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install dependencies" -ForegroundColor Red
    exit 1
}

# Check available devices
Write-Host "📱 Checking available devices..." -ForegroundColor Yellow
flutter devices

# Ask user which device to use
Write-Host ""
Write-Host "Choose a device to run the app:" -ForegroundColor Cyan
Write-Host "1. Chrome (Web)" -ForegroundColor White
Write-Host "2. Android (if connected)" -ForegroundColor White
Write-Host "3. iOS (if connected)" -ForegroundColor White
Write-Host "4. Windows (Desktop)" -ForegroundColor White

$choice = Read-Host "Enter your choice (1-4)"

switch ($choice) {
    "1" {
        Write-Host "🌐 Starting app on Chrome..." -ForegroundColor Green
        flutter run -d chrome
    }
    "2" {
        Write-Host "📱 Starting app on Android..." -ForegroundColor Green
        flutter run -d android
    }
    "3" {
        Write-Host "🍎 Starting app on iOS..." -ForegroundColor Green
        flutter run -d ios
    }
    "4" {
        Write-Host "🖥️ Starting app on Windows..." -ForegroundColor Green
        flutter run -d windows
    }
    default {
        Write-Host "❌ Invalid choice. Starting on Chrome by default..." -ForegroundColor Red
        flutter run -d chrome
    }
}

Write-Host "🎉 App should be running now!" -ForegroundColor Green
Write-Host "📝 Make sure your backend is running on http://192.168.0.220:8000" -ForegroundColor Yellow