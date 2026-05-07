"""
Accounts app URL configuration
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UserViewSet, RegionViewSet, DistrictViewSet, MahallaViewSet, RegisterView

router = DefaultRouter()
router.register('users', UserViewSet, basename='user')
router.register('regions', RegionViewSet, basename='region')
router.register('districts', DistrictViewSet, basename='district')
router.register('mahallas', MahallaViewSet, basename='mahalla')

urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
]
