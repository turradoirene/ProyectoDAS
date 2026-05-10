from django.apps import AppConfig



class UsageConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "usage"

    def ready(self):
        # Importa las signals al arrancar para asegurar la creacion automatica de Usage por usuario.
        import usage.signals  # noqa
