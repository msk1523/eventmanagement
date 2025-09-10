# Campus Event Management Platform - API Documentation

## Overview

The Campus Event Management Platform provides a comprehensive REST API for managing campus events, student registrations, attendance tracking, and analytics. This document outlines all available endpoints, authentication requirements, and usage examples.

## Base URL

```
http://localhost:8000/api/v1
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "student_id": "ST001",
  "role": "student",
  "college": "Engineering College",
  "department": "Computer Science",
  "year_of_study": 3,
  "phone": "+1234567890"
}
```

**Response:**
```json
{
  "id": 1,
  "email": "student@example.com",
  "full_name": "John Doe",
  "student_id": "ST001",
  "role": "student",
  "college": "Engineering College",
  "department": "Computer Science",
  "year_of_study": 3,
  "phone": "+1234567890",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### POST /auth/login
Login and receive JWT token.

**Request Body:**
```json
{
  "email": "student@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "student@example.com",
    "full_name": "John Doe",
    "role": "student"
  }
}
```

### Users

#### GET /users/me
Get current user profile (requires authentication).

**Response:**
```json
{
  "id": 1,
  "email": "student@example.com",
  "full_name": "John Doe",
  "student_id": "ST001",
  "role": "student",
  "college": "Engineering College",
  "department": "Computer Science",
  "year_of_study": 3,
  "phone": "+1234567890",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

#### PUT /users/me
Update current user profile.

**Request Body:**
```json
{
  "full_name": "John Updated Doe",
  "phone": "+1234567899"
}
```

#### GET /users/
List all users (admin only).

**Query Parameters:**
- `skip`: Number of records to skip (default: 0)
- `limit`: Maximum number of records to return (default: 100)
- `role`: Filter by user role (student/admin)

### Events

#### GET /events/
List all events with filtering and sorting.

**Query Parameters:**
- `skip`: Number of records to skip (default: 0)
- `limit`: Maximum number of records to return (default: 100)
- `status`: Filter by event status (draft/published/ongoing/completed/cancelled)
- `event_type`: Filter by event type (workshop/seminar/hackathon/tech_talk/festival/sports/cultural/other)
- `upcoming_only`: Show only upcoming events (true/false)
- `sort_by`: Sort by field (start_datetime/title/created_at)
- `sort_order`: Sort order (asc/desc)

**Response:**
```json
[
  {
    "id": 1,
    "title": "Python Workshop",
    "event_type": "workshop",
    "status": "published",
    "start_datetime": "2024-02-01T10:00:00Z",
    "venue": "Computer Lab 1",
    "registered_count": 25,
    "max_participants": 50,
    "is_registration_open": true
  }
]
```

#### POST /events/
Create a new event (admin only).

**Request Body:**
```json
{
  "title": "Python Workshop",
  "description": "Learn Python programming from basics to advanced",
  "event_type": "workshop",
  "start_datetime": "2024-02-01T10:00:00Z",
  "end_datetime": "2024-02-01T16:00:00Z",
  "registration_deadline": "2024-01-30T23:59:59Z",
  "venue": "Computer Lab 1",
  "location_details": "Ground floor, Building A",
  "max_participants": 50,
  "registration_required": true,
  "is_free": true,
  "organizer": "CS Department",
  "contact_email": "cs@university.edu",
  "requirements": "Bring your laptop",
  "tags": "programming,python,workshop"
}
```

#### GET /events/{event_id}
Get event details by ID.

#### PUT /events/{event_id}
Update event (admin only or event creator).

#### DELETE /events/{event_id}
Cancel event (admin only or event creator).

#### POST /events/{event_id}/publish
Publish event (admin only).

### Registrations

#### POST /registrations/
Register for an event.

**Request Body:**
```json
{
  "event_id": 1,
  "notes": "Looking forward to this workshop",
  "emergency_contact": "Jane Doe - +1234567890",
  "dietary_requirements": "Vegetarian"
}
```

#### GET /registrations/my-registrations
Get current user's registrations.

#### GET /registrations/event/{event_id}
Get all registrations for an event (admin only).

#### PUT /registrations/{registration_id}
Update registration.

#### DELETE /registrations/{registration_id}
Cancel registration.

### Attendance

#### POST /attendance/check-in
Check-in to an event.

**Request Body:**
```json
{
  "event_id": 1,
  "check_in_method": "qr_code",
  "verification_code": "QR123456"
}
```

#### POST /attendance/admin-check-in
Admin check-in for a user.

**Request Body:**
```json
{
  "event_id": 1,
  "user_id": 5,
  "check_in_method": "manual"
}
```

#### GET /attendance/my-attendance
Get current user's attendance records.

#### GET /attendance/event/{event_id}
Get attendance records for an event (admin only).

### Feedback

#### POST /feedback/
Submit event feedback.

**Request Body:**
```json
{
  "event_id": 1,
  "overall_rating": 5,
  "content_rating": 4,
  "organization_rating": 5,
  "venue_rating": 4,
  "comments": "Great workshop! Learned a lot.",
  "suggestions": "Maybe include more hands-on exercises",
  "would_recommend": true,
  "would_attend_similar": true,
  "is_anonymous": false
}
```

#### GET /feedback/my-feedback
Get current user's feedback submissions.

#### GET /feedback/event/{event_id}
Get feedback for an event (admin only).

#### GET /feedback/event/{event_id}/summary
Get feedback summary for an event (admin only).

### Reports

#### GET /reports/dashboard-stats
Get dashboard statistics (admin only).

**Response:**
```json
{
  "overview": {
    "total_events": 25,
    "total_students": 150,
    "total_registrations": 300,
    "total_attendance": 250,
    "upcoming_events": 5,
    "recent_registrations": 12,
    "average_attendance_rate": 83.33
  },
  "events_by_type": [
    {"type": "workshop", "count": 10},
    {"type": "seminar", "count": 8},
    {"type": "hackathon", "count": 4}
  ],
  "top_event_type": {
    "type": "workshop",
    "registrations": 120
  }
}
```

#### GET /reports/event-popularity
Get event popularity report (admin only).

#### GET /reports/student-participation
Get student participation report (admin only).

#### GET /reports/top-active-students
Get top active students (admin only).

#### GET /reports/attendance-summary/{event_id}
Get detailed attendance summary for an event (admin only).

## Error Responses

All endpoints return appropriate HTTP status codes:

- `200`: Success
- `201`: Created successfully
- `400`: Bad request (validation errors)
- `401`: Unauthorized (authentication required)
- `403`: Forbidden (insufficient permissions)
- `404`: Not found
- `422`: Validation error
- `500`: Internal server error

**Error Response Format:**
```json
{
  "detail": "Error message description"
}
```

## Rate Limiting

The API implements rate limiting to prevent abuse:
- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated users

## Webhooks (Future Enhancement)

Webhook support for real-time notifications:
- Event registration
- Attendance check-in
- Event updates
- Feedback submission

## SDK and Integration

### JavaScript/TypeScript
```javascript
import { CampusEventsAPI } from 'campus-events-sdk'

const api = new CampusEventsAPI({
  baseURL: 'http://localhost:8000/api/v1',
  token: 'your-jwt-token'
})

// Get events
const events = await api.events.list({ upcoming_only: true })

// Register for event
await api.registrations.create({ event_id: 1 })
```

### Python
```python
from campus_events_sdk import CampusEventsAPI

api = CampusEventsAPI(
    base_url='http://localhost:8000/api/v1',
    token='your-jwt-token'
)

# Get events
events = api.events.list(upcoming_only=True)

# Register for event
registration = api.registrations.create(event_id=1)
```

## OpenAPI/Swagger Documentation

Interactive API documentation is available at:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

## Support

For API support and questions:
- Email: api-support@campusevents.com
- Documentation: https://docs.campusevents.com
- GitHub Issues: https://github.com/campusevents/platform/issues