from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from django.contrib.auth.models import User

from drf_spectacular.utils import extend_schema
from .serializers import RegisterSerializer


class RegisterView(APIView):
    
    @extend_schema(
        request=RegisterSerializer,
        responses=RegisterSerializer,
    )
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
        })

    def put(self, request):
        user = request.user

        user.username = request.data.get("username", user.username)
        user.email = request.data.get("email", user.email)
        user.save()

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
        })


class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def put(self, request):
        user = request.user

        new_password = request.data.get("password")

        if not new_password:
            return Response(
                {"error": "Password required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()

        return Response({"message": "Password updated"})
