import requests
from app.config import settings

GRAPH_URL = "https://graph.facebook.com/v19.0"
YT_TOKEN_URL = "https://oauth2.googleapis.com/token"


# ── Instagram / Meta ─────────────────────────────────────────────────────────

def get_instagram_oauth_url() -> str:
    params = {
        "client_id": settings.FACEBOOK_APP_ID,
        "redirect_uri": settings.INSTAGRAM_OAUTH_REDIRECT_URI,
        "scope": "instagram_basic,instagram_manage_insights,pages_show_list,pages_read_engagement",
        "response_type": "code",
    }
    qs = "&".join(f"{k}={v}" for k, v in params.items())
    return f"https://www.facebook.com/dialog/oauth?{qs}"


def instagram_exchange_code(code: str) -> str:
    """Exchange auth code → short-lived token → long-lived token."""
    short = requests.get(f"{GRAPH_URL}/oauth/access_token", params={
        "client_id": settings.FACEBOOK_APP_ID,
        "client_secret": settings.FACEBOOK_APP_SECRET,
        "redirect_uri": settings.INSTAGRAM_OAUTH_REDIRECT_URI,
        "code": code,
    }).json()
    short_token = short.get("access_token")

    long = requests.get(f"{GRAPH_URL}/oauth/access_token", params={
        "grant_type": "fb_exchange_token",
        "client_id": settings.FACEBOOK_APP_ID,
        "client_secret": settings.FACEBOOK_APP_SECRET,
        "fb_exchange_token": short_token,
    }).json()
    return long.get("access_token")


def get_instagram_account_id(access_token: str) -> tuple[str, str, str]:
    """Returns (ig_user_id, page_token, username)."""
    pages = requests.get(f"{GRAPH_URL}/me/accounts", params={"access_token": access_token}).json()
    page = pages["data"][0]
    page_id = page["id"]
    page_token = page["access_token"]

    ig = requests.get(f"{GRAPH_URL}/{page_id}", params={
        "fields": "instagram_business_account",
        "access_token": page_token,
    }).json()
    ig_id = ig["instagram_business_account"]["id"]

    profile = requests.get(f"{GRAPH_URL}/{ig_id}", params={
        "fields": "name",
        "access_token": page_token,
    }).json()
    return ig_id, page_token, profile.get("name", "")


# ── YouTube / Google ─────────────────────────────────────────────────────────

def get_youtube_oauth_url() -> str:
    params = {
        "client_id": settings.YOUTUBE_CLIENT_ID,
        "redirect_uri": settings.YOUTUBE_REDIRECT_URI,
        "response_type": "code",
        "scope": "https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly",
        "access_type": "offline",
        "prompt": "consent",
    }
    qs = "&".join(f"{k}={v}" for k, v in params.items())
    return f"https://accounts.google.com/o/oauth2/v2/auth?{qs}"


def youtube_exchange_code(code: str) -> dict:
    """Returns {access_token, refresh_token}."""
    resp = requests.post(YT_TOKEN_URL, data={
        "code": code,
        "client_id": settings.YOUTUBE_CLIENT_ID,
        "client_secret": settings.YOUTUBE_CLIENT_SECRET,
        "redirect_uri": settings.YOUTUBE_REDIRECT_URI,
        "grant_type": "authorization_code",
    }).json()
    return {
        "access_token": resp.get("access_token"),
        "refresh_token": resp.get("refresh_token"),
    }


def youtube_refresh_token(refresh_token: str) -> str:
    resp = requests.post(YT_TOKEN_URL, data={
        "refresh_token": refresh_token,
        "client_id": settings.YOUTUBE_CLIENT_ID,
        "client_secret": settings.YOUTUBE_CLIENT_SECRET,
        "grant_type": "refresh_token",
    }).json()
    return resp.get("access_token")
