"""
Assistance app URL configuration
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AssistanceTypeViewSet, AssistanceRecordViewSet

router = DefaultRouter()
router.register('types', AssistanceTypeViewSet, basename='assistance-type')
router.register('records', AssistanceRecordViewSet, basename='assistance-record')

urlpatterns = [
    path('', include(router.urls)),
]
