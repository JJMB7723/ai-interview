from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from candidates.models import Candidate
from .models import CodingAssessment, AssessmentQuestion, CandidateAssessmentResult

User = get_user_model()

class CodingAssessmentAPITests(APITestCase):
    def setUp(self):
        # Create users
        self.candidate_user = User.objects.create_user(
            email="candidate@hiresense.ai",
            username="candidate_user",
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
        
        # Create an assessment as HR
        self.assessment = CodingAssessment.objects.create(
            title="Python Functions 101",
            language="Python",
            difficulty="Easy",
            duration_minutes=20,
            created_by=self.hr_user
        )
        
        # Add a question
        self.question = AssessmentQuestion.objects.create(
            assessment=self.assessment,
            title="Reverse String",
            prompt="Write a function that reverses a string.",
            starting_code="def reverse_string(s):\n    pass",
            test_cases=[{"input": "hello", "output": "olleh"}],
            points=10
        )

        self.start_url = reverse('test-result-start-test')

    def test_hr_can_create_assessment(self):
        self.client.force_authenticate(user=self.hr_user)
        create_url = reverse('coding-test-list')
        data = {
            "title": "Django Advanced Views",
            "language": "Django",
            "difficulty": "Hard",
            "duration_minutes": 45
        }
        response = self.client.post(create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CodingAssessment.objects.filter(title="Django Advanced Views").count(), 1)

    def test_candidate_cannot_create_assessment(self):
        self.client.force_authenticate(user=self.candidate_user)
        create_url = reverse('coding-test-list')
        data = {
            "title": "Hack Python",
            "language": "Python",
            "duration_minutes": 10
        }
        response = self.client.post(create_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_candidate_takes_assessment_flow(self):
        self.client.force_authenticate(user=self.candidate_user)
        
        # 1. Start the test
        start_response = self.client.post(self.start_url, {"assessment_id": self.assessment.id}, format='json')
        self.assertEqual(start_response.status_code, status.HTTP_201_CREATED)
        result_id = start_response.data['id']
        
        result = CandidateAssessmentResult.objects.get(id=result_id)
        self.assertFalse(result.is_evaluated)
        self.assertEqual(result.score, 0)
        
        # 2. Submit answers
        submit_url = reverse('test-result-submit-test', kwargs={'pk': result_id})
        answers = {
            self.question.id: "def reverse_string(s):\n    return s[::-1]"
        }
        submit_response = self.client.post(submit_url, {"answers": answers}, format='json')
        
        self.assertEqual(submit_response.status_code, status.HTTP_200_OK)
        self.assertTrue(submit_response.data['is_evaluated'])
        self.assertTrue(submit_response.data['score'] > 0)
        self.assertIsNotNone(submit_response.data['feedback'])
