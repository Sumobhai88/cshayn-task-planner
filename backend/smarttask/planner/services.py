from collections import defaultdict
from datetime import date

from .models import Task


def daily_grouped_tasks(user_id: int) -> dict:
    """Build dashboard buckets for today, tomorrow, and upcoming tasks."""
    today = date.today()
    tomorrow = date.fromordinal(today.toordinal() + 1)

    tasks = Task.objects.filter(user_id=user_id).order_by("date", "time")

    grouped = defaultdict(list)
    for task in tasks:
        if task.date == today:
            grouped["today"].append(task)
        elif task.date == tomorrow:
            grouped["tomorrow"].append(task)
        elif task.date > tomorrow:
            grouped["upcoming"].append(task)

    return grouped
