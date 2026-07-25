from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import CodingAssessment, AssessmentQuestion, CandidateAssessmentResult
from .serializers import (
    CodingAssessmentSerializer,
    CandidateAssessmentResultSerializer
)
from .utils import evaluate_candidate_code
from accounts.permissions import IsHRUser, IsCandidateUser
from candidates.models import Candidate

class CodingAssessmentViewSet(viewsets.ModelViewSet):
    queryset = CodingAssessment.objects.all().order_by('-id')
    serializer_class = CodingAssessmentSerializer

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            self.permission_classes = [IsHRUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

class CandidateAssessmentResultViewSet(viewsets.ModelViewSet):
    queryset = CandidateAssessmentResult.objects.all().order_by('-id')
    serializer_class = CandidateAssessmentResultSerializer

    def get_permissions(self):
        if self.action in ['start_test', 'submit_test']:
            self.permission_classes = [IsCandidateUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.role in ['HR', 'ADMIN']:
                return CandidateAssessmentResult.objects.all().select_related('candidate__user', 'assessment').order_by('-id')
            try:
                candidate = user.candidate_profile
                return CandidateAssessmentResult.objects.filter(candidate=candidate).select_related('candidate__user', 'assessment').order_by('-id')
            except Candidate.DoesNotExist:
                return CandidateAssessmentResult.objects.none()
        return CandidateAssessmentResult.objects.none()

    @action(detail=False, methods=['post'], url_path='start')
    def start_test(self, request):
        user = self.request.user
        candidate = user.candidate_profile
        assessment_id = request.data.get('assessment_id')
        
        try:
            assessment = CodingAssessment.objects.get(id=assessment_id)
        except CodingAssessment.DoesNotExist:
            return Response({"detail": "Assessment not found."}, status=status.HTTP_404_NOT_FOUND)

        # Check for active or completed test attempt
        existing_result = CandidateAssessmentResult.objects.filter(
            candidate=candidate, 
            assessment=assessment
        ).first()

        if existing_result:
            if existing_result.completed_at:
                return Response(
                    {"detail": "You have already completed this assessment."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            # Return active test for resumption
            serializer = self.get_serializer(existing_result)
            return Response(serializer.data, status=status.HTTP_200_OK)

        # Create session start record
        result = CandidateAssessmentResult.objects.create(
            candidate=candidate,
            assessment=assessment,
            started_at=timezone.now()
        )
        serializer = self.get_serializer(result)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'], url_path='submit')
    def submit_test(self, request, pk=None):
        result = self.get_object()
        
        if result.completed_at:
            return Response(
                {"detail": "This assessment has already been submitted."},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        submitted_answers = request.data.get("answers", {})  # Format: {"<question_id>": "code"}
        
        questions = result.assessment.questions.all()
        total_points = sum([q.points for q in questions])
        earned_points = 0
        feedback_log = []

        for question in questions:
            code = submitted_answers.get(str(question.id)) or submitted_answers.get(question.id, "")
            
            # Auto-review candidate code submission
            eval_res = evaluate_candidate_code(
                question_prompt=question.prompt,
                submitted_code=code,
                test_cases=question.test_cases,
                language=result.assessment.language
            )
            
            question_score = eval_res.get("score", 0)  # Rated 0 to 10
            question_points = (float(question_score) / 10.0) * question.points
            earned_points += question_points
            
            feedback_log.append(
                f"Question: '{question.title}' - Points: {question_points:.1f}/{question.points}\nReview: {eval_res.get('feedback', '')}\n"
            )
            
        # Calculate percentage score
        score_percent = int((earned_points / total_points) * 100) if total_points > 0 else 0
        
        result.score = score_percent
        result.submitted_answers = submitted_answers
        result.completed_at = timezone.now()
        result.is_evaluated = True
        result.feedback = "\n".join(feedback_log)
        result.save()
        
        serializer = self.get_serializer(result)
        return Response(serializer.data, status=status.HTTP_200_OK)
