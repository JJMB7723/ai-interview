from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status
from django.contrib.auth import get_user_model

User = get_user_model()

class AuthenticationTests(APITestCase):
    def setUp(self):
        self.register_url = reverse('register')
        self.login_url = reverse('login')
        self.me_url = reverse('user_me')
        self.logout_url = reverse('logout')

        self.candidate_data = {
            "email": "candidate@hiresense.ai",
            "username": "candidate_test",
            "password": "SecurePassword123!",
            "first_name": "Test",
            "last_name": "Candidate",
            "role": "CANDIDATE",
            "phone_number": "1234567890"
        }

    def test_candidate_registration(self):
        response = self.client.post(self.register_url, self.candidate_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['email'], self.candidate_data['email'])
        self.assertEqual(response.data['role'], 'CANDIDATE')
        self.assertNotIn('password', response.data)

    def test_login_and_retrieve_profile(self):
        # First register
        self.client.post(self.register_url, self.candidate_data, format='json')

        # Login
        login_data = {
            "email": self.candidate_data['email'],
            "password": self.candidate_data['password']
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertEqual(response.data['user']['email'], self.candidate_data['email'])
        
        # Access protected route
        token = response.data['access']
        self.client.credentials(HTTP_AUTHORIZATION='Bearer ' + token)
        
        me_response = self.client.get(self.me_url)
        self.assertEqual(me_response.status_code, status.HTTP_200_OK)
        self.assertEqual(me_response.data['email'], self.candidate_data['email'])

    def test_login_invalid_credentials(self):
        login_data = {
            "email": "wrong@hiresense.ai",
            "password": "WrongPassword"
        }
        response = self.client.post(self.login_url, login_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
