import requests
from datetime import datetime, timedelta
from app.config import settings

YT_API = "https://www.googleapis.com/youtube/v3"
YT_ANALYTICS = "https://youtubeanalytics.googleapis.com/v2"


class YouTubeService:
    def __init__(self, access_token: str, api_key: str = None):
        self.access_token = access_token
        self.api_key = api_key or settings.YOUTUBE_API_KEY
        self.headers = {"Authorization": f"Bearer {access_token}"}

    def _get(self, base: str, endpoint: str, params: dict) -> dict:
        r = requests.get(f"{base}/{endpoint}", params=params, headers=self.headers)
        r.raise_for_status()
        return r.json()

    def get_channel_info(self) -> dict:
        data = self._get(YT_API, "channels", {
            "part": "snippet,statistics,brandingSettings",
            "mine": "true",
        })
        if not data.get("items"):
            return {}
        item = data["items"][0]
        snippet = item.get("snippet", {})
        stats = item.get("statistics", {})
        return {
            "id": item["id"],
            "title": snippet.get("title"),
            "description": snippet.get("description", "")[:200],
            "thumbnail": snippet.get("thumbnails", {}).get("default", {}).get("url"),
            "statistics": {
                "subscriberCount": int(stats.get("subscriberCount", 0)),
                "viewCount": int(stats.get("viewCount", 0)),
                "videoCount": int(stats.get("videoCount", 0)),
            },
        }

    def get_top_videos(self, limit: int = 10) -> list:
        # Get uploads playlist
        channel = self._get(YT_API, "channels", {
            "part": "contentDetails",
            "mine": "true",
        })
        if not channel.get("items"):
            return []
        uploads_id = channel["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]

        # Get video IDs
        playlist = self._get(YT_API, "playlistItems", {
            "part": "contentDetails",
            "playlistId": uploads_id,
            "maxResults": limit,
        })
        video_ids = [i["contentDetails"]["videoId"] for i in playlist.get("items", [])]
        if not video_ids:
            return []

        # Get stats per video
        stats = self._get(YT_API, "videos", {
            "part": "snippet,statistics",
            "id": ",".join(video_ids),
        })
        result = []
        for v in stats.get("items", []):
            s = v.get("statistics", {})
            sn = v.get("snippet", {})
            result.append({
                "id": v["id"],
                "title": sn.get("title", ""),
                "publishedAt": sn.get("publishedAt", ""),
                "thumbnail": sn.get("thumbnails", {}).get("medium", {}).get("url", ""),
                "viewCount": int(s.get("viewCount", 0)),
                "likeCount": int(s.get("likeCount", 0)),
                "commentCount": int(s.get("commentCount", 0)),
            })
        return result

    def get_analytics(self, days: int = 30) -> dict:
        end = datetime.now().strftime("%Y-%m-%d")
        start = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
        try:
            data = self._get(YT_ANALYTICS, "reports", {
                "ids": "channel==MINE",
                "startDate": start,
                "endDate": end,
                "metrics": "views,estimatedMinutesWatched,impressions,subscribersGained,subscribersLost",
                "dimensions": "day",
                "sort": "day",
            })
            rows = data.get("rows", [])
            views_30d = sum(r[1] for r in rows) if rows else 0
            watch_time = sum(r[2] for r in rows) if rows else 0
            impressions = sum(r[3] for r in rows) if rows else 0
            sub_growth = [{"date": r[0], "value": r[4] - r[5]} for r in rows] if rows else []
            return {
                "views_30d": views_30d,
                "watch_time_minutes": watch_time,
                "impressions_30d": impressions,
                "subscriber_growth": sub_growth,
            }
        except Exception:
            return {"views_30d": 0, "watch_time_minutes": 0, "impressions_30d": 0, "subscriber_growth": []}

    def get_full_analytics(self) -> dict:
        channel = self.get_channel_info()
        analytics = self.get_analytics()
        return {
            "platform": "youtube",
            "fetched_at": datetime.utcnow().isoformat(),
            "statistics": channel.get("statistics", {}),
            "channel": channel,
            "analytics": analytics,
            "subscriber_growth": analytics.get("subscriber_growth", []),
            "top_videos": self.get_top_videos(limit=8),
        }
