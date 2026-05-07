"""
Assistance app views
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone

from .models import AssistanceType, AssistanceRecord
from .serializers import (
    AssistanceTypeSerializer, AssistanceRecordSerializer,
    AssistanceRecordListSerializer, DeliveryConfirmationSerializer
)
from apps.accounts.permissions import IsMahallaOrDistrictWorker, IsAdministrator


class AssistanceTypeViewSet(viewsets.ModelViewSet):
    """Yordam turlari API"""
    queryset = AssistanceType.objects.all()
    serializer_class = AssistanceTypeSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['category', 'is_active', 'is_recurring']
    search_fields = ['name', 'description']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAdministrator()]


class AssistanceRecordViewSet(viewsets.ModelViewSet):
    """Yordam yozuvlari API"""
    queryset = AssistanceRecord.objects.select_related(
        'application', 'family', 'assistance_type',
        'assigned_by', 'delivered_by'
    ).all()
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_fields = ['family', 'assistance_type', 'status', 'application']
    search_fields = ['family__head_full_name', 'description']
    ordering_fields = ['created_at', 'planned_date', 'delivered_date', 'amount']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return AssistanceRecordListSerializer
        return AssistanceRecordSerializer
    
    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        
        if user.role == 'mahalla' and user.mahalla:
            queryset = queryset.filter(family__mahalla=user.mahalla)
        elif user.role == 'tuman' and user.district:
            queryset = queryset.filter(family__district=user.district)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def confirm_delivery(self, request, pk=None):
        """Yetkazilishni tasdiqlash"""
        record = self.get_object()
        serializer = DeliveryConfirmationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        record.status = 'delivered'
        record.delivered_date = timezone.now().date()
        record.delivered_by = request.user
        record.recipient_name = serializer.validated_data['recipient_name']
        record.delivery_notes = serializer.validated_data.get('delivery_notes', '')
        
        if 'confirmation_photo' in serializer.validated_data:
            record.confirmation_photo = serializer.validated_data['confirmation_photo']
        if 'gps_latitude' in serializer.validated_data:
            record.gps_latitude = serializer.validated_data['gps_latitude']
        if 'gps_longitude' in serializer.validated_data:
            record.gps_longitude = serializer.validated_data['gps_longitude']
        
        record.save()
        
        return Response(AssistanceRecordSerializer(record).data)
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Yordamni bekor qilish"""
        record = self.get_object()
        
        if record.status == 'delivered':
            return Response(
                {"error": "Yetkazilgan yordamni bekor qilib bo'lmaydi"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        record.status = 'cancelled'
        record.save()
        
        return Response({"message": "Yordam bekor qilindi"})
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Yordam statistikasi"""
        queryset = self.get_queryset()
        
        from django.db.models import Sum, Count
        
        stats = {
            'total_records': queryset.count(),
            'by_status': {},
            'total_amount': queryset.filter(status='delivered').aggregate(
                total=Sum('amount')
            )['total'] or 0,
            'this_month': queryset.filter(
                created_at__month=timezone.now().month,
                created_at__year=timezone.now().year
            ).count(),
            'families_helped': queryset.filter(status='delivered').values('family').distinct().count(),
        }
        
        for status_code, label in AssistanceRecord.STATUS_CHOICES:
            stats['by_status'][status_code] = queryset.filter(status=status_code).count()
        
        # By assistance type
        by_type = queryset.filter(status='delivered').values(
            'assistance_type__name'
        ).annotate(
            count=Count('id'),
            total=Sum('amount')
        )
        stats['by_type'] = list(by_type)
        
        return Response(stats)
    
    @action(detail=False, methods=['get'])
    def family_history(self, request):
        """Oilaning yordam tarixi"""
        family_id = request.query_params.get('family_id')
        if not family_id:
            return Response(
                {"error": "family_id majburiy"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        records = self.get_queryset().filter(family_id=family_id).order_by('-created_at')
        serializer = AssistanceRecordListSerializer(records, many=True)
        return Response(serializer.data)
