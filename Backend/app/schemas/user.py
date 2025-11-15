from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class UserUpdate(BaseModel):
    firstName: Optional[str] = Field(None, min_length=2, max_length=100)
    lastName: Optional[str] = Field(None, min_length=2, max_length=100)
    phone: Optional[str] = Field(None, pattern=r'^\+?[1-9]\d{1,14}$')

class ChangePassword(BaseModel):
    currentPassword: str
    newPassword: str = Field(..., min_length=8)

class UserResponse(BaseModel):
    id: int
    email: str
    firstName: Optional[str]
    lastName: Optional[str]
    phone: Optional[str]

    class Config:
        from_attributes = True