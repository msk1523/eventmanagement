from sqlalchemy import Column, Integer, ForeignKey, DateTime, Boolean, Text, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..core.database import Base


class RegistrationStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
    WAITLISTED = "waitlisted"


class Registration(Base):
    __tablename__ = "registrations"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    
    status = Column(Enum(RegistrationStatus), default=RegistrationStatus.CONFIRMED)
    registration_date = Column(DateTime, default=datetime.utcnow)
    
    # Additional registration details
    notes = Column(Text, nullable=True)  # Special requirements or notes
    emergency_contact = Column(Text, nullable=True)
    dietary_requirements = Column(Text, nullable=True)
    
    # Payment (if applicable)
    payment_status = Column(Boolean, default=False)
    payment_date = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="registrations")
    event = relationship("Event", back_populates="registrations")