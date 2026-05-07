from django.contrib import admin
from .models import AssistanceType, AssistanceRecord


@admin.register(AssistanceType)
class AssistanceTypeAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'fixed_amount', 'is_recurring', 'is_active']
    list_filter = ['category', 'is_active', 'is_recurring']
    search_fields = ['name', 'description']


@admin.register(AssistanceRecord)
class AssistanceRecordAdmin(admin.ModelAdmin):
    list_display = [
        'family', 'assistance_type', 'status', 
        'amount', 'planned_date', 'delivered_date'
    ]
    list_filter = ['status', 'assistance_type', 'created_at']
    search_fields = ['family__head_full_name', 'description']
    
    fieldsets = (
        ('Asosiy', {
            'fields': ('application', 'family', 'assistance_type', 'status')
        }),
        ('Tafsilotlar', {
            'fields': ('amount', 'description', 'planned_date')
        }),
        ('Yetkazish', {
            'fields': (
                'delivered_date', 'delivery_notes', 'delivered_by',
                'recipient_name', 'confirmation_photo',
                'gps_latitude', 'gps_longitude'
            )
        }),
    )
