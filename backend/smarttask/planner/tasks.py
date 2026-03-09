from datetime import timedelta

from celery import shared_task
from django.utils import timezone

from .models import Notification, Reminder


@shared_task
def dispatch_reminder(reminder_id: int) -> dict:
    reminder = Reminder.objects.filter(id=reminder_id).select_related("task").first()
    if not reminder:
        return {"status": "missing", "reminder_id": reminder_id}

    if reminder.is_sent:
        return {"status": "already-sent", "reminder_id": reminder_id}

    payload = {
        "task_title": reminder.task.title,
        "task_date": reminder.task.date.isoformat(),
        "task_time": reminder.task.time.isoformat(),
        "message": f"Reminder: {reminder.task.title} in 10 minutes",
    }

    Notification.objects.create(
        reminder=reminder,
        channel=reminder.type,
        payload=payload,
        delivered=True,
    )

    reminder.is_sent = True
    reminder.save(update_fields=["is_sent"])

    return {"status": "delivered", "reminder_id": reminder_id}


@shared_task
def schedule_due_reminders() -> dict:
    now = timezone.now()
    horizon = now + timedelta(minutes=1)
    due = Reminder.objects.filter(is_sent=False, reminder_time__lte=horizon)
    queued = 0

    for reminder in due:
        dispatch_reminder.delay(reminder.id)
        queued += 1

    return {"queued": queued}


def queue_reminder_dispatch(reminder_id: int, reminder_time):
    # Schedule a one-off Celery task exactly at reminder timestamp.
    try:
        dispatch_reminder.apply_async(args=[reminder_id], eta=reminder_time)
    except Exception:
        # Keep the request flow alive in local/dev when broker is unavailable.
        dispatch_reminder.delay(reminder_id)
