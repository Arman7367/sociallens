import requests
from datetime import datetime, timedelta

GRAPH_URL = "https://graph.facebook.com/v19.0"


class InstagramService:
    def __init__(self, ig_user_id: str, access_token: str):
        self.ig_user_id = ig_user_id
        self.access_token = access_token

    def _get(self, endpoint: str, params: dict) -> dict:
        params["access_token"] = self.access_token
        r = requests.get(f"{GRAPH_URL}/{endpoint}", params=params)
        r.raise_for_status()
        return r.json()

    def get_account_info(self) -> dict:
        return self._get(self.ig_user_id, {
            "fields": "id,name,biography,followers_count,follows_count,media_count,profile_picture_url,website"
        })

    def get_account_insights(self, days: int = 30) -> dict:
        since = int((datetime.now() - timedelta(days=days)).timestamp())
        until = int(datetime.now().timestamp())
        data = self._get(f"{self.ig_user_id}/insights", {
            "metric": "reach,impressions,profile_views,follower_count,accounts_engaged",
            "period": "day",
            "since": since,
            "until": until,
        })
        result = {}
        for item in data.get("data", []):
            name = item["name"]
            values = item.get("values", [])
            result[name] = {
                "total": sum(v["value"] for v in values),
                "history": [{"date": v["end_time"][:10], "value": v["value"]} for v in values],
            }
        return result

    def get_media_list(self, limit: int = 20) -> list:
        data = self._get(f"{self.ig_user_id}/media", {
            "fields": "id,caption,media_type,timestamp,like_count,comments_count,permalink",
            "limit": limit,
        })
        return data.get("data", [])

    def get_media_insights(self, media_id: str, media_type: str = "IMAGE") -> dict:
        metrics = (
            "reach,impressions,saved,shares,plays,total_interactions"
            if media_type == "VIDEO"
            else "reach,impressions,saved,shares,total_interactions,profile_visits"
        )
        try:
            data = self._get(f"{media_id}/insights", {"metric": metrics})
            return {item["name"]: item["values"][0]["value"] for item in data.get("data", [])}
        except Exception:
            return {}

    def get_all_posts_with_insights(self, limit: int = 10) -> list:
        posts = self.get_media_list(limit=limit)
        enriched = []
        for post in posts:
            insights = self.get_media_insights(post["id"], post.get("media_type", "IMAGE"))
            enriched.append({**post, "insights": insights})
        return enriched

    def get_audience_demographics(self) -> dict:
        try:
            data = self._get(f"{self.ig_user_id}/insights", {
                "metric": "audience_city,audience_country,audience_gender_age",
                "period": "lifetime",
            })
            result = {}
            for item in data.get("data", []):
                result[item["name"]] = item.get("values", [{}])[-1].get("value", {})
            return result
        except Exception:
            return {}

    def get_full_analytics(self) -> dict:
        return {
            "platform": "instagram",
            "fetched_at": datetime.utcnow().isoformat(),
            "account": self.get_account_info(),
            "insights": self.get_account_insights(),
            "top_posts": self.get_all_posts_with_insights(limit=8),
            "audience": self.get_audience_demographics(),
        }
