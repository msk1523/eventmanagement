from sqlalchemy import Column, Integer, String, Boolean, DateTime, Enum
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from ..core.database import Base


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    STUDENT = "student"


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    student_id = Column(String, unique=True, index=True, nullable=True)  # For students
    role = Column(Enum(UserRole), default=UserRole.STUDENT)
    is_active = Column(Boolean, default=True)
    college = Column(String, nullable=True)
    department = Column(String, nullable=True)
    year_of_study = Column(Integer, nullable=True)  # 1, 2, 3, 4 for students
    phone = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    registrations = relationship("Registration", back_populates="user")
    attendances = relationship("Attendance", back_populates="user")
    feedbacks = relationship("Feedback", back_populates="user")
    created_events = relationship("Event", back_populates="creator")  # For admin users