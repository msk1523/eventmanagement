#!/usr/bin/env python3
"""
Simple test server to verify FastAPI is working
"""

try:
    from fastapi import FastAPI
    from fastapi.responses import HTMLResponse
    import uvicorn
    
    app = FastAPI(title="Campus Events API Test")
    
    @app.get("/")
    async def root():
        return {"message": "Campus Event Management API is running!", "status": "healthy"}
    
    @app.get("/health")
    async def health():
        return {"status": "healthy", "message": "API server is operational"}
    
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
                <p><strong>API Root:</strong> <a href="/">/</a></p>
                <hr>
                <p>Next steps:</p>
                <ol>
                    <li>Set up the database</li>
                    <li>Start the frontend (Next.js)</li>
                    <li>Create admin users</li>
                </ol>
            </body>
        </html>
        """
    
    if __name__ == "__main__":
        print("🚀 Starting Campus Events API Test Server...")
        print("📚 API Documentation: http://localhost:8000/docs")
        print("🔍 Test Page: http://localhost:8000/test")
        print("❤️ Health Check: http://localhost:8000/health")
        
        uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
        
except ImportError as e:
    print(f"❌ Missing dependency: {e}")
    print("📦 Installing FastAPI and Uvicorn...")
    import subprocess
    import sys
    
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "fastapi", "uvicorn[standard]"])
        print("✅ Dependencies installed! Please run the script again.")
    except subprocess.CalledProcessError:
        print("❌ Failed to install dependencies. Please install manually:")
        print("   pip install fastapi uvicorn[standard]")
except Exception as e:
    print(f"❌ Error starting server: {e}")
    print("Please check your Python installation and try again.")