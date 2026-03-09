from django.contrib.auth.models import User
from django.db import models


class Task(models.Model):
    class Priority(models.TextChoices):
        LOW = "low", "Low"
        MEDIUM = "medium", "Medium"
        HIGH = "high", "High"

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        DONE = "done", "Done"

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="tasks")
    title = models.CharField(max_length=255)
    date = models.DateField()
    time = models.TimeField()
    priority = models.CharField(max_length=10, choices=Priority.choices, default=Priority.MEDIUM)
    notes = models.TextField(blank=True)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING)
    source = models.CharField(max_length=30, default="manual")
    google_event_id = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["date", "time"]

    def __str__(self) -> str:
        return f"{self.title} ({self.date} {self.time})"


class Reminder(models.Model):
    class ReminderType(models.TextChoices):
        BROWSER = "browser", "Browser"
        VOICE = "voice", "Voice"
        EMAIL = "email", "Email"
        WHATSAPP = "whatsapp", "WhatsApp"

    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name="reminders")
    reminder_time = models.DateTimeField()
    type = models.CharField(max_length=20, choices=ReminderType.choices, default=ReminderType.BROWSER)
    is_sent = models.BooleanField(default=False)
    enabled = models.BooleanField(default=True)

    class Meta:
        ordering = ["reminder_time"]


class Notification(models.Model):
    reminder = models.ForeignKey(Reminder, on_delete=models.CASCADE, related_name="notifications")
    channel = models.CharField(max_length=30)
    payload = models.JSONField(default=dict)
    delivered = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)


class VoiceCommand(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="voice_commands")
    raw_text = models.TextField()
    parsed_payload = models.JSONField(default=dict)
    created_task = models.ForeignKey(Task, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class GoogleCalendarCredential(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="google_calendar_credential")
    token = models.TextField()
    refresh_token = models.TextField(blank=True)
    token_uri = models.URLField(default="https://oauth2.googleapis.com/token")
    scopes = models.JSONField(default=list)
    expires_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
