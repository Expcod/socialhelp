"""
Audit app serializers
"""
from rest_framework import serializers
from .models import AuditLog


class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    
    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'user_name', 'user_role',
            'action', 'action_display', 'action_description',
            'model_name', 'object_id', 'object_repr',
            'old_values', 'new_values',
            'ip_address', 'user_agent', 'request_method', 'request_path',
            'timestamp'
        ]
        read_only_fields = ['__all__']


class AuditLogListSerializer(serializers.ModelSerializer):
    """Ro'yxat uchun qisqa serializer"""
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    action_display = serializers.CharField(source='get_action_display', read_only=True)
    
    class Meta:
        model = AuditLog
        fields = [
            'id', 'user', 'user_name', 'user_role',
            'action', 'action_display',
            'model_name', 'object_repr',
            'timestamp'
        ]
