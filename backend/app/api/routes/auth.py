from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
import uuid

from app.models.schemas import UserCreate, UserLogin, Token, UserOut
from app.utils.jwt_handler import hash_password, verify_password, create_access_token, get_current_user
from app.utils.oauth import (
    get_instagram_oauth_url, instagram_exchange_code, get_instagram_account_id,
    get_youtube_oauth_url, youtube_exchange_code,
)
from app.db.database import users_col, tokens_col, is_db_connected
import requests
from app.config import settings

router = APIRouter(prefix="/api/auth", tags=["auth"])
GRAPH_URL = "https://graph.facebook.com/v19.0"
YT_API = "https://www.googleapis.com/youtube/v3"

# ── In-memory demo store (used when MongoDB is unavailable) ───────────────────
_demo_users: dict = {}

# Pre-seed a demo user so you can log in immediately
_DEMO_EMAIL = "demo@sociallens.io"
_DEMO_PASSWORD = "demo1234"
_DEMO_ID = "demo-user-001"
_demo_users[_DEMO_EMAIL] = {
    "_id": _DEMO_ID,
    "name": "Demo User",
    "email": _DEMO_EMAIL,
    "password": hash_password(_DEMO_PASSWORD),
    "connected_platforms": [],
    "created_at": datetime.utcnow(),
}


def _db_ok() -> bool:
    """Returns True when the MongoDB connection is live."""
    return is_db_connected()


# ── Register / Login ──────────────────────────────────────────────────────────

@router.post("/register", response_model=Token)
async def register(body: UserCreate):
    if _db_ok():
        existing = await users_col().find_one({"email": body.email})
        if existing:
            raise HTTPException(400, "Email already registered")

        user_id = str(uuid.uuid4())
        user = {
            "_id": user_id,
            "name": body.name,
            "email": body.email,
            "password": hash_password(body.password),
            "connected_platforms": [],
            "created_at": datetime.utcnow(),
        }
        await users_col().insert_one(user)
    else:
        # Demo mode: store in memory
        if body.email in _demo_users:
            raise HTTPException(400, "Email already registered")
        user_id = str(uuid.uuid4())
        _demo_users[body.email] = {
            "_id": user_id,
            "name": body.name,
            "email": body.email,
            "password": hash_password(body.password),
            "connected_platforms": [],
            "created_at": datetime.utcnow(),
        }

    token = create_access_token({"sub": user_id})
    return Token(
        access_token=token,
        user=UserOut(id=user_id, name=body.name, email=body.email),
    )


@router.post("/login", response_model=Token)
async def login(body: UserLogin):
    if _db_ok():
        user = await users_col().find_one({"email": body.email})
    else:
        # Demo mode: look up from in-memory store
        user = _demo_users.get(body.email)

    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(401, "Invalid credentials")

    token = create_access_token({"sub": user["_id"]})
    return Token(
        access_token=token,
        user=UserOut(
            id=user["_id"],
            name=user["name"],
            email=user["email"],
            connected_platforms=user.get("connected_platforms", []),
        ),
    )


@router.get("/me", response_model=UserOut)
async def me(current_user=Depends(get_current_user)):
    return UserOut(
        id=current_user["_id"],
        name=current_user["name"],
        email=current_user["email"],
        connected_platforms=current_user.get("connected_platforms", []),
    )


# ── Instagram OAuth ───────────────────────────────────────────────────────────

@router.get("/instagram/url")
async def instagram_oauth_url():
    return {"url": get_instagram_oauth_url()}


@router.post("/instagram/callback")
async def instagram_callback(code: str, current_user=Depends(get_current_user)):
    try:
        access_token = instagram_exchange_code(code)
        ig_id, page_token, username = get_instagram_account_id(access_token)

        await tokens_col().update_one(
            {"user_id": current_user["_id"], "platform": "instagram"},
            {"$set": {
                "user_id": current_user["_id"],
                "platform": "instagram",
                "access_token": page_token,
                "platform_user_id": ig_id,
                "platform_username": username,
                "updated_at": datetime.utcnow(),
            }},
            upsert=True,
        )
        await users_col().update_one(
            {"_id": current_user["_id"]},
            {"$addToSet": {"connected_platforms": "instagram"}},
        )
        return {"success": True, "username": username}
    except Exception as e:
        raise HTTPException(400, f"Instagram connection failed: {str(e)}")


# ── YouTube OAuth ─────────────────────────────────────────────────────────────

@router.get("/youtube/url")
async def youtube_oauth_url():
    return {"url": get_youtube_oauth_url()}


@router.post("/youtube/callback")
async def youtube_callback(code: str, current_user=Depends(get_current_user)):
    try:
        tokens = youtube_exchange_code(code)
        headers = {"Authorization": f"Bearer {tokens['access_token']}"}
        channel = requests.get(
            f"{YT_API}/channels", params={"part": "snippet", "mine": "true"}, headers=headers
        ).json()
        item = channel["items"][0]
        channel_id = item["id"]
        channel_title = item["snippet"]["title"]

        await tokens_col().update_one(
            {"user_id": current_user["_id"], "platform": "youtube"},
            {"$set": {
                "user_id": current_user["_id"],
                "platform": "youtube",
                "access_token": tokens["access_token"],
                "refresh_token": tokens.get("refresh_token"),
                "platform_user_id": channel_id,
                "platform_username": channel_title,
                "updated_at": datetime.utcnow(),
            }},
            upsert=True,
        )
        await users_col().update_one(
            {"_id": current_user["_id"]},
            {"$addToSet": {"connected_platforms": "youtube"}},
        )
        return {"success": True, "channel": channel_title}
    except Exception as e:
        raise HTTPException(400, f"YouTube connection failed: {str(e)}")


@router.delete("/disconnect/{platform}")
async def disconnect_platform(platform: str, current_user=Depends(get_current_user)):
    await tokens_col().delete_one({"user_id": current_user["_id"], "platform": platform})
    await users_col().update_one(
        {"_id": current_user["_id"]},
        {"$pull": {"connected_platforms": platform}},
    )
    return {"success": True}
