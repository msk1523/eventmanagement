from sqlalchemy import Column, Integer, ForeignKey, DateTime, Boolean, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class Attendance(Base):
    __tablename__ = "attendances"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    
    # Attendance details
    checked_in_at = Column(DateTime, default=datetime.utcnow)
    checked_out_at = Column(DateTime, nullable=True)
    
    # Check-in method
    check_in_method = Column(Text, nullable=True)  # QR code, manual, etc.
    verification_code = Column(Text, nullable=True)  # QR code or other verification
    
    # Admin fields
    marked_by_admin = Column(Boolean, default=False)
    admin_notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="attendances")
    event = relationship("Event", back_populates="attendances")