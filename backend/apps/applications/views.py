"""
Applications app views
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django_filters import rest_framework as filters

from .models import Application, ApplicationHistory, ApplicationDocument
from .serializers import (
    ApplicationListSerializer, ApplicationDetailSerializer, ApplicationCreateSerializer,
    ApplicationStatusUpdateSerializer, ApplicationHistorySerializer, ApplicationDocumentSerializer
)
from apps.accounts.permissions import CanManageApplications, IsMahallaOrDistrictWorker


class ApplicationFilter(filters.FilterSet):
    """Arizalar uchun filter"""
    status = filters.ChoiceFilter(choices=Application.STATUS_CHOICES)
    application_type = filters.ChoiceFilter(choices=Application.APPLICATION_TYPE_CHOICES)
    created_after = filters.DateFilter(field_name='created_at', lookup_expr='gte')
    created_before = filters.DateFilter(field_name='created_at', lookup_expr='lte')
    min_amount = filters.NumberFilter(field_name='requested_amount', lookup_expr='gte')
    max_amount = filters.NumberFilter(field_name='requested_amount', lookup_expr='lte')
    
    class Meta:
        model = Application
        fields = [
            'status', 'application_type', 'is_urgent',
            'family__region', 'family__district', 'family__mahalla',
            'created_by', 'assigned_to'
        ]


class ApplicationViewSet(viewsets.ModelViewSet):
    """Arizalar API"""
    queryset = Application.objects.select_related(
        'family', 'family__mahalla', 'family__district', 'family__region',
        'created_by', 'assigned_to', 'approved_by', 'scoring_result'
    ).prefetch_related('history', 'documents').all()
    permission_classes = [IsAuthenticated, CanManageApplications]
    filterset_class = ApplicationFilter
    search_fields = ['reference_number', 'applicant_name', 'applicant_phone', 'description']
    ordering_fields = ['created_at', 'priority_level', 'status']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ApplicationListSerializer
        elif self.action == 'create':
            return ApplicationCreateSerializer
        return ApplicationDetailSerializer
    
    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()

        if user.is_superuser:
            return queryset
        
        # Fuqaro faqat o'z arizalarini ko'radi
        if user.role == 'citizen':
            queryset = queryset.filter(created_by=user)
        # Mahalla xodimi o'z mahallasini ko'radi
        elif user.role == 'mahalla' and user.mahalla:
            queryset = queryset.filter(family__mahalla=user.mahalla)
        # Tuman xodimi o'z tumanini ko'radi
        elif user.role == 'tuman' and user.district:
            queryset = queryset.filter(family__district=user.district)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def change_status(self, request, pk=None):
        """Ariza holatini o'zgartirish"""
        application = self.get_object()
        serializer = ApplicationStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        old_status = application.status
        new_status = serializer.validated_data['new_status']
        notes = serializer.validated_data.get('notes', '')
        
        # Validate status transition
        valid_transitions = {
            'new': ['checking', 'rejected'],
            'checking': ['approving', 'rejected'],
            'approving': ['assigned', 'rejected'],
            'assigned': ['delivered', 'rejected'],
            'delivered': ['closed'],
            'rejected': ['new'],
            'closed': [],
        }
        
        if new_status not in valid_transitions.get(old_status, []):
            return Response(
                {"error": f"'{old_status}' dan '{new_status}' ga o'tish mumkin emas"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Update application
        application.status = new_status
        
        if new_status == 'rejected':
            application.rejection_reason = serializer.validated_data.get('rejection_reason', '')
        elif new_status in ['assigned', 'delivered']:
            application.approved_by = request.user
            application.approved_at = timezone.now()
        elif new_status == 'closed':
            application.closed_at = timezone.now()
        
        application.save()
        
        # Create history record
        ApplicationHistory.objects.create(
            application=application,
            old_status=old_status,
            new_status=new_status,
            changed_by=request.user,
            notes=notes
        )
        
        return Response(ApplicationDetailSerializer(application).data)
    
    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        """Arizani xodimga tayinlash"""
        application = self.get_object()
        user_id = request.data.get('user_id')
        
        if not user_id:
            return Response(
                {"error": "user_id majburiy"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        from django.contrib.auth import get_user_model
        User = get_user_model()
        
        try:
            assigned_user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(
                {"error": "Foydalanuvchi topilmadi"},
                status=status.HTTP_404_NOT_FOUND
            )
        
        application.assigned_to = assigned_user
        application.save()
        
        return Response({"message": f"Ariza {assigned_user.get_full_name()} ga tayinlandi"})
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Arizalar statistikasi"""
        queryset = self.get_queryset()
        
        stats = {
            'total': queryset.count(),
            'by_status': {},
            'by_type': {},
            'urgent': queryset.filter(is_urgent=True).count(),
            'today': queryset.filter(created_at__date=timezone.now().date()).count(),
            'this_week': queryset.filter(
                created_at__gte=timezone.now() - timezone.timedelta(days=7)
            ).count(),
            'this_month': queryset.filter(
                created_at__month=timezone.now().month,
                created_at__year=timezone.now().year
            ).count(),
        }
        
        for status_code, label in Application.STATUS_CHOICES:
            stats['by_status'][status_code] = queryset.filter(status=status_code).count()
        
        for type_code, label in Application.APPLICATION_TYPE_CHOICES:
            stats['by_type'][type_code] = queryset.filter(application_type=type_code).count()
        
        return Response(stats)
    
    @action(detail=False, methods=['get'])
    def my_applications(self, request):
        """Joriy foydalanuvchining arizalari (fuqarolar uchun)"""
        queryset = self.get_queryset().filter(created_by=request.user)
        serializer = ApplicationListSerializer(queryset, many=True)
        return Response(serializer.data)


class ApplicationHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    """Arizalar tarixi API (faqat o'qish)"""
    queryset = ApplicationHistory.objects.select_related('application', 'changed_by').all()
    serializer_class = ApplicationHistorySerializer
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_fields = ['application']


class ApplicationDocumentViewSet(viewsets.ModelViewSet):
    """Ariza hujjatlari API"""
    queryset = ApplicationDocument.objects.select_related('application', 'uploaded_by').all()
    serializer_class = ApplicationDocumentSerializer
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_fields = ['application']
