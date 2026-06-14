import os
from datetime import datetime, timezone
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Index
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DB_URL = os.getenv("DATABASE_URL", "sqlite:///./waycup_earth.db")
engine = create_engine(DB_URL, connect_args={"check_same_thread": False})
Session = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


class Article(Base):
    __tablename__ = "articles"

    id           = Column(Integer, primary_key=True)
    title        = Column(Text, nullable=False)
    url          = Column(String(1024), unique=True, nullable=False)
    source_name  = Column(String(64))    # "FAO", "CGIAR", "IWMI", "NASA", "ISRIC"
    source_domain = Column(String(128))   # "fao.org"
    category     = Column(String(64))    # "water", "soil", "climate", "agriculture", "biodiversity", "food_security"
    summary      = Column(Text)           # excerpt ~200 words
    ai_insight   = Column(Text)           # 2-sentence AI summary (optional)
    published_at = Column(DateTime)
    fetched_at   = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    image_url    = Column(Text)
    author       = Column(String(256))


Index("ix_source",   Article.source_name)
Index("ix_category", Article.category)
Index("ix_pub",      Article.published_at)


def init_db():
    Base.metadata.create_all(engine)


def get_session():
    s = Session()
    try:
        yield s
    finally:
        s.close()
