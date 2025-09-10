from sqlalchemy import Column, Integer, ForeignKey, DateTime, Text, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from ..core.database import Base


class Feedback(Base):
    __tablename__ = "feedbacks"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    
    # Rating (1-5 scale)
    overall_rating = Column(Integer, nullable=False)  # 1-5
    content_rating = Column(Integer, nullable=True)   # 1-5
    organization_rating = Column(Integer, nullable=True)  # 1-5
    venue_rating = Column(Integer, nullable=True)     # 1-5
    
    # Text feedback
    comments = Column(Text, nullable=True)
    suggestions = Column(Text, nullable=True)
    
    # Would recommend
    would_recommend = Column(Boolean, nullable=True)
    would_attend_similar = Column(Boolean, nullable=True)
    
    # Anonymous feedback option
    is_anonymous = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="feedbacks")
    event = relationship("Event", back_populates="feedbacks")