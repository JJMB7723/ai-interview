from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CodingAssessmentViewSet, CandidateAssessmentResultViewSet

router = DefaultRouter()
router.register('tests', CodingAssessmentViewSet, basename='coding-test')
router.register('results', CandidateAssessmentResultViewSet, basename='test-result')

urlpatterns = [
    path('', include(router.urls)),
]
