"""向量检索服务（ChromaDB），用于错题的相似题检索。"""
from __future__ import annotations

import os
from typing import Any

from ..config import settings

_collection = None
_fallback_index: list[dict[str, Any]] = []


def _get_collection():
    """惰性初始化 ChromaDB 集合；未安装时返回 None。"""
    global _collection
    if _collection is not None:
        return _collection
    try:
        import chromadb  # type: ignore

        client = chromadb.PersistentClient(path=settings.chroma_dir)
        _collection = client.get_or_create_collection(
            name="questions",
            metadata={"hnsw:space": "cosine"},
        )
    except ImportError:
        _collection = False  # type: ignore[assignment]
    return _collection


def add_question(question_id: str, content: str, metadata: dict[str, Any] | None = None) -> None:
    """写入一道错题的向量。"""
    col = _get_collection()
    if not col:
        _fallback_index.append(
            {"id": question_id, "content": content, "metadata": metadata or {}}
        )
        return
    col.add(ids=[question_id], documents=[content], metadatas=[metadata or {}])


def search(query: str, top_k: int = 5) -> list[dict[str, Any]]:
    """检索相似错题。"""
    col = _get_collection()
    if not col:
        return _fallback_search(query, top_k)
    try:
        res = col.query(query_texts=[query], n_results=top_k)
        out = []
        for i, qid in enumerate(res.get("ids", [[]])[0]):
            out.append(
                {
                    "id": qid,
                    "content": res.get("documents", [[], []])[0][i] if res.get("documents") else "",
                    "metadata": res.get("metadatas", [[], []])[0][i] if res.get("metadatas") else {},
                }
            )
        return out
    except Exception:  # noqa: BLE001
        return _fallback_search(query, top_k)


def _fallback_search(query: str, top_k: int) -> list[dict[str, Any]]:
    """无 ChromaDB 时的简单关键词降级检索。"""
    tokens = set(query)
    scored = []
    for item in _fallback_index:
        score = sum(1 for t in tokens if t in item["content"])
        if score:
            scored.append((score, item))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [item for _, item in scored[:top_k]]
