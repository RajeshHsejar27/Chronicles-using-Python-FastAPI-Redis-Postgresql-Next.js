from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.schemas.user import UserProfile, UserUpdate, User
from app.services.user import get_user_profile_with_count, update_user
from app.api.dependencies import get_current_active_user

router = APIRouter()


@router.get("/{username}", response_model=UserProfile)
async def get_user_profile(
    username: str,
    db: AsyncSession = Depends(get_session)
):
    profile = await get_user_profile_with_count(db, username)
    if not profile:
        raise HTTPException(status_code=404, detail="User not found")
    return profile


@router.put("/me", response_model=User)
async def update_my_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_session)
):
    updated_user = await update_user(db, current_user.id, user_update)
    if not updated_user:
        raise HTTPException(status_code=404, detail="User not found")
    return updated_user