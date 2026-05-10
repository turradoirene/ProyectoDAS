from django.test import TestCase

# Create your tests here.

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from usage.models import Usage


class UsersAPITests(TestCase):
    REGISTER_URL = "/api/users/register/"
    PROFILE_URL = "/api/users/profile/"
    CHANGE_PASSWORD_URL = "/api/users/profile/password/"
    LOGIN_URL = "/api/auth/login/"
    REFRESH_URL = "/api/auth/refresh/"

    def setUp(self):
        self.client = APIClient()

    def register(self, username="testuser", email="test@example.com", password="PasswordA1"):
        # Helper para no repetir el payload valido de registro en cada prueba.
        payload = {
            "username": username,
            "email": email,
            "password": password,
            "password2": password,
        }
        return self.client.post(self.REGISTER_URL, payload, format="json")

    def login(self, username="testuser", password="PasswordA1"):
        return self.client.post(self.LOGIN_URL, {"username": username, "password": password}, format="json")

    def auth(self, access: str):
        # Inyecta el JWT en el cliente de test para simular peticiones autenticadas.
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

    def create_authed_user(self, username="testuser", email="test@example.com", password="PasswordA1"):
        # Crea un usuario real y deja el cliente preparado para probar endpoints privados.
        r = self.register(username=username, email=email, password=password)
        self.assertEqual(r.status_code, 201, r.data)

        r2 = self.login(username=username, password=password)
        self.assertEqual(r2.status_code, 200, r2.data)
        self.assertIn("access", r2.data)
        self.assertIn("refresh", r2.data)

        self.auth(r2.data["access"])
        return User.objects.get(username=username), r2.data

    # ---------- Register ----------
    def test_register_ok_creates_user_and_usage(self):
        r = self.register()
        self.assertEqual(r.status_code, 201, r.data)

        self.assertTrue(User.objects.filter(username="testuser").exists())

        # signal: debe existir usage para el user
        u = User.objects.get(username="testuser")
        self.assertTrue(Usage.objects.filter(user=u).exists())

    def test_register_rejects_duplicate_username(self):
        self.register(username="dup", email="a@a.com")
        r = self.register(username="dup", email="b@b.com")
        self.assertEqual(r.status_code, 400)
        self.assertIn("username", r.data)

    def test_register_rejects_invalid_email(self):
        r = self.client.post(
            self.REGISTER_URL,
            {"username": "x", "email": "not-an-email", "password": "PasswordA1", "password2": "PasswordA1"},
            format="json",
        )
        self.assertEqual(r.status_code, 400)
        self.assertIn("email", r.data)

    def test_register_rejects_password_mismatch(self):
        r = self.client.post(
            self.REGISTER_URL,
            {"username": "x", "email": "x@x.com", "password": "PasswordA1", "password2": "PasswordA2"},
            format="json",
        )
        self.assertEqual(r.status_code, 400)

    def test_register_rejects_password_without_uppercase(self):
        r = self.register(username="nou", email="nou@x.com", password="passwordabc1")
        self.assertEqual(r.status_code, 400)

    def test_register_rejects_password_without_lowercase(self):
        r = self.register(username="nol", email="nol@x.com", password="PASSWORDABC1")
        self.assertEqual(r.status_code, 400)

    def test_register_rejects_too_short_password(self):
        # tu serializer exige len(password) > 8
        r = self.register(username="short", email="short@x.com", password="PassA1a")  # 7 chars
        self.assertEqual(r.status_code, 400)

    # ---------- Auth ----------
    def test_login_returns_tokens(self):
        self.register()
        r = self.login()
        self.assertEqual(r.status_code, 200, r.data)
        self.assertIn("access", r.data)
        self.assertIn("refresh", r.data)

    def test_refresh_returns_new_access(self):
        self.register()
        r = self.login()
        refresh = r.data["refresh"]

        r2 = self.client.post(self.REFRESH_URL, {"refresh": refresh}, format="json")
        self.assertEqual(r2.status_code, 200, r2.data)
        self.assertIn("access", r2.data)

    # ---------- Profile ----------
    def test_profile_requires_auth(self):
        r = self.client.get(self.PROFILE_URL)
        self.assertIn(r.status_code, (401, 403))

    def test_profile_get_ok(self):
        self.create_authed_user()
        r = self.client.get(self.PROFILE_URL)
        self.assertEqual(r.status_code, 200, r.data)
        self.assertIn("id", r.data)
        self.assertIn("username", r.data)
        self.assertIn("email", r.data)

    def test_profile_put_updates(self):
        u, _ = self.create_authed_user()
        r = self.client.put(self.PROFILE_URL, {"username": "newname"}, format="json")
        self.assertEqual(r.status_code, 200, r.data)

        u.refresh_from_db()
        self.assertEqual(u.username, "newname")

    def test_profile_put_rejects_username_taken(self):
        self.create_authed_user(username="u1", email="u1@x.com")
        self.client.credentials()
        self.register(username="u2", email="u2@x.com", password="PasswordA1")

        r_login = self.login(username="u1", password="PasswordA1")
        self.auth(r_login.data["access"])

        r = self.client.put(self.PROFILE_URL, {"username": "u2"}, format="json")
        self.assertEqual(r.status_code, 400)
        self.assertIn("username", r.data)

    # ---------- Password ----------
    def test_change_password_ok(self):
        u, _ = self.create_authed_user()
        r = self.client.put(
            self.CHANGE_PASSWORD_URL,
            {"old_password": "PasswordA1", "new_password": "NewPasswordA1"},
            format="json",
        )
        self.assertEqual(r.status_code, 200, r.data)

        self.client.credentials()
        r2 = self.login(username=u.username, password="NewPasswordA1")
        self.assertEqual(r2.status_code, 200, r2.data)

    def test_change_password_wrong_old_password(self):
        self.create_authed_user()
        r = self.client.put(
            self.CHANGE_PASSWORD_URL,
            {"old_password": "WRONG", "new_password": "NewPasswordA1"},
            format="json",
        )
        self.assertEqual(r.status_code, 400)
        self.assertIn("old_password", r.data)
