from rest_framework import serializers
from .models import Usage


class UsageSerializer(serializers.ModelSerializer):
    # El frontend solo necesita datos de lectura para mostrar la cuota disponible.
    class Meta:
        model = Usage
        fields = ["messages_used", "messages_limit", "reset_date"]
        read_only_fields = ["messages_used", "messages_limit", "reset_date"]
