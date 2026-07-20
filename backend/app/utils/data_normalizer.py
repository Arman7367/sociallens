from typing import Any, Dict
from datetime import datetime


def normalize_instagram(raw: Dict[str, Any]) -> Dict[str, Any]:
    """Convert raw Instagram API data to unified schema."""
    account = raw.get("account", {})
    insights = raw.get("insights", {})
    posts = raw.get("top_posts", [])

    followers = account.get("followers_count", 0)
    total_interactions = sum(
        p.get("insights", {}).get("total_interactions", 0) for p in posts
    )
    engagement_rate = round((total_interactions / max(followers, 1)) * 100, 2)

    return {
        "platform": "instagram",
        "fetched_at": raw.get("fetched_at", datetime.utcnow().isoformat()),
        "kpis": {
            "followers": followers,
            "following": account.get("follows_count", 0),
            "reach_30d": insights.get("reach", {}).get("total", 0),
            "impressions_30d": insights.get("impressions", {}).get("total", 0),
            "profile_views_30d": insights.get("profile_views", {}).get("total", 0),
            "total_posts": account.get("media_count", 0),
            "engagement_rate": engagement_rate,
        },
        "follower_growth": insights.get("follower_count", {}).get("history", []),
        "top_posts": [
            {
                "id": p.get("id"),
                "caption": (p.get("caption") or "")[:120],
                "media_type": p.get("media_type", "IMAGE"),
                "timestamp": p.get("timestamp", ""),
                "like_count": p.get("like_count", 0),
                "comments_count": p.get("comments_count", 0),
                "reach": p.get("insights", {}).get("reach", 0),
                "impressions": p.get("insights", {}).get("impressions", 0),
                "saved": p.get("insights", {}).get("saved", 0),
                "permalink": p.get("permalink", ""),
            }
            for p in posts
        ],
        "audience": raw.get("audience", {}),
    }


def normalize_youtube(raw: Dict[str, Any]) -> Dict[str, Any]:
    """Convert raw YouTube API data to unified schema."""
    stats = raw.get("statistics", {})
    videos = raw.get("top_videos", [])

    subscribers = int(stats.get("subscriberCount", 0))
    total_views = int(stats.get("viewCount", 0))
    total_videos = int(stats.get("videoCount", 0))

    total_likes = sum(int(v.get("likeCount", 0)) for v in videos)
    total_vid_views = sum(int(v.get("viewCount", 0)) for v in videos)
    engagement_rate = round((total_likes / max(total_vid_views, 1)) * 100, 2)

    return {
        "platform": "youtube",
        "fetched_at": raw.get("fetched_at", datetime.utcnow().isoformat()),
        "kpis": {
            "followers": subscribers,
            "total_views": total_views,
            "total_posts": total_videos,
            "reach_30d": raw.get("analytics", {}).get("views_30d", 0),
            "impressions_30d": raw.get("analytics", {}).get("impressions_30d", 0),
            "watch_time_minutes": raw.get("analytics", {}).get("watch_time_minutes", 0),
            "engagement_rate": engagement_rate,
        },
        "follower_growth": raw.get("subscriber_growth", []),
        "top_posts": [
            {
                "id": v.get("id"),
                "caption": v.get("title", ""),
                "media_type": "VIDEO",
                "timestamp": v.get("publishedAt", ""),
                "like_count": int(v.get("likeCount", 0)),
                "comments_count": int(v.get("commentCount", 0)),
                "reach": int(v.get("viewCount", 0)),
                "impressions": 0,
                "saved": 0,
                "permalink": f"https://youtube.com/watch?v={v.get('id')}",
            }
            for v in videos
        ],
        "audience": raw.get("demographics", {}),
    }


def build_comparison_summary(platforms: list) -> Dict[str, Any]:
    """Build cross-platform comparison data for the dashboard."""
    result = {}
    for p in platforms:
        name = p.get("platform")
        kpis = p.get("kpis", {})
        result[name] = {
            "followers": kpis.get("followers", 0),
            "engagement_rate": kpis.get("engagement_rate", 0),
            "reach_30d": kpis.get("reach_30d", 0),
            "total_posts": kpis.get("total_posts", 0),
        }
    return result
