#!/usr/bin/env python3
"""
Test script to verify all backend endpoints work properly
"""

import requests
import json
from datetime import datetime, timedelta

BASE_URL = "http://localhost:8000/api/v1"

def test_health():
    """Test health endpoint"""
    print("🏥 Testing health endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    return response.status_code == 200

def test_events_list():
    """Test events listing"""
    print("\n📅 Testing events listing...")
    response = requests.get(f"{BASE_URL}/events/")
    print(f"Status: {response.status_code}")
    events = response.json()
    print(f"Events found: {len(events)}")
    for event in events[:3]:  # Show first 3 events
        print(f"  - {event['title']} ({event['event_type']})")
    return response.status_code == 200

def test_login():
    """Test admin login"""
    print("\n🔐 Testing admin login...")
    login_data = {
        "email": "admin@campus.edu",
        "password": "admin123"
    }
    
    response = requests.post(
        f"{BASE_URL}/auth/login",
        json=login_data,
        headers={"Content-Type": "application/json"}
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        token_data = response.json()
        print("✅ Login successful!")
        print(f"Token type: {token_data.get('token_type', 'N/A')}")
        return token_data.get('access_token')
    else:
        print(f"❌ Login failed: {response.text}")
        return None

def test_create_event(access_token):
    """Test event creation"""
    print("\n📝 Testing event creation...")
    
    if not access_token:
        print("❌ No access token available")
        return False
    
    # Create test event
    start_time = datetime.now() + timedelta(days=7)
    end_time = start_time + timedelta(hours=3)
    
    event_data = {
        "title": "Test API Event",
        "description": "This is a test event created via API",
        "event_type": "workshop",
        "start_datetime": start_time.isoformat(),
        "end_datetime": end_time.isoformat(),
        "venue": "Test Lab",
        "organizer": "API Test",
        "registration_required": True,
        "is_free": True,
        "registration_fee": 0
    }
    
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    response = requests.post(
        f"{BASE_URL}/events/",
        json=event_data,
        headers=headers
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        event = response.json()
        print("✅ Event created successfully!")
        print(f"Event ID: {event['id']}")
        print(f"Title: {event['title']}")
        return event['id']
    else:
        print(f"❌ Event creation failed: {response.text}")
        return None

def test_student_login():
    """Test student login"""
    print("\n👨‍🎓 Testing student login...")
    login_data = {
        "email": "john.doe@student.edu",
        "password": "password123"
    }
    
    response = requests.post(
        f"{BASE_URL}/auth/login",
        json=login_data,
        headers={"Content-Type": "application/json"}
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        token_data = response.json()
        print("✅ Student login successful!")
        return token_data.get('access_token')
    else:
        print(f"❌ Student login failed: {response.text}")
        return None

def test_event_registration(access_token, event_id):
    """Test event registration"""
    print(f"\n📝 Testing event registration for event {event_id}...")
    
    if not access_token or not event_id:
        print("❌ Missing access token or event ID")
        return False
    
    registration_data = {
        "event_id": event_id,
        "special_requirements": "Test registration via API"
    }
    
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    response = requests.post(
        f"{BASE_URL}/registrations/",
        json=registration_data,
        headers=headers
    )
    
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        registration = response.json()
        print("✅ Registration successful!")
        print(f"Registration ID: {registration['id']}")
        print(f"Status: {registration['status']}")
        return True
    else:
        print(f"❌ Registration failed: {response.text}")
        return False

def main():
    """Main test function"""
    print("🚀 Testing Campus Event Management API Endpoints")
    print("=" * 60)
    
    # Test basic endpoints
    health_ok = test_health()
    events_ok = test_events_list()
    
    # Test authentication and protected endpoints
    admin_token = test_login()
    student_token = test_student_login()
    
    # Test event creation (admin only)
    event_id = None
    if admin_token:
        event_id = test_create_event(admin_token)
    
    # Test event registration (student)
    if student_token and event_id:
        test_event_registration(student_token, event_id)
    
    # Final events list to see the new event
    print("\n📅 Final events listing...")
    test_events_list()
    
    print("\n" + "=" * 60)
    print("🎉 API Testing Complete!")
    print("✅ Health Check:", "PASS" if health_ok else "FAIL")
    print("✅ Events List:", "PASS" if events_ok else "FAIL")
    print("✅ Admin Login:", "PASS" if admin_token else "FAIL")
    print("✅ Student Login:", "PASS" if student_token else "FAIL")
    print("✅ Event Creation:", "PASS" if event_id else "FAIL")
    
    if all([health_ok, events_ok, admin_token, student_token, event_id]):
        print("\n🎉 All core functionality is working!")
    else:
        print("\n⚠️ Some endpoints may have issues")

if __name__ == "__main__":
    main()