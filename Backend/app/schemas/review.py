from pydantic import BaseModel, Field
from typing import List
from datetime import datetime

class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    content: str

class ReviewUserResponse(BaseModel):
    id: int
    firstName: str
    lastName: str

    class Config:
        from_attributes = True

class ReviewResponse(BaseModel):
    id: int
    user: ReviewUserResponse
    rating: int
    content: str
    createdAt: datetime
    isVerifiedPurchase: bool

    class Config:
        from_attributes = True

class ReviewListPaginated(BaseModel):
    page: int
    size: int
    totalItems: int
    totalPages: int
    items: List[ReviewResponse]