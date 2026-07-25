from django.urls import path
from .views import CandidateAnalyticsView, HRAnalyticsView

urlpatterns = [
    path('candidate/', CandidateAnalyticsView.as_view(), name='candidate_analytics'),
    path('hr/', HRAnalyticsView.as_view(), name='hr_analytics'),
]
