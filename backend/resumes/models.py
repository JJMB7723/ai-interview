from django.db import models
from candidates.models import Candidate

class Resume(models.Model):
    candidate = models.ForeignKey(
        Candidate, 
        on_delete=models.CASCADE, 
        related_name='resumes'
    )
    file = models.FileField(upload_to='resumes/')
    extracted_text = models.TextField(blank=True, null=True)
    
    # AI Analysis Output Fields
    skills_identified = models.JSONField(blank=True, null=True, help_text="List of technical/soft skills")
    strengths = models.JSONField(blank=True, null=True, help_text="List of candidate strengths")
    weaknesses = models.JSONField(blank=True, null=True, help_text="List of areas for development")
    suggestions = models.JSONField(blank=True, null=True, help_text="Detailed improvement suggestions")
    recommended_roles = models.JSONField(blank=True, null=True, help_text="List of matches for roles")
    ats_score = models.IntegerField(default=0, help_text="ATS Compatibility score (0-100)")
    
    is_active = models.BooleanField(default=True, help_text="Designates if this is the candidate's active resume")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Resume for {self.candidate.user.email} (Uploaded: {self.uploaded_at.strftime('%Y-%m-%d %H:%M')})"
