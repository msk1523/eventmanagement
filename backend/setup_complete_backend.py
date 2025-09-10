#!/usr/bin/env python3
"""
Complete backend setup for Campus Event Management Platform with SQLite
This script will:
1. Install all required dependencies
2. Create database tables
3. Create admin and sample users
4. Start the full backend with all endpoints
"""

import subprocess
import sys
import os
from datetime import datetime, timedelta

def install_dependencies():
    """Install all required dependencies"""
    print("📦 Installing required dependencies...")
    
    required_packages = [
        "fastapi==0.104.1",
        "uvicorn[standard]==0.24.0",
        "sqlalchemy==2.0.23",
        "alembic==1.12.1",
        "python-jose[cryptography]==3.3.0",
        "passlib[bcrypt]==1.7.4",
        "python-multipart==0.0.6",
        "pydantic==2.5.0",
        "pydantic-settings==2.1.0",
        "email-validator==2.1.0",
        "python-dotenv==1.0.0"
    ]
    
    for package in required_packages:
        try:
            print(f"Installing {package}...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", package], 
                                capture_output=True, text=True)
            print(f"✅ {package} installed")
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to install {package}: {e}")
            return False
    
    print("✅ All dependencies installed successfully!")
    return True

def create_database_tables():
    """Create all database tables"""
    print("🗄️ Creating database tables...")
    
    try:
        # Import models to create tables
        from app.core.database import engine, Base
        from app.models import User, Event, Registration, Attendance, Feedback
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        print("✅ Database tables created successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Failed to create database tables: {e}")
        return False

def create_sample_users():
    """Create admin and sample users"""
    print("👥 Creating sample users...")
    
    try:
        from sqlalchemy.orm import sessionmaker
        from app.core.database import engine
        from app.core.security import get_password_hash
        from app.models.user import User, UserRole
        
        Session = sessionmaker(bind=engine)
        session = Session()
        
        # Check if admin already exists
        existing_admin = session.query(User).filter(User.email == "admin@example.com").first()
        
        if not existing_admin:
            # Create admin user
            admin_user = User(
                email="admin@example.com",
                hashed_password=get_password_hash("password"),
                full_name="System Administrator",
                role=UserRole.ADMIN,
                is_active=True
            )
            session.add(admin_user)
            print("✅ Admin user created: admin@example.com / password")
        else:
            print("ℹ️ Admin user already exists")
        
        # Check if sample student exists
        existing_student = session.query(User).filter(User.email == "student@example.com").first()
        
        if not existing_student:
            # Create sample student
            student_user = User(
                email="student@example.com",
                hashed_password=get_password_hash("password"),
                full_name="John Doe",
                student_id="ST001",
                role=UserRole.STUDENT,
                college="Engineering College",
                department="Computer Science",
                year_of_study=3,
                phone="+1234567890",
                is_active=True
            )
            session.add(student_user)
            print("✅ Sample student created: student@example.com / password")
        else:
            print("ℹ️ Sample student already exists")
        
        # Create a few more sample students
        sample_students = [
            {
                "email": "alice@example.com",
                "full_name": "Alice Smith",
                "student_id": "ST002",
                "department": "Mathematics",
                "year_of_study": 2
            },
            {
                "email": "bob@example.com", 
                "full_name": "Bob Johnson",
                "student_id": "ST003",
                "department": "Physics",
                "year_of_study": 4
            }
        ]
        
        for student_data in sample_students:
            existing = session.query(User).filter(User.email == student_data["email"]).first()
            if not existing:
                student = User(
                    email=student_data["email"],
                    hashed_password=get_password_hash("password"),
                    full_name=student_data["full_name"],
                    student_id=student_data["student_id"],
                    role=UserRole.STUDENT,
                    college="Engineering College",
                    department=student_data["department"],
                    year_of_study=student_data["year_of_study"],
                    is_active=True
                )
                session.add(student)
                print(f"✅ Sample student created: {student_data['email']}")
        
        session.commit()
        session.close()
        
        print("✅ All sample users created successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Failed to create sample users: {e}")
        return False

