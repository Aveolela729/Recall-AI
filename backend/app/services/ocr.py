"""OCR 识别服务（PaddleOCR-VL）。"""
from __future__ import annotations

_ocr = None


def _get_ocr():
    """惰性初始化 PaddleOCR；未安装时返回 None。"""
    global _ocr
    if _ocr is not None:
        return _ocr
    try:
        from paddleocr import PaddleOCR  # type: ignore

        _ocr = PaddleOCR(use_doc_orientation_classify=False, use_doc_unwarping=False)
    except ImportError:
        _ocr = False  # type: ignore[assignment]
    return _ocr


def extract_text(image_path: str) -> str:
    """识别图片中的题目文字。

    未安装 PaddleOCR 时返回空串，由调用方降级为手动输入。
    """
    ocr = _get_ocr()
    if not ocr:
        return ""
    try:
        result = ocr.predict(image_path)
        lines: list[str] = []
        for res in result:
            texts = res.get("rec_texts", [])
            lines.extend(str(t) for t in texts)
        return "\n".join(lines).strip()
    except Exception:  # noqa: BLE001
        return ""
