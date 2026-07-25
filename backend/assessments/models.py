from django.db import models
from django.conf import settings
from candidates.models import Candidate

class CodingAssessment(models.Model):
    LANGUAGE_CHOICES = [
        ('HTML', 'HTML'),
        ('CSS', 'CSS'),
        ('JavaScript', 'JavaScript'),
        ('Python', 'Python'),
        ('Django', 'Django'),
        ('SQL', 'SQL')
    ]
    
    DIFFICULTY_CHOICES = [
        ('Easy', 'Easy'),
        ('Medium', 'Medium'),
        ('Hard', 'Hard')
    ]

    title = models.CharField(max_length=150)
    language = models.CharField(max_length=50, choices=LANGUAGE_CHOICES)
    difficulty = models.CharField(max_length=50, choices=DIFFICULTY_CHOICES, default='Medium')
    duration_minutes = models.IntegerField(default=30)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, 
        related_name='created_assessments'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.language})"

class AssessmentQuestion(models.Model):
    assessment = models.ForeignKey(
        CodingAssessment, 
        on_delete=models.CASCADE, 
        related_name='questions'
    )
    title = models.CharField(max_length=150)
    prompt = models.TextField()
    starting_code = models.TextField(blank=True, null=True, help_text="Starter code templates")
    test_cases = models.JSONField(help_text="Format: [{'input': 'arg', 'output': 'expected'}]", default=list)
    points = models.IntegerField(default=10)

    def __str__(self):
        return f"Q: {self.title} ({self.assessment.title})"

class CandidateAssessmentResult(models.Model):
    candidate = models.ForeignKey(
        Candidate, 
        on_delete=models.CASCADE, 
        related_name='assessment_results'
    )
    assessment = models.ForeignKey(CodingAssessment, on_delete=models.CASCADE)
    score = models.IntegerField(default=0, help_text="Final grade percentage (0-100)")
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    submitted_answers = models.JSONField(default=dict, help_text="Dictionary maps question_id to submitted answer code")
    is_evaluated = models.BooleanField(default=False)
    feedback = models.TextField(blank=True, null=True, help_text="AI or system feedback on coding practices")

    def __str__(self):
        return f"{self.candidate.user.email} - {self.assessment.title} - Score: {self.score}%"
