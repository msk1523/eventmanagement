#!/usr/bin/env python3
"""
Initialize SQLite database for Campus Event Management Platform
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.database import Base, engine
from app.core.security import get_password_hash
from app.models.user import User, UserRole
from app.models.event import Event, EventType, EventStatus
from app.models.registration import Registration, RegistrationStatus
from app.models.attendance import Attendance
from app.models.feedback import Feedback
from datetime import datetime, timedelta

def create_database():
    """Create all database tables"""
    print("🗄️ Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created!")

def create_sample_users():
    """Create admin and sample users"""
    print("👥 Creating sample users...")
    
    Session = sessionmaker(bind=engine)
    session = Session()
    
    try:
        # Check if admin already exists
        existing_admin = session.query(User).filter(User.email == "admin@campus.edu").first()
        
        if not existing_admin:
            # Create admin user
            admin_user = User(
                email="admin@campus.edu",
                hashed_password=get_password_hash("admin123"),
                full_name="Campus Administrator",
                role=UserRole.ADMIN,
                is_active=True
            )
            session.add(admin_user)
            print("✅ Admin user created: admin@campus.edu / admin123")
        else:
            print("ℹ️ Admin user already exists")
        
        # Create sample students
        sample_students = [
            {
                "email": "john.doe@student.edu",
                "full_name": "John Doe",
                "student_id": "CS2021001",
                "department": "Computer Science",
                "year_of_study": 3,
                "college": "School of Engineering"
            },
            {
                "email": "jane.smith@student.edu",
                "full_name": "Jane Smith",
                "student_id": "CS2021002",
                "department": "Computer Science",
                "year_of_study": 2,
                "college": "School of Engineering"
            },
            {
                "email": "bob.wilson@student.edu",
                "full_name": "Bob Wilson",
                "student_id": "ME2020001",
                "department": "Mechanical Engineering",
                "year_of_study": 4,
                "college": "School of Engineering"
            }
        ]
        
        for student_data in sample_students:
            existing = session.query(User).filter(User.email == student_data["email"]).first()
            if not existing:
                student = User(
                    email=student_data["email"],
                    hashed_password=get_password_hash("password123"),
                    full_name=student_data["full_name"],
                    student_id=student_data["student_id"],
                    role=UserRole.STUDENT,
                    college=student_data["college"],
                    department=student_data["department"],
                    year_of_study=student_data["year_of_study"],
                    is_active=True
                )
                session.add(student)
                print(f"✅ Student created: {student_data['email']} / password123")
        
        session.commit()
        print("✅ All sample users created successfully!")
        
    except Exception as e:
        session.rollback()
        print(f"❌ Error creating users: {e}")
    finally:
        session.close()

def create_sample_events():
    """Create sample events for testing"""
    print("📅 Creating sample events...")
    
    Session = sessionmaker(bind=engine)
    session = Session()
    
    try:
        # Get admin user
        admin = session.query(User).filter(User.email == "admin@campus.edu").first()
        if not admin:
            print("❌ Admin user not found. Cannot create events.")
            return
        
        sample_events = [
            {
                "title": "Python Programming Bootcamp",
                "description": "Intensive 3-day Python programming workshop covering basics to advanced concepts. Perfect for beginners!",
                "event_type": EventType.WORKSHOP,
                "start_datetime": datetime.now() + timedelta(days=10),
                "end_datetime": datetime.now() + timedelta(days=12),
                "venue": "Computer Lab A, Block 3",
                "max_participants": 25,
                "organizer": "Computer Science Department"
            },
            {
                "title": "AI in Healthcare: Future Trends",
                "description": "Explore how artificial intelligence is revolutionizing healthcare with industry experts.",
                "event_type": EventType.TECH_TALK,
                "start_datetime": datetime.now() + timedelta(days=20),
                "end_datetime": datetime.now() + timedelta(days=20, hours=2),
                "venue": "Main Auditorium",
                "max_participants": 200,
                "organizer": "AI Research Club"
            },
            {
                "title": "HackFest 2024",
                "description": "48-hour hackathon with exciting themes, mentorship, and amazing prizes worth $10,000!",
                "event_type": EventType.HACKATHON,
                "start_datetime": datetime.now() + timedelta(days=35),
                "end_datetime": datetime.now() + timedelta(days=37),
                "venue": "Innovation Hub",
                "max_participants": 100,
                "organizer": "Tech Society"
            },
            {
                "title": "Career Fair 2024",
                "description": "Meet top companies and explore internship and job opportunities. Bring your resume!",
                "event_type": EventType.OTHER,
                "start_datetime": datetime.now() + timedelta(days=45),
                "end_datetime": datetime.now() + timedelta(days=45, hours=6),
                "venue": "Sports Complex",
                "max_participants": 500,
                "organizer": "Career Services"
            },
            {
                "title": "Web Development Workshop",
                "description": "Learn modern web development with React, Node.js, and MongoDB. Hands-on project included.",
                "event_type": EventType.WORKSHOP,
                "start_datetime": datetime.now() + timedelta(days=15),
                "end_datetime": datetime.now() + timedelta(days=16),
                "venue": "Lab B, IT Building",
                "max_participants": 30,
                "organizer": "Web Dev Club"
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
        print("✅ Sample events created successfully!")
        
    except Exception as e:
        session.rollback()
        print(f"❌ Error creating events: {e}")
    finally:
        session.close()

def main():
    """Main initialization function"""
    print("🚀 Campus Event Management Platform - Database Initialization")
    print("=" * 70)
    
    try:
        # Step 1: Create database tables
        create_database()
        
        # Step 2: Create sample users
        create_sample_users()
        
        # Step 3: Create sample events
        create_sample_events()
        
        print("\n🎉 Database initialization completed successfully!")
        print("=" * 70)
        print("🗄️ Database: SQLite (campus_events.db)")
        print("👥 Sample Accounts:")
        print("   🔧 Admin: admin@campus.edu / admin123")
        print("   👨‍🎓 Student: john.doe@student.edu / password123")
        print("   👩‍🎓 Student: jane.smith@student.edu / password123")
        print("   👨‍💻 Student: bob.wilson@student.edu / password123")
        print("\n📅 Sample Events:")
        print("   🐍 Python Programming Bootcamp")
        print("   🤖 AI in Healthcare: Future Trends")
        print("   💻 HackFest 2024")
        print("   💼 Career Fair 2024")
        print("   🌐 Web Development Workshop")
        print("\n🌐 Next Steps:")
        print("1. Start backend: python -m uvicorn app.main:app --reload --port 8000")
        print("2. API Documentation: http://localhost:8000/docs")
        print("3. Health Check: http://localhost:8000/api/v1/health")
        
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")

if __name__ == "__main__":
    main()