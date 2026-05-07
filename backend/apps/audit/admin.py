from django.contrib import admin
from .models import AuditLog


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['user', 'action', 'model_name', 'object_repr', 'ip_address', 'timestamp']
    list_filter = ['action', 'model_name', 'timestamp', 'user_role']
    search_fields = ['user__username', 'action_description', 'object_repr', 'ip_address']
    readonly_fields = [
        'user', 'user_role', 'action', 'action_description',
        'model_name', 'object_id', 'object_repr',
        'old_values', 'new_values',
        'ip_address', 'user_agent', 'request_method', 'request_path',
        'timestamp'
    ]
    
    def has_add_permission(self, request):
        return False
    
    def has_change_permission(self, request, obj=None):
        return False
    
    def has_delete_permission(self, request, obj=None):
        return False
