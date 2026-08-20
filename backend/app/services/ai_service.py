from google import genai
from typing import List, Dict, Any
from app.config import settings

_client = None


def _get_client():
    global _client
    if _client is None:
        _client = genai.Client(api_key=settings.GEMINI_API_KEY)
    return _client


MODEL = "gemini-1.5-flash"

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
        pass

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

    def _build_contents(
        self,
        history: List[Dict[str, str]],
        system_prompt: str,
        message: str,
    ) -> List[dict]:
        """Build the contents list for the new google-genai SDK."""
        contents = []
        # Add recent history (last 10 exchanges)
        for msg in history[-10:]:
            role = "user" if msg["role"] == "user" else "model"
            contents.append({"role": role, "parts": [{"text": msg["content"]}]})
        # Append current user message with system context injected
        contents.append({
            "role": "user",
            "parts": [{"text": f"[System context: {system_prompt}]\n\nUser: {message}"}],
        })
        return contents

    def chat(
        self,
        message: str,
        history: List[Dict[str, str]],
        analytics_data: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        context = self._format_analytics_context(analytics_data)
        full_system = f"{SYSTEM_PROMPT}\n\n{context}"

        contents = self._build_contents(history, full_system, message)

        response = _get_client().models.generate_content(
            model=MODEL,
            contents=contents,
        )

        reply = response.text

        # Pick 3 contextual follow-up suggestions
        suggestions = [q for q in SUGGESTED_QUESTIONS if q.lower() not in message.lower()][:3]

        return {"reply": reply, "suggested_questions": suggestions}

    # ── AI Evaluator ──────────────────────────────────────────────────────────

    def evaluate(
        self,
        message: str,
        history: List[Dict[str, str]],
        analytics_data: List[Dict[str, Any]],
    ) -> Dict[str, Any]:
        context = self._format_analytics_context(analytics_data)

        evaluator_prompt = (
            "You are SocialLens Evaluator, an elite social media growth strategist and content consultant.\n"
            "Your role is to evaluate the user's social media accounts and content, then provide\n"
            "highly specific, actionable improvement suggestions.\n\n"
            "EVALUATION FRAMEWORK:\n"
            "1. **Account Health Score** — Rate the account 1-100 based on follower count, growth rate,\n"
            "   engagement rate, posting consistency, and reach vs impressions ratio.\n"
            "2. **Content Quality** — Evaluate posting frequency, content diversity, caption quality,\n"
            "   and engagement patterns.\n"
            "3. **Growth Opportunities** — Identify specific untapped strategies.\n"
            "4. **Actionable Recommendations** — Give 3-5 concrete, numbered steps they can take THIS WEEK.\n\n"
            "RULES:\n"
            "- Always reference specific numbers from the analytics data.\n"
            "- Compare their metrics to industry benchmarks (e.g., avg IG engagement is 1-3%).\n"
            "- Be encouraging but honest — point out weaknesses constructively.\n"
            "- Format your response with clear sections using **bold headers** and bullet points.\n"
            "- If asked about specific topics (hashtags, posting times, content types), go deep.\n"
            "- Suggest specific content ideas, not generic advice.\n"
            "- When no analytics data is connected, still provide general best-practice evaluations\n"
            "  and ask the user to describe their account so you can help.\n"
        )

        full_system = f"{evaluator_prompt}\n\n{context}"
        contents = self._build_contents(history, full_system, message)

        response = _get_client().models.generate_content(
            model=MODEL,
            contents=contents,
        )

        reply = response.text

        eval_suggestions = [
            "What's my account health score?",
            "How can I improve my engagement rate?",
            "What content should I post more of?",
            "Evaluate my posting frequency",
            "What hashtag strategy should I use?",
            "How can I grow my followers faster?",
            "What are my biggest content weaknesses?",
            "Give me a weekly content plan",
        ]
        suggestions = [q for q in eval_suggestions if q.lower() not in message.lower()][:3]

        return {"reply": reply, "suggested_questions": suggestions}
