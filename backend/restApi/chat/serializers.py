from rest_framework import serializers
from .models import Chat, ChatMessage


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ["id", "role", "content", "created_at"]
        read_only_fields = ["id", "created_at"]

class CreateChatSerializer(serializers.Serializer):
    title = serializers.CharField(required=False, allow_blank=True)

class SendMessageSerializer(serializers.Serializer):
    content = serializers.CharField()

class ChatSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = Chat
        fields = ["id", "title", "created_at", "messages"]
        read_only_fields = ["id", "created_at", "messages"]


# ESTO LO VAMOS A USAR DESPUES PARA MENSAJES
class SendMessageSerializer(serializers.Serializer):
    content = serializers.CharField()
