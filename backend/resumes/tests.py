from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from candidates.models import Candidate
from .models import Resume

User = get_user_model()

class ResumeAPITests(APITestCase):
    def setUp(self):
        # Create users
        self.candidate_user = User.objects.create_user(
            email="candidate@hiresense.ai",
            username="candidate_user",
            password="Password123!",
            role="CANDIDATE"
        )
        self.hr_user = User.objects.create_user(
            email="hr@hiresense.ai",
            username="hr_user",
            password="Password123!",
            role="HR"
        )
        
        self.candidate = Candidate.objects.get(user=self.candidate_user)
        self.upload_url = reverse('resume-list')

    def test_resume_upload_and_analysis_trigger(self):
        self.client.force_authenticate(user=self.candidate_user)
        
        # Create a mock PDF file (header only to pass standard validator)
        pdf_content = b"%PDF-1.4 Mock PDF Content for Testing PyPDF2 Extraction"
        mock_file = SimpleUploadedFile("resume.pdf", pdf_content, content_type="application/pdf")
        
        response = self.client.post(self.upload_url, {"file": mock_file, "is_active": "true"}, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('ats_score', response.data)
        
        # Retrieve the resume from DB
        resume = Resume.objects.get(id=response.data['id'])
        self.assertEqual(resume.candidate, self.candidate)
        self.assertTrue(resume.is_active)
        # Should have run mock AI analysis and populated mock values
        self.assertEqual(resume.ats_score, 82)  # Default mock score in utils.py fallback
        self.assertIn("Python", resume.skills_identified)

        # Candidate profile skills should be updated dynamically
        self.candidate.refresh_from_db()
        self.assertIsNotNone(self.candidate.skills)
        self.assertIn("Python", self.candidate.skills)

    def test_unauthorized_user_cannot_upload(self):
        # HR user has a role of HR, so they cannot perform candidate actions like resume upload
        self.client.force_authenticate(user=self.hr_user)
        pdf_content = b"%PDF-1.4 Mock PDF"
        mock_file = SimpleUploadedFile("resume.pdf", pdf_content, content_type="application/pdf")
        
        response = self.client.post(self.upload_url, {"file": mock_file}, format='multipart')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
