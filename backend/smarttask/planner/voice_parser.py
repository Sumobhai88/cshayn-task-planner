import re
from datetime import date, datetime, timedelta


def parse_hinglish_command(text: str) -> dict:
    """Very simple parser for commands like: Kal 5 baje Raju ke sath meeting add karo."""
    normalized = text.lower().strip()
    task_date = date.today()

    if "kal" in normalized:
        task_date = task_date + timedelta(days=1)

    time_match = re.search(r"(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje)?", normalized)
    hour = 9
    minute = 0
    if time_match:
        hour = int(time_match.group(1))
        minute = int(time_match.group(2) or 0)
        period = time_match.group(3) or ""
        
        # Handle "baje" as afternoon/evening (PM) if hour is 1-12
        if ("baje" in period or "pm" in period) and hour < 12:
            hour += 12
        elif "am" in period and hour == 12:  # 12 AM is midnight
            hour = 0

    parsed_time = datetime.strptime(f"{hour:02d}:{minute:02d}", "%H:%M").time()

    title = text
    for token in ["add karo", "task", "reminder", "kal"]:
        title = title.replace(token, "")
    title = re.sub(r"\b\d{1,2}(:\d{2})?\s*(am|pm|baje)?\b", "", title, flags=re.IGNORECASE).strip()
    if not title:
        title = "Voice Task"

    return {
        "title": title,
        "date": task_date.isoformat(),
        "time": parsed_time.strftime("%H:%M:%S"),
    }
