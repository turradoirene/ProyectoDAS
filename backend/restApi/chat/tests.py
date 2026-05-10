from django.test import TestCase

# Create your tests here.
from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APIClient

from chat.models import Chat, ChatMessage
from usage.models import Usage
from django.contrib.auth.models import User


class ChatAPITests(TestCase):
    REGISTER_URL = "/api/users/register/"
    LOGIN_URL = "/api/auth/login/"

    CHATS_URL = "/api/chats/"
    # Según tus chat/urls.py :contentReference[oaicite:2]{index=2}
    def CHAT_DETAIL_URL(self, chat_id: int) -> str:
        return f"/api/chats/{chat_id}/"

    def SEND_MESSAGE_URL(self, chat_id: int) -> str:
        return f"/api/chats/{chat_id}/messages/"

    def setUp(self):
        self.client = APIClient()

    def register_and_login(self, username="testuser", email="test@example.com", password="PasswordA1"):
        # Prepara un usuario autenticado para reutilizarlo en todos los escenarios del chat.
        r = self.client.post(
            self.REGISTER_URL,
            {"username": username, "email": email, "password": password, "password2": password},
            format="json",
        )
        self.assertEqual(r.status_code, 201, r.data)

        r2 = self.client.post(self.LOGIN_URL, {"username": username, "password": password}, format="json")
        self.assertEqual(r2.status_code, 200, r2.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r2.data['access']}")
        return User.objects.get(username=username)

    def test_chat_list_requires_auth(self):
        r = self.client.get(self.CHATS_URL)
        self.assertIn(r.status_code, (401, 403))

    def test_create_chat_list_detail_delete(self):
        user = self.register_and_login()

        r_create = self.client.post(self.CHATS_URL, {"title": "Mi chat"}, format="json")
        self.assertEqual(r_create.status_code, 201, r_create.data)
        chat_id = r_create.data["id"]

        r_list = self.client.get(self.CHATS_URL)
        self.assertEqual(r_list.status_code, 200)
        self.assertTrue(any(c["id"] == chat_id for c in r_list.data))

        r_detail = self.client.get(self.CHAT_DETAIL_URL(chat_id))
        self.assertEqual(r_detail.status_code, 200)

        self.assertTrue(Chat.objects.filter(id=chat_id, user=user).exists())

        r_del = self.client.delete(self.CHAT_DETAIL_URL(chat_id))
        self.assertIn(r_del.status_code, (200, 204))
        self.assertFalse(Chat.objects.filter(id=chat_id).exists())

    @patch("chat.views.call_llm", return_value="Respuesta mock")
    def test_send_message_creates_two_messages_and_increments_usage(self, _mock_llm):
        user = self.register_and_login()

        # Se crea primero un chat real porque el endpoint de mensajes siempre necesita un chat previo.
        r_chat = self.client.post(self.CHATS_URL, {"title": "Chat IA"}, format="json")
        self.assertEqual(r_chat.status_code, 201, r_chat.data)
        chat_id = r_chat.data["id"]

        # Se fuerza una cuota conocida para comprobar exactamente como cambia tras enviar un mensaje.
        usage = Usage.objects.get(user=user)
        usage.messages_used = 0
        usage.messages_limit = 100
        usage.save()

        r = self.client.post(self.SEND_MESSAGE_URL(chat_id), {"content": "Hola IA"}, format="json")
        self.assertEqual(r.status_code, 200, r.data)
        self.assertIn("response", r.data)
        self.assertEqual(r.data["response"], "Respuesta mock")

        usage.refresh_from_db()
        self.assertEqual(usage.messages_used, 1)

        msgs = ChatMessage.objects.filter(chat_id=chat_id)
        self.assertEqual(msgs.count(), 2)
        self.assertEqual(msgs.filter(role=ChatMessage.ROLE_USER).count(), 1)
        self.assertEqual(msgs.filter(role=ChatMessage.ROLE_ASSISTANT).count(), 1)

    @patch("chat.views.call_llm", return_value="Respuesta mock")
    def test_send_message_returns_403_when_limit_reached(self, _mock_llm):
        user = self.register_and_login()

        r_chat = self.client.post(self.CHATS_URL, {"title": "Limite"}, format="json")
        self.assertEqual(r_chat.status_code, 201, r_chat.data)
        chat_id = r_chat.data["id"]

        usage = Usage.objects.get(user=user)
        usage.messages_limit = 1
        usage.messages_used = 1
        usage.save()

        r = self.client.post(self.SEND_MESSAGE_URL(chat_id), {"content": "Hola"}, format="json")
        self.assertEqual(r.status_code, 403, r.data)
        self.assertIn("error", r.data)
        self.assertEqual(r.data["error"], "Message limit reached")
