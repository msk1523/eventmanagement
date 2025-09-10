from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..models.registration import RegistrationStatus


class RegistrationBase(BaseModel):
    notes: Optional[str] = None
    emergency_contact: Optional[str] = None
    dietary_requirements: Optional[str] = None


class RegistrationCreate(RegistrationBase):
    event_id: int


class RegistrationUpdate(BaseModel):
    status: Optional[RegistrationStatus] = None
    notes: Optional[str] = None
    emergency_contact: Optional[str] = None
    dietary_requirements: Optional[str] = None
    payment_status: Optional[bool] = None


class RegistrationRead(RegistrationBase):
    id: int
    user_id: int
    event_id: int
    status: RegistrationStatus
    registration_date: datetime
    payment_status: bool
    payment_date: Optional[datetime]
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class RegistrationWithDetails(RegistrationRead):
    user_name: str
    user_email: str
    user_student_id: Optional[str]
    event_title: str
    event_date: datetime
    
    class Config:
        from_attributes = True