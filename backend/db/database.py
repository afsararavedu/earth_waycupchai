import os
from datetime import datetime, timezone
from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Index, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

DB_URL = os.getenv("DATABASE_URL", "sqlite:///./waycup_earth.db")
_is_sqlite = DB_URL.startswith("sqlite")

# SQLite: enable WAL mode + no check_same_thread so scheduler thread can write safely.
# PostgreSQL: use connection pooling with pre-ping to recover from dropped connections.
if _is_sqlite:
    engine = create_engine(
        DB_URL,
        connect_args={"check_same_thread": False},
        pool_pre_ping=True,
    )

    @event.listens_for(engine, "connect")
    def _set_wal(dbapi_conn, _):
        dbapi_conn.execute("PRAGMA journal_mode=WAL")
        dbapi_conn.execute("PRAGMA synchronous=NORMAL")
else:
    engine = create_engine(
        DB_URL,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
    )

Session = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


class Article(Base):
    __tablename__ = "articles"

    id            = Column(Integer, primary_key=True)
    title         = Column(Text, nullable=False)
    url           = Column(String(1024), unique=True, nullable=False)
    source_name   = Column(String(64))
    source_domain = Column(String(128))
    category      = Column(String(64))
    summary       = Column(Text)
    ai_insight    = Column(Text)
    published_at  = Column(DateTime)
    fetched_at    = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    image_url     = Column(Text)
    author        = Column(String(256))


Index("ix_source",   Article.source_name)
Index("ix_category", Article.category)
Index("ix_pub",      Article.published_at)


def init_db():
    Base.metadata.create_all(engine)


def get_session():
    s = Session()
    try:
        yield s
    except Exception:
        s.rollback()
        raise
    finally:
        s.close()
