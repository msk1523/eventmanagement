from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class FeedbackBase(BaseModel):
    overall_rating: int = Field(..., ge=1, le=5, description="Overall rating from 1 to 5")
    content_rating: Optional[int] = Field(None, ge=1, le=5, description="Content rating from 1 to 5")
    organization_rating: Optional[int] = Field(None, ge=1, le=5, description="Organization rating from 1 to 5")
    venue_rating: Optional[int] = Field(None, ge=1, le=5, description="Venue rating from 1 to 5")
    comments: Optional[str] = None
    suggestions: Optional[str] = None
    would_recommend: Optional[bool] = None
    would_attend_similar: Optional[bool] = None
    is_anonymous: bool = False


class FeedbackCreate(FeedbackBase):
    event_id: int


class FeedbackUpdate(BaseModel):
    overall_rating: Optional[int] = Field(None, ge=1, le=5)
    content_rating: Optional[int] = Field(None, ge=1, le=5)
    organization_rating: Optional[int] = Field(None, ge=1, le=5)
    venue_rating: Optional[int] = Field(None, ge=1, le=5)
    comments: Optional[str] = None
    suggestions: Optional[str] = None
    would_recommend: Optional[bool] = None
    would_attend_similar: Optional[bool] = None


class FeedbackRead(FeedbackBase):
    id: int
    user_id: int
    event_id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class FeedbackSummary(BaseModel):
    event_id: int
    event_title: str
    total_responses: int
    average_overall_rating: float
    average_content_rating: Optional[float]
    average_organization_rating: Optional[float]
    average_venue_rating: Optional[float]
    recommendation_percentage: Optional[float]
    
    class Config:
        from_attributes = True