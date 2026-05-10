from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.contrib.auth.models import User

from drf_spectacular.utils import extend_schema
from .serializers import RegisterSerializer
from drf_spectacular.utils import extend_schema
from .serializers import ProfileUpdateSerializer
from .serializers import ChangePasswordSerializer

class RegisterView(APIView):

    @extend_schema(
        request=RegisterSerializer,
        responses=RegisterSerializer,
    )
    def post(self, request):
        # Recibe los datos del alta, delega toda la validacion al serializer
        # y devuelve el usuario creado o los errores detectados.
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        # El perfil se construye a partir del usuario autenticado actual;
        # no se acepta un id externo para evitar acceder a otros usuarios.
        u = request.user
        return Response({"id": u.id, "username": u.username, "email": u.email})

    @extend_schema(request=ProfileUpdateSerializer, responses=ProfileUpdateSerializer)
    def put(self, request):
        # partial=True permite actualizar username o email por separado
        # sin obligar al frontend a reenviar siempre ambos campos.
        serializer = ProfileUpdateSerializer(
            request.user, data=request.data, partial=True, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)




class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(request=ChangePasswordSerializer, responses=None)
    def put(self, request):
        # La validacion comprueba la contraseña antigua y la fortaleza
        # de la nueva antes de persistir el cambio.
        serializer = ChangePasswordSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)

        request.user.set_password(serializer.validated_data["new_password"])
        request.user.save()

        return Response({"message": "Password updated"})
