"""
WayCup Earth — FastAPI Backend
Aggregates environmental research from FAO, CGIAR, IWMI, NASA EarthData, ISRIC.
"""

import os, logging, threading
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional

from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, Depends, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict
from sqlalchemy import nullslast
from sqlalchemy.orm import Session

from db.database import init_db, get_session, Article
from services.feed_aggregator import fetch_all_feeds, get_source_meta
from services.ai_summarizer import chat_with_ai, generate_insight
from services.scheduler import start_scheduler, stop_scheduler
from rag.knowledge_base import retrieve_context

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger("server")

REFRESH_HOURS = int(os.getenv("FEED_REFRESH_HOURS", "6"))
CORS_ORIGINS  = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")


def _do_refresh():
    from db.database import Session as DBSession
    db = DBSession()
    try:
        totals = fetch_all_feeds(db)
        log.info("Feed refresh complete: %s", totals)
    except Exception as e:
        log.error("Feed refresh error: %s", e)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    # Run initial feed refresh in a background thread so the server
    # starts accepting requests immediately even if feeds are slow.
    threading.Thread(target=_do_refresh, daemon=True).start()
    start_scheduler(_do_refresh, hours=REFRESH_HOURS)
    yield
    stop_scheduler()


app = FastAPI(title="WayCup Earth API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True,
)


# ── Schemas ───────────────────────────────────────────────────────────────────

class ArticleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id:           int
    title:        str
    url:          str
    source_name:  Optional[str] = None
    source_domain: Optional[str] = None
    category:     Optional[str] = None
    summary:      Optional[str] = None
    ai_insight:   Optional[str] = None
    published_at: Optional[datetime] = None
    image_url:    Optional[str] = None
    author:       Optional[str] = None


class ChatRequest(BaseModel):
    message: str
    history: list = []


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/api/health")
def health():
    return {"status": "ok", "portal": "WayCup Earth"}


@app.get("/api/articles", response_model=list[ArticleOut])
def list_articles(
    category: Optional[str] = None,
    source:   Optional[str] = None,
    q:        Optional[str] = None,
    limit:    int = Query(20, le=100),
    offset:   int = 0,
    db: Session = Depends(get_session),
):
    qs = db.query(Article).order_by(nullslast(Article.published_at.desc()))
    if category and category != "all":
        qs = qs.filter(Article.category == category)
    if source and source != "all":
        qs = qs.filter(Article.source_name == source)
    if q:
        term = f"%{q}%"
        qs = qs.filter(
            Article.title.ilike(term) | Article.summary.ilike(term)
        )
    return qs.offset(offset).limit(limit).all()


@app.get("/api/articles/featured", response_model=Optional[ArticleOut])
def featured_article(db: Session = Depends(get_session)):
    article = (
        db.query(Article)
        .filter(Article.published_at.isnot(None))
        .order_by(Article.published_at.desc())
        .first()
    )
    return article


@app.get("/api/articles/stats")
def article_stats(db: Session = Depends(get_session)):
    from sqlalchemy import func
    rows = (
        db.query(Article.source_name, func.count(Article.id))
        .group_by(Article.source_name)
        .all()
    )
    sources = get_source_meta()
    stats = {s["name"]: {"count": 0, **s} for s in sources}
    for name, count in rows:
        if name in stats:
            stats[name]["count"] = count
    total = db.query(func.count(Article.id)).scalar()
    return {"total": total, "by_source": stats}


@app.get("/api/articles/{article_id}", response_model=ArticleOut)
def get_article(article_id: int, db: Session = Depends(get_session)):
    a = db.query(Article).filter(Article.id == article_id).first()
    if not a:
        raise HTTPException(404, "Article not found")
    if not a.ai_insight and a.summary:
        try:
            a.ai_insight = generate_insight(a.title, a.summary or "", a.source_name or "")
            db.commit()
        except Exception as e:
            log.warning("Could not generate AI insight for %d: %s", article_id, e)
    return a


@app.post("/api/chat")
def chat(req: ChatRequest, db: Session = Depends(get_session)):
    try:
        context = retrieve_context(req.message, db)
        reply   = chat_with_ai(req.message, req.history, context)
        return {"reply": reply}
    except Exception as e:
        log.error("Chat endpoint error: %s", e)
        raise HTTPException(500, "Chat service unavailable. Please try again.")


@app.post("/api/refresh")
def manual_refresh(db: Session = Depends(get_session)):
    try:
        totals = fetch_all_feeds(db)
        return {"refreshed": totals}
    except Exception as e:
        log.error("Manual refresh error: %s", e)
        raise HTTPException(500, f"Refresh failed: {e}")


@app.get("/api/sources")
def sources():
    return get_source_meta()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api.server:app", host="0.0.0.0", port=8001, reload=True)
