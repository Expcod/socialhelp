"""
Scoring app views
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.shortcuts import get_object_or_404

from .models import ScoringCriteria, ScoringResult
from .serializers import (
    ScoringCriteriaSerializer, ScoringResultSerializer, 
    ScoringResultListSerializer, CalculateScoringSerializer
)
from .services import ScoringService
from apps.accounts.permissions import IsMahallaOrDistrictWorker, IsAdministrator
from apps.families.models import Family


class ScoringCriteriaViewSet(viewsets.ModelViewSet):
    """Scoring mezonlari API"""
    queryset = ScoringCriteria.objects.all()
    serializer_class = ScoringCriteriaSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]
    filterset_fields = ['criteria_type', 'is_active']
    search_fields = ['name', 'description']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAdministrator()]


class ScoringResultViewSet(viewsets.ModelViewSet):
    """Scoring natijalari API"""
    queryset = ScoringResult.objects.select_related(
        'family', 'calculated_by', 'approved_by'
    ).prefetch_related('details').all()
    permission_classes = [IsAuthenticated, IsMahallaOrDistrictWorker]
    filterset_fields = ['family', 'category', 'is_approved']
    ordering_fields = ['calculated_at', 'total_score', 'percentage']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ScoringResultListSerializer
        return ScoringResultSerializer
    
    def get_queryset(self):
        user = self.request.user
        queryset = super().get_queryset()
        
        if user.role == 'mahalla' and user.mahalla:
            queryset = queryset.filter(family__mahalla=user.mahalla)
        elif user.role == 'tuman' and user.district:
            queryset = queryset.filter(family__district=user.district)
        
        return queryset
    
    @action(detail=False, methods=['post'])
    def calculate(self, request):
        """Oila uchun scoring hisoblash"""
        serializer = CalculateScoringSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        family_id = serializer.validated_data['family_id']
        family = get_object_or_404(Family, id=family_id)
        
        # Scoring hisoblash
        service = ScoringService(family, user=request.user)
        result = service.calculate_and_save()
        
        if serializer.validated_data.get('notes'):
            result.notes = serializer.validated_data['notes']
            result.save()
        
        return Response(ScoringResultSerializer(result).data, status=status.HTTP_201_CREATED)
    
    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Scoring natijasini tasdiqlash"""
        result = self.get_object()
        
        if request.user.role not in ['tuman', 'admin']:
            return Response(
                {"error": "Faqat tuman xodimi yoki admin tasdiqlashi mumkin"},
                status=status.HTTP_403_FORBIDDEN
            )
        
        result.is_approved = True
        result.approved_by = request.user
        result.approved_at = timezone.now()
        result.save()
        
        return Response({"message": "Scoring natijasi tasdiqlandi"})
    
    @action(detail=False, methods=['get'])
    def family_history(self, request):
        """Oilaning scoring tarixi"""
        family_id = request.query_params.get('family_id')
        if not family_id:
            return Response(
                {"error": "family_id majburiy"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        results = self.get_queryset().filter(family_id=family_id).order_by('-calculated_at')
        serializer = ScoringResultListSerializer(results, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Scoring statistikasi"""
        queryset = self.get_queryset()
        
        stats = {
            'total_scorings': queryset.count(),
            'approved': queryset.filter(is_approved=True).count(),
            'pending_approval': queryset.filter(is_approved=False).count(),
            'by_category': {},
            'average_score': 0,
        }
        
        for category, label in ScoringResult.CATEGORY_CHOICES:
            stats['by_category'][category] = queryset.filter(category=category).count()
        
        if queryset.exists():
            from django.db.models import Avg
            avg = queryset.aggregate(avg=Avg('percentage'))['avg']
            stats['average_score'] = round(avg, 2) if avg else 0
        
        return Response(stats)
