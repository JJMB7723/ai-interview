from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions, status
from django.db.models import Avg, Count
from django.utils import timezone
from datetime import timedelta

from candidates.models import Candidate
from hr.models import HR
from resumes.models import Resume
from interviews.models import MockInterviewSession, LiveInterview
from assessments.models import CandidateAssessmentResult, CodingAssessment
from accounts.permissions import IsHRUser, IsCandidateUser

class CandidateAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsCandidateUser]

    def get(self, request):
        candidate = request.user.candidate_profile

        # Aggregate session statistics (1 query instead of 2)
        mock_sessions = MockInterviewSession.objects.filter(candidate=candidate, completed_at__isnull=False)
        mock_stats = mock_sessions.aggregate(
            total=Count('id'),
            avg_score=Avg('overall_score')
        )
        total_mock_interviews = mock_stats['total']
        avg_interview_score = mock_stats['avg_score'] or 0

        # Aggregate test statistics (1 query instead of 2)
        assessments = CandidateAssessmentResult.objects.filter(candidate=candidate, completed_at__isnull=False)
        assessment_stats = assessments.aggregate(
            total=Count('id'),
            avg_score=Avg('score')
        )
        total_assessments = assessment_stats['total']
        avg_assessment_score = assessment_stats['avg_score'] or 0

        # Fetch ATS metrics (only select ats_score value instead of full object)
        latest_ats = candidate.resumes.filter(is_active=True).values_list('ats_score', flat=True).first() or 0

        # Construct score timeline
        score_history = []
        
        # Mock interviews timeline
        for session in mock_sessions.order_by('completed_at')[:5]:
            score_history.append({
                "name": session.completed_at.strftime('%m/%d'),
                "type": "Mock Interview",
                "score": session.overall_score
            })
            
        # Code tests timeline
        for res in assessments.order_by('completed_at')[:5]:
            score_history.append({
                "name": res.completed_at.strftime('%m/%d'),
                "type": "Assessment",
                "score": res.score
            })

        return Response({
            "total_mock_interviews": total_mock_interviews,
            "avg_interview_score": int(avg_interview_score),
            "total_assessments_completed": total_assessments,
            "avg_assessment_score": int(avg_assessment_score),
            "latest_ats_score": latest_ats,
            "score_history": score_history
        }, status=status.HTTP_200_OK)

class HRAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsHRUser]

    def get(self, request):
        from django.db.models import Q
        
        # Database counts
        total_candidates = Candidate.objects.count()
        total_live_interviews = LiveInterview.objects.count()
        
        # Resume stats: count all and average active ATS in 1 query
        resume_stats = Resume.objects.aggregate(
            total=Count('id'),
            avg_ats=Avg('ats_score', filter=Q(is_active=True))
        )
        total_resumes = resume_stats['total']
        avg_ats = resume_stats['avg_ats'] or 0

        mock_sessions = MockInterviewSession.objects.filter(completed_at__isnull=False)
        
        # Mock session stats: count, average score, success count in 1 query
        mock_stats = mock_sessions.aggregate(
            total=Count('id'),
            avg_score=Avg('overall_score'),
            success_count=Count('id', filter=Q(overall_score__gte=70))
        )
        total_mock_interviews = mock_stats['total']
        avg_interview = mock_stats['avg_score'] or 0
        high_scores_interviews = mock_stats['success_count']
        success_rate = int((high_scores_interviews / total_mock_interviews) * 100) if total_mock_interviews > 0 else 0

        # Database averages
        avg_assessment = CandidateAssessmentResult.objects.filter(completed_at__isnull=False).aggregate(Avg('score'))['score__avg'] or 0

        # Experience breakdown: count all categories in 1 query
        exp_breakdown = Candidate.objects.aggregate(
            junior=Count('id', filter=Q(experience_years__lt=2)),
            mid=Count('id', filter=Q(experience_years__gte=2, experience_years__lt=5)),
            senior=Count('id', filter=Q(experience_years__gte=5))
        )

        experience_distribution = [
            {"name": "Junior (< 2y)", "value": exp_breakdown['junior']},
            {"name": "Mid (2-5y)", "value": exp_breakdown['mid']},
            {"name": "Senior (5y+)", "value": exp_breakdown['senior']}
        ]

        # Stack distribution counts
        stack_distribution = []
        lang_counts = CodingAssessment.objects.values('language').annotate(count=Count('candidateassessmentresult')).order_by('-count')
        for item in lang_counts:
            stack_distribution.append({
                "name": item['language'],
                "value": item['count']
            })

        # Activity over last 7 days (runs only 2 timeline queries instead of 14!)
        activity_timeline = []
        today = timezone.now().date()
        seven_days_ago = today - timedelta(days=6)
        
        mock_sessions_7d = mock_sessions.filter(completed_at__date__gte=seven_days_ago) \
            .values('completed_at__date') \
            .annotate(count=Count('id'))
            
        assessments_7d = CandidateAssessmentResult.objects.filter(completed_at__isnull=False, completed_at__date__gte=seven_days_ago) \
            .values('completed_at__date') \
            .annotate(count=Count('id'))
            
        # Map dates to counts in Python helper dictionaries
        mock_counts = {item['completed_at__date']: item['count'] for item in mock_sessions_7d}
        assessment_counts = {item['completed_at__date']: item['count'] for item in assessments_7d}

        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            day_interviews = mock_counts.get(day, 0)
            day_assessments = assessment_counts.get(day, 0)
            activity_timeline.append({
                "date": day.strftime('%a'),
                "Interviews": day_interviews,
                "Assessments": day_assessments
            })

        return Response({
            "total_candidates": total_candidates,
            "total_resumes": total_resumes,
            "total_live_interviews": total_live_interviews,
            "total_mock_interviews": total_mock_interviews,
            "avg_ats_score": int(avg_ats),
            "avg_assessment_score": int(avg_assessment),
            "avg_interview_score": int(avg_interview),
            "success_rate": success_rate,
            "experience_distribution": experience_distribution,
            "stack_distribution": stack_distribution,
            "activity_timeline": activity_timeline
        }, status=status.HTTP_200_OK)
