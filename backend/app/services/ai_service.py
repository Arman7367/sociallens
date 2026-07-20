import google.generativeai as genai
from typing import List, Dict, Any
from app.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

SYSTEM_PROMPT = """You are SocialLens AI, an expert social media analytics assistant.
You have access to the user's live analytics data from Instagram and YouTube.
Your job is to answer questions about their performance, provide actionable insights,
and suggest content strategies. Be concise, data-driven, and friendly.

When the user asks questions like "which platform did better" or "what's my engagement",
refer to the analytics data provided below. Always include specific numbers from the data.

If asked to compare platforms, provide a clear winner and explain why.
Suggest 2-3 actionable improvements based on the data when relevant.
"""

SUGGESTED_QUESTIONS = [
    "Which platform performed best in the last 30 days?",
    "How is my follower growth trending?",
    "What type of content gets the most engagement?",
    "When should I post for maximum reach?",
    "How does my engagement rate compare across platforms?",
]


class AIService:
    def __init__(self):
        self.model = genai.GenerativeModel("gemini-1.5-flash")

    def _format_analytics_context(self, analytics_data: List[Dict[str, Any]]) -> str:
        if not analytics_data:
            return "No analytics data connected yet."

        lines = ["=== LIVE ANALYTICS DATA ===\n"]
        for platform in analytics_data:
            name = platform.get("platform", "").upper()
            kpis = platform.get("kpis", {})
            lines.append(f"[{name}]")
            lines.append(f"  Followers/Subscribers: {kpis.get('followers', 0):,}")
            lines.append(f"  Reach (30 days): {kpis.get('reach_30d', 0):,}")
            lines.append(f"  Impressions (30 days): {kpis.get('impressions_30d', 0):,}")
            lines.append(f"  Engagement Rate: {kpis.get('engagement_rate', 0):.2f}%")
            lines.append(f"  Total Posts/Videos: {kpis.get('total_posts', 0)}")
            if kpis.get("watch_time_minutes"):
                lines.append(f"  Watch Time: {kpis.get('watch_time_minutes', 0):,} minutes")
            lines.append("")

        return "\n".join(lines)

    def chat(
        self,
        message: str,
        history: List[Dict[str, str]],
        analytics_data: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        context = self._format_analytics_context(analytics_data)
        full_system = f"{SYSTEM_PROMPT}\n\n{context}"

        # Build chat history for Gemini
        gemini_history = []
        for msg in history[-10:]:  # last 10 messages for context window
            gemini_history.append({
                "role": msg["role"],
                "parts": [msg["content"]],
            })

        chat = self.model.start_chat(history=gemini_history)
        response = chat.send_message(
            f"[System context: {full_system}]\n\nUser: {message}"
        )

        reply = response.text

        # Pick 3 contextual follow-up suggestions
        suggestions = [q for q in SUGGESTED_QUESTIONS if q.lower() not in message.lower()][:3]

        return {"reply": reply, "suggested_questions": suggestions}
