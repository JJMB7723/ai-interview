from rest_framework import serializers
from .models import Resume

class ResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Resume
        fields = '__all__'
        read_only_fields = (
            'id', 
            'candidate', 
            'extracted_text', 
            'skills_identified', 
            'strengths', 
            'weaknesses', 
            'suggestions', 
            'recommended_roles', 
            'ats_score', 
            'uploaded_at'
        )
