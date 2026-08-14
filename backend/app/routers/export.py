"""错题导出（PDF）。"""
from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Question
from ..schemas import ExportRequest, ExportResponse
from ..services.pdf_export import export_pdf

router = APIRouter(prefix="/export", tags=["export"])


@router.post("", response_model=ExportResponse)
def export(payload: ExportRequest, db: Session = Depends(get_db)):
    stmt = select(Question)
    if payload.ids:
        stmt = stmt.where(Question.id.in_(payload.ids))
    questions = db.scalars(stmt).all()

    rows = [
        {
            "content": q.content,
            "subject": q.subject,
            "knowledge_point": q.knowledge_point,
            "ai_analysis": q.ai_analysis,
            "source": q.source,
        }
        for q in questions
    ]

    path = export_pdf(rows)
    filename = path.split("/")[-1].split("\\")[-1]
    return ExportResponse(url=f"/export/file/{filename}", filename=filename)


@router.get("/file/{filename}")
def download(filename: str):
    return FileResponse(f"./exports/{filename}", media_type="application/pdf", filename=filename)
