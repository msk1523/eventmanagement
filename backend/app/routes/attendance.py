from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from ..core.database import get_db
from ..core.auth import get_current_active_user, get_admin_user
from ..models.user import User
from ..models.event import Event
from ..models.registration import Registration, RegistrationStatus
from ..models.attendance import Attendance
from ..schemas.attendance import AttendanceCreate, AttendanceRead, AttendanceUpdate, AttendanceWithDetails

router = APIRouter(prefix="/attendance", tags=["attendance"])


@router.post("/check-in", response_model=AttendanceRead)
def check_in_to_event(
    attendance: AttendanceCreate,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Check-in current user to an event"""
    # Check if event exists
    event = db.query(Event).filter(Event.id == attendance.event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Check if user is registered for the event (if registration is required)
    if event.registration_required:
        registration = db.query(Registration).filter(
            Registration.user_id == current_user.id,
            Registration.event_id == attendance.event_id,
            Registration.status == RegistrationStatus.CONFIRMED
        ).first()
        
        if not registration:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User is not registered for this event or registration is not confirmed"
            )
    
    # Check if user is already checked in
    existing_attendance = db.query(Attendance).filter(
        Attendance.user_id == current_user.id,
        Attendance.event_id == attendance.event_id
    ).first()
    
    if existing_attendance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already checked in to this event"
        )
    
    # Create attendance record
    db_attendance = Attendance(
        user_id=current_user.id,
        event_id=attendance.event_id,
        check_in_method=attendance.check_in_method,
        verification_code=attendance.verification_code,
        marked_by_admin=False
    )
    
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    
    return db_attendance


@router.post("/admin-check-in", response_model=AttendanceRead)
def admin_check_in_user(
    attendance: AttendanceCreate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Check-in a user to an event (admin only)"""
    if not attendance.user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User ID is required for admin check-in"
        )
    
    # Check if event exists
    event = db.query(Event).filter(Event.id == attendance.event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    # Check if user exists
    user = db.query(User).filter(User.id == attendance.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check if user is already checked in
    existing_attendance = db.query(Attendance).filter(
        Attendance.user_id == attendance.user_id,
        Attendance.event_id == attendance.event_id
    ).first()
    
    if existing_attendance:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already checked in to this event"
        )
    
    # Create attendance record
    db_attendance = Attendance(
        user_id=attendance.user_id,
        event_id=attendance.event_id,
        check_in_method=attendance.check_in_method or "admin",
        verification_code=attendance.verification_code,
        marked_by_admin=True
    )
    
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    
    return db_attendance


@router.post("/{attendance_id}/check-out", response_model=AttendanceRead)
def check_out_from_event(
    attendance_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Check-out from an event"""
    attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attendance record not found"
        )
    
    # Check permissions
    if current_user.role.value != "admin" and attendance.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not enough permissions"
        )
    
    if attendance.checked_out_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already checked out"
        )
    
    attendance.checked_out_at = datetime.utcnow()
    db.commit()
    db.refresh(attendance)
    
    return attendance


@router.get("/my-attendance", response_model=List[AttendanceWithDetails])
def get_my_attendance(
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Get all attendance records for current user"""
    attendances = db.query(Attendance, Event).join(Event).filter(
        Attendance.user_id == current_user.id
    ).all()
    
    return [
        AttendanceWithDetails(
            id=att.id,
            user_id=att.user_id,
            event_id=att.event_id,
            checked_in_at=att.checked_in_at,
            checked_out_at=att.checked_out_at,
            check_in_method=att.check_in_method,
            verification_code=att.verification_code,
            marked_by_admin=att.marked_by_admin,
            admin_notes=att.admin_notes,
            created_at=att.created_at,
            updated_at=att.updated_at,
            user_name=current_user.full_name,
            user_email=current_user.email,
            user_student_id=current_user.student_id,
            event_title=event.title
        )
        for att, event in attendances
    ]


@router.get("/event/{event_id}", response_model=List[AttendanceWithDetails])
def get_event_attendance(
    event_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Get all attendance records for an event (admin only)"""
    # Check if event exists
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Event not found"
        )
    
    attendances = db.query(Attendance, User).join(User).filter(
        Attendance.event_id == event_id
    ).all()
    
    return [
        AttendanceWithDetails(
            id=att.id,
            user_id=att.user_id,
            event_id=att.event_id,
            checked_in_at=att.checked_in_at,
            checked_out_at=att.checked_out_at,
            check_in_method=att.check_in_method,
            verification_code=att.verification_code,
            marked_by_admin=att.marked_by_admin,
            admin_notes=att.admin_notes,
            created_at=att.created_at,
            updated_at=att.updated_at,
            user_name=user.full_name,
            user_email=user.email,
            user_student_id=user.student_id,
            event_title=event.title
        )
        for att, user in attendances
    ]


@router.put("/{attendance_id}", response_model=AttendanceRead)
def update_attendance(
    attendance_id: int,
    attendance_update: AttendanceUpdate,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Update attendance record (admin only)"""
    attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attendance record not found"
        )
    
    # Update attendance fields
    update_data = attendance_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        if value is not None:
            setattr(attendance, field, value)
    
    db.commit()
    db.refresh(attendance)
    
    return attendance


@router.delete("/{attendance_id}")
def delete_attendance(
    attendance_id: int,
    admin_user: User = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    """Delete attendance record (admin only)"""
    attendance = db.query(Attendance).filter(Attendance.id == attendance_id).first()
    if not attendance:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Attendance record not found"
        )
    
    db.delete(attendance)
    db.commit()
    
    return {"message": "Attendance record deleted successfully"}