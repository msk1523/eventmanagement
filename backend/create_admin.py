#!/usr/bin/env python3
"""
Script to create an admin user for the Campus Event Management Platform.
Run this script after setting up the database to create the first admin user.
"""

import asyncio
from sqlalchemy.orm import sessionmaker
from app.core.database import engine
from app.core.security import get_password_hash
from app.models.user import User, UserRole

# Create session
Session = sessionmaker(bind=engine)


def create_admin_user():
    """Create a default admin user"""
    session = Session()
    
    try:
        # Check if admin already exists
        existing_admin = session.query(User).filter(
            User.email == "admin@example.com"
        ).first()
        
        if existing_admin:
            print("Admin user already exists!")
            return
        
        # Create admin user
        admin_user = User(
            email="admin@example.com",
            hashed_password=get_password_hash("password"),
            full_name="System Administrator",
            role=UserRole.ADMIN,
            is_active=True
        )
        
        session.add(admin_user)
        session.commit()
        
        print("✅ Admin user created successfully!")
        print("Email: admin@example.com")
        print("Password: password")
        print("⚠️  Please change the password after first login!")
        
    except Exception as e:
        session.rollback()
        print(f"❌ Error creating admin user: {e}")
    
    finally:
        session.close()


def create_sample_student():
    """Create a sample student user"""
    session = Session()
    
    try:
        # Check if student already exists
        existing_student = session.query(User).filter(
            User.email == "student@example.com"
        ).first()
        
        if existing_student:
            print("Sample student user already exists!")
            return
        
        # Create student user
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
        session.commit()
        
        print("✅ Sample student user created successfully!")
        print("Email: student@example.com")
        print("Password: password")
        print("Student ID: ST001")
        
    except Exception as e:
        session.rollback()
        print(f"❌ Error creating student user: {e}")
    
    finally:
        session.close()


if __name__ == "__main__":
    print("🚀 Setting up Campus Event Management Platform...")
    print("Creating default users...")
    
    create_admin_user()
    create_sample_student()
    
    print("\n🎉 Setup completed!")
    print("\n📚 You can now:")
    print("1. Login as admin: admin@example.com / password")
    print("2. Login as student: student@example.com / password")
    print("3. Create events, manage registrations, and more!")
    print("\n⚠️  Remember to change default passwords in production!")