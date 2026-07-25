from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import HRProfileViewSet

router = DefaultRouter()
router.register('profiles', HRProfileViewSet, basename='hr-profile')

urlpatterns = [
    path('', include(router.urls)),
]
