from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_session
from app.schemas.chronicle import Chronicle, ChronicleCreate, ChronicleUpdate
from app.services.chronicle import (
    create_chronicle,
    get_chronicle,
    update_chronicle,
    delete_chronicle
)
from app.api.dependencies import get_current_active_user
from app.models.user import User

router = APIRouter()


@router.post("/", response_model=Chronicle)
async def create_new_chronicle(
    chronicle: ChronicleCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_session)
):
    try:
        db_chronicle = await create_chronicle(db, chronicle, current_user.id)
        return Chronicle(
            id=db_chronicle.id,
            title=db_chronicle.title,
            content=db_chronicle.content,
            year=db_chronicle.year,
            month=db_chronicle.month,
            is_public=db_chronicle.is_public,
            author=db_chronicle.author_rel.username,
            created_at=db_chronicle.created_at
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{chronicle_id}", response_model=Chronicle)
async def get_chronicle_by_id(
    chronicle_id: int,
    db: AsyncSession = Depends(get_session)
):
    chronicle = await get_chronicle(db, chronicle_id)
    if not chronicle:
        raise HTTPException(status_code=404, detail="Chronicle not found")
    
    return Chronicle(
        id=chronicle.id,
        title=chronicle.title,
        content=chronicle.content,
        year=chronicle.year,
        month=chronicle.month,
        is_public=chronicle.is_public,
        author=chronicle.author_rel.username,
        created_at=chronicle.created_at
    )


@router.put("/{chronicle_id}", response_model=Chronicle)
async def update_chronicle_by_id(
    chronicle_id: int,
    chronicle_update: ChronicleUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_session)
):
    chronicle = await update_chronicle(db, chronicle_id, chronicle_update, current_user.id)
    if not chronicle:
        raise HTTPException(status_code=404, detail="Chronicle not found or not owned by user")
    
    return Chronicle(
        id=chronicle.id,
        title=chronicle.title,
        content=chronicle.content,
        year=chronicle.year,
        month=chronicle.month,
        is_public=chronicle.is_public,
        author=chronicle.author_rel.username,
        created_at=chronicle.created_at
    )


@router.delete("/{chronicle_id}")
async def delete_chronicle_by_id(
    chronicle_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_session)
):
    success = await delete_chronicle(db, chronicle_id, current_user.id)
    if not success:
        raise HTTPException(status_code=404, detail="Chronicle not found or not owned by user")
    
    return {"message": "Chronicle deleted successfully"}