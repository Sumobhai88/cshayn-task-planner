from django.contrib import admin

from .models import GoogleCalendarCredential, Notification, Reminder, Task, VoiceCommand

admin.site.register(Task)
admin.site.register(Reminder)
admin.site.register(Notification)
admin.site.register(VoiceCommand)
admin.site.register(GoogleCalendarCredential)
