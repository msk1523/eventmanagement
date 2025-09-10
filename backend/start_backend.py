#!/usr/bin/env python3
"""
Simple backend starter that doesn't require database initially
"""

import sys
import subprocess

def main():
    print("🚀 Starting Campus Events Backend...")
    
    # Install missing dependencies if needed
    try:
        import fastapi
        import uvicorn
        print("✅ FastAPI and Uvicorn are available")
    except ImportError:
        print("📦 Installing FastAPI and Uvicorn...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "fastapi", "uvicorn[standard]"])
    
    try:
        import email_validator
        print("✅ Email validator is available")
    except ImportError:
        print("📦 Installing email-validator...")
        subprocess.check_call([sys.executable, "-m", "pip", "install", "email-validator"])
    
    # Create a minimal FastAPI app
    print("🔧 Creating minimal API server...")
    
    app_code = '''
from fastapi import FastAPI
from fastapi.responses import HTMLResponse
import uvicorn

app = FastAPI(title="Campus Events API", version="1.0.0")

@app.get("/")
async def root():
    return {"message": "Campus Event Management API is running!", "status": "healthy"}

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "Campus Events API"}

@app.get("/test", response_class=HTMLResponse)
async def test_page():
    return """
    <html>
        <head><title>Campus Events API</title></head>
        <body>
            <h1>🎓 Campus Event Management Platform</h1>
            <h2>✅ Backend API is running successfully!</h2>
            <p><strong>API Documentation:</strong> <a href="/docs">/docs</a></p>
            <p><strong>Health Check:</strong> <a href="/health">/health</a></p>
            <hr>
            <p>✅ Backend server is operational!</p>
            <p>Next: Start the frontend with <code>npm run dev</code></p>
        </body>
    </html>
    """

if __name__ == "__main__":
    print("🌐 Starting server on http://localhost:8000")
    print("📚 API docs: http://localhost:8000/docs")
    print("🧪 Test page: http://localhost:8000/test")
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
'''
    
    # Write the app code to a temporary file
    with open("simple_app.py", "w") as f:
        f.write(app_code)
    
    print("📄 Created simple_app.py")
    print("🚀 Starting the server...")
    
    # Run the app
    subprocess.run([sys.executable, "simple_app.py"])

if __name__ == "__main__":
    main()