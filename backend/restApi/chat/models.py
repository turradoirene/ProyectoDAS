from django.db import models

# Create your models here.
from django.conf import settings
from django.db import models


class Chat(models.Model):
    # Cada chat pertenece a un unico usuario y se elimina si ese usuario desaparece.
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="chats"
    )
    title = models.CharField(max_length=255, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Chat({self.id}) - {self.user_id}"


class ChatMessage(models.Model):
    # Los roles permiten reconstruir el historial exactamente como lo necesita la IA.
    ROLE_USER = "user"
    ROLE_ASSISTANT = "assistant"
    ROLE_SYSTEM = "system"

    ROLE_CHOICES = [
        (ROLE_USER, "User"),
        (ROLE_ASSISTANT, "Assistant"),
        (ROLE_SYSTEM, "System"),
    ]

    chat = models.ForeignKey(Chat, on_delete=models.CASCADE, related_name="messages")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"Msg({self.id}) chat={self.chat_id} role={self.role}"
