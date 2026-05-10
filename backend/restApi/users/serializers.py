import re

from django.contrib.auth import get_user_model
from django.contrib.auth.models import User
from rest_framework import serializers


EMAIL_REGEX = r"^[^\s@]+@[^\s@]+\.[^\s@]+$"


def validate_password_rules(password):
    # Reglas de complejidad compartidas entre registro y cambio de contraseña.
    if len(password) < 8:
        raise serializers.ValidationError("Password must be at least 8 characters long.")

    if not any(char.isupper() for char in password):
        raise serializers.ValidationError("Password must contain at least one uppercase letter.")

    if not any(char.islower() for char in password):
        raise serializers.ValidationError("Password must contain at least one lowercase letter.")


class RegisterSerializer(serializers.ModelSerializer):
    # password2 no se guarda: solo existe para confirmar en el momento del registro.
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ["username", "email", "password", "password2"]

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists.")
        return value

    def validate_email(self, value):
        if not re.match(EMAIL_REGEX, value):
            raise serializers.ValidationError("Invalid email format.")
        return value

    def validate(self, data):
        # Validacion cruzada porque depende de comparar dos campos del formulario.
        password = data.get("password")
        password2 = data.get("password2")

        if password != password2:
            raise serializers.ValidationError("Passwords do not match.")

        validate_password_rules(password)

        return data

    def create(self, validated_data):
        # Se usa create_user para que Django aplique hash seguro a la contraseña.
        validated_data.pop("password2")
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"],
        )
        return user


User = get_user_model()


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("username", "email")

    def validate_username(self, value):
        # El usuario puede mantener su username actual, pero no duplicar el de otra cuenta.
        user = self.context["request"].user
        if User.objects.exclude(pk=user.pk).filter(username=value).exists():
            raise serializers.ValidationError("Username already taken")
        return value

    def validate_email(self, value):
        # Se valida formato y unicidad excluyendo al propio usuario autenticado.
        user = self.context["request"].user
        if not re.match(EMAIL_REGEX, value):
            raise serializers.ValidationError("Invalid email format.")
        if User.objects.exclude(pk=user.pk).filter(email=value).exists():
            raise serializers.ValidationError("Email already in use")
        return value


class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_old_password(self, value):
        # Solo el propietario de la cuenta puede autorizar el cambio con su clave actual.
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Old password is incorrect")
        return value

    def validate_new_password(self, value):
        # Reutiliza exactamente las mismas reglas de complejidad del registro.
        validate_password_rules(value)
        return value
