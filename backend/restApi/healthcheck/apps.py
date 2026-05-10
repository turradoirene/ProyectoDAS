from django.apps import AppConfig


class HealthcheckConfig(AppConfig):
    # Registro de la app que expone el endpoint de comprobacion del servicio.
    name = 'healthcheck'
