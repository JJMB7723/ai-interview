from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CandidateProfileViewSet

router = DefaultRouter()
router.register('profiles', CandidateProfileViewSet, basename='candidate-profile')

urlpatterns = [
    path('', include(router.urls)),
]
