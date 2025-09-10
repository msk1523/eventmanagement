from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc, asc
from typing import List, Optional
from datetime import datetime
from ..core.database import get_db
from ..core.auth import get_current_active_user, get_admin_user
from ..models.user import User
from ..models.event import Event, EventStatus, EventType
from ..schemas.event import EventCreate, EventRead, EventUpdate, EventSummary

router = APIRouter(prefix="/events", tags=["events"])


@router.post("/", response_model=EventRead)
def create_event(
    event: EventCreate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Create a new event (admin only)"""
    db_event = Event(**event.dict(), created_by=admin_user.id)
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


@router.get("/", response_model=List[EventSummary])
def list_events(
    skip: int = 0,
    limit: int = 100,
    status: Optional[EventStatus] = None,
    event_type: Optional[EventType] = None,
    upcoming_only: bool = False,
    sort_by: str = Query("start_datetime", regex="^(start_datetime|title|created_at)$"),
    sort_order: str = Query("asc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db)
):
    """List events with filtering and sorting"""
    query = db.query(Event)
    
    # Apply filters
    if status:
        query = query.filter(Event.status == status)
    
    if event_type:
        query = query.filter(Event.event_type == event_type)
    
    if upcoming_only:
        query = query.filter(Event.start_datetime > datetime.utcnow())
    
    # Apply sorting
    if sort_order == "desc":
        query = query.order_by(desc(getattr(Event, sort_by)))
    else:
        query = query.order_by(asc(getattr(Event, sort_by)))
    
    events = query.offset(skip).limit(limit).all()
    
    # Convert to EventSummary
    return [
        EventSummary(
            id=event.id,
            title=event.title,
            event_type=event.event_type,
            status=event.status,
            start_datetime=event.start_datetime,
            venue=event.venue,
            registered_count=event.registered_count,
            max_participants=event.max_participants,
            is_registration_open=event.is_registration_open
        )
        for event in events
    ]


@router.get("/my-events", response_model=List[EventSummary])
def list_my_events(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """List events created by current user (admin) or registered by current user (student)"""
    if current_user.role.value == "admin":
        # For admins, show events they created
        events = db.query(Event).filter(Event.created_by == current_user.id).all()
    else:
        # For students, show events they registered for
        from ..models.registration import Registration
        registrations = db.query(Registration).filter(Registration.user_id == current_user.id).all()
        event_ids = [reg.event_id for reg in registrations]
        events = db.query(Event).filter(Event.id.in_(event_ids)).all() if event_ids else []
    
    return [
        EventSummary(
            id=event.id,
            title=event.title,
            event_type=event.event_type,
            status=event.status,
            start_datetime=event.start_datetime,
            venue=event.venue,
            registered_count=event.registered_count,
            max_participants=event.max_participants,
            is_registration_open=event.is_registration_open
        )
        for event in events
    ]


@router.get("/{event_id}", response_model=EventRead)
def get_event(
    event_id: int,
    db: Session = Depends(get_db)
):
    """Get event by ID"""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    return event


@router.put("/{event_id}", response_model=EventRead)
def update_event(
    event_id: int,
    event_update: EventUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update event (admin only or event creator)"""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Check permissions
    if current_user.role.value != "admin" and event.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Update event fields
    update_data = event_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(event, field, value)
    
    db.commit()
    db.refresh(event)
    return event


@router.delete("/{event_id}")
def delete_event(
    event_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete event (admin only or event creator)"""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Check permissions
    if current_user.role.value != "admin" and event.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Instead of deleting, mark as cancelled
    event.status = EventStatus.CANCELLED
    db.commit()
    
    return {"message": "Event cancelled successfully"}


@router.post("/{event_id}/publish")
def publish_event(
    event_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Publish event (admin only)"""
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    event.status = EventStatus.PUBLISHED
    db.commit()
    
    return {"message": "Event published successfully"}