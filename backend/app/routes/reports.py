from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Dict, Any
from datetime import datetime, timedelta
from ..core.database import get_db
from ..core.auth import get_admin_user
from ..models.user import User
from ..models.event import Event, EventType
from ..models.registration import Registration, RegistrationStatus
from ..models.attendance import Attendance
from ..models.feedback import Feedback

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/event-popularity")
def get_event_popularity_report(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
    limit: int = Query(10, description="Number of top events to return")
) -> List[Dict[str, Any]]:
    """Get event popularity report sorted by number of registrations"""
    
    # Query to get events with registration counts
    popularity_data = db.query(
        Event.id,
        Event.title,
        Event.event_type,
        Event.start_datetime,
        Event.venue,
        func.count(Registration.id).label('total_registrations'),
        func.count(Attendance.id).label('total_attendance')
    ).outerjoin(Registration).outerjoin(Attendance)\
    .group_by(Event.id)\
    .order_by(desc('total_registrations'))\
    .limit(limit)\
    .all()
    
    return [
        {
            "event_id": event.id,
            "title": event.title,
            "event_type": event.event_type,
            "start_datetime": event.start_datetime,
            "venue": event.venue,
            "total_registrations": event.total_registrations,
            "total_attendance": event.total_attendance,
            "attendance_rate": round((event.total_attendance / event.total_registrations * 100), 2) 
                            if event.total_registrations > 0 else 0
        }
        for event in popularity_data
    ]


@router.get("/student-participation")
def get_student_participation_report(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
    limit: int = Query(10, description="Number of top students to return")
) -> List[Dict[str, Any]]:
    """Get student participation report showing most active students"""
    
    # Query to get students with their participation stats
    participation_data = db.query(
        User.id,
        User.full_name,
        User.email,
        User.student_id,
        User.department,
        User.year_of_study,
        func.count(Registration.id).label('total_registrations'),
        func.count(Attendance.id).label('total_attendance')
    ).filter(User.role == 'student')\
    .outerjoin(Registration)\
    .outerjoin(Attendance)\
    .group_by(User.id)\
    .order_by(desc('total_registrations'))\
    .limit(limit)\
    .all()
    
    return [
        {
            "user_id": student.id,
            "name": student.full_name,
            "email": student.email,
            "student_id": student.student_id,
            "department": student.department,
            "year_of_study": student.year_of_study,
            "total_registrations": student.total_registrations,
            "total_attendance": student.total_attendance,
            "attendance_rate": round((student.total_attendance / student.total_registrations * 100), 2) 
                            if student.total_registrations > 0 else 0
        }
        for student in participation_data
    ]


@router.get("/top-active-students")
def get_top_active_students(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db),
    limit: int = Query(3, description="Number of top students to return")
) -> List[Dict[str, Any]]:
    """Get top 3 most active students based on event attendance"""
    
    # Query for top active students based on actual attendance
    top_students = db.query(
        User.id,
        User.full_name,
        User.email,
        User.student_id,
        User.department,
        User.year_of_study,
        func.count(Attendance.id).label('events_attended')
    ).filter(User.role == 'student')\
    .join(Attendance)\
    .group_by(User.id)\
    .order_by(desc('events_attended'))\
    .limit(limit)\
    .all()
    
    # Get additional stats for each top student
    result = []
    for student in top_students:
        # Get recent events attended
        recent_events = db.query(Event.title, Event.start_datetime)\
            .join(Attendance)\
            .filter(Attendance.user_id == student.id)\
            .order_by(desc(Event.start_datetime))\
            .limit(3)\
            .all()
        
        # Get total registrations for this student
        total_registrations = db.query(func.count(Registration.id))\
            .filter(Registration.user_id == student.id)\
            .scalar()
        
        result.append({
            "user_id": student.id,
            "name": student.full_name,
            "email": student.email,
            "student_id": student.student_id,
            "department": student.department,
            "year_of_study": student.year_of_study,
            "events_attended": student.events_attended,
            "total_registrations": total_registrations,
            "attendance_rate": round((student.events_attended / total_registrations * 100), 2) 
                            if total_registrations > 0 else 0,
            "recent_events": [
                {
                    "title": event.title,
                    "date": event.start_datetime
                }
                for event in recent_events
            ]
        })
    
    return result


