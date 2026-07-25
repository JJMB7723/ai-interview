from rest_framework import viewsets, permissions
from .models import Candidate
from .serializers import CandidateProfileSerializer
from accounts.permissions import IsCandidateUser

class CandidateProfileViewSet(viewsets.ModelViewSet):
    queryset = Candidate.objects.all().order_by('-id')
    serializer_class = CandidateProfileSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            # Authenticated users (Candidates, HR, Admins) can view profile listings or individual profiles
            self.permission_classes = [permissions.IsAuthenticated]
        else:
            # Only the candidate themselves (or an Admin) can modify their profile
            self.permission_classes = [IsCandidateUser]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            # HR and Admins can view all candidates. Candidates can only see their own profile.
            if user.role in ['HR', 'ADMIN']:
                return Candidate.objects.all()
            return Candidate.objects.filter(user=user)
        return Candidate.objects.none()
