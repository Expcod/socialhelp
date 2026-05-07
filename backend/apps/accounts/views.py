"""
Accounts app views
"""
from rest_framework import viewsets, generics, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from django.contrib.auth import get_user_model

from .models import Region, District, Mahalla
from .serializers import (
    UserSerializer, UserCreateSerializer, UserProfileSerializer,
    ChangePasswordSerializer, RegionSerializer, DistrictSerializer, MahallaSerializer
)
from .permissions import IsAdminOrReadOnly, IsSameUserOrAdmin, IsSuperAdmin

User = get_user_model()


class RegionViewSet(viewsets.ModelViewSet):
    """Viloyatlar API"""
    queryset = Region.objects.all()
    serializer_class = RegionSerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name', 'code']


class DistrictViewSet(viewsets.ModelViewSet):
    """Tumanlar API"""
    queryset = District.objects.select_related('region').all()
    serializer_class = DistrictSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['region']
    search_fields = ['name', 'code']


class MahallaViewSet(viewsets.ModelViewSet):
    """Mahallalar API"""
    queryset = Mahalla.objects.select_related('district', 'district__region').all()
    serializer_class = MahallaSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['district', 'district__region']
    search_fields = ['name', 'code']


class UserViewSet(viewsets.ModelViewSet):
    """Foydalanuvchilar API"""
    queryset = User.objects.select_related('region', 'district', 'mahalla').all()
    permission_classes = [IsAuthenticated]
    search_fields = ['username', 'first_name', 'last_name', 'email', 'phone']
    filterset_fields = ['role', 'region', 'district', 'mahalla', 'is_active']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer
    
    def get_permissions(self):
        if self.action == 'create_admin':
            return [IsSuperAdmin()]
        if self.action in ['list', 'retrieve']:
            return [IsSuperAdmin()]
        if self.action == 'create':
            return [IsAdminUser()]
        elif self.action in ['update', 'partial_update', 'destroy']:
            return [IsSameUserOrAdmin()]
        return [IsAuthenticated()]
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user profile"""
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['put', 'patch'])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)
    
    @action(detail=False, methods=['post'])
    def change_password(self, request):
        """Change current user password"""
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save()
        return Response({"message": "Parol muvaffaqiyatli o'zgartirildi"})

    @action(detail=False, methods=['post'])
    def create_admin(self, request):
        """Superadmin yangi admin foydalanuvchi yaratishi"""
        data = request.data.copy()
        data['role'] = 'admin'

        serializer = UserCreateSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save(role='admin', is_staff=True)

        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


class RegisterView(generics.CreateAPIView):
    """Fuqarolar uchun ro'yxatdan o'tish"""
    queryset = User.objects.all()
    serializer_class = UserCreateSerializer
    permission_classes = [AllowAny]
    
    def perform_create(self, serializer):
        serializer.save(role='citizen')
