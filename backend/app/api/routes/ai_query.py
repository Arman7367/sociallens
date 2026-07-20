from fastapi import APIRouter, HTTPException, Depends
from app.utils.jwt_handler import get_current_user
from app.models.schemas import ChatRequest, ChatResponse, EvaluateRequest, EvaluateResponse
from app.services.ai_service import AIService
from app.db.database import analytics_col, is_db_connected

router = APIRouter(prefix="/api/ai", tags=["ai"])
ai_service = AIService()


@router.post("/chat", response_model=ChatResponse)
async def chat(body: ChatRequest, current_user=Depends(get_current_user)):
    # Gather all cached analytics as context for the AI
    analytics_data = []
    async for doc in analytics_col().find({"user_id": current_user["_id"]}):
        analytics_data.append(doc["data"])

    try:
        result = ai_service.chat(
            message=body.message,
            history=[m.dict() for m in body.history],
            analytics_data=analytics_data,
        )
        return ChatResponse(**result)
    except Exception as e:
        raise HTTPException(500, f"AI service error: {str(e)}")


@router.get("/suggestions")
async def get_suggestions():
    return {
        "questions": [
            "Which platform performed best in the last 30 days?",
            "Show me my follower growth comparison",
            "What's my average engagement rate?",
            "Which posts got the most reach?",
            "When should I post for maximum visibility?",
            "How can I improve my YouTube watch time?",
        ]
    }


# ── AI Evaluator ──────────────────────────────────────────────────────────────

@router.post("/evaluate", response_model=EvaluateResponse)
async def evaluate(body: EvaluateRequest, current_user=Depends(get_current_user)):
    """AI-powered account & content evaluator with improvement suggestions."""
    analytics_data = []
    if is_db_connected():
        async for doc in analytics_col().find({"user_id": current_user["_id"]}):
            analytics_data.append(doc["data"])

    try:
        result = ai_service.evaluate(
            message=body.message,
            history=[m.dict() for m in body.history],
            analytics_data=analytics_data,
        )
        return EvaluateResponse(**result)
    except Exception as e:
        raise HTTPException(500, f"AI evaluator error: {str(e)}")


@router.get("/evaluate/suggestions")
async def get_evaluator_suggestions():
    return {
        "questions": [
            "Give me a full account health evaluation",
            "How can I improve my engagement rate?",
            "What content should I post more of?",
            "Evaluate my posting frequency and timing",
            "What hashtag strategy should I use?",
            "How can I grow my followers faster?",
            "What are my biggest content weaknesses?",
            "Create a weekly content plan for me",
        ]
    }
