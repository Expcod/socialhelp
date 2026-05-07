"""
Families app views
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django_filters import rest_framework as filters

from .models import Family, FamilyMember, FamilyDocument
from .serializers import (
    FamilyListSerializer, FamilyDetailSerializer, FamilyCreateSerializer,
    FamilyMemberSerializer, FamilyDocumentSerializer
)
from apps.accounts.permissions import IsMahallaOrDistrictWorker, IsAdministrator


class FamilyFilter(filters.FilterSet):
    """Oilalar uchun filter"""
    income_level = filters.ChoiceFilter(choices=Family.INCOME_LEVEL_CHOICES)
    housing_type = filters.ChoiceFilter(choices=Family.HOUSING_CHOICES)
    has_disabled = filters.BooleanFilter(method='filter_has_disabled')
    min_members = filters.NumberFilter(field_name='members_count', lookup_expr='gte')
    max_members = filters.NumberFilter(field_name='members_count', lookup_expr='lte')
    created_after = filters.DateFilter(field_name='created_at', lookup_expr='gte')
    created_before = filters.DateFilter(field_name='created_at', lookup_expr='lte')
    
    class Meta:
        model = Family
        fields = ['region', 'district', 'mahalla', 'is_verified', 'is_active', 
                  'is_single_parent', 'income_level', 'housing_type']
    
    def filter_has_disabled(self, queryset, name, value):
        if value:
            return queryset.filter(disabled_count__gt=0)
        return queryset.filter(disabled_count=0)


class FamilyViewSet(viewsets.ModelViewSet):
    """Oilalar API"""
    queryset = Family.objects.select_related(
        'region', 'district', 'mahalla', 'created_by', 'verified_by'
    ).prefetch_related('members', 'documents').all()
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_class = FamilyFilter
    search_fields = ['head_full_name', 'head_phone', 'head_pinfl', 'address']
    ordering_fields = ['created_at', 'head_full_name', 'members_count', 'income_level']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return FamilyListSerializer
        elif self.action == 'create':
            return FamilyCreateSerializer
        return FamilyDetailSerializer
    
    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        
        # Mahalla xodimi faqat o'z mahallasini ko'radi
        if user.role == 'mahalla' and user.mahalla:
            queryset = queryset.filter(mahalla=user.mahalla)
        # Tuman xodimi o'z tumanini ko'radi
        elif user.role == 'tuman' and user.district:
            queryset = queryset.filter(district=user.district)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def verify(self, request, pk=None):
        """Oilani tasdiqlash"""
        family = self.get_object()
        
        if request.user.role not in ['tuman', 'admin']:
            return Response(
                {"error": "Faqat tuman xodimi yoki admin tasdiqlashi mumkin"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        family.is_verified = True
        family.verified_by = request.user
        family.verified_at = timezone.now()
        family.save()
        
        return Response({"message": "Oila muvaffaqiyatli tasdiqlandi"})
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Oilalar statistikasi"""
        queryset = self.get_queryset()
        
        stats = {
            'total_families': queryset.count(),
            'verified_families': queryset.filter(is_verified=True).count(),
            'unverified_families': queryset.filter(is_verified=False).count(),
            'single_parent_families': queryset.filter(is_single_parent=True).count(),
            'families_with_disabled': queryset.filter(disabled_count__gt=0).count(),
            'total_members': sum(f.members_count for f in queryset),
            'total_children': sum(f.children_count for f in queryset),
            'by_income_level': {},
            'by_housing_type': {},
        }
        
        for level, label in Family.INCOME_LEVEL_CHOICES:
            stats['by_income_level'][level] = queryset.filter(income_level=level).count()
        
        for housing, label in Family.HOUSING_CHOICES:
            stats['by_housing_type'][housing] = queryset.filter(housing_type=housing).count()
        
        return Response(stats)


class FamilyMemberViewSet(viewsets.ModelViewSet):
    """Oila a'zolari API"""
    queryset = FamilyMember.objects.select_related('family').all()
    serializer_class = FamilyMemberSerializer
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_fields = ['family', 'relationship', 'disability_type', 'is_employed', 'is_student']
    search_fields = ['full_name', 'pinfl']


class FamilyDocumentViewSet(viewsets.ModelViewSet):
    """Oila hujjatlari API"""
    queryset = FamilyDocument.objects.select_related('family', 'uploaded_by').all()
    serializer_class = FamilyDocumentSerializer
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_fields = ['family', 'document_type']
