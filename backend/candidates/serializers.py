from rest_framework import serializers
from .models import Candidate
from accounts.serializers import UserSerializer

class CandidateProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = Candidate
        fields = '__all__'
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')
