from django.urls import path
from .views import RegisterView, ProfileView, ChangePasswordView

urlpatterns = [
    # Alta publica de nuevos usuarios.
    path("register/", RegisterView.as_view()),
    # Lectura y actualizacion del perfil del usuario autenticado.
    path("profile/", ProfileView.as_view()),
    # Cambio de contraseña separado del resto del perfil por seguridad y validacion especifica.
    path("profile/password/", ChangePasswordView.as_view()),
]
