"""复习计划。"""
from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Question

router = APIRouter(prefix="/review", tags=["review"])


@router.get("/plan")
def review_plan(db: Session = Depends(get_db)):
    """按遗忘曲线简化版：优先推复习次数少、时间久远的错题。"""
    stmt = select(Question).order_by(Question.review_count.asc(), Question.created_at.asc())
    questions = db.scalars(stmt).all()

    items = [
        {
            "id": q.id,
            "content": q.content,
            "subject": q.subject,
            "review_count": q.review_count,
        }
        for q in questions
    ]
    total = len(items)
    return {
        "total": total,
        "estimated_minutes": max(3, int(total * 1.5)),
        "items": items[:20],
    }
