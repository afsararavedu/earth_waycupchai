import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger

log = logging.getLogger("scheduler")
_scheduler = None


def start_scheduler(refresh_fn, hours: int = 6):
    global _scheduler
    _scheduler = BackgroundScheduler(timezone="UTC")
    _scheduler.add_job(
        refresh_fn,
        trigger=IntervalTrigger(hours=hours),
        id="feed_refresh",
        name="Refresh RSS feeds",
        replace_existing=True,
        misfire_grace_time=300,
    )
    _scheduler.start()
    log.info("Scheduler started — feeds refresh every %d hours", hours)


def stop_scheduler():
    if _scheduler and _scheduler.running:
        _scheduler.shutdown(wait=False)
