from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


# ── User ─────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    name: str
    email: str
    connected_platforms: List[str] = []

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ── Platform tokens (stored in DB) ───────────────────────────────────────────

class PlatformToken(BaseModel):
    user_id: str
    platform: str                   # "instagram" | "youtube"
    access_token: str
    refresh_token: Optional[str] = None
    platform_user_id: str           # ig_user_id or yt_channel_id
    platform_username: str
    expires_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)


# ── Analytics ────────────────────────────────────────────────────────────────

class KPI(BaseModel):
    followers: int = 0
    reach_30d: int = 0
    impressions_30d: int = 0
    engagement_rate: float = 0.0
    total_posts: int = 0

class GrowthPoint(BaseModel):
    date: str
    value: int

class PostInsight(BaseModel):
    id: str
    caption: Optional[str] = None
    media_type: str = "IMAGE"
    timestamp: str
    like_count: int = 0
    comments_count: int = 0
    reach: int = 0
    impressions: int = 0
    saved: int = 0
    permalink: Optional[str] = None

class PlatformAnalytics(BaseModel):
    platform: str
    fetched_at: datetime
    kpis: KPI
    follower_growth: List[GrowthPoint] = []
    top_posts: List[PostInsight] = []
    audience: Dict[str, Any] = {}

class AnalyticsCache(BaseModel):
    user_id: str
    platform: str
    data: Dict[str, Any]
    cached_at: datetime = Field(default_factory=datetime.utcnow)


# ── AI Chat ───────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    role: str       # "user" | "model"
    content: str

class ChatRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []

class ChatResponse(BaseModel):
    reply: str
    suggested_questions: List[str] = []


# ── AI Evaluator ─────────────────────────────────────────────────────────────

class EvaluateRequest(BaseModel):
    message: str
    history: List[ChatMessage] = []

class EvaluateResponse(BaseModel):
    reply: str
    suggested_questions: List[str] = []
