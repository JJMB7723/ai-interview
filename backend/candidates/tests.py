from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model
from .models import Candidate

User = get_user_model()

class CandidateProfileTests(APITestCase):
    def setUp(self):
        # Create test users
        self.candidate_user = User.objects.create_user(
            email="cand@hiresense.ai",
            username="cand_user",
            password="Password123!",
            role="CANDIDATE"
        )
        self.hr_user = User.objects.create_user(
            email="hr@hiresense.ai",
            username="hr_user",
            password="Password123!",
            role="HR"
        )
        
        self.profile = Candidate.objects.get(user=self.candidate_user)
        self.profile_url = reverse('candidate-profile-detail', kwargs={'pk': self.profile.id})
        self.list_url = reverse('candidate-profile-list')

    def test_profile_automatically_created(self):
        self.assertIsNotNone(self.profile)
        self.assertEqual(self.profile.experience_years, 0)

    def test_candidate_can_update_own_profile(self):
        self.client.force_authenticate(user=self.candidate_user)
        update_data = {
            "skills": "Python, Django, React",
            "experience_years": 3,
            "education": "BS Computer Science",
            "bio": "Full stack dev"
        }
        response = self.client.patch(self.profile_url, update_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.experience_years, 3)
        self.assertEqual(self.profile.skills, "Python, Django, React")

    def test_hr_can_view_all_profiles(self):
        self.client.force_authenticate(user=self.hr_user)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # HR can see all candidates in the list
        self.assertEqual(len(response.data['results']), 1)

    def test_candidate_cannot_view_other_profiles(self):
        # Create another candidate
        other_user = User.objects.create_user(
            email="other@hiresense.ai",
            username="other_user",
            password="Password123!",
            role="CANDIDATE"
        )
        
        self.client.force_authenticate(user=self.candidate_user)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Even though there are 2 candidates now, candidate_user can only retrieve their own in list view
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['id'], self.profile.id)
