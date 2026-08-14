"""模型接入配置。"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import ModelSetting
from ..schemas import (
    ModelSettingsOut,
    ModelSettingsUpdate,
    ModelTestRequest,
    ModelTestResponse,
)
from ..services import deepseek

router = APIRouter(prefix="/settings", tags=["settings"])


def _get_or_create(db: Session) -> ModelSetting:
    row = db.get(ModelSetting, "default")
    if row is None:
        row = ModelSetting(id="default")
        db.add(row)
        db.commit()
        db.refresh(row)
    return row


def _mask(key: str) -> str:
    if not key:
        return ""
    if len(key) <= 8:
        return key[:2] + "****"
    return key[:3] + "****" + key[-4:]


def _to_out(row: ModelSetting) -> ModelSettingsOut:
    return ModelSettingsOut(
        provider=row.provider,
        api_key=_mask(row.api_key),
        has_key=bool(row.api_key),
        base_url=row.base_url,
        model=row.model,
    )


@router.get("/model", response_model=ModelSettingsOut)
def get_model(db: Session = Depends(get_db)):
    return _to_out(_get_or_create(db))


@router.put("/model", response_model=ModelSettingsOut)
def update_model(payload: ModelSettingsUpdate, db: Session = Depends(get_db)):
    row = _get_or_create(db)
    row.provider = payload.provider
    row.base_url = payload.base_url
    row.model = payload.model
    if payload.api_key is not None:
        row.api_key = payload.api_key
    db.commit()
    db.refresh(row)

    # 立即刷新运行时配置，无需重启
    deepseek.configure(
        {
            "provider": row.provider,
            "api_key": row.api_key,
            "base_url": row.base_url,
            "model": row.model,
        }
    )
    return _to_out(row)


@router.post("/model/test", response_model=ModelTestResponse)
def test_model(payload: ModelTestRequest):
    ok, message = deepseek.test_connection(payload.api_key, payload.base_url, payload.model)
    return ModelTestResponse(ok=ok, message=message)
