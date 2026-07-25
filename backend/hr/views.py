from rest_framework import viewsets, permissions
from .models import HR
from .serializers import HRProfileSerializer
from accounts.permissions import IsHRUser

class HRProfileViewSet(viewsets.ModelViewSet):
    queryset = HR.objects.all().order_by('-id')
    serializer_class = HRProfileSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            self.permission_classes = [permissions.IsAuthenticated]
        else:
            self.permission_classes = [IsHRUser]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.role in ['HR', 'ADMIN']:
                return HR.objects.all()
        return HR.objects.none()
