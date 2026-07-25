from django.db import models
from django.conf import settings

class Candidate(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='candidate_profile'
    )
    skills = models.TextField(blank=True, null=True, help_text="Comma-separated or JSON list of skills")
    experience_years = models.IntegerField(default=0)
    education = models.TextField(blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    location = models.CharField(max_length=100, blank=True, null=True)
    linkedin = models.URLField(blank=True, null=True, max_length=300)
    portfolio = models.URLField(blank=True, null=True, max_length=300)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Candidate: {self.user.email}"
