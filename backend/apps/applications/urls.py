"""
Applications app URL configuration
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ApplicationViewSet, ApplicationHistoryViewSet, ApplicationDocumentViewSet

router = DefaultRouter()
router.register('', ApplicationViewSet, basename='application')
router.register('history', ApplicationHistoryViewSet, basename='application-history')
router.register('documents', ApplicationDocumentViewSet, basename='application-document')

urlpatterns = [
    path('', include(router.urls)),
]
