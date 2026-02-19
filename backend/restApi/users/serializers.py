from django.contrib.auth.models import User
from rest_framework import serializers
import re


class RegisterSerializer(serializers.ModelSerializer):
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
        if not re.match(r"[^@]+@[^@]+\.(com|es|org|net)", value):
            raise serializers.ValidationError("Invalid email format.")
        return value

    def validate(self, data):
        password = data.get("password")
        password2 = data.get("password2")

        if password != password2:
            raise serializers.ValidationError("Passwords do not match.")

        if len(password) <= 8:
            raise serializers.ValidationError("Password must be longer than 8 characters.")

        if not any(c.isupper() for c in password):
            raise serializers.ValidationError("Password must contain at least one uppercase letter.")

        if not any(c.islower() for c in password):
            raise serializers.ValidationError("Password must contain at least one lowercase letter.")

        return data

    def create(self, validated_data):
        validated_data.pop("password2")
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data["email"],
            password=validated_data["password"]
        )
        return user
