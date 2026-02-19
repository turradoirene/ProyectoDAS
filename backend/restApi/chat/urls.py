from django.urls import path
from .views import ChatListCreateView, ChatDetailView, SendMessageView

urlpatterns = [
    path("", ChatListCreateView.as_view()),
    path("<int:chat_id>/", ChatDetailView.as_view()),
    path("<int:chat_id>/messages/", SendMessageView.as_view()),
]
