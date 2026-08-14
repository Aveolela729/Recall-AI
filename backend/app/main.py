"""Recall AI 智能错题本 - FastAPI 入口。"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import SessionLocal, init_db
from .models import ModelSetting, Question
from .routers import chat, export, questions, review, settings as settings_router
from .services import deepseek


def load_model_config() -> None:
    """启动时把数据库中的模型接入配置载入运行时。"""
    db = SessionLocal()
    try:
        row = db.get(ModelSetting, "default")
        if row is not None and row.api_key:
            deepseek.configure(
                {
                    "provider": row.provider,
                    "api_key": row.api_key,
                    "base_url": row.base_url,
                    "model": row.model,
                }
            )
    finally:
        db.close()


def seed_data() -> None:
    """MVP 演示：首次启动写入示例错题。"""
    db = SessionLocal()
    try:
        from sqlalchemy import select

        if db.scalars(select(Question).limit(1)).first() is not None:
            return
        samples = [
            Question(
                content="已知函数 f(x)=2sin(2x+π/3)，求最小正周期及在 [0, π/2] 上的单调递增区间。",
                subject="math",
                knowledge_point="三角函数",
                source="2024 高考真题",
                ai_analysis="周期 T=π；单调区间由相位 2x+π/3 落入正弦增区间反解 x 并与定义域取交集。易错点：相位平移方向记反。",
                review_count=3,
            ),
            Question(
                content="The committee ___ (consist) of ten members was set up to deal with the issue.",
                subject="english",
                knowledge_point="非谓语动词",
                source="模拟卷",
                ai_analysis="consist of 不及物，无被动，作定语用现在分词 consisting。",
                review_count=1,
            ),
            Question(
                content="一质量为 m 的物体沿粗糙斜面匀速下滑，斜面对物体的摩擦力大小为（倾角 θ）。",
                subject="physics",
                knowledge_point="受力分析",
                source="课堂练习",
                ai_analysis="匀速下滑合力为零，沿斜面 f=mgsinθ。易错点：误用 f=μmgcosθ 忽略平衡条件。",
                review_count=5,
            ),
        ]
        db.add_all(samples)
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    seed_data()
    load_model_config()
    yield


app = FastAPI(title="Recall AI 智能错题本", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    # 用正则匹配所有 Origin（包括 file:// 的 null 和 dev 的 localhost）
    # `allow_origins=["*"]` 不匹配 null Origin（CORS 规范要求显式匹配）
    allow_origin_regex=r".*",
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(questions.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(review.router, prefix="/api")
app.include_router(export.router, prefix="/api")
app.include_router(settings_router.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "Recall", "version": "0.1.0"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app.main:app", host=settings.host, port=settings.port, reload=True)
