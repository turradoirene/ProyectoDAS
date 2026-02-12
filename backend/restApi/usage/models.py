from django.db import models

# Create your models here.
from django.conf import settings
from django.db import models


class Usage(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="usage"
    )
    messages_used = models.PositiveIntegerField(default=0)
    messages_limit = models.PositiveIntegerField(default=100)
    reset_date = models.DateField(null=True, blank=True)

    def __str__(self) -> str:
        return f"Usage({self.user_id}): {self.messages_used}/{self.messages_limit}"
