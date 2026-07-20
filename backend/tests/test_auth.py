import pytest
from httpx import AsyncClient
from app.main import app


@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(app=app, base_url="http://test") as client:
        res = await client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_register_and_login():
    async with AsyncClient(app=app, base_url="http://test") as client:
        reg = await client.post("/api/auth/register", json={
            "name": "Test User",
            "email": "test@sociallens.dev",
            "password": "testpass123",
        })
        assert reg.status_code == 200
        assert "access_token" in reg.json()

        login = await client.post("/api/auth/login", json={
            "email": "test@sociallens.dev",
            "password": "testpass123",
        })
        assert login.status_code == 200
        token = login.json()["access_token"]
        assert token


@pytest.mark.asyncio
async def test_protected_route_requires_auth():
    async with AsyncClient(app=app, base_url="http://test") as client:
        res = await client.get("/api/analytics/overview")
    assert res.status_code in (401, 403)
