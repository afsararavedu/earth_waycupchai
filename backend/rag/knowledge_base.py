"""
Simple RAG: build a context string from recent DB articles for chat.
Uses keyword search rather than vector embeddings to stay dependency-light.
"""

import os, re, logging
from sqlalchemy.orm import Session
from db.database import Article

log = logging.getLogger("rag")


def _score(text: str, query: str) -> int:
    words = re.sub(r"[^\w\s]", " ", query.lower()).split()
    low = text.lower()
    return sum(low.count(w) for w in words if len(w) > 3)


def retrieve_context(query: str, db: Session, top_k: int = 5) -> str:
    articles = db.query(Article).filter(Article.summary != None).order_by(
        Article.published_at.desc()
    ).limit(200).all()

    scored = []
    for a in articles:
        text = f"{a.title} {a.summary or ''}"
        score = _score(text, query)
        if score > 0:
            scored.append((score, a))

    scored.sort(key=lambda x: x[0], reverse=True)
    top = scored[:top_k]

    if not top:
        # fallback: just return latest articles
        top = [(0, a) for a in articles[:top_k]]

    parts = []
    for _, a in top:
        parts.append(
            f"[{a.source_name}] {a.title}\n"
            f"{(a.summary or '')[:300]}\n"
            f"Source: {a.url}"
        )
    return "\n\n".join(parts)
