"""
Families app URL configuration
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import FamilyViewSet, FamilyMemberViewSet, FamilyDocumentViewSet

router = DefaultRouter()
router.register('', FamilyViewSet, basename='family')
router.register('members', FamilyMemberViewSet, basename='family-member')
router.register('documents', FamilyDocumentViewSet, basename='family-document')

urlpatterns = [
    path('', include(router.urls)),
]
