"""DeepSeek 大模型服务（兼容 OpenAI SDK，支持运行时切换模型接入配置）。"""
from ..config import settings

_SYSTEM_PROMPT = (
    "你是 Recall，一名面向学生的 AI 错题助教。"
    "你的任务是帮助学生理解错题：定位考点、讲清解题思路、指出易错点，"
    "并给出简洁、准确、鼓励性的回答。使用简体中文。"
    "涉及数学公式时，行内公式用 $...$ 包裹，块级公式用 $$...$$ 包裹；"
    "希腊字母 / 数学符号优先使用 LaTeX 命令（如 \\theta \\pi \\le \\ge \\sum \\int），"
    "这样前端能直接渲染为可视化公式。"
)

# 运行时配置：启动时从环境变量初始化，用户在前端「模型接入」保存后刷新。
_runtime: dict[str, str] = {
    "provider": "deepseek",
    "api_key": settings.deepseek_api_key,
    "base_url": settings.deepseek_base_url,
    "model": settings.deepseek_model,
}


def configure(cfg: dict[str, str]) -> None:
    """刷新运行时模型配置（provider / api_key / base_url / model）。"""
    _runtime.update({k: v for k, v in cfg.items() if v is not None})


def get_runtime() -> dict[str, str]:
    return dict(_runtime)


def _resolve(key: str, default: str) -> str:
    return _runtime.get(key) or default


def _client(api_key: str | None = None, base_url: str | None = None):
    """惰性创建 OpenAI 兼容客户端；无 Key 时返回 None。"""
    key = api_key or _resolve("api_key", settings.deepseek_api_key)
    url = base_url or _resolve("base_url", settings.deepseek_base_url)
    if not key:
        return None
    try:
        from openai import OpenAI

        return OpenAI(api_key=key, base_url=url)
    except ImportError:
        return None


def chat(messages: list[dict]) -> str:
    """调用当前配置的大模型对话。无 Key 时返回降级提示。"""
    client = _client()
    model = _resolve("model", settings.deepseek_model)
    if client is None:
        return _fallback(messages[-1]["content"] if messages else "")

    try:
        resp = client.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": _SYSTEM_PROMPT}, *messages],
            temperature=0.7,
            max_tokens=1024,
        )
        return resp.choices[0].message.content or ""
    except Exception as exc:  # noqa: BLE001
        return f"（AI 服务暂时不可用：{exc}）"


def analyze_question(content: str, subject: str = "数学") -> str:
    """对错题生成结构化解析。"""
    prompt = (
        f"请对下面这道{subject}错题做解析，分三点输出："
        f"1) 考点定位 2) 解题思路 3) 易错点。题目：\n{content}"
    )
    return chat([{"role": "user", "content": prompt}])


def test_connection(api_key: str, base_url: str, model: str) -> tuple[bool, str]:
    """用给定配置发起一次最小对话，验证连通性。"""
    if not api_key.strip():
        return False, "未填写 API Key"
    client = _client(api_key=api_key, base_url=base_url)
    if client is None:
        return False, "openai 依赖未安装，请先 pip install openai"
    try:
        resp = client.chat.completions.create(
            model=model,
            messages=[{"role": "user", "content": "ping"}],
            max_tokens=8,
        )
        text = (resp.choices[0].message.content or "").strip()
        return True, f"连接成功：{text[:40] or '模型已响应'}"
    except Exception as exc:  # noqa: BLE001
        return False, f"连接失败：{exc}"


def _fallback(text: str) -> str:
    """未配置 API Key 时的本地降级回复。"""
    if not text:
        return "请把错题或问题发给我，我来帮你分析。"
    if any(k in text for k in ("三角", "函数", "sin", "cos")):
        return (
            "（未配置模型 Key，以下为示例解析）\n"
            "1) 考点定位：三角函数的周期与单调性。\n"
            "2) 解题思路：周期用 T=2π/ω；单调区间由相位 2x+π/3 落入正弦增区间反解 x，再与定义域取交集。\n"
            "3) 易错点：相位平移方向记反、遗漏 k∈Z。"
        )
    return (
        "（未配置模型 Key，以下为示例解析）\n"
        "我已收到你的问题。在「模型接入」中配置 API Key 后，我会给出考点定位、解题思路与易错点的完整解析。"
    )
