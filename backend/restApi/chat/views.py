from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

from .models import Chat, ChatMessage
from usage.models import Usage
from ai.llm_service import call_llm

# Create your views here.

class SendMessageView(APIView):

    def post(self, request, chat_id):

        user = request.user
        content = request.data.get("content")

        if not content:
            return Response(
                {"error": "Content is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Obtener chat del usuario
        chat = get_object_or_404(Chat, id=chat_id, user=user)

        # 🔒 Comprobar límite
        usage = user.usage

        if usage.messages_used >= usage.messages_limit:
            return Response(
                {"error": "Message limit reached"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # 1️⃣ Guardar mensaje del usuario
        ChatMessage.objects.create(
            chat=chat,
            role=ChatMessage.ROLE_USER,
            content=content,
        )

        # 2️⃣ Obtener historial completo
        messages = chat.messages.order_by("created_at")

        llm_messages = [
            {"role": msg.role, "content": msg.content}
            for msg in messages
        ]

        # 3️⃣ Llamar al LLM
        llm_response = call_llm(llm_messages)

        # 4️⃣ Guardar respuesta IA
        ChatMessage.objects.create(
            chat=chat,
            role=ChatMessage.ROLE_ASSISTANT,
            content=llm_response,
        )

        # 5️⃣ Incrementar usage
        usage.messages_used += 1
        usage.save()

        return Response(
            {"response": llm_response},
            status=status.HTTP_200_OK,
        )
