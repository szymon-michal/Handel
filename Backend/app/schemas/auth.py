from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8)
    firstName: str = Field(..., min_length=2, max_length=100)
    lastName: str = Field(..., min_length=2, max_length=100)
    phone: Optional[str] = Field(None, pattern=r'^\+?[1-9]\d{1,14}$')

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class RefreshToken(BaseModel):
    refreshToken: str

class Token(BaseModel):
    accessToken: str
    refreshToken: str
    user: "UserResponse"

class TokenResponse(BaseModel):
    accessToken: str

class UserResponse(BaseModel):
    id: int
    email: str
    firstName: Optional[str]
    lastName: Optional[str]
    phone: Optional[str]
    role: str
    authType: Optional[str]
    createdAt: datetime

    class Config:
        from_attributes = True

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    firstName: str
    lastName: str
    phone: Optional[str] = None
    role: str = "CUSTOMER"
    authType: str = "LOCAL"