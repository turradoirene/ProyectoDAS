from django.contrib.auth import get_user_model
from django.db.models.signals import post_save
from django.dispatch import receiver

from .models import Usage, default_reset_date

User = get_user_model()


@receiver(post_save, sender=User)
def create_usage_for_user(sender, instance, created, **kwargs):
    # Al crear un usuario nuevo se asegura automaticamente su registro de cuota,
    # para que el chat pueda consultar usage sin pasos manuales posteriores.
    if created:
        Usage.objects.get_or_create(
            user=instance,
            defaults={"reset_date": default_reset_date()},
        )
