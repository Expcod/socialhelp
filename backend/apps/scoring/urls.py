"""
Scoring app URL configuration
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ScoringCriteriaViewSet, ScoringResultViewSet

router = DefaultRouter()
router.register('criteria', ScoringCriteriaViewSet, basename='scoring-criteria')
router.register('results', ScoringResultViewSet, basename='scoring-result')

urlpatterns = [
    path('', include(router.urls)),
]
