from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone


def default_reset_date():
    # La cuota se reinicia 30 dias despues de crear el registro de uso.
    return timezone.localdate() + timedelta(days=30)


class Usage(models.Model):
    # Relacion uno a uno: cada usuario tiene un unico contador de uso asociado.
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="usage"
    )
    messages_used = models.PositiveIntegerField(default=0)
    messages_limit = models.PositiveIntegerField(default=100)
    reset_date = models.DateField(default=default_reset_date)

    def __str__(self) -> str:
        return f"Usage({self.user_id}): {self.messages_used}/{self.messages_limit}"
