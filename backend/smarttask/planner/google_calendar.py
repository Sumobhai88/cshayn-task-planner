from datetime import datetime, timedelta

from django.conf import settings
from django.utils import timezone
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

from .models import GoogleCalendarCredential, Task


def _client_config() -> dict:
    return {
        "web": {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "project_id": "smarttask-ai-planner",
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "redirect_uris": [settings.GOOGLE_REDIRECT_URI],
        }
    }


def build_oauth_flow(state: str) -> Flow:
    return Flow.from_client_config(
        _client_config(),
        scopes=settings.GOOGLE_SCOPES,
        state=state,
        redirect_uri=settings.GOOGLE_REDIRECT_URI,
    )


def save_credentials(user_id: int, credentials: Credentials) -> GoogleCalendarCredential:
    expires_at = credentials.expiry
    if expires_at and timezone.is_naive(expires_at):
        expires_at = timezone.make_aware(expires_at)

    saved, _ = GoogleCalendarCredential.objects.update_or_create(
        user_id=user_id,
        defaults={
            "token": credentials.token,
            "refresh_token": credentials.refresh_token or "",
            "token_uri": credentials.token_uri or "https://oauth2.googleapis.com/token",
            "scopes": list(credentials.scopes or settings.GOOGLE_SCOPES),
            "expires_at": expires_at,
        },
    )
    return saved


def user_credentials(user_id: int) -> Credentials | None:
    record = GoogleCalendarCredential.objects.filter(user_id=user_id).first()
    if not record:
        return None

    return Credentials(
        token=record.token,
        refresh_token=record.refresh_token or None,
        token_uri=record.token_uri,
        client_id=settings.GOOGLE_CLIENT_ID,
        client_secret=settings.GOOGLE_CLIENT_SECRET,
        scopes=record.scopes or settings.GOOGLE_SCOPES,
    )


def sync_task_to_google(task: Task, credentials: Credentials) -> str:
    service = build("calendar", "v3", credentials=credentials)
    start_dt = datetime.combine(task.date, task.time)
    start_iso = timezone.make_aware(start_dt).isoformat()
    end_iso = (timezone.make_aware(start_dt) + timedelta(minutes=30)).isoformat()

    event_body = {
        "summary": task.title,
        "description": task.notes,
        "start": {"dateTime": start_iso},
        "end": {"dateTime": end_iso},
    }

    if task.google_event_id:
        event = (
            service.events()
            .update(calendarId="primary", eventId=task.google_event_id, body=event_body)
            .execute()
        )
    else:
        event = service.events().insert(calendarId="primary", body=event_body).execute()

    task.google_event_id = event["id"]
    task.save(update_fields=["google_event_id"])
    return event["id"]
