#!/usr/bin/env python3

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
from datetime import datetime

app = FastAPI(
    title="Campus Events API",
    description="A comprehensive campus event management platform API",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class UserLogin(BaseModel):
    email: str
    password: str

class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    role: str = "student"
    phone_number: Optional[str] = None
    student_id: Optional[str] = None
    department: Optional[str] = None
    year_of_study: Optional[str] = None

class User(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    phone_number: Optional[str] = None
    student_id: Optional[str] = None
    department: Optional[str] = None
    year_of_study: Optional[str] = None

class Event(BaseModel):
    id: int
    title: str
    description: str
    event_type: str
    start_datetime: datetime
    end_datetime: datetime
    venue: str
    max_participants: int
    registered_count: int = 0
    status: str = "draft"
    is_registration_open: bool = True

class Registration(BaseModel):
    id: int
    user_id: int
    event_id: int
    registration_date: datetime
    status: str = "confirmed"

# Mock data
users_db = [
    User(id=1, email="admin@example.com", full_name="Admin User", role="admin", phone_number="1234567890"),
    User(id=2, email="student@example.com", full_name="Student User", role="student", phone_number="0987654321", student_id="STU001", department="Computer Science", year_of_study="3rd Year")
]

events_db = [
    Event(
        id=1,
        title="Tech Conference 2024",
        description="Annual technology conference featuring latest innovations",
        event_type="academic",
        start_datetime=datetime(2024, 12, 15, 9, 0),
        end_datetime=datetime(2024, 12, 15, 17, 0),
        venue="Main Auditorium",
        max_participants=200,
        registered_count=45,
        status="published",
        is_registration_open=True
    ),
    Event(
        id=2,
        title="Cultural Festival",
        description="Traditional cultural performances and food stalls",
        event_type="cultural",
        start_datetime=datetime(2024, 12, 20, 10, 0),
        end_datetime=datetime(2024, 12, 20, 22, 0),
        venue="Sports Complex",
        max_participants=500,
        registered_count=120,
        status="published",
        is_registration_open=True
    ),
    Event(
        id=3,
        title="Sports Tournament",
        description="Inter-college sports competition",
        event_type="sports",
        start_datetime=datetime(2024, 12, 25, 8, 0),
        end_datetime=datetime(2024, 12, 25, 18, 0),
        venue="Sports Ground",
        max_participants=100,
        registered_count=25,
        status="published",
        is_registration_open=True
    )
]

registrations_db = [
    Registration(id=1, user_id=2, event_id=1, registration_date=datetime.now(), status="confirmed"),
    Registration(id=2, user_id=2, event_id=2, registration_date=datetime.now(), status="confirmed")
]

# Authentication endpoints
@app.post("/api/v1/auth/login")
async def login(credentials: UserLogin):
    """User login endpoint"""
    user = next((u for u in users_db if u.email == credentials.email), None)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Simple password check (in real app, use proper hashing)
    if credentials.password != "password":
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {
        "access_token": f"token_{user.id}",
        "token_type": "bearer",
        "user": user
    }

@app.post("/api/v1/auth/register")
async def register(user_data: UserCreate):
    """User registration endpoint"""
    # Check if user already exists
    if any(u.email == user_data.email for u in users_db):
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create new user
    new_user = User(
        id=len(users_db) + 1,
        email=user_data.email,
        full_name=user_data.full_name,
        role=user_data.role,
        phone_number=user_data.phone_number,
        student_id=user_data.student_id,
        department=user_data.department,
        year_of_study=user_data.year_of_study
    )
    users_db.append(new_user)
    
    return {
        "message": "User registered successfully",
        "user": new_user
    }

# Events endpoints
@app.get("/api/v1/events/")
async def get_events():
    """Get all events"""
    return events_db

@app.get("/api/v1/events/{event_id}")
async def get_event(event_id: int):
    """Get event by ID"""
    event = next((e for e in events_db if e.id == event_id), None)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

# Registration endpoints
@app.post("/api/v1/registrations/")
async def register_for_event(user_id: int, event_id: int):
    """Register user for an event"""
    # Check if event exists
    event = next((e for e in events_db if e.id == event_id), None)
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    # Check if user exists
    user = next((u for u in users_db if u.id == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if already registered
    if any(r.user_id == user_id and r.event_id == event_id for r in registrations_db):
        raise HTTPException(status_code=400, detail="Already registered for this event")
    
    # Check if registration is open
    if not event.is_registration_open:
        raise HTTPException(status_code=400, detail="Registration is closed for this event")
    
    # Check capacity
    if event.registered_count >= event.max_participants:
        raise HTTPException(status_code=400, detail="Event is full")
    
    # Create registration
    new_registration = Registration(
        id=len(registrations_db) + 1,
        user_id=user_id,
        event_id=event_id,
        registration_date=datetime.now(),
        status="confirmed"
    )
    registrations_db.append(new_registration)
    
    # Update event registration count
    event.registered_count += 1
    
    return {
        "message": "Successfully registered for event",
        "registration": new_registration
    }

@app.get("/api/v1/registrations/user/{user_id}")
async def get_user_registrations(user_id: int):
    """Get user's registrations"""
    user_registrations = [r for r in registrations_db if r.user_id == user_id]
    registrations_with_events = []
    
    for reg in user_registrations:
        event = next((e for e in events_db if e.id == reg.event_id), None)
        if event:
            registrations_with_events.append({
                "registration": reg,
                "event": event
            })
    
    return registrations_with_events

# User endpoints
@app.get("/api/v1/users/{user_id}")
async def get_user(user_id: int):
    """Get user by ID"""
    user = next((u for u in users_db if u.id == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.put("/api/v1/users/{user_id}")
async def update_user(user_id: int, user_data: dict):
    """Update user profile"""
    user = next((u for u in users_db if u.id == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update user data
    for key, value in user_data.items():
        if hasattr(user, key):
            setattr(user, key, value)
    
    return user

# Health check
@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "Campus Event Management API",
        "version": "1.0.0",
        "status": "healthy",
        "docs": "/docs"
    }

@app.get("/api/v1/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "database": "connected",
        "version": "1.0.0",
        "endpoints": {
            "events": "/api/v1/events/",
            "auth": "/api/v1/auth/login",
            "register": "/api/v1/auth/register",
            "docs": "/docs"
        }
    }

if __name__ == "__main__":
    print("🚀 Starting Campus Events Backend...")
    print("🌐 Server will be available at: http://localhost:8000")
    print("📚 API Documentation: http://localhost:8000/docs")
    print("❤️ Health Check: http://localhost:8000/api/v1/health")
    print("\nPress Ctrl+C to stop the server")
    
    uvicorn.run(app, host="0.0.0.0", port=8000)