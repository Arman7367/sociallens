from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.db.database import connect_db, close_db
from app.api.routes import auth, analytics, ai_query, reports


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    yield
    await close_db()


app = FastAPI(
    title="SocialLens API",
    description="Multi-platform social media analytics with AI insights",
    version="1.0.0",
    lifespan=lifespan,
)

ALLOWED_ORIGINS = [
    settings.FRONTEND_URL,
    "http://localhost:3000",
    "https://sociallens-app.vercel.app",
    "https://sociallens-navy.vercel.app",
]

# Also allow any Vercel preview deployments
import re
_vercel_preview = re.compile(r"https://sociallens-.*\.vercel\.app")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https://sociallens-.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(analytics.router)
app.include_router(ai_query.router)
app.include_router(reports.router)


@app.get("/")
async def root():
    return {"status": "SocialLens API is running", "docs": "/docs"}


@app.get("/health")
async def health():
    return {"status": "ok"}
