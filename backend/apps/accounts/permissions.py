"""
Accounts app permissions
"""
from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Admin foydalanuvchilarga to'liq ruxsat, boshqalarga faqat o'qish
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and (request.user.is_staff or request.user.role == 'admin')


class IsSameUserOrAdmin(permissions.BasePermission):
    """
    Foydalanuvchi o'zini yoki admin boshqalarni o'zgartira oladi
    """
    def has_object_permission(self, request, view, obj):
        return request.user == obj or request.user.is_staff or request.user.role == 'admin'


class IsMahallaWorker(permissions.BasePermission):
    """Mahalla xodimi ruxsati"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'mahalla'


class IsDistrictWorker(permissions.BasePermission):
    """Tuman xodimi ruxsati"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'tuman'


class IsAdministrator(permissions.BasePermission):
    """Administrator ruxsati"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.is_superuser or request.user.role == 'admin')


class IsSuperAdmin(permissions.BasePermission):
    """Django superuser ruxsati"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_superuser


class IsMahallaOrDistrictWorker(permissions.BasePermission):
    """Mahalla yoki Tuman xodimi ruxsati"""
    def has_permission(self, request, view):
        return request.user.is_authenticated and (
            request.user.is_superuser or request.user.role in ['mahalla', 'tuman', 'admin']
        )


class CanManageApplications(permissions.BasePermission):
    """Arizalar bilan ishlash huquqi"""
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        if request.user.is_superuser:
            return True
        
        # Admin va xodimlar yaratishi/o'zgartirish mumkin
        if request.user.role in ['mahalla', 'tuman', 'admin']:
            return True
        
        # Fuqarolar faqat ko'rish va o'z arizalarini yaratishi mumkin
        if request.user.role == 'citizen':
            return request.method in ['GET', 'POST']
        
        return False
