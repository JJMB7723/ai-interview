from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from django.utils import timezone
from candidates.models import Candidate
from interviews.models import MockInterviewSession

User = get_user_model()

class AnalyticsAPITests(APITestCase):
    def setUp(self):
        # Create users
        self.candidate_user = User.objects.create_user(
            email="cand@hiresense.ai",
            username="cand_user",
            password="Password123!",
            role="CANDIDATE"
        )
        self.candidate = Candidate.objects.get(user=self.candidate_user)
        
        self.hr_user = User.objects.create_user(
            email="hr@hiresense.ai",
            username="hr_user",
            password="Password123!",
            role="HR"
        )
        
        # Add some mock activity
        self.session = MockInterviewSession.objects.create(
            candidate=self.candidate,
            stack="React",
            experience_level="Junior",
            overall_score=85,
            completed_at=timezone.now()
        )
        
        self.candidate_url = reverse('candidate_analytics')
        self.hr_url = reverse('hr_analytics')

    def test_candidate_analytics_retrieval(self):
        self.client.force_authenticate(user=self.candidate_user)
        response = self.client.get(self.candidate_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_mock_interviews'], 1)
        self.assertEqual(response.data['avg_interview_score'], 85)

    def test_hr_analytics_retrieval(self):
        self.client.force_authenticate(user=self.hr_user)
        response = self.client.get(self.hr_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_candidates'], 1)
        self.assertEqual(response.data['total_mock_interviews'], 1)
