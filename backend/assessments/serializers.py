from rest_framework import serializers
from .models import CodingAssessment, AssessmentQuestion, CandidateAssessmentResult

class AssessmentQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AssessmentQuestion
        fields = '__all__'

class CodingAssessmentSerializer(serializers.ModelSerializer):
    questions = AssessmentQuestionSerializer(many=True, read_only=True)
    question_count = serializers.IntegerField(source='questions.count', read_only=True)

    class Meta:
        model = CodingAssessment
        fields = '__all__'
        read_only_fields = ('id', 'created_by', 'created_at')

class CandidateAssessmentResultSerializer(serializers.ModelSerializer):
    assessment_title = serializers.CharField(source='assessment.title', read_only=True)
    assessment_language = serializers.CharField(source='assessment.language', read_only=True)
    candidate_name = serializers.CharField(source='candidate.user.get_full_name', read_only=True)

    class Meta:
        model = CandidateAssessmentResult
        fields = '__all__'
        read_only_fields = ('id', 'candidate', 'score', 'started_at', 'completed_at', 'is_evaluated', 'feedback')
