from datetime import date, datetime, timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Reminder, Task, VoiceCommand
from .serializers import ReminderSerializer, TaskSerializer, VoiceCommandSerializer
from .services import daily_grouped_tasks
from .tasks import queue_reminder_dispatch
from .voice_parser import parse_hinglish_command


def _get_or_create_user(user_id: int):
    user_model = get_user_model()
    user = user_model.objects.filter(id=user_id).first()
    if not user:
        user = user_model.objects.create_user(username=f"user{user_id}", password="changeme123")
    return user


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer

    def create(self, request, *args, **kwargs):
        payload = request.data.copy()
        user_id = int(payload.get("user", 1))
        reminder_minutes = int(payload.pop("reminder_minutes", 0))
        user = _get_or_create_user(user_id)
        payload["user"] = user.id

        serializer = self.get_serializer(data=payload)
        serializer.is_valid(raise_exception=True)
        task = serializer.save()

        task_datetime = datetime.combine(task.date, task.time)
        reminder_dt = timezone.make_aware(task_datetime - timedelta(minutes=reminder_minutes))
        reminder = Reminder.objects.create(
            task=task,
            reminder_time=reminder_dt,
            type=Reminder.ReminderType.BROWSER,
        )
        try:
            queue_reminder_dispatch(reminder.id, reminder.reminder_time)
        except Exception as e:
            print(f"Warning: Could not queue reminder: {e}")

        return Response(
            {
                "task": TaskSerializer(task).data,
                "reminder": ReminderSerializer(reminder).data,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(detail=False, methods=["get"], url_path="dashboard")
    def dashboard(self, request):
        user_id = int(request.query_params.get("user_id", 1))
        grouped = daily_grouped_tasks(user_id=user_id)

        return Response(
            {
                "today": TaskSerializer(grouped.get("today", []), many=True).data,
                "tomorrow": TaskSerializer(grouped.get("tomorrow", []), many=True).data,
                "upcoming": TaskSerializer(grouped.get("upcoming", []), many=True).data,
            }
        )


class ReminderViewSet(viewsets.ModelViewSet):
    queryset = Reminder.objects.all()
    serializer_class = ReminderSerializer


class VoiceCommandViewSet(viewsets.ModelViewSet):
    queryset = VoiceCommand.objects.all()
    serializer_class = VoiceCommandSerializer

    @action(detail=False, methods=["post"], url_path="parse-and-create")
    def parse_and_create(self, request):
        user_id = int(request.data.get("user", 1))
        raw_text = request.data.get("raw_text", "")
        reminder_minutes = int(request.data.get("reminder_minutes", 0))

        if not raw_text:
            return Response({"detail": "raw_text is required."}, status=status.HTTP_400_BAD_REQUEST)

        parsed = parse_hinglish_command(raw_text)
        user = _get_or_create_user(user_id)

        parsed_date = datetime.fromisoformat(parsed["date"]).date()
        parsed_time = datetime.fromisoformat(f"2000-01-01T{parsed['time']}").time()

        task = Task.objects.create(
            user=user,
            title=parsed["title"],
            date=parsed_date,
            time=parsed_time,
            source="voice",
        )

        task_datetime = datetime.combine(task.date, task.time)
        reminder_dt = timezone.make_aware(task_datetime - timedelta(minutes=reminder_minutes))

        reminder = Reminder.objects.create(
            task=task,
            reminder_time=reminder_dt,
            type=Reminder.ReminderType.BROWSER,
        )
        try:
            queue_reminder_dispatch(reminder.id, reminder.reminder_time)
        except Exception as e:
            print(f"Warning: Could not queue reminder: {e}")

        voice = VoiceCommand.objects.create(
            user=user,
            raw_text=raw_text,
            parsed_payload=parsed,
            created_task=task,
        )

        return Response(
            {
                "voice_command": VoiceCommandSerializer(voice).data,
                "task": TaskSerializer(task).data,
                "reminder": ReminderSerializer(reminder).data,
            },
            status=status.HTTP_201_CREATED,
        )


class PendingNotificationsView(APIView):
    def get(self, request):
        """Return due, unsent reminders for pending tasks."""
        user_id = int(request.query_params.get("user_id", 1))
        now = timezone.now()

        pending = Reminder.objects.filter(
            task__user_id=user_id,
            reminder_time__lte=now,
            is_sent=False,
            enabled=True,
            task__status=Task.Status.PENDING,
        ).select_related("task").order_by("reminder_time")[:20]

        data = []
        for reminder in pending:
            data.append({
                "reminder_id": reminder.id,
                "task_title": reminder.task.title,
                "reminder_time": reminder.reminder_time,
                "task_id": reminder.task.id,
            })

        return Response({"pending_notifications": data})
