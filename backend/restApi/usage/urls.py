from django.urls import path

from .views import UsageDetailView

urlpatterns = [
    # Expone la cuota de mensajes disponible para el usuario autenticado.
    path("", UsageDetailView.as_view()),
]
