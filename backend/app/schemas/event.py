from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from ..models.event import EventType, EventStatus


class EventBase(BaseModel):
    title: str
    description: Optional[str] = None
    event_type: EventType
    start_datetime: datetime
    end_datetime: datetime
    registration_deadline: Optional[datetime] = None
    venue: str
    location_details: Optional[str] = None
    max_participants: Optional[int] = None
    registration_required: bool = True
    is_free: bool = True
    registration_fee: int = 0
    organizer: str
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    requirements: Optional[str] = None
    tags: Optional[str] = None
    image_url: Optional[str] = None


class EventCreate(EventBase):
    pass


class EventUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    event_type: Optional[EventType] = None
    status: Optional[EventStatus] = None
    start_datetime: Optional[datetime] = None
    end_datetime: Optional[datetime] = None
    registration_deadline: Optional[datetime] = None
    venue: Optional[str] = None
    location_details: Optional[str] = None
    max_participants: Optional[int] = None
    registration_required: Optional[bool] = None
    is_free: Optional[bool] = None
    registration_fee: Optional[int] = None
    organizer: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    requirements: Optional[str] = None
    tags: Optional[str] = None
    image_url: Optional[str] = None


class EventRead(EventBase):
    id: int
    status: EventStatus
    created_by: int
    created_at: datetime
    updated_at: datetime
    registered_count: int
    attended_count: int
    is_registration_open: bool
    
    class Config:
        from_attributes = True


class EventSummary(BaseModel):
    id: int
    title: str
    event_type: EventType
    status: EventStatus
    start_datetime: datetime
    venue: str
    registered_count: int
    max_participants: Optional[int]
    is_registration_open: bool
    
    class Config:
        from_attributes = True