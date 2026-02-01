from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ChronicleBase(BaseModel):
    title: str
    content: str
    year: int
    month: int
    is_public: bool = True


class ChronicleCreate(ChronicleBase):
    pass


class ChronicleUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    is_public: Optional[bool] = None


class Chronicle(ChronicleBase):
    id: int
    author: str
    created_at: datetime

    class Config:
        from_attributes = True


class ChronicleTimelineItem(BaseModel):
    id: int
    title: str
    author: str
    year: int
    month: int
    is_public: bool
    created_at: datetime

    class Config:
        from_attributes = True