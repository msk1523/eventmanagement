from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ..core.database import get_db
from ..core.auth import get_current_active_user, get_admin_user
from ..models.user import User
from ..models.event import Event, EventStatus
from ..models.registration import Registration, RegistrationStatus
from ..schemas.registration import RegistrationCreate, RegistrationRead, RegistrationUpdate, RegistrationWithDetails

router = APIRouter(prefix="/registrations", tags=["registrations"])


@router.post("/", response_model=RegistrationRead)
def register_for_event(
    registration: RegistrationCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Register current user for an event"""
    # Check if event exists and is open for registration
    event = db.query(Event).filter(Event.id == registration.event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    if not event.is_registration_open:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Registration is not open for this event"
        )
    
    # Check if user is already registered
    existing_registration = db.query(Registration).filter(
        Registration.user_id == current_user.id,
        Registration.event_id == registration.event_id
    ).first()
    
    if existing_registration:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already registered for this event"
        )
    
    # Check capacity
    if event.max_participants and event.registered_count >= event.max_participants:
        # Put on waitlist
        status_value = RegistrationStatus.WAITLISTED
    else:
        status_value = RegistrationStatus.CONFIRMED
    
    # Create registration
    db_registration = Registration(
        user_id=current_user.id,
        event_id=registration.event_id,
        status=status_value,
        notes=registration.notes,
        emergency_contact=registration.emergency_contact,
        dietary_requirements=registration.dietary_requirements
    )
    
    db.add(db_registration)
    db.commit()
    db.refresh(db_registration)
    
    return db_registration


@router.get("/my-registrations", response_model=List[RegistrationWithDetails])
def get_my_registrations(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all registrations for current user"""
    registrations = db.query(Registration, Event).join(Event).filter(
        Registration.user_id == current_user.id
    ).all()
    
    return [
        RegistrationWithDetails(
            id=reg.id,
            user_id=reg.user_id,
            event_id=reg.event_id,
            status=reg.status,
            registration_date=reg.registration_date,
            notes=reg.notes,
            emergency_contact=reg.emergency_contact,
            dietary_requirements=reg.dietary_requirements,
            payment_status=reg.payment_status,
            payment_date=reg.payment_date,
            created_at=reg.created_at,
            updated_at=reg.updated_at,
            user_name=current_user.full_name,
            user_email=current_user.email,
            user_student_id=current_user.student_id,
            event_title=event.title,
            event_date=event.start_datetime
        )
        for reg, event in registrations
    ]


@router.get("/event/{event_id}", response_model=List[RegistrationWithDetails])
def get_event_registrations(
    event_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get all registrations for an event (admin only)"""
    # Check if event exists
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    registrations = db.query(Registration, User).join(User).filter(
        Registration.event_id == event_id
    ).all()
    
    return [
        RegistrationWithDetails(
            id=reg.id,
            user_id=reg.user_id,
            event_id=reg.event_id,
            status=reg.status,
            registration_date=reg.registration_date,
            notes=reg.notes,
            emergency_contact=reg.emergency_contact,
            dietary_requirements=reg.dietary_requirements,
            payment_status=reg.payment_status,
            payment_date=reg.payment_date,
            created_at=reg.created_at,
            updated_at=reg.updated_at,
            user_name=user.full_name,
            user_email=user.email,
            user_student_id=user.student_id,
            event_title=event.title,
            event_date=event.start_datetime
        )
        for reg, user in registrations
    ]


@router.get("/{registration_id}", response_model=RegistrationRead)
def get_registration(
    registration_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get registration by ID"""
    registration = db.query(Registration).filter(Registration.id == registration_id).first()
    if not registration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )
    
    # Check permissions (user can see their own registrations, admin can see all)
    if current_user.role.value != "admin" and registration.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    return registration


@router.put("/{registration_id}", response_model=RegistrationRead)
def update_registration(
    registration_id: int,
    registration_update: RegistrationUpdate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Update registration"""
    registration = db.query(Registration).filter(Registration.id == registration_id).first()
    if not registration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )
    
    # Check permissions
    if current_user.role.value != "admin" and registration.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    # Only admin can change status and payment status
    if current_user.role.value != "admin":
        registration_update.status = None
        registration_update.payment_status = None
    
    # Update registration fields
    update_data = registration_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(registration, field, value)
    
    # Update payment date if payment status is being set to True
    if registration_update.payment_status and not registration.payment_date:
        registration.payment_date = datetime.utcnow()
    
    db.commit()
    db.refresh(registration)
    
    return registration


@router.delete("/{registration_id}")
def cancel_registration(
    registration_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Cancel registration"""
    registration = db.query(Registration).filter(Registration.id == registration_id).first()
    if not registration:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Registration not found"
        )
    
    # Check permissions
    if current_user.role.value != "admin" and registration.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    registration.status = RegistrationStatus.CANCELLED
    db.commit()
    
    return {"message": "Registration cancelled successfully"}