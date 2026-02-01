from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from .config import get_settings

settings = get_settings()

# Convert postgresql:// to postgresql+asyncpg:// for async support
async_database_url = settings.database_url.replace("postgresql://", "postgresql+asyncpg://")

async_engine = create_async_engine(async_database_url, echo=True)
async_session_maker = sessionmaker(async_engine, class_=AsyncSession, expire_on_commit=False)

Base = declarative_base()


async def get_session() -> AsyncSession:
    async with async_session_maker() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    async with async_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

# from sqlalchemy.ext.declarative import declarative_base
# from sqlalchemy.orm import sessionmaker
# from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
# from .config import get_settings

# settings = get_settings()

# # Ensure async driver is used
# if settings.database_url.startswith("postgresql://"):
#     async_database_url = settings.database_url.replace("postgresql://", "postgresql+asyncpg://", 1)
# else:
#     async_database_url = settings.database_url

# # Create async engine
# async_engine = create_async_engine(
#     async_database_url,
#     echo=settings.debug,  # toggle based on config
#     future=True           # use SQLAlchemy 2.0 style
# )

# # Session factory
# async_session_maker = sessionmaker(
#     bind=async_engine,
#     class_=AsyncSession,
#     expire_on_commit=False
# )

# # Declarative base for models
# Base = declarative_base()

# # Dependency for FastAPI
# async def get_session() -> AsyncSession:
#     async with async_session_maker() as session:
#         yield session

# # Initialize DB (create tables)
# async def init_db():
#     async with async_engine.begin() as conn:
#         await conn.run_sync(Base.metadata.create_all)
