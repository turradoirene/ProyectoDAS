from django.test import TestCase

# Create your tests here.

from django.test import TestCase
from rest_framework.test import APIClient


class UsageAPITests(TestCase):
    REGISTER_URL = "/api/users/register/"
    LOGIN_URL = "/api/auth/login/"
    USAGE_URL = "/api/usage/"

    def setUp(self):
        self.client = APIClient()

    def create_authed(self, username="testuser", email="test@example.com", password="PasswordA1"):
        # Helper de autenticacion para centrarse luego en la forma de la respuesta de usage.
        r = self.client.post(
            self.REGISTER_URL,
            {"username": username, "email": email, "password": password, "password2": password},
            format="json",
        )
        self.assertEqual(r.status_code, 201, r.data)

        r2 = self.client.post(self.LOGIN_URL, {"username": username, "password": password}, format="json")
        self.assertEqual(r2.status_code, 200, r2.data)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {r2.data['access']}")

    def test_usage_requires_auth(self):
        r = self.client.get(self.USAGE_URL)
        self.assertIn(r.status_code, (401, 403))

    def test_usage_get_ok_shape(self):
        self.create_authed()
        r = self.client.get(self.USAGE_URL)
        self.assertEqual(r.status_code, 200, r.data)

        # según la guía: messages_used/messages_limit/reset_date
        self.assertIn("messages_used", r.data)
        self.assertIn("messages_limit", r.data)
        self.assertIn("reset_date", r.data)

        self.assertIsInstance(r.data["messages_used"], int)
        self.assertIsInstance(r.data["messages_limit"], int)
        self.assertTrue(r.data["reset_date"])  # string ISO normalmente
