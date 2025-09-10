from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from ..core.database import get_db
from ..core.auth import get_current_active_user, get_admin_user
from ..models.user import User
from ..models.event import Event
from ..models.attendance import Attendance
from ..models.feedback import Feedback
from ..schemas.feedback import FeedbackCreate, FeedbackRead, FeedbackUpdate, FeedbackSummary

router = APIRouter(prefix="/feedback", tags=["feedback"])


@router.post("/", response_model=FeedbackRead)
def submit_feedback(
    feedback: FeedbackCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Submit feedback for an event"""
    # Check if event exists
    event = db.query(Event).filter(Event.id == feedback.event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Check if user attended the event
    attendance = db.query(Attendance).filter(
        Attendance.user_id == current_user.id,
        Attendance.event_id == feedback.event_id
    ).first()
    
    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You can only provide feedback for events you attended"
        )
    
    # Check if user already submitted feedback
    existing_feedback = db.query(Feedback).filter(
        Feedback.user_id == current_user.id,
        Feedback.event_id == feedback.event_id
    ).first()
    
    if existing_feedback:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already submitted feedback for this event"
        )
    
    # Create feedback
    db_feedback = Feedback(
        user_id=current_user.id,
        event_id=feedback.event_id,
        overall_rating=feedback.overall_rating,
        content_rating=feedback.content_rating,
        organization_rating=feedback.organization_rating,
        venue_rating=feedback.venue_rating,
        comments=feedback.comments,
        suggestions=feedback.suggestions,
        would_recommend=feedback.would_recommend,
        would_attend_similar=feedback.would_attend_similar,
        is_anonymous=feedback.is_anonymous
    )
    
    db.add(db_feedback)
    db.commit()
    db.refresh(db_feedback)
    
    return db_feedback


@router.get("/my-feedback", response_model=List[FeedbackRead])
def get_my_feedback(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all feedback submitted by current user"""
    feedback_list = db.query(Feedback).filter(Feedback.user_id == current_user.id).all()
    return feedback_list


@router.get("/event/{event_id}", response_model=List[FeedbackRead])
def get_event_feedback(
    event_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get all feedback for an event (admin only)"""
    # Check if event exists
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    feedback_list = db.query(Feedback).filter(Feedback.event_id == event_id).all()
    return feedback_list


@router.get("/event/{event_id}/summary", response_model=FeedbackSummary)
def get_event_feedback_summary(
    event_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get feedback summary for an event (admin only)"""
    # Check if event exists
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Get feedback statistics
    feedback_stats = db.query(
        func.count(Feedback.id).label('total_responses'),
        func.avg(Feedback.overall_rating).label('avg_overall'),
        func.avg(Feedback.content_rating).label('avg_content'),
        func.avg(Feedback.organization_rating).label('avg_organization'),
        func.avg(Feedback.venue_rating).label('avg_venue'),
        func.avg(func.cast(Feedback.would_recommend, db.Integer)).label('recommendation_rate')
    ).filter(Feedback.event_id == event_id).first()
    
    return FeedbackSummary(
        event_id=event_id,
        event_title=event.title,
        total_responses=feedback_stats.total_responses or 0,
        average_overall_rating=round(feedback_stats.avg_overall, 2) if feedback_stats.avg_overall else 0,
        average_content_rating=round(feedback_stats.avg_content, 2) if feedback_stats.avg_content else None,
        average_organization_rating=round(feedback_stats.avg_organization, 2) if feedback_stats.avg_organization else None,
        average_venue_rating=round(feedback_stats.avg_venue, 2) if feedback_stats.avg_venue else None,
        recommendation_percentage=round(feedback_stats.recommendation_rate * 100, 2) if feedback_stats.recommendation_rate else None
    )


@router.get("/{feedback_id}", response_model=FeedbackRead)
def get_feedback(
    feedback_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get feedback by ID"""
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found"
        )
    
    # Check permissions (user can see their own feedback, admin can see all)
    if current_user.role.value != "admin" and feedback.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return feedback


@router.put("/{feedback_id}", response_model=FeedbackRead)
def update_feedback(
    feedback_id: int,
    feedback_update: FeedbackUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update feedback (user can update their own feedback)"""
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found"
        )
    
    # Check permissions (only the user who submitted can update)
    if feedback.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own feedback"
        )
    
    # Update feedback fields
    update_data = feedback_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(feedback, field, value)
    
    db.commit()
    db.refresh(feedback)
    
    return feedback


@router.delete("/{feedback_id}")
def delete_feedback(
    feedback_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete feedback"""
    feedback = db.query(Feedback).filter(Feedback.id == feedback_id).first()
    if not feedback:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Feedback not found"
        )
    
    # Check permissions (user can delete their own feedback, admin can delete any)
    if current_user.role.value != "admin" and feedback.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    db.delete(feedback)
    db.commit()
    
    return {"message": "Feedback deleted successfully"}