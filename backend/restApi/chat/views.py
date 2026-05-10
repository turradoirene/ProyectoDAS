from django.shortcuts import get_object_or_404
from django.db import transaction
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Chat, ChatMessage
from .serializers import ChatSerializer, SendMessageSerializer
from ai.llm_service import call_llm

from drf_spectacular.utils import extend_schema
from .serializers import ChatSerializer, SendMessageSerializer, CreateChatSerializer

# ---------------------------
# LISTAR Y CREAR CHATS
# ---------------------------


class ChatListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # El listado solo devuelve los chats del usuario autenticado, ordenados del mas reciente al mas antiguo.
        chats = request.user.chats.all().order_by("-created_at")
        serializer = ChatSerializer(chats, many=True)
        return Response(serializer.data)

    @extend_schema(
        request=CreateChatSerializer,
        responses=ChatSerializer,
    )
    def post(self, request):
        # Crear un chat vacio permite abrir una nueva conversacion incluso antes de enviar el primer mensaje.
        serializer = CreateChatSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        chat = Chat.objects.create(
            user=request.user,
            title=serializer.validated_data.get("title", ""),
        )

        response_serializer = ChatSerializer(chat)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


# ---------------------------
# VER Y BORRAR CHAT
# ---------------------------

class ChatDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, chat_id):
        # get_object_or_404 garantiza a la vez existencia del chat y pertenencia al usuario actual.
        chat = get_object_or_404(Chat, id=chat_id, user=request.user)
        serializer = ChatSerializer(chat)
        return Response(serializer.data)

    def delete(self, request, chat_id):
        # El borrado se restringe tambien por propietario para que un usuario no pueda borrar chats ajenos.
        chat = get_object_or_404(Chat, id=chat_id, user=request.user)
        chat.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ---------------------------
# ENVIAR MENSAJE + IA
# ---------------------------
class SendMessageView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        request=SendMessageSerializer,
        responses={200: dict},
    )
    def post(self, request, chat_id):
        # Este endpoint concentra el flujo completo de una interaccion:
        # validar entrada, guardar mensaje humano, consultar IA, guardar respuesta y actualizar cuota.
        serializer = SendMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        content = serializer.validated_data["content"]
        user = request.user

        chat = get_object_or_404(Chat, id=chat_id, user=user)

        usage = user.usage
        if usage.messages_used >= usage.messages_limit:
            # El limite se comprueba antes de llamar al modelo para no consumir recursos innecesarios.
            return Response(
                {"error": "Message limit reached"},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            with transaction.atomic():
                # La transaccion evita dejar la conversacion a medias
                # si falla cualquiera de los pasos posteriores.
                ChatMessage.objects.create(
                    chat=chat,
                    role=ChatMessage.ROLE_USER,
                    content=content,
                )

                if not chat.title:
                    # Si el chat nace sin titulo, el primer mensaje sirve como resumen rapido.
                    chat.title = content[:60].strip()
                    chat.save(update_fields=["title"])

                messages = chat.messages.order_by("created_at")
                # Se reconstruye el historial en el formato exacto que espera el servicio LLM.
                llm_messages = [
                    {"role": msg.role, "content": msg.content}
                    for msg in messages
                ]

                llm_response = call_llm(llm_messages)

                ChatMessage.objects.create(
                    chat=chat,
                    role=ChatMessage.ROLE_ASSISTANT,
                    content=llm_response,
                )

                usage.messages_used += 1
                # Solo se incrementa el contador si todo el intercambio ha terminado correctamente.
                usage.save(update_fields=["messages_used"])
        except Exception:
            # Se ocultan detalles internos del proveedor y se devuelve un error estable al frontend.
            return Response(
                {"error": "Unable to get a response from the model"},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response({"response": llm_response})
