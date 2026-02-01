from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserBase(BaseModel):
    username: str
    email: EmailStr
    bio: Optional[str] = None
    location: Optional[str] = None


class UserCreate(UserBase):
    password: Optional[str] = None
    google_id: Optional[str] = None


class UserUpdate(BaseModel):
    bio: Optional[str] = None
    location: Optional[str] = None


class User(UserBase):
    id: int
    is_active: bool
    created_at: datetime
    chronicle_count: int = 0

    class Config:
        from_attributes = True


class UserProfile(BaseModel):
    username: str
    bio: Optional[str] = None
    location: Optional[str] = None
    chronicle_count: int

    class Config:
        from_attributes = True