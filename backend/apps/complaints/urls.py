"""
Complaints app URL configuration
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ComplaintViewSet, ComplaintResponseViewSet, ComplaintAttachmentViewSet

router = DefaultRouter()
router.register('', ComplaintViewSet, basename='complaint')
router.register('responses', ComplaintResponseViewSet, basename='complaint-response')
router.register('attachments', ComplaintAttachmentViewSet, basename='complaint-attachment')

urlpatterns = [
    path('', include(router.urls)),
]
