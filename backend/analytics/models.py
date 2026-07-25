from django.db import models

class AnalyticsSnapshot(models.Model):
    captured_at = models.DateField(auto_now_add=True)
    total_candidates = models.IntegerField(default=0)
    total_interviews = models.IntegerField(default=0)
    total_assessments_completed = models.IntegerField(default=0)
    avg_ats_score = models.FloatField(default=0.0)
    avg_assessment_score = models.FloatField(default=0.0)
    avg_interview_score = models.FloatField(default=0.0)

    def __str__(self):
        return f"Analytics Snapshot - {self.captured_at}"
