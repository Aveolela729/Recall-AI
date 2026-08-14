"""Pydantic 请求 / 响应模型。"""
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class QuestionBase(BaseModel):
    content: str
    subject: str = "math"
    knowledge_point: str = ""
    source: str = ""


class QuestionCreate(QuestionBase):
    pass


class QuestionUpdate(BaseModel):
    content: str | None = None
    subject: str | None = None
    knowledge_point: str | None = None
    source: str | None = None
    ai_analysis: str | None = None


class QuestionOut(QuestionBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ai_analysis: str
    review_count: int
    created_at: datetime


class ChatMessage(BaseModel):
    role: str = Field(default="user", pattern="^(user|assistant)$")
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]


class ChatResponse(BaseModel):
    reply: str


class ExportRequest(BaseModel):
    ids: list[str] = Field(default_factory=list)


class ExportResponse(BaseModel):
    url: str
    filename: str


class ModelSettingsOut(BaseModel):
    provider: str
    api_key: str
    has_key: bool
    base_url: str
    model: str


class ModelSettingsUpdate(BaseModel):
    provider: str = "deepseek"
    api_key: str | None = None  # None 表示不修改已存 Key
    base_url: str = "https://api.deepseek.com"
    model: str = "deepseek-chat"


class ModelTestRequest(BaseModel):
    provider: str = "deepseek"
    api_key: str
    base_url: str
    model: str


class ModelTestResponse(BaseModel):
    ok: bool
    message: str
