import os
from pathlib import Path

from dotenv import load_dotenv
from langchain_core.messages import HumanMessage
from langchain_google_genai import ChatGoogleGenerativeAI

_backend_dir = Path(__file__).resolve().parent.parent
load_dotenv(_backend_dir / ".env")

_api_key = os.getenv("GEMINI_KEY")
_model = os.getenv("MODEL_NAME")

_llm = (
    ChatGoogleGenerativeAI(
        model=_model,
        google_api_key=_api_key,
        temperature=0.8,
        top_k=80,
    )
    if _api_key
    else None
)


async def call_llm(prompt: str) -> str:
    if not _llm:
        raise ValueError("GEMINI_KEY is not set; cannot call LLM.")
    response = await _llm.ainvoke([HumanMessage(content=prompt)])
    content = getattr(response, "content", None) or ""
    return content if isinstance(content, str) else str(content)
