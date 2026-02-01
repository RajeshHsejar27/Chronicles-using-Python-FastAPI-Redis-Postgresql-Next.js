from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.services.user import get_user_by_username


from app.core.database import get_session
from app.core.config import get_settings
from app.schemas.auth import GoogleAuth, Token
from app.schemas.user import UserCreate
from app.services.auth import create_access_token, verify_google_token
from app.services.user import get_user_by_google_id, get_user_by_email, create_user

router = APIRouter()
settings = get_settings()


@router.post("/google", response_model=Token)
async def google_auth(
    auth_data: GoogleAuth,
    db: AsyncSession = Depends(get_session)
):
    # Verify Google token
    google_user = verify_google_token(auth_data.google_token)
    if not google_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google token"
        )
    
    google_id = google_user["sub"]
    email = google_user["email"]
    
    # Check if user exists
    user = await get_user_by_google_id(db, google_id)
    
    if not user:
        # Check if email is already used
        existing_user = await get_user_by_email(db, email)
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered with different method"
            )
        
        # Create new user
        username = auth_data.name.replace(" ", "").lower()
        
        # Ensure username is unique
        counter = 1
        original_username = username
        while await get_user_by_username(db, username):
            username = f"{original_username}{counter}"
            counter += 1
        
        user_create = UserCreate(
            username=username,
            email=email,
            google_id=google_id
        )
        user = await create_user(db, user_create)
    
    # Create JWT token
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        username=user.username
    )