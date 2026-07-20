from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

client: AsyncIOMotorClient = None
db = None
_db_alive: bool = False


def is_db_connected() -> bool:
    """Returns True when the MongoDB connection was successfully established."""
    return _db_alive


async def connect_db():
    global client, db, _db_alive
    try:
        client = AsyncIOMotorClient(settings.MONGODB_URL, serverSelectionTimeoutMS=5000)
        db = client.get_default_database()
        # Ping to confirm the connection is real
        await client.admin.command("ping")
        _db_alive = True
        print(f"[OK] Connected to MongoDB: {settings.MONGODB_URL}")
    except Exception as e:
        _db_alive = False
        print(f"[WARN] MongoDB unavailable ({e}). Running in demo mode.")


async def close_db():
    global client
    if client:
        client.close()
        print("MongoDB connection closed")


def get_db():
    return db


# ── Collection helpers ────────────────────────────────────────────────────────

def users_col():
    return db["users"]

def tokens_col():
    return db["platform_tokens"]

def analytics_col():
    return db["analytics_cache"]

def reports_col():
    return db["reports"]
