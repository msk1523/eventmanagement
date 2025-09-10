from fastapi import FastAPI
from fastapi.responses import HTMLResponse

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
        <body style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
            <h1>🎓 Campus Event Management Platform</h1>
            <h2 style="color: green;">✅ Backend API is running successfully!</h2>
            
            <div style="background: #f0f8ff; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3>API Endpoints:</h3>
                <ul>
                    <li><strong>API Documentation:</strong> <a href="/docs">/docs</a></li>
                    <li><strong>Alternative Docs:</strong> <a href="/redoc">/redoc</a></li>
                    <li><strong>Health Check:</strong> <a href="/health">/health</a></li>
                    <li><strong>Root API:</strong> <a href="/">/</a></li>
                </ul>
            </div>
            
            <div style="background: #fff8dc; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <h3>Next Steps:</h3>
                <ol>
                    <li>✅ Backend server is running on <strong>http://localhost:8000</strong></li>
                    <li>📱 Start the frontend: Open a new terminal, go to <code>frontend</code> folder, run <code>npm install</code> then <code>npm run dev</code></li>
                    <li>🌐 Access frontend at <strong>http://localhost:3000</strong></li>
                    <li>💾 Set up database (optional for testing API)</li>
                </ol>
            </div>
            
            <div style="background: #f0fff0; padding: 15px; border-radius: 5px;">
                <h3>🔑 Default Credentials (when frontend is running):</h3>
                <ul>
                    <li><strong>Admin:</strong> admin@example.com / password</li>
                    <li><strong>Student:</strong> student@example.com / password</li>
                </ul>
            </div>
        </body>
    </html>
    """

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting Campus Events Backend...")
    print("🌐 Server will be available at: http://localhost:8000")
    print("📚 API Documentation: http://localhost:8000/docs")
    print("🧪 Test Page: http://localhost:8000/test")
    print("❤️ Health Check: http://localhost:8000/health")
    print("\nPress Ctrl+C to stop the server")
    
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)