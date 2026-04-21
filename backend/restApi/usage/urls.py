from django.urls import path

from .views import UsageDetailView

urlpatterns = [
    path("", UsageDetailView.as_view()),
]
