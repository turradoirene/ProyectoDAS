from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import timedelta

from .models import Usage

User = get_user_model()


@receiver(post_save, sender=User)
def create_user_usage(sender, instance, created, **kwargs):
    if created:
        Usage.objects.create(
            user=instance,
            messages_used=0,
            messages_limit=100,
            reset_date=timezone.now().date() + timedelta(days=30)
        )
