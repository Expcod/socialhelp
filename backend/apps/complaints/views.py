"""
Complaints app views
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.utils import timezone

from .models import Complaint, ComplaintResponse, ComplaintAttachment
from .serializers import (
    ComplaintListSerializer, ComplaintDetailSerializer, ComplaintCreateSerializer,
    ComplaintResponseSerializer, ComplaintAttachmentSerializer
)
from apps.accounts.permissions import IsMahallaOrDistrictWorker


class ComplaintViewSet(viewsets.ModelViewSet):
    """Shikoyatlar API"""
    queryset = Complaint.objects.select_related(
        'complainant', 'application', 'region', 'district', 'mahalla', 'assigned_to'
    ).prefetch_related('responses', 'attachments').all()
    filterset_fields = ['category', 'status', 'region', 'district', 'mahalla', 'assigned_to']
    search_fields = ['reference_number', 'complainant_name', 'subject', 'description']
    ordering_fields = ['created_at', 'status']
    
    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ComplaintListSerializer
        elif self.action == 'create':
            return ComplaintCreateSerializer
        return ComplaintDetailSerializer
    
    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        
        if not user.is_authenticated:
            return queryset.none()

        if user.is_superuser:
            return queryset
        
        # Fuqaro faqat o'z shikoyatlarini ko'radi
        if user.role == 'citizen':
            queryset = queryset.filter(complainant=user)
        # Mahalla xodimi o'z mahallasini ko'radi
        elif user.role == 'mahalla' and user.mahalla:
            queryset = queryset.filter(mahalla=user.mahalla)
        # Tuman xodimi o'z tumanini ko'radi
        elif user.role == 'tuman' and user.district:
            queryset = queryset.filter(district=user.district)
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def respond(self, request, pk=None):
        """Shikoyatga javob berish"""
        complaint = self.get_object()
        
        if request.user.role not in ['mahalla', 'tuman', 'admin']:
            return Response(
                {"error": "Faqat xodimlar javob berishi mumkin"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = ComplaintResponseSerializer(data={
            'complaint': complaint.id,
            'message': request.data.get('message'),
            'is_official': request.data.get('is_official', True)
        }, context={'request': request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        
        # Update status
        if complaint.status == 'new':
            complaint.status = 'in_review'
        elif complaint.status == 'in_review':
            complaint.status = 'responded'
        complaint.save()
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def resolve(self, request, pk=None):
        """Shikoyatni hal qilish"""
        complaint = self.get_object()
        
        if request.user.role not in ['tuman', 'admin']:
            return Response(
                {"error": "Faqat tuman xodimi yoki admin hal qilishi mumkin"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        complaint.status = 'resolved'
        complaint.resolved_at = timezone.now()
        complaint.save()
        
        return Response({"message": "Shikoyat hal qilindi"})
    
    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Shikoyatni rad etish"""
        complaint = self.get_object()
        
        reason = request.data.get('reason')
        if not reason:
            return Response(
                {"error": "Rad etish sababi majburiy"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        complaint.status = 'rejected'
        complaint.save()
        
        # Create response with rejection reason
        ComplaintResponse.objects.create(
            complaint=complaint,
            responder=request.user,
            message=f"Shikoyat rad etildi. Sabab: {reason}",
            is_official=True
        )
        
        return Response({"message": "Shikoyat rad etildi"})
    
    @action(detail=False, methods=['get'])
    def my_complaints(self, request):
        """Joriy foydalanuvchining shikoyatlari"""
        complaints = self.get_queryset().filter(complainant=request.user)
        serializer = ComplaintListSerializer(complaints, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def assign(self, request, pk=None):
        """Shikoyatni xodimga tayinlash"""
        complaint = self.get_object()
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
        
        complaint.assigned_to = assigned_user
        if complaint.status == 'new':
            complaint.status = 'in_review'
        complaint.save()
        
        return Response({"message": f"Shikoyat {assigned_user.get_full_name()} ga tayinlandi"})
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Shikoyatlar statistikasi"""
        queryset = self.get_queryset()
        
        stats = {
            'total': queryset.count(),
            'by_status': {},
            'by_category': {},
            'this_week': queryset.filter(
                created_at__gte=timezone.now() - timezone.timedelta(days=7)
            ).count(),
            'unresolved': queryset.exclude(status__in=['resolved', 'rejected']).count(),
        }
        
        for status_code, label in Complaint.STATUS_CHOICES:
            stats['by_status'][status_code] = queryset.filter(status=status_code).count()
        
        for category_code, label in Complaint.CATEGORY_CHOICES:
            stats['by_category'][category_code] = queryset.filter(category=category_code).count()
        
        return Response(stats)


class ComplaintResponseViewSet(viewsets.ModelViewSet):
    """Shikoyat javoblari API"""
    queryset = ComplaintResponse.objects.select_related('complaint', 'responder').all()
    serializer_class = ComplaintResponseSerializer
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_fields = ['complaint', 'is_official']


class ComplaintAttachmentViewSet(viewsets.ModelViewSet):
    """Shikoyat fayllari API"""
    queryset = ComplaintAttachment.objects.select_related('complaint', 'uploaded_by').all()
    serializer_class = ComplaintAttachmentSerializer
    permission_classes = [IsAuthenticated]
    filterset_fields = ['complaint']
