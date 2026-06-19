"""
RSS feed aggregator for WayCup Earth.
Fetches from FAO, CGIAR, IWMI, NASA EarthData, ISRIC with graceful fallbacks.
All content displayed with source attribution and redirects to original.
"""

import re, logging, hashlib
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from typing import Optional

import feedparser
import httpx
from bs4 import BeautifulSoup
from sqlalchemy.orm import Session

from db.database import Article

log = logging.getLogger("aggregator")

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (compatible; WayCupEarthBot/1.0; "
        "+https://earth.waycupchai.com; aggregating public RSS feeds)"
    ),
    "Accept": "application/rss+xml, application/xml, text/xml, */*",
}

SOURCES = [
    {
        "name": "FAO",
        "full_name": "Food and Agriculture Organization of the UN",
        # Primary: Atom feed; fallback: newsroom RSS
        "url": "https://www.fao.org/news/news-home/news-by-date/detail/en/c/1680820/feed/",
        "fallback_url": "https://www.fao.org/feeds/fao-newsroom-rss.xml",
        "domain": "fao.org",
        "category": "food_security",
        "color": "#0066CC",
        "icon": "🌾",
    },
    {
        "name": "CGIAR",
        "full_name": "CGIAR Research Program",
        "url": "https://www.cgiar.org/news/feed/",
        "fallback_url": "https://www.cgiar.org/feed/",
        "domain": "cgiar.org",
        "category": "agriculture",
        "color": "#00A651",
        "icon": "🌱",
    },
    {
        "name": "IWMI",
        "full_name": "International Water Management Institute",
        "url": "https://www.iwmi.org/media/iwmi-news/feed/",
        "fallback_url": "https://www.iwmi.org/feed/",
        "domain": "iwmi.org",
        "category": "water",
        "color": "#0099CC",
        "icon": "💧",
    },
    {
        "name": "NASA EarthData",
        "full_name": "NASA Earth Science Data Program",
        "url": "https://www.earthdata.nasa.gov/feed",
        "fallback_url": "https://www.earthdata.nasa.gov/news/feed",
        "domain": "earthdata.nasa.gov",
        "category": "climate",
        "color": "#0B3D91",
        "icon": "🛸",
    },
    {
        "name": "ISRIC",
        "full_name": "ISRIC – World Soil Information",
        "url": "https://www.isric.org/node/feed",
        "fallback_url": "https://isric.org/index.php/news/rss.xml",
        "domain": "isric.org",
        "category": "soil",
        "color": "#8B4513",
        "icon": "🌍",
    },
]

CATEGORY_KEYWORDS = {
    "soil":          ["soil", "erosion", "land degradation", "sediment", "humus", "topsoil", "carbon sequestration"],
    "water":         ["water", "irrigation", "drought", "rainfall", "groundwater", "aquifer", "basin", "flood", "river"],
    "climate":       ["climate", "temperature", "emission", "carbon", "greenhouse", "warming", "satellite", "atmosphere"],
    "agriculture":   ["agriculture", "crop", "farming", "yield", "food production", "harvest", "seed", "fertilizer"],
    "biodiversity":  ["biodiversity", "ecosystem", "species", "wildlife", "habitat", "conservation", "forest", "deforestation"],
    "food_security": ["food security", "hunger", "nutrition", "malnutrition", "famine", "food system", "sustainable food"],
}


def _detect_category(title: str, summary: str, default: str) -> str:
    text = (title + " " + summary).lower()
    scores = {cat: sum(kw in text for kw in kws) for cat, kws in CATEGORY_KEYWORDS.items()}
    best = max(scores, key=scores.get)
    return best if scores[best] > 0 else default


def _clean_html(raw: str) -> str:
    if not raw:
        return ""
    soup = BeautifulSoup(raw, "lxml")
    text = soup.get_text(separator=" ", strip=True)
    text = re.sub(r"\s+", " ", text).strip()
    words = text.split()
    return " ".join(words[:180]) + ("…" if len(words) > 180 else "")


def _parse_date(entry) -> Optional[datetime]:
    for attr in ("published", "updated"):
        val = getattr(entry, attr, None)
        if val:
            try:
                return parsedate_to_datetime(val).astimezone(timezone.utc).replace(tzinfo=None)
            except Exception:
                pass
    # Try published_parsed (feedparser struct_time)
    parsed = getattr(entry, "published_parsed", None) or getattr(entry, "updated_parsed", None)
    if parsed:
        try:
            import calendar
            return datetime.utcfromtimestamp(calendar.timegm(parsed))
        except Exception:
            pass
    return None


def _fetch_feed(url: str, fallback: Optional[str] = None) -> feedparser.FeedParserDict:
    for attempt_url in filter(None, [url, fallback]):
        try:
            with httpx.Client(
                headers=HEADERS,
                follow_redirects=True,
                timeout=20,
                verify=False,  # some RSS endpoints have cert issues on shared hosting
            ) as c:
                resp = c.get(attempt_url)
                resp.raise_for_status()
                parsed = feedparser.parse(resp.text)
                if parsed.get("entries"):
                    return parsed
                log.warning("Feed %s returned no entries", attempt_url)
        except Exception as e:
            log.warning("Feed %s failed: %s", attempt_url, e)
    return feedparser.FeedParserDict(entries=[])


def fetch_source(source: dict, db: Session) -> int:
    parsed = _fetch_feed(source["url"], source.get("fallback_url"))
    entries = parsed.get("entries", [])
    if not entries:
        log.info("No entries from %s", source["name"])
        return 0

    added = 0
    for entry in entries[:30]:
        url = getattr(entry, "link", None)
        if not url:
            continue
        existing = db.query(Article).filter(Article.url == url).first()
        if existing:
            continue

        title   = getattr(entry, "title", "").strip()
        raw_sum = (
            getattr(entry, "summary", "")
            or getattr(entry, "description", "")
            or ""
        )
        summary  = _clean_html(raw_sum)
        category = _detect_category(title, summary, source["category"])

        # Image from media_content or enclosure
        image_url = None
        for media in getattr(entry, "media_content", []):
            image_url = media.get("url")
            break
        if not image_url:
            for enc in getattr(entry, "enclosures", []):
                if enc.get("type", "").startswith("image"):
                    image_url = enc.get("url")
                    break

        author = getattr(entry, "author", None) or source["full_name"]

        article = Article(
            title         = title,
            url           = url,
            source_name   = source["name"],
            source_domain = source["domain"],
            category      = category,
            summary       = summary,
            published_at  = _parse_date(entry),
            image_url     = image_url,
            author        = author,
        )
        db.add(article)
        added += 1

    if added:
        db.commit()
    log.info("Saved %d new articles from %s", added, source["name"])
    return added


def fetch_all_feeds(db: Session) -> dict:
    totals = {}
    for source in SOURCES:
        try:
            count = fetch_source(source, db)
            totals[source["name"]] = count
        except Exception as e:
            log.error("Error fetching %s: %s", source["name"], e)
            totals[source["name"]] = 0
    return totals


def get_source_meta() -> list:
    return [
        {
            "name": s["name"],
            "full_name": s["full_name"],
            "domain": s["domain"],
            "color": s["color"],
            "icon": s["icon"],
        }
        for s in SOURCES
    ]