@router.get("/dashboard-stats")
def get_dashboard_stats(
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Get overall dashboard statistics"""
    
    # Total counts
    total_events = db.query(func.count(Event.id)).scalar()
    total_students = db.query(func.count(User.id)).filter(User.role == 'student').scalar()
    total_registrations = db.query(func.count(Registration.id)).scalar()
    total_attendance = db.query(func.count(Attendance.id)).scalar()
    
    # Upcoming events (next 30 days)
    next_month = datetime.utcnow() + timedelta(days=30)
    upcoming_events = db.query(func.count(Event.id))\
        .filter(Event.start_datetime.between(datetime.utcnow(), next_month))\
        .scalar()
    
    # Events by type
    events_by_type = db.query(
        Event.event_type,
        func.count(Event.id).label('count')
    ).group_by(Event.event_type).all()
    
    # Recent registrations (last 7 days)
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent_registrations = db.query(func.count(Registration.id))\
        .filter(Registration.created_at >= week_ago)\
        .scalar()
    
    # Average attendance rate
    avg_attendance_rate = 0
    if total_registrations > 0:
        avg_attendance_rate = round((total_attendance / total_registrations * 100), 2)
    
    # Top event type by registrations
    top_event_type = db.query(
        Event.event_type,
        func.count(Registration.id).label('reg_count')
    ).join(Registration)\
    .group_by(Event.event_type)\
    .order_by(desc('reg_count'))\
    .first()
    
    return {
        "overview": {
            "total_events": total_events,
            "total_students": total_students,
            "total_registrations": total_registrations,
            "total_attendance": total_attendance,
            "upcoming_events": upcoming_events,
            "recent_registrations": recent_registrations,
            "average_attendance_rate": avg_attendance_rate
        },
        "events_by_type": [
            {
                "type": event_type.event_type,
                "count": event_type.count
            }
            for event_type in events_by_type
        ],
        "top_event_type": {
            "type": top_event_type.event_type if top_event_type else None,
            "registrations": top_event_type.reg_count if top_event_type else 0
        }
    }


@router.get("/attendance-summary/{event_id}")
def get_event_attendance_summary(
    event_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
) -> Dict[str, Any]:
    """Get detailed attendance summary for a specific event"""
    
    # Get event details
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        return {"error": "Event not found"}
    
    # Get registration and attendance counts
    total_registered = db.query(func.count(Registration.id))\
        .filter(Registration.event_id == event_id)\
        .scalar()
    
    total_attended = db.query(func.count(Attendance.id))\
        .filter(Attendance.event_id == event_id)\
        .scalar()
    
    # Get feedback stats
    feedback_stats = db.query(
        func.count(Feedback.id).label('total_feedback'),
        func.avg(Feedback.overall_rating).label('avg_rating')
    ).filter(Feedback.event_id == event_id).first()
    
    # Attendance by department
    attendance_by_dept = db.query(
        User.department,
        func.count(Attendance.id).label('attendance_count')
    ).join(Attendance)\
    .filter(Attendance.event_id == event_id)\
    .group_by(User.department)\
    .all()
    
    return {
        "event": {
            "id": event.id,
            "title": event.title,
            "date": event.start_datetime,
            "venue": event.venue,
            "type": event.event_type
        },
        "summary": {
            "total_registered": total_registered,
            "total_attended": total_attended,
            "attendance_rate": round((total_attended / total_registered * 100), 2) 
                            if total_registered > 0 else 0,
            "no_show_count": total_registered - total_attended
        },
        "feedback": {
            "total_responses": feedback_stats.total_feedback or 0,
            "average_rating": round(feedback_stats.avg_rating, 2) if feedback_stats.avg_rating else 0,
            "response_rate": round((feedback_stats.total_feedback / total_attended * 100), 2) 
                           if total_attended > 0 else 0
        },
        "attendance_by_department": [
            {
                "department": dept.department or "Not specified",
                "count": dept.attendance_count
            }
            for dept in attendance_by_dept
        ]
    }