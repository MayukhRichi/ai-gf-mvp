import json
import logging
from typing import Any, Optional

from fastapi import FastAPI, HTTPException

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .db import clear_db, get_conn, init_db
from .llm import call_llm
from .prompts import build_personality_prompt

app = FastAPI(title="AI Partner SQLite Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

init_db()


def _clamp_trait(v: int) -> int:
    return max(0, min(10, v))


class Traits(BaseModel):
    intelligence: int = Field(5, ge=0, le=10)  # wit, reasoning, conversational depth
    maturity: int = Field(5, ge=0, le=10)  # impulse control, wisdom, boundaries
    warmth: int = Field(9, ge=0, le=10)  # kindness, affection, emotional support
    confidence: int = Field(7, ge=0, le=10)  # boldness, initiative, self-assurance
    playfulness: int = Field(9, ge=0, le=10)  # humor, teasing, spontaneity
    sensuality: int = Field(7, ge=0, le=10)  # romantic/erotic energy in expression


class CreatePartner(BaseModel):
    name: str
    traits: Optional[Traits] = None


class ChatReq(BaseModel):
    p_id: int
    message: str


def _traits_to_dict(t: Optional[Traits]) -> dict[str, int]:
    if t is None:
        return _traits_to_dict(Traits())
    return {
        "intelligence": _clamp_trait(t.intelligence),
        "maturity": _clamp_trait(t.maturity),
        "warmth": _clamp_trait(t.warmth),
        "confidence": _clamp_trait(t.confidence),
        "playfulness": _clamp_trait(t.playfulness),
        "sensuality": _clamp_trait(t.sensuality),
    }


@app.post("/partners")
def create_partner(data: CreatePartner) -> dict[str, int]:
    conn = get_conn()
    cur = conn.cursor()
    traits_dict = _traits_to_dict(data.traits)
    traits_json = json.dumps(traits_dict)
    cur.execute(
        "INSERT INTO partners(name, instructions, traits) VALUES (?, ?, ?)",
        (data.name, None, traits_json),
    )
    conn.commit()
    pid = cur.lastrowid or 0
    conn.close()
    return {"id": pid}


@app.get("/partners")
def list_partners() -> list[dict[str, Any]]:
    conn = get_conn()
    cur = conn.cursor()
    rows = cur.execute("SELECT id, name FROM partners").fetchall()
    conn.close()
    return [{"id": r[0], "name": r[1]} for r in rows]


@app.delete("/partners/{pid}")
def delete_partner(pid: int) -> dict[str, int]:
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("DELETE FROM partners WHERE id=?", (pid,))
    cur.execute("DELETE FROM messages WHERE p_id=?", (pid,))
    conn.commit()
    conn.close()
    return {"deleted": pid}


def _parse_traits(traits_raw: Optional[str]) -> dict[str, Any]:
    defaults = Traits().model_dump()
    allowed = set(defaults)
    if not traits_raw or not traits_raw.strip():
        return defaults
    try:
        data = json.loads(traits_raw)
        return {k: _clamp_trait(int(v)) for k, v in data.items() if k in allowed}
    except (json.JSONDecodeError, TypeError, ValueError):
        return defaults


@app.get("/chat/{p_id}/messages")
def get_messages(p_id: int, limit: int = 6) -> list[dict[str, str]]:
    """Return the last `limit` messages for a partner (newly opened chat)."""
    conn = get_conn()
    cur = conn.cursor()
    rows = cur.execute(
        "SELECT role, message FROM messages WHERE p_id=? ORDER BY id DESC LIMIT ?",
        (p_id, limit),
    ).fetchall()
    conn.close()
    # Return chronological order; role is user|ai, map message -> text for frontend
    return [{"role": r[0], "text": r[1]} for r in reversed(rows)]


@app.post("/chat")
async def chat(req: ChatReq) -> dict[str, str]:
    conn = get_conn()
    cur = conn.cursor()
    try:
        row = cur.execute(
            "SELECT traits FROM partners WHERE id=?",
            (req.p_id,),
        ).fetchone()
        if not row:
            return {"reply": "Partner not found."}
        traits = _parse_traits(row[0])

        history = cur.execute(
            "SELECT role, message FROM messages WHERE p_id=? ORDER BY id DESC LIMIT 6",
            (req.p_id,),
        ).fetchall()
        history_text = "\n".join([f"{r[0]}: {r[1]}" for r in reversed(history)])

        prompt = build_personality_prompt(
            traits=traits,
            history_text=history_text,
            user_message=req.message,
        )

        reply = await call_llm(prompt)

        cur.execute(
            "INSERT INTO messages(p_id, role, message) VALUES (?, ?, ?)",
            (req.p_id, "user", req.message),
        )
        cur.execute(
            "INSERT INTO messages(p_id, role, message) VALUES (?, ?, ?)",
            (req.p_id, "ai", reply),
        )
        conn.commit()
        return {"reply": reply}
    except ValueError as e:
        logger.warning("Chat error (config): %s", e)
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        logger.exception("Chat error (LLM or service): %s", e)
        raise HTTPException(status_code=503, detail=f"LLM or service error: {str(e)}")
    finally:
        conn.close()


@app.post("/admin/clear-db")
def admin_clear_db() -> dict[str, str]:
    """Clear all partners and messages. For development only."""
    clear_db()
    return {"status": "ok", "message": "Database cleared."}
