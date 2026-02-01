from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.api.routes import auth, users, chronicles, timeline
from app.core.database import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_db()
    yield
    # Shutdown
    pass


app = FastAPI(
    title="The Great Chronicles API",
    description="API for chronicle-first technical writing platform",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(users.router, prefix="/api/users", tags=["users"])
app.include_router(chronicles.router, prefix="/api/chronicles", tags=["chronicles"])
app.include_router(timeline.router, prefix="/api/timeline", tags=["timeline"])


@app.get("/")
async def root():
    return {"message": "The Great Chronicles API"}


@app.get("/health")
async def health_check():
    return {"status": "healthy"}