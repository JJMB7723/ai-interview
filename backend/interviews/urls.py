from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import MockInterviewSessionViewSet, LiveInterviewViewSet

router = DefaultRouter()
router.register('sessions', MockInterviewSessionViewSet, basename='mock-interview')
router.register('live', LiveInterviewViewSet, basename='live-interview')

urlpatterns = [
    path('', include(router.urls)),
]
