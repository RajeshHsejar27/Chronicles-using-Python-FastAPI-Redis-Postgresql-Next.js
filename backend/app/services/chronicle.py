from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from app.models.chronicle import Chronicle
from app.models.user import User
from app.schemas.chronicle import ChronicleCreate, ChronicleUpdate
from app.core.redis import get_redis
import json


async def create_chronicle(
    db: AsyncSession, chronicle: ChronicleCreate, author_id: int
) -> Chronicle:
    # Check chronicle limit per month
    stmt = select(func.count()).where(
        and_(
            Chronicle.author_id == author_id,
            Chronicle.year == chronicle.year,
            Chronicle.month == chronicle.month
        )
    )
    result = await db.execute(stmt)
    count = result.scalar()
    
    if count >= 3:
        raise ValueError("Maximum 3 chronicles per month allowed")

    db_chronicle = Chronicle(
        title=chronicle.title,
        content=chronicle.content,
        year=chronicle.year,
        month=chronicle.month,
        is_public=chronicle.is_public,
        author_id=author_id
    )
    
    db.add(db_chronicle)
    await db.commit()
    await db.refresh(db_chronicle)
    
    # Load author relationship
    stmt = select(Chronicle).options(selectinload(Chronicle.author_rel)).where(Chronicle.id == db_chronicle.id)
    result = await db.execute(stmt)
    chronicle_with_author = result.scalar_one()
    
    # Update Redis counters if public
    if chronicle.is_public:
        redis = await get_redis()
        month_key = f"chronicles:{chronicle.year}:{chronicle.month}"
        await redis.sadd(month_key, str(db_chronicle.id))
    
    return chronicle_with_author


async def get_chronicle(db: AsyncSession, chronicle_id: int) -> Optional[Chronicle]:
    stmt = select(Chronicle).options(selectinload(Chronicle.author_rel)).where(Chronicle.id == chronicle_id)
    result = await db.execute(stmt)
    return result.scalar_one_or_none()


async def get_chronicles_by_author(
    db: AsyncSession, author_id: int, include_private: bool = False
) -> List[Chronicle]:
    stmt = select(Chronicle).where(Chronicle.author_id == author_id)
    
    if not include_private:
        stmt = stmt.where(Chronicle.is_public == True)
    
    stmt = stmt.order_by(Chronicle.year.desc(), Chronicle.month.desc(), Chronicle.created_at.desc())
    result = await db.execute(stmt)
    return result.scalars().all()


async def update_chronicle(
    db: AsyncSession, chronicle_id: int, chronicle_update: ChronicleUpdate, author_id: int
) -> Optional[Chronicle]:
    stmt = select(Chronicle).where(and_(Chronicle.id == chronicle_id, Chronicle.author_id == author_id))
    result = await db.execute(stmt)
    db_chronicle = result.scalar_one_or_none()
    
    if not db_chronicle:
        return None
    
    for field, value in chronicle_update.dict(exclude_unset=True).items():
        setattr(db_chronicle, field, value)
    
    await db.commit()
    await db.refresh(db_chronicle)
    return db_chronicle


async def delete_chronicle(db: AsyncSession, chronicle_id: int, author_id: int) -> bool:
    stmt = select(Chronicle).where(and_(Chronicle.id == chronicle_id, Chronicle.author_id == author_id))
    result = await db.execute(stmt)
    db_chronicle = result.scalar_one_or_none()
    
    if not db_chronicle:
        return False
    
    await db.delete(db_chronicle)
    await db.commit()
    
    # Remove from Redis
    redis = await get_redis()
    month_key = f"chronicles:{db_chronicle.year}:{db_chronicle.month}"
    await redis.srem(month_key, str(chronicle_id))
    
    return True