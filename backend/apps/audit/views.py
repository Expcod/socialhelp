"""
Audit app views
"""
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.utils import timezone
from django.db.models import Count

from .models import AuditLog
from .serializers import AuditLogSerializer, AuditLogListSerializer
from apps.accounts.permissions import IsAdministrator


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    """Audit loglar API (faqat o'qish)"""
    queryset = AuditLog.objects.select_related('user').all()
    permission_classes = [IsAuthenticated, IsAdministrator]
    filterset_fields = ['user', 'action', 'model_name', 'user_role']
    search_fields = ['action_description', 'object_repr', 'ip_address']
    ordering_fields = ['timestamp', 'action']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return AuditLogListSerializer
        return AuditLogSerializer
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Audit statistikasi"""
        queryset = self.get_queryset()
        
        today = timezone.now().date()
        this_week = timezone.now() - timezone.timedelta(days=7)
        this_month = timezone.now() - timezone.timedelta(days=30)
        
        stats = {
            'total_logs': queryset.count(),
            'today': queryset.filter(timestamp__date=today).count(),
            'this_week': queryset.filter(timestamp__gte=this_week).count(),
            'this_month': queryset.filter(timestamp__gte=this_month).count(),
            'by_action': {},
            'by_model': {},
            'top_users': [],
        }
        
        # By action
        for action_code, label in AuditLog.ACTION_CHOICES:
            stats['by_action'][action_code] = queryset.filter(action=action_code).count()
        
        # By model
        model_stats = queryset.values('model_name').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        stats['by_model'] = {item['model_name']: item['count'] for item in model_stats}
        
        # Top users
        user_stats = queryset.filter(user__isnull=False).values(
            'user__username', 'user__first_name', 'user__last_name'
        ).annotate(count=Count('id')).order_by('-count')[:10]
        stats['top_users'] = list(user_stats)
        
        return Response(stats)
    
    @action(detail=False, methods=['get'])
    def user_activity(self, request):
        """Foydalanuvchi faoliyati"""
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({"error": "user_id majburiy"}, status=400)
        
        logs = self.get_queryset().filter(user_id=user_id).order_by('-timestamp')[:100]
        serializer = AuditLogListSerializer(logs, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def object_history(self, request):
        """Ob'ekt tarixi"""
        model_name = request.query_params.get('model_name')
        object_id = request.query_params.get('object_id')
        
        if not model_name or not object_id:
            return Response({"error": "model_name va object_id majburiy"}, status=400)
        
        logs = self.get_queryset().filter(
            model_name=model_name,
            object_id=object_id
        ).order_by('-timestamp')
        serializer = AuditLogSerializer(logs, many=True)
        return Response(serializer.data)
