from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from candidates.models import Candidate
from .models import MockInterviewSession, InterviewQuestion

User = get_user_model()

class MockInterviewAPITests(APITestCase):
    def setUp(self):
        # Create candidate user
        self.candidate_user = User.objects.create_user(
            email="candidate@hiresense.ai",
            username="candidate_user",
            password="Password123!",
            role="CANDIDATE"
        )
        self.candidate = Candidate.objects.get(user=self.candidate_user)
        self.sessions_url = reverse('mock-interview-list')

    def test_create_session_generates_questions(self):
        self.client.force_authenticate(user=self.candidate_user)
        data = {
            "stack": "React and Tailwind CSS",
            "experience_level": "Junior"
        }
        
        response = self.client.post(self.sessions_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['stack'], "React and Tailwind CSS")
        self.assertEqual(response.data['experience_level'], "Junior")
        
        # Verify 5 questions were generated and stored in the database
        session_id = response.data['id']
        session = MockInterviewSession.objects.get(id=session_id)
        self.assertEqual(session.questions.count(), 5)
        
        # Check first question content is present
        self.assertTrue(len(session.questions.first().question_text) > 0)

    def test_submit_answers_and_get_evaluation(self):
        self.client.force_authenticate(user=self.candidate_user)
        
        # Create session first
        create_data = {
            "stack": "Django",
            "experience_level": "Mid Level"
        }
        create_response = self.client.post(self.sessions_url, create_data, format='json')
        session_id = create_response.data['id']
        session = MockInterviewSession.objects.get(id=session_id)
        
        # Prepare mock answers dictionary
        answers = {}
        for idx, question in enumerate(session.questions.all()):
            answers[question.id] = f"This is my candidate answer for question {idx+1}."
            
        # Submit answers
        submit_url = reverse('mock-interview-submit-answers', kwargs={'pk': session_id})
        submit_response = self.client.post(submit_url, {"answers": answers}, format='json')
        
        self.assertEqual(submit_response.status_code, status.HTTP_200_OK)
        
        # Verify database fields updated
        session.refresh_from_db()
        self.assertIsNotNone(session.completed_at)
        self.assertTrue(session.overall_score > 0)
        self.assertIsNotNone(session.feedback)
        self.assertIsNotNone(session.improvement_areas)
        
        # Verify questions also have individual scores
        first_q = session.questions.first()
        self.assertTrue(first_q.evaluation_score > 0)
        self.assertIsNotNone(first_q.evaluation_feedback)

class LiveInterviewAPITests(APITestCase):
    def setUp(self):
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
        
        self.live_list_url = reverse('live-interview-list')

    def test_candidate_request_live_interview(self):
        self.client.force_authenticate(user=self.candidate_user)
        data = {
            "title": "Technical Frontend Interview",
            "proposed_slots": ["2026-07-28T10:00:00Z", "2026-07-29T14:00:00Z"]
        }
        
        response = self.client.post(self.live_list_url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'REQUESTED')
        
        # Verify notification was logged
        from notifications.models import Notification
        notif = Notification.objects.filter(user=self.candidate_user).first()
        self.assertIsNotNone(notif)
        self.assertEqual(notif.notification_type, 'INTERVIEW_SCHEDULING')

    def test_hr_accept_and_schedule_live_interview(self):
        self.client.force_authenticate(user=self.candidate_user)
        data = {
            "title": "Technical Backend Interview",
            "proposed_slots": ["2026-07-28T10:00:00Z"]
        }
        create_response = self.client.post(self.live_list_url, data, format='json')
        interview_id = create_response.data['id']
        
        # Authenticate as HR
        self.client.force_authenticate(user=self.hr_user)
        accept_url = reverse('live-interview-accept-interview', kwargs={'pk': interview_id})
        accept_data = {
            "scheduled_time": "2026-07-28T10:00:00Z",
            "meeting_link": "https://meet.google.com/abc-defg-hij",
            "notes": "Be ready to code in Python"
        }
        
        response = self.client.post(accept_url, accept_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'SCHEDULED')
        self.assertEqual(response.data['meeting_link'], "https://meet.google.com/abc-defg-hij")
