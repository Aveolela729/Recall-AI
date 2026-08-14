"""AI 答疑与对话历史。"""
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Conversation, Message
from ..schemas import ChatRequest, ChatResponse
from ..services import deepseek

router = APIRouter(tags=["chat"])


@router.post("/chat", response_model=ChatResponse)
def chat(payload: ChatRequest):
    messages = [m.model_dump() for m in payload.messages]
    reply = deepseek.chat(messages)
    return ChatResponse(reply=reply)


@router.get("/conversations")
def list_conversations(db: Session = Depends(get_db)):
    stmt = select(Conversation).order_by(Conversation.updated_at.desc())
    out = []
    for c in db.scalars(stmt).all():
        msgs = db.scalars(
            select(Message).where(Message.conversation_id == c.id).order_by(Message.created_at)
        ).all()
        out.append(
            {
                "id": c.id,
                "title": c.title,
                "updatedAt": c.updated_at.isoformat(),
                "messages": [
                    {"id": m.id, "role": m.role, "content": m.content, "time": m.created_at.strftime("%H:%M")}
                    for m in msgs
                ],
            }
        )
    return out


@router.post("/conversations")
def create_conversation(db: Session = Depends(get_db)):
    c = Conversation()
    db.add(c)
    db.commit()
    db.refresh(c)
    return {"id": c.id, "title": c.title, "messages": []}
