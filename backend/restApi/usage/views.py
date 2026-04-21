from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Usage, default_reset_date
from .serializers import UsageSerializer


class UsageDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        usage, _ = Usage.objects.get_or_create(
            user=request.user,
            defaults={"reset_date": default_reset_date()},
        )

        if not usage.reset_date:
            usage.reset_date = default_reset_date()
            usage.save(update_fields=["reset_date"])

        serializer = UsageSerializer(usage)
        return Response(serializer.data)
