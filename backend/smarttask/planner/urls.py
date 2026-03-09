from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    PendingNotificationsView,
    ReminderViewSet,
    TaskViewSet,
    VoiceCommandViewSet,
)

router = DefaultRouter()
router.register("tasks", TaskViewSet, basename="task")
router.register("reminders", ReminderViewSet, basename="reminder")
router.register("voice-commands", VoiceCommandViewSet, basename="voice-command")

urlpatterns = [
    path("notifications/pending/", PendingNotificationsView.as_view(), name="pending-notifications"),
    path("", include(router.urls)),
]
