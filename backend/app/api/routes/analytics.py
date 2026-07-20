from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime, timedelta

from app.utils.jwt_handler import get_current_user
from app.db.database import tokens_col, analytics_col
from app.services.instagram_service import InstagramService
from app.services.youtube_service import YouTubeService
from app.utils.data_normalizer import normalize_instagram, normalize_youtube, build_comparison_summary

router = APIRouter(prefix="/api/analytics", tags=["analytics"])
CACHE_TTL_HOURS = 6


async def get_cached_or_fetch(user_id: str, platform: str, fetch_fn):
    """Return cached data if fresh, else fetch and cache."""
    cached = await analytics_col().find_one({"user_id": user_id, "platform": platform})
    if cached:
        age = datetime.utcnow() - cached["cached_at"]
        if age < timedelta(hours=CACHE_TTL_HOURS):
            return cached["data"]

    data = fetch_fn()
    await analytics_col().update_one(
        {"user_id": user_id, "platform": platform},
        {"$set": {"user_id": user_id, "platform": platform, "data": data, "cached_at": datetime.utcnow()}},
        upsert=True,
    )
    return data


@router.get("/instagram")
async def get_instagram(current_user=Depends(get_current_user)):
    token_doc = await tokens_col().find_one({"user_id": current_user["_id"], "platform": "instagram"})
    if not token_doc:
        raise HTTPException(404, "Instagram not connected")

    service = InstagramService(token_doc["platform_user_id"], token_doc["access_token"])
    raw = await get_cached_or_fetch(current_user["_id"], "instagram", service.get_full_analytics)
    return normalize_instagram(raw)


@router.get("/youtube")
async def get_youtube(current_user=Depends(get_current_user)):
    token_doc = await tokens_col().find_one({"user_id": current_user["_id"], "platform": "youtube"})
    if not token_doc:
        raise HTTPException(404, "YouTube not connected")

    service = YouTubeService(token_doc["access_token"])
    raw = await get_cached_or_fetch(current_user["_id"], "youtube", service.get_full_analytics)
    return normalize_youtube(raw)


@router.get("/overview")
async def get_overview(current_user=Depends(get_current_user)):
    """Return all connected platforms in one call for the dashboard."""
    platforms = []
    for platform in ["instagram", "youtube"]:
        token_doc = await tokens_col().find_one({"user_id": current_user["_id"], "platform": platform})
        if not token_doc:
            continue
        cached = await analytics_col().find_one({"user_id": current_user["_id"], "platform": platform})
        if cached:
            platforms.append(cached["data"])

    return {
        "platforms": platforms,
        "comparison": build_comparison_summary(platforms),
        "connected": [p.get("platform") for p in platforms],
    }


@router.post("/refresh/{platform}")
async def force_refresh(platform: str, current_user=Depends(get_current_user)):
    """Force re-fetch from API, bypassing cache."""
    await analytics_col().delete_one({"user_id": current_user["_id"], "platform": platform})
    return {"success": True, "message": f"{platform} cache cleared — next fetch will be live"}
