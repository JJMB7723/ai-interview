from rest_framework import serializers
from .models import MockInterviewSession, InterviewQuestion, LiveInterview

class InterviewQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = InterviewQuestion
        fields = '__all__'
        read_only_fields = (
            'id', 
            'session', 
            'question_text', 
            'evaluation_score', 
            'evaluation_feedback', 
            'confidence_score', 
            'created_at'
        )

class MockInterviewSessionSerializer(serializers.ModelSerializer):
    questions = InterviewQuestionSerializer(many=True, read_only=True)
    candidate_name = serializers.CharField(source='candidate.user.get_full_name', read_only=True)

    class Meta:
        model = MockInterviewSession
        fields = '__all__'
        read_only_fields = (
            'id', 
            'candidate', 
            'overall_score', 
            'feedback', 
            'confidence_rating', 
            'improvement_areas', 
            'created_at', 
            'completed_at'
        )

class LiveInterviewSerializer(serializers.ModelSerializer):
    candidate_name = serializers.CharField(source='candidate.user.get_full_name', read_only=True)
    hr_name = serializers.CharField(source='hr.user.get_full_name', read_only=True)
    candidate_email = serializers.CharField(source='candidate.user.email', read_only=True)

    class Meta:
        model = LiveInterview
        fields = '__all__'
        read_only_fields = ('id', 'candidate', 'hr', 'created_at', 'updated_at')
