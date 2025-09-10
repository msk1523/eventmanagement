from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class AttendanceBase(BaseModel):
    check_in_method: Optional[str] = None
    verification_code: Optional[str] = None


class AttendanceCreate(AttendanceBase):
    event_id: int
    user_id: Optional[int] = None  # For admin marking attendance


class AttendanceUpdate(BaseModel):
    checked_out_at: Optional[datetime] = None
    admin_notes: Optional[str] = None


class AttendanceRead(AttendanceBase):
    id: int
    user_id: int
    event_id: int
    checked_in_at: datetime
    checked_out_at: Optional[datetime]
    marked_by_admin: bool
    admin_notes: Optional[str]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class AttendanceWithDetails(AttendanceRead):
    user_name: str
    user_email: str
    user_student_id: Optional[str]
    event_title: str
    
    class Config:
        from_attributes = True