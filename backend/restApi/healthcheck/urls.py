from django.urls import path

from .views import HealthcheckView

# Ruta minima para comprobar que backend e integracion con IA estan operativos.
urlpatterns = [path("", HealthcheckView.as_view(), name="Healthcheck")]
