#!/bin/bash

# Campus Events Mobile App Startup Script
echo "🚀 Starting Campus Events Mobile App..."

# Check if we're in the mobile directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Not in mobile directory. Please run this script from the mobile folder."
    exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check for required dependencies
echo "🔍 Checking dependencies..."

# Check for Expo CLI
if ! command -v expo &> /dev/null; then
    echo "⚠️  Expo CLI not found. Installing globally..."
    npm install -g @expo/cli
fi

# Start the Expo development server
echo "🎯 Starting Expo development server..."
echo ""
echo "📱 Instructions:"
echo "   1. Install 'Expo Go' app on your phone"
echo "   2. Scan the QR code to run the app"
echo "   3. For simulators:"
echo "      - Press 'i' for iOS simulator"
echo "      - Press 'a' for Android emulator"
echo ""
echo "🌐 Backend should be running on: http://localhost:8000"
echo ""

# Start Expo
npm start