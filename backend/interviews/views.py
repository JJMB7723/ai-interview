from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import MockInterviewSession, InterviewQuestion, LiveInterview
from .serializers import MockInterviewSessionSerializer, LiveInterviewSerializer
from .utils import (
    generate_interview_questions,
    evaluate_interview_answer,
    evaluate_overall_session
)
from candidates.models import Candidate
from accounts.permissions import IsCandidateUser, IsHRUser
from notifications.utils import send_notification_email

class MockInterviewSessionViewSet(viewsets.ModelViewSet):
    queryset = MockInterviewSession.objects.all().order_by('-id')
    serializer_class = MockInterviewSessionSerializer

    def get_permissions(self):
        if self.action in ['create', 'submit_answers']:
            self.permission_classes = [IsCandidateUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.role in ['HR', 'ADMIN']:
                return MockInterviewSession.objects.all().select_related('candidate__user').order_by('-id')
            try:
                candidate = user.candidate_profile
                return MockInterviewSession.objects.filter(candidate=candidate).select_related('candidate__user').order_by('-id')
            except Candidate.DoesNotExist:
                return MockInterviewSession.objects.none()
        return MockInterviewSession.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        candidate = user.candidate_profile
        
        skills = ""
        active_resume = candidate.resumes.filter(is_active=True).first()
        if active_resume and active_resume.skills_identified:
            skills = ", ".join(active_resume.skills_identified)
        elif candidate.skills:
            skills = candidate.skills

        stack = self.request.data.get('stack', 'General Software Engineering')
        experience_level = self.request.data.get('experience_level', 'Mid Level')
        
        session = serializer.save(
            candidate=candidate,
            stack=stack,
            experience_level=experience_level
        )
        
        questions_text = generate_interview_questions(
            skills=skills,
            experience_level=experience_level,
            stack=stack,
            num_questions=5
        )
        
        InterviewQuestion.objects.bulk_create([
            InterviewQuestion(session=session, question_text=q_text)
            for q_text in questions_text
        ])

    @action(detail=True, methods=['post'], url_path='submit-answers')
    def submit_answers(self, request, pk=None):
        session = self.get_object()
        
        if session.completed_at:
            return Response(
                {"detail": "This interview session has already been completed and evaluated."},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        answers_data = request.data.get("answers", {})
        questions = session.questions.all()
        evaluations_list = []
        
        for question in questions:
            answer = answers_data.get(str(question.id)) or answers_data.get(question.id, "")
            eval_res = evaluate_interview_answer(question.question_text, answer)
            
            question.candidate_answer = answer
            question.evaluation_score = eval_res.get("evaluation_score", 0)
            question.evaluation_feedback = eval_res.get("evaluation_feedback", "")
            question.confidence_score = eval_res.get("confidence_score", 0)
            question.save()
            
            evaluations_list.append({
                "question": question.question_text,
                "answer": answer,
                "evaluation_score": question.evaluation_score,
                "evaluation_feedback": question.evaluation_feedback,
                "confidence_score": question.confidence_score
            })
            
        overall_eval = evaluate_overall_session(evaluations_list)
        
        session.overall_score = overall_eval.get("overall_score", 0)
        session.feedback = overall_eval.get("feedback", "")
        session.confidence_rating = overall_eval.get("confidence_rating", "Medium")
        session.improvement_areas = overall_eval.get("improvement_areas", [])
        session.completed_at = timezone.now()
        session.save()
        
        serializer = self.get_serializer(session)
        return Response(serializer.data, status=status.HTTP_200_OK)

class LiveInterviewViewSet(viewsets.ModelViewSet):
    queryset = LiveInterview.objects.all().order_by('-id')
    serializer_class = LiveInterviewSerializer

    def get_permissions(self):
        if self.action in ['create']:
            self.permission_classes = [IsCandidateUser]
        elif self.action in ['accept_interview', 'reject_interview']:
            self.permission_classes = [IsHRUser]
        else:
            self.permission_classes = [permissions.IsAuthenticated]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            if user.role in ['HR', 'ADMIN']:
                return LiveInterview.objects.all().select_related('candidate__user', 'hr__user').order_by('-id')
            try:
                candidate = user.candidate_profile
                return LiveInterview.objects.filter(candidate=candidate).select_related('candidate__user', 'hr__user').order_by('-id')
            except Candidate.DoesNotExist:
                return LiveInterview.objects.none()
        return LiveInterview.objects.none()

    def perform_create(self, serializer):
        user = self.request.user
        candidate = user.candidate_profile
        interview = serializer.save(candidate=candidate, status=LiveInterview.Statuses.REQUESTED)
        
        # Notify Candidate
        send_notification_email(
            user=user,
            subject="Interview Request Received - HireSense AI",
            message=f"Hi {user.first_name},\n\nWe have received your request for a live interview. Our HR team will review your proposed slots: {interview.proposed_slots} and confirm details soon.\n\nBest regards,\nHireSense AI Team",
            notification_type="INTERVIEW_SCHEDULING"
        )

    @action(detail=True, methods=['post'], url_path='accept')
    def accept_interview(self, request, pk=None):
        interview = self.get_object()
        hr = request.user.hr_profile
        
        scheduled_time = request.data.get('scheduled_time')
        meeting_link = request.data.get('meeting_link', '')
        notes = request.data.get('notes', '')
        
        if not scheduled_time:
            return Response({"detail": "scheduled_time is required to confirm an interview."}, status=status.HTTP_400_BAD_REQUEST)
            
        interview.hr = hr
        interview.scheduled_time = scheduled_time
        interview.meeting_link = meeting_link
        interview.status = LiveInterview.Statuses.SCHEDULED
        if notes:
            interview.notes = notes
        interview.save()
        
        # Notify Candidate
        send_notification_email(
            user=interview.candidate.user,
            subject="Your Interview has been Scheduled! - HireSense AI",
            message=f"Hi {interview.candidate.user.first_name},\n\nYour interview '{interview.title}' has been successfully scheduled.\n\nTime: {scheduled_time}\nMeeting Link: {meeting_link}\nNotes: {interview.notes}\n\nBest regards,\nHireSense AI Team",
            notification_type="INTERVIEW_SCHEDULING"
        )
        
        # Notify HR
        send_notification_email(
            user=request.user,
            subject="Interview Scheduled Confirmation - HireSense AI",
            message=f"Hi {request.user.first_name},\n\nYou have confirmed the interview '{interview.title}' with {interview.candidate.user.get_full_name()} for {scheduled_time}.\n\nMeeting Link: {meeting_link}\n\nBest regards,\nHireSense AI Team",
            notification_type="INTERVIEW_SCHEDULING"
        )
        
        serializer = self.get_serializer(interview)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], url_path='reject')
    def reject_interview(self, request, pk=None):
        interview = self.get_object()
        hr = request.user.hr_profile
        
        interview.hr = hr
        interview.status = LiveInterview.Statuses.REJECTED
        interview.save()
        
        # Notify Candidate
        send_notification_email(
            user=interview.candidate.user,
            subject="Update regarding your interview request - HireSense AI",
            message=f"Hi {interview.candidate.user.first_name},\n\nUnfortunately, our recruiting team was unable to schedule an interview matching your request at this time.\n\nBest regards,\nHireSense AI Team",
            notification_type="INTERVIEW_SCHEDULING"
        )
        
        serializer = self.get_serializer(interview)
        return Response(serializer.data, status=status.HTTP_200_OK)
