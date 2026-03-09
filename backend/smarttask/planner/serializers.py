from django.contrib.auth.models import User
from rest_framework import serializers

from .models import Notification, Reminder, Task, VoiceCommand


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name"]


class ReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reminder
        fields = ["id", "task", "reminder_time", "type", "is_sent", "enabled"]


class TaskSerializer(serializers.ModelSerializer):
    reminders = ReminderSerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = [
            "id",
            "user",
            "title",
            "date",
            "time",
            "priority",
            "notes",
            "status",
            "source",
            "google_event_id",
            "created_at",
            "reminders",
        ]
        read_only_fields = ["created_at", "source", "google_event_id"]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "reminder", "channel", "payload", "delivered", "created_at"]
        read_only_fields = ["created_at"]


class VoiceCommandSerializer(serializers.ModelSerializer):
    class Meta:
        model = VoiceCommand
        fields = ["id", "user", "raw_text", "parsed_payload", "created_task", "created_at"]
        read_only_fields = ["created_at", "created_task"]
