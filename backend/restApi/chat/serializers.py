from rest_framework import serializers
from .models import Chat, ChatMessage


class ChatMessageSerializer(serializers.ModelSerializer):
    # Expone cada mensaje ya listo para que el frontend lo pinte en orden cronologico.
    class Meta:
        model = ChatMessage
        fields = ["id", "role", "content", "created_at"]
        read_only_fields = ["id", "created_at"]

class CreateChatSerializer(serializers.Serializer):
    # El titulo es opcional porque puede generarse automaticamente con el primer mensaje.
    title = serializers.CharField(required=False, allow_blank=True)

class ChatSerializer(serializers.ModelSerializer):
    # Incluye tambien los mensajes para que el detalle del chat salga completo en una sola respuesta.
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = Chat
        fields = ["id", "title", "created_at", "messages"]
        read_only_fields = ["id", "created_at", "messages"]


# ESTO LO VAMOS A USAR DESPUES PARA MENSAJES
class SendMessageSerializer(serializers.Serializer):
    # Serializer minimo: el backend solo necesita el texto del mensaje enviado por el usuario.
    content = serializers.CharField()
