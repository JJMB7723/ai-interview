from django.db import models
from django.conf import settings

class Notification(models.Model):
    class Types(models.TextChoices):
        REGISTRATION = 'REGISTRATION', 'Registration'
        PASSWORD_RESET = 'PASSWORD_RESET', 'Password Reset'
        INTERVIEW_SCHEDULING = 'INTERVIEW_SCHEDULING', 'Interview Scheduling'
        ASSESSMENT_COMPLETION = 'ASSESSMENT_COMPLETION', 'Assessment Completion'

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='notifications'
    )
    subject = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(
        max_length=30, 
        choices=Types.choices
    )
    is_sent = models.BooleanField(default=False)
    sent_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Notification ({self.notification_type}) to {self.user.email} - Sent: {self.is_sent}"
