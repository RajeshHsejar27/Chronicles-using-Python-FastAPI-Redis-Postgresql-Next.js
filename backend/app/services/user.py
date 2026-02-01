from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from sqlalchemy.orm import selectinload

from app.models.user import User
from app.models.chronicle import Chronicle
from app.schemas.user import UserCreate, UserUpdate
from app.services.auth import get_password_hash


async def create_user(db: AsyncSession, user: UserCreate) -> User:
    hashed_password = None
    if user.password:
        hashed_password = get_password_hash(user.password)
    
    db_user = User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
        bio=user.bio,
        location=user.location,
        google_id=user.google_id
    )
    
    db.add(db_user)
    await db.commit()
    await db.refresh(db_user)
    return db_user


async def get_user_by_username(db: AsyncSession, username: str) -> Optional[User]:
    stmt = select(User).where(User.username == username)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    stmt = select(User).where(User.email == email)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def get_user_by_google_id(db: AsyncSession, google_id: str) -> Optional[User]:
    stmt = select(User).where(User.google_id == google_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def get_user_profile_with_count(db: AsyncSession, username: str) -> Optional[dict]:
    # Get user with chronicle count
    stmt = select(
        User.username,
        User.bio,
        User.location,
        func.count(Chronicle.id).label("chronicle_count")
    ).outerjoin(
        Chronicle, User.id == Chronicle.author_id
    ).where(
        User.username == username
    ).group_by(User.id)
    
    result = await db.execute(stmt)
    row = result.one_or_none()
    
    if not row:
        return None
    
    return {
        "username": row.username,
        "bio": row.bio,
        "location": row.location,
        "chronicle_count": row.chronicle_count
    }


async def update_user(db: AsyncSession, user_id: int, user_update: UserUpdate) -> Optional[User]:
    stmt = select(User).where(User.id == user_id)
    result = await db.execute(stmt)
    db_user = result.scalar_one_or_none()
    
    if not db_user:
        return None
    
    for field, value in user_update.dict(exclude_unset=True).items():
        setattr(db_user, field, value)
    
    await db.commit()
    await db.refresh(db_user)
    return db_user