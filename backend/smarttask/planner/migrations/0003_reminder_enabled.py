from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("planner", "0002_google_calendar_and_task_event"),
    ]

    operations = [
        migrations.AddField(
            model_name="reminder",
            name="enabled",
            field=models.BooleanField(default=True),
        ),
    ]
