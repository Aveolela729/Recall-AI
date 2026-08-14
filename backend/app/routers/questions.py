"""错题 CRUD、OCR 录入与相似题检索。"""
import shutil
import tempfile

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Question
from ..schemas import QuestionCreate, QuestionOut, QuestionUpdate
from ..services import deepseek, ocr, vector_store

router = APIRouter(prefix="/questions", tags=["questions"])


def _to_out(q: Question) -> QuestionOut:
    return QuestionOut.model_validate(q)


@router.get("", response_model=list[QuestionOut])
def list_questions(
    subject: str | None = Query(None),
    keyword: str | None = Query(None),
    db: Session = Depends(get_db),
):
    stmt = select(Question).order_by(Question.created_at.desc())
    if subject and subject != "all":
        stmt = stmt.where(Question.subject == subject)
    if keyword:
        like = f"%{keyword}%"
        stmt = stmt.where(
            (Question.content.like(like))
            | (Question.knowledge_point.like(like))
            | (Question.source.like(like))
        )
    return [_to_out(q) for q in db.scalars(stmt).all()]


@router.post("", response_model=QuestionOut)
def create_question(payload: QuestionCreate, db: Session = Depends(get_db)):
    q = Question(
        content=payload.content,
        subject=payload.subject,
        knowledge_point=payload.knowledge_point,
        source=payload.source,
    )
    db.add(q)
    db.commit()
    db.refresh(q)

    # 异步生成 AI 解析（同步调用，MVP 阶段可接受）
    q.ai_analysis = deepseek.analyze_question(q.content, q.subject)
    db.commit()
    db.refresh(q)

    # 写入向量库
    vector_store.add_question(
        q.id,
        q.content,
        {"subject": q.subject, "knowledge_point": q.knowledge_point},
    )
    return _to_out(q)


@router.post("/ocr", response_model=QuestionOut)
def create_question_from_image(
    file: UploadFile = File(...),
    subject: str = "math",
    db: Session = Depends(get_db),
):
    """上传图片 → OCR 识别 → 创建错题。"""
    suffix = "." + (file.filename or "").rsplit(".", 1)[-1] if "." in (file.filename or "") else ".png"
    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = tmp.name

    text = ocr.extract_text(tmp_path)
    if not text:
        raise HTTPException(status_code=422, detail="OCR 识别失败，请改用文字录入")

    q = Question(content=text, subject=subject, source="图片录入")
    db.add(q)
    db.commit()
    db.refresh(q)
    q.ai_analysis = deepseek.analyze_question(q.content, q.subject)
    db.commit()
    db.refresh(q)

    vector_store.add_question(q.id, q.content, {"subject": q.subject})
    return _to_out(q)


@router.get("/{question_id}", response_model=QuestionOut)
def get_question(question_id: str, db: Session = Depends(get_db)):
    q = db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="错题不存在")
    return _to_out(q)


@router.put("/{question_id}", response_model=QuestionOut)
def update_question(
    question_id: str, payload: QuestionUpdate, db: Session = Depends(get_db)
):
    q = db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="错题不存在")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(q, k, v)
    db.commit()
    db.refresh(q)
    return _to_out(q)


@router.delete("/{question_id}")
def delete_question(question_id: str, db: Session = Depends(get_db)):
    q = db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="错题不存在")
    db.delete(q)
    db.commit()
    return {"id": question_id, "deleted": True}


@router.post("/{question_id}/review", response_model=QuestionOut)
def review_question(question_id: str, db: Session = Depends(get_db)):
    q = db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="错题不存在")
    q.review_count += 1
    db.commit()
    db.refresh(q)
    return _to_out(q)


@router.get("/{question_id}/similar")
def similar_questions(question_id: str, db: Session = Depends(get_db)):
    q = db.get(Question, question_id)
    if not q:
        raise HTTPException(status_code=404, detail="错题不存在")
    return vector_store.search(q.content, top_k=5)
