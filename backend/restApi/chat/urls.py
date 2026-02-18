from django.urls import path
from .views import SendMessageView

urlpatterns = [
    path("<int:chat_id>/messages/", SendMessageView.as_view(), name="send-message"),
]
