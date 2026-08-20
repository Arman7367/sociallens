import os
import asyncio
import httpx
import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings
from app.db.database import connect_db, close_db
from app.api.routes import auth, analytics, ai_query, reports

logger = logging.getLogger("sociallens")

# ── Keep-Alive: self-ping every 5 min so Render free tier never sleeps ────────

SELF_URL = os.getenv("RENDER_EXTERNAL_URL", "")   # Render sets this automatically


async def _keep_alive_loop():
    """Ping our own /health endpoint every 4 minutes to prevent Render sleep."""
    await asyncio.sleep(30)          # Wait 30s after startup before first ping
    while True:
        if SELF_URL:
            try:
                async with httpx.AsyncClient(timeout=10) as client:
                    resp = await client.get(f"{SELF_URL}/health")
                    logger.info(f"[keep-alive] pinged /health → {resp.status_code}")
            except Exception as e:
                logger.warning(f"[keep-alive] ping failed: {e}")
        await asyncio.sleep(240)     # 4 minutes


# ── App Lifespan ──────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    # Start background keep-alive task
    task = asyncio.create_task(_keep_alive_loop())
    yield
    task.cancel()
    await close_db()


# ── FastAPI App ───────────────────────────────────────────────────────────────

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
