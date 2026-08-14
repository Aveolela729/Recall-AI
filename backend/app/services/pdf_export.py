"""PDF 导出服务（ReportLab）。"""
from __future__ import annotations

import os
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

SUBJECT_LABELS = {
    "math": "数学",
    "english": "英语",
    "physics": "物理",
    "chemistry": "化学",
    "biology": "生物",
    "geography": "地理",
    "history": "历史",
    "politics": "政治",
}


def _register_fonts() -> None:
    try:
        pdfmetrics.registerFont(UnicodeCIDFont("STSong-Light"))
    except Exception:  # noqa: BLE001
        pass


def export_pdf(questions: list[dict[str, Any]], output_dir: str = "./exports") -> str:
    """将错题列表导出为 PDF，返回文件路径。"""
    _register_fonts()
    os.makedirs(output_dir, exist_ok=True)
    filename = f"Recall错题导出_{len(questions)}题.pdf"
    path = os.path.join(output_dir, filename)

    doc = SimpleDocTemplate(path, pagesize=A4, topMargin=20 * mm, bottomMargin=20 * mm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "title", parent=styles["Title"], fontName="STSong-Light", fontSize=18, spaceAfter=12
    )
    body = ParagraphStyle(
        "body", parent=styles["BodyText"], fontName="STSong-Light", fontSize=10.5, leading=16
    )
    caption = ParagraphStyle(
        "caption", parent=styles["BodyText"], fontName="STSong-Light", fontSize=9, textColor=colors.HexColor("#6E6E73")
    )

    story: list[Any] = [Paragraph("Recall AI 智能错题本 · 错题清单", title_style)]
    story.append(Spacer(1, 6))

    data = [["#", "学科", "题目", "知识点", "AI 解析"]]
    for i, q in enumerate(questions, 1):
        data.append(
            [
                str(i),
                SUBJECT_LABELS.get(q.get("subject", ""), q.get("subject", "")),
                Paragraph(q.get("content", ""), caption),
                q.get("knowledge_point", ""),
                Paragraph(q.get("ai_analysis", ""), caption),
            ]
        )

    table = Table(
        data,
        colWidths=[10 * mm, 16 * mm, 62 * mm, 30 * mm, 60 * mm],
        repeatRows=1,
    )
    table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, 0), "STSong-Light"),
                ("FONTSIZE", (0, 0), (-1, 0), 10),
                ("FONTNAME", (0, 1), (-1, -1), "STSong-Light"),
                ("FONTSIZE", (0, 1), (-1, -1), 9),
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F5F5F7")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E5E5EA")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 4),
                ("RIGHTPADDING", (0, 0), (-1, -1), 4),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )

    story.append(table)
    doc.build(story)
    return path
