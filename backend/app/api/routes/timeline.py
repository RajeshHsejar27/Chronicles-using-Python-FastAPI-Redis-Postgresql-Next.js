from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_
from sqlalchemy.orm import selectinload
from collections import defaultdict
import random

from app.core.database import get_session
from app.core.redis import get_redis
from app.models.chronicle import Chronicle
from app.models.user import User
from app.schemas.chronicle import ChronicleTimelineItem
from app.services.user import get_user_by_username

router = APIRouter()


@router.get("/global")
async def get_global_timeline(db: AsyncSession = Depends(get_session)):
    """Get global timeline with one random chronicle per month"""
    
    # Get all public chronicles grouped by year/month
    stmt = select(Chronicle).options(selectinload(Chronicle.author_rel)).where(
        Chronicle.is_public == True
    ).order_by(Chronicle.year.desc(), Chronicle.month.desc())
    
    result = await db.execute(stmt)
    all_chronicles = result.scalars().all()
    
    # Group by year/month
    timeline_groups = defaultdict(lambda: defaultdict(list))
    for chronicle in all_chronicles:
        timeline_groups[chronicle.year][chronicle.month].append(chronicle)
    
    # Select one random chronicle per month
    timeline_data = []
    for year in sorted(timeline_groups.keys(), reverse=True):
        months_data = []
        for month in sorted(timeline_groups[year].keys(), reverse=True):
            month_chronicles = timeline_groups[year][month]
            
            # Try to get from Redis first for consistency
            redis = await get_redis()
            month_key = f"chronicles:{year}:{month}"
            cached_ids = await redis.smembers(month_key)
            
            if cached_ids:
                # Select random from cached IDs
                selected_id = random.choice(list(cached_ids))
                selected_chronicle = next(
                    (c for c in month_chronicles if str(c.id) == selected_id),
                    random.choice(month_chronicles)
                )
            else:
                # Fallback to random selection and cache for next time
                selected_chronicle = random.choice(month_chronicles)
                for chronicle in month_chronicles:
                    await redis.sadd(month_key, str(chronicle.id))
            
            months_data.append({
                "month": month,
                "chronicle": ChronicleTimelineItem(
                    id=selected_chronicle.id,
                    title=selected_chronicle.title,
                    author=selected_chronicle.author_rel.username,
                    year=selected_chronicle.year,
                    month=selected_chronicle.month,
                    is_public=selected_chronicle.is_public,
                    created_at=selected_chronicle.created_at
                )
            })
        
        if months_data:
            timeline_data.append({
                "year": year,
                "months": months_data
            })
    
    return timeline_data


@router.get("/user/{username}")
async def get_user_timeline(
    username: str,
    db: AsyncSession = Depends(get_session)
):
    """Get user's full timeline"""
    
    user = await get_user_by_username(db, username)
    if not user:
        return []
    
    # Get all user's chronicles (public for others, all for owner)
    stmt = select(Chronicle).where(Chronicle.author_id == user.id)
    stmt = stmt.order_by(Chronicle.year.desc(), Chronicle.month.desc(), Chronicle.created_at.desc())
    
    result = await db.execute(stmt)
    chronicles = result.scalars().all()
    
    # Group by year/month
    timeline_groups = defaultdict(lambda: defaultdict(list))
    for chronicle in chronicles:
        timeline_groups[chronicle.year][chronicle.month].append(chronicle)
    
    # Format response
    timeline_data = []
    for year in sorted(timeline_groups.keys(), reverse=True):
        months_data = []
        for month in sorted(timeline_groups[year].keys(), reverse=True):
            month_chronicles = timeline_groups[year][month]
            chronicles_data = [
                ChronicleTimelineItem(
                    id=chronicle.id,
                    title=chronicle.title,
                    author=username,
                    year=chronicle.year,
                    month=chronicle.month,
                    is_public=chronicle.is_public,
                    created_at=chronicle.created_at
                )
                for chronicle in month_chronicles
            ]
            
            months_data.append({
                "month": month,
                "chronicles": chronicles_data
            })
        
        if months_data:
            timeline_data.append({
                "year": year,
                "months": months_data
            })
    
    return timeline_data