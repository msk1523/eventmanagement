#!/usr/bin/env python3
"""
Minimal startup script for Campus Event Management Platform
This script will start both the backend and provide instructions for the frontend.
"""

import subprocess
import sys
import time
import webbrowser
from pathlib import Path

def install_package(package):
    """Install a Python package using pip."""
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        return True
    except subprocess.CalledProcessError:
        return False

def check_and_install_dependencies():
    """Check and install required dependencies."""
    required_packages = [
        "fastapi",
        "uvicorn[standard]",
        "sqlalchemy",
        "python-jose[cryptography]",
        "passlib[bcrypt]",
        "python-multipart",
        "pydantic-settings"
    ]
    
    print("🔍 Checking Python dependencies...")
    
    for package in required_packages:
        try:
            __import__(package.split('[')[0].replace('-', '_'))
            print(f"✅ {package} is already installed")
        except ImportError:
            print(f"📦 Installing {package}...")
            if install_package(package):
                print(f"✅ {package} installed successfully")
            else:
                print(f"❌ Failed to install {package}")
                return False
    
    return True

def start_backend():
    """Start the FastAPI backend."""
    backend_dir = Path("backend")
    if not backend_dir.exists():
        print("❌ Backend directory not found!")
        return None
    
    try:
        print("🚀 Starting FastAPI backend...")
        # Change to backend directory and start uvicorn
        process = subprocess.Popen([
            sys.executable, "-m", "uvicorn", "app.main:app", 
            "--host", "0.0.0.0", "--port", "8000", "--reload"
        ], cwd=backend_dir)
        
        print("✅ Backend server starting on http://localhost:8000")
        return process
    except Exception as e:
        print(f"❌ Failed to start backend: {e}")
        return None

def main():
    """Main function to start the platform."""
    print("🎓 Campus Event Management Platform")
    print("=" * 50)
    
    # Check and install dependencies
    if not check_and_install_dependencies():
        print("❌ Failed to install dependencies. Please check your Python installation.")
        return
    
    # Start backend
    backend_process = start_backend()
    if not backend_process:
        print("❌ Failed to start backend server.")
        return
    
    # Wait a moment for the server to start
    print("⏳ Waiting for backend to start...")
    time.sleep(3)
    
    # Print instructions
    print("\n🎉 Campus Event Management Platform is starting!")
    print("=" * 50)
    print("🔧 Backend API: http://localhost:8000")
    print("📚 API Documentation: http://localhost:8000/docs")
    print("🔍 Interactive API: http://localhost:8000/redoc")
    print("=" * 50)
    print("\n📱 To start the frontend:")
    print("1. Open a new terminal/command prompt")
    print("2. Navigate to the 'frontend' directory")
    print("3. Run: npm install")
    print("4. Run: npm run dev")
    print("5. Open: http://localhost:3000")
    print("\n🔑 Default credentials (once frontend is running):")
    print("   Admin: admin@example.com / password")
    print("   Student: student@example.com / password")
    print("\n⚠️ Note: You'll need to set up the database and create admin users")
    print("Press Ctrl+C to stop the backend server.")
    
    # Open the API documentation in browser
    try:
        webbrowser.open("http://localhost:8000/docs")
    except:
        pass
    
    # Keep the script running
    try:
        backend_process.wait()
    except KeyboardInterrupt:
        print("\n🛑 Stopping backend server...")
        backend_process.terminate()
        print("✅ Backend server stopped.")

if __name__ == "__main__":
    main()