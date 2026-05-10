from django.urls import path
from .views import ChatListCreateView, ChatDetailView, SendMessageView

urlpatterns = [
    # Lista todos los chats del usuario autenticado y permite crear uno nuevo.
    path("", ChatListCreateView.as_view()),
    # Devuelve o elimina un chat concreto identificado por su id.
    path("<int:chat_id>/", ChatDetailView.as_view()),
    # Recibe un mensaje para un chat concreto y dispara la respuesta del modelo.
    path("<int:chat_id>/messages/", SendMessageView.as_view()),
]