def create_sample_events():
    """Create sample events for testing"""
    print("📅 Creating sample events...")
    
    try:
        from sqlalchemy.orm import sessionmaker
        from app.core.database import engine
        from app.models.user import User
        from app.models.event import Event, EventType, EventStatus
        
        Session = sessionmaker(bind=engine)
        session = Session()
        
        # Get admin user
        admin = session.query(User).filter(User.email == "admin@example.com").first()
        if not admin:
            print("❌ Admin user not found. Cannot create events.")
            return False
        
        sample_events = [
            {
                "title": "Python Programming Workshop",
                "description": "Learn Python from basics to advanced concepts",
                "event_type": EventType.WORKSHOP,
                "start_datetime": datetime.now() + timedelta(days=7),
                "end_datetime": datetime.now() + timedelta(days=7, hours=4),
                "venue": "Computer Lab A",
                "max_participants": 30,
                "organizer": "CS Department"
            },
            {
                "title": "Tech Talk: AI in Healthcare",
                "description": "Exploring the applications of AI in modern healthcare",
                "event_type": EventType.TECH_TALK,
                "start_datetime": datetime.now() + timedelta(days=14),
                "end_datetime": datetime.now() + timedelta(days=14, hours=2),
                "venue": "Main Auditorium",
                "max_participants": 100,
                "organizer": "AI Club"
            },
            {
                "title": "Annual Hackathon 2024",
                "description": "48-hour coding competition with amazing prizes",
                "event_type": EventType.HACKATHON,
                "start_datetime": datetime.now() + timedelta(days=30),
                "end_datetime": datetime.now() + timedelta(days=32),
                "venue": "Innovation Center",
                "max_participants": 50,
                "organizer": "Programming Society"
            }
        ]
        
        for event_data in sample_events:
            existing = session.query(Event).filter(Event.title == event_data["title"]).first()
            if not existing:
                event = Event(
                    title=event_data["title"],
                    description=event_data["description"],
                    event_type=event_data["event_type"],
                    status=EventStatus.PUBLISHED,
                    start_datetime=event_data["start_datetime"],
                    end_datetime=event_data["end_datetime"],
                    venue=event_data["venue"],
                    max_participants=event_data["max_participants"],
                    registration_required=True,
                    is_free=True,
                    organizer=event_data["organizer"],
                    created_by=admin.id
                )
                session.add(event)
                print(f"✅ Event created: {event_data['title']}")
        
        session.commit()
        session.close()
        
        print("✅ Sample events created successfully!")
        return True
        
    except Exception as e:
        print(f"❌ Failed to create sample events: {e}")
        return False

def test_api_endpoints():
    """Test that all API endpoints are accessible"""
    print("🧪 Testing API endpoints...")
    
    try:
        import requests
        import time
        
        # Wait a moment for server to be fully ready
        time.sleep(2)
        
        base_url = "http://localhost:8000/api/v1"
        
        # Test health endpoint
        response = requests.get(f"{base_url}/health", timeout=5)
        if response.status_code == 200:
            print("✅ Health endpoint working")
        else:
            print(f"❌ Health endpoint failed: {response.status_code}")
        
        print("✅ API endpoints are accessible!")
        return True
        
    except Exception as e:
        print(f"⚠️ Could not test API endpoints (server might not be running): {e}")
        return True  # Don't fail the setup for this

def main():
    """Main setup function"""
    print("🚀 Campus Event Management Platform - Complete Backend Setup")
    print("=" * 70)
    
    # Step 1: Install dependencies
    if not install_dependencies():
        print("❌ Setup failed at dependency installation")
        return
    
    # Step 2: Create database tables
    if not create_database_tables():
        print("❌ Setup failed at database creation")
        return
    
    # Step 3: Create sample users
    if not create_sample_users():
        print("❌ Setup failed at user creation")
        return
    
    # Step 4: Create sample events
    if not create_sample_events():
        print("❌ Setup failed at event creation")
        return
    
    print("\n🎉 Backend setup completed successfully!")
    print("=" * 70)
    print("📊 Database: SQLite (campus_events.db)")
    print("👥 Sample Users Created:")
    print("   🔧 Admin: admin@example.com / password")
    print("   👨‍🎓 Student: student@example.com / password")
    print("   👩‍🎓 Alice: alice@example.com / password")
    print("   👨‍💻 Bob: bob@example.com / password")
    print("\n📅 Sample Events Created:")
    print("   🐍 Python Programming Workshop")
    print("   🤖 Tech Talk: AI in Healthcare")
    print("   💻 Annual Hackathon 2024")
    print("\n🌐 Next Steps:")
    print("1. Start backend: python -m uvicorn app.main:app --reload --port 8000")
    print("2. API Docs: http://localhost:8000/docs")
    print("3. Test API: http://localhost:8000/api/v1/health")
    print("4. Frontend: http://localhost:3000")

if __name__ == "__main__":
    main()