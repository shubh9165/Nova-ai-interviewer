from langchain_groq import ChatGroq

from ..core.config import Settings


def get_llm() -> ChatGroq:
    if not Settings.GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is not configured.")
    return ChatGroq(
        model="openai/gpt-oss-120b",
        streaming=False,
        temperature=0,
        api_key=Settings.GROQ_API_KEY,
    )
