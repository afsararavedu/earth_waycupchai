"""
AI summarizer using Claude for article insights and chatbot responses.
"""

import os, logging
import anthropic

log = logging.getLogger("ai")
_client = None


def _get_client():
    global _client
    if _client is None:
        key = os.getenv("ANTHROPIC_API_KEY", "")
        if key:
            _client = anthropic.Anthropic(api_key=key)
    return _client


def generate_insight(title: str, summary: str, source: str) -> str:
    client = _get_client()
    if not client:
        return ""
    try:
        msg = client.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=120,
            messages=[{
                "role": "user",
                "content": (
                    f"Research article from {source}:\nTitle: {title}\n"
                    f"Summary: {summary[:500]}\n\n"
                    "Write exactly 2 sentences: (1) what this research reveals, "
                    "(2) why it matters for environmental sustainability. "
                    "Be specific and factual. No bullet points."
                ),
            }],
        )
        return msg.content[0].text.strip()
    except Exception as e:
        log.warning("AI insight failed: %s", e)
        return ""


def chat_with_ai(message: str, history: list, rag_context: str = "") -> str:
    client = _get_client()
    if not client:
        return (
            "I'm an AI assistant for WayCup Earth. "
            "Please add your Anthropic API key to enable AI responses. "
            "Browse the latest research articles above from FAO, CGIAR, IWMI, NASA and ISRIC."
        )

    system = (
        "You are an environmental research assistant for WayCup Earth portal "
        "(earth.waycupchai.com). You help users understand research from FAO, CGIAR, IWMI, "
        "NASA EarthData and ISRIC. Be concise, factual, and educational. "
        "Encourage users to read original sources. "
        "Do not invent statistics — say 'according to [source]' when citing data.\n\n"
        + (f"Recent articles context:\n{rag_context}" if rag_context else "")
    )

    messages = []
    for h in history[-6:]:
        messages.append({"role": h["role"], "content": h["content"]})
    messages.append({"role": "user", "content": message})

    try:
        resp = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=400,
            system=system,
            messages=messages,
        )
        return resp.content[0].text.strip()
    except Exception as e:
        log.error("Chat AI error: %s", e)
        return "Sorry, I couldn't process that right now. Please try again."
