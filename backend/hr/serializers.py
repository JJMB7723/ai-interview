from rest_framework import serializers
from .models import HR
from accounts.serializers import UserSerializer

class HRProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = HR
        fields = '__all__'
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')
