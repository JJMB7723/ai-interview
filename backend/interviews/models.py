from django.db import models
from candidates.models import Candidate
from hr.models import HR

class MockInterviewSession(models.Model):
    candidate = models.ForeignKey(
        Candidate, 
        on_delete=models.CASCADE, 
        related_name='interview_sessions'
    )
    stack = models.CharField(max_length=100, help_text="e.g., Python Django, MERN, React")
    experience_level = models.CharField(max_length=50, help_text="e.g., Junior, Mid, Senior")
    
    overall_score = models.IntegerField(default=0, help_text="Overall assessment score (0-100)")
    feedback = models.TextField(blank=True, null=True, help_text="Overall performance feedback")
    confidence_rating = models.CharField(max_length=50, blank=True, null=True, help_text="e.g., Low, Medium, High")
    improvement_areas = models.JSONField(blank=True, null=True, help_text="List of areas to improve")
    
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)

    def __str__(self):
        return f"Mock Interview ({self.stack}) for {self.candidate.user.email} - Score: {self.overall_score}"

class InterviewQuestion(models.Model):
    session = models.ForeignKey(
        MockInterviewSession, 
        on_delete=models.CASCADE, 
        related_name='questions'
    )
    question_text = models.TextField()
    candidate_answer = models.TextField(blank=True, null=True)
    
    # Evaluation per question
    evaluation_score = models.IntegerField(default=0, help_text="Score for this specific answer (0-100)")
    evaluation_feedback = models.TextField(blank=True, null=True, help_text="Specific feedback on this answer")
    confidence_score = models.IntegerField(default=0, help_text="AI estimated confidence of the candidate (0-100)")
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Question for session {self.session.id}: {self.question_text[:50]}..."

class LiveInterview(models.Model):
    class Statuses(models.TextChoices):
        REQUESTED = 'REQUESTED', 'Requested'
        SCHEDULED = 'SCHEDULED', 'Scheduled'
        REJECTED = 'REJECTED', 'Rejected'
        RESCHEDULED = 'RESCHEDULED', 'Rescheduled'
        COMPLETED = 'COMPLETED', 'Completed'

    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, related_name='live_interviews')
    hr = models.ForeignKey(HR, on_delete=models.SET_NULL, null=True, blank=True, related_name='scheduled_interviews')
    title = models.CharField(max_length=150, default="Technical Interview")
    scheduled_time = models.DateTimeField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=Statuses.choices, default=Statuses.REQUESTED)
    proposed_slots = models.JSONField(help_text="List of ISO datetimes representing slots proposed by candidate", default=list)
    meeting_link = models.URLField(blank=True, null=True, max_length=500)
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.candidate.user.email} - Status: {self.status}"
