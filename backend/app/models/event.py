from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..core.database import Base


class EventType(str, enum.Enum):
    WORKSHOP = "workshop"
    SEMINAR = "seminar"
    HACKATHON = "hackathon"
    TECH_TALK = "tech_talk"
    FESTIVAL = "festival"
    SPORTS = "sports"
    CULTURAL = "cultural"
    OTHER = "other"


class EventStatus(str, enum.Enum):
    DRAFT = "draft"
    PUBLISHED = "published"
    ONGOING = "ongoing"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class Event(Base):
    __tablename__ = "events"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False, index=True)
    description = Column(Text, nullable=True)
    event_type = Column(Enum(EventType), nullable=False)
    status = Column(Enum(EventStatus), default=EventStatus.DRAFT)
    
    # Date and time
    start_datetime = Column(DateTime, nullable=False)
    end_datetime = Column(DateTime, nullable=False)
    registration_deadline = Column(DateTime, nullable=True)
    
    # Location
    venue = Column(String, nullable=False)
    location_details = Column(Text, nullable=True)
    
    # Capacity and registration
    max_participants = Column(Integer, nullable=True)
    registration_required = Column(Boolean, default=True)
    is_free = Column(Boolean, default=True)
    registration_fee = Column(Integer, default=0)  # In cents
    
    # Event details
    organizer = Column(String, nullable=False)
    contact_email = Column(String, nullable=True)
    contact_phone = Column(String, nullable=True)
    requirements = Column(Text, nullable=True)  # What students need to bring
    tags = Column(String, nullable=True)  # Comma-separated tags
    image_url = Column(String, nullable=True)
    
    # Metadata
    created_by = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    creator = relationship("User", back_populates="created_events")
    registrations = relationship("Registration", back_populates="event")
    attendances = relationship("Attendance", back_populates="event")
    feedbacks = relationship("Feedback", back_populates="event")
    
    @property
    def registered_count(self):
        return len(self.registrations)
    
    @property
    def attended_count(self):
        return len(self.attendances)
    
    @property
    def is_registration_open(self):
        if not self.registration_required:
            return False
        if self.registration_deadline and datetime.utcnow() > self.registration_deadline:
            return False
        if self.max_participants and self.registered_count >= self.max_participants:
            return False
        return self.status == EventStatus.PUBLISHED