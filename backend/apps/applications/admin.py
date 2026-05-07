from django.contrib import admin
from .models import Application, ApplicationHistory, ApplicationDocument


class ApplicationHistoryInline(admin.TabularInline):
    model = ApplicationHistory
    extra = 0
    readonly_fields = ['old_status', 'new_status', 'changed_by', 'changed_at']
    can_delete = False


class ApplicationDocumentInline(admin.TabularInline):
    model = ApplicationDocument
    extra = 0


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display = [
        'reference_number', 'applicant_name', 'application_type', 
        'status', 'is_urgent', 'created_by', 'created_at'
    ]
    list_filter = ['status', 'application_type', 'is_urgent', 'created_at']
    search_fields = ['reference_number', 'applicant_name', 'applicant_phone', 'description']
    inlines = [ApplicationHistoryInline, ApplicationDocumentInline]
    
    fieldsets = (
        ('Ariza ma\'lumotlari', {
            'fields': ('reference_number', 'applicant_name', 'applicant_phone', 'family')
        }),
        ('Ariza tafsilotlari', {
            'fields': ('application_type', 'status', 'description', 'requested_amount')
        }),
        ('Muhimlik', {
            'fields': ('is_urgent', 'priority_level', 'scoring_result')
        }),
        ('Xodimlar', {
            'fields': ('created_by', 'assigned_to', 'approved_by')
        }),
        ('Rad etish', {
            'fields': ('rejection_reason',),
            'classes': ('collapse',)
        }),
    )
    readonly_fields = ['reference_number', 'created_at', 'updated_at']


@admin.register(ApplicationHistory)
class ApplicationHistoryAdmin(admin.ModelAdmin):
    list_display = ['application', 'old_status', 'new_status', 'changed_by', 'changed_at']
    list_filter = ['old_status', 'new_status', 'changed_at']
    search_fields = ['application__reference_number']
    readonly_fields = ['application', 'old_status', 'new_status', 'changed_by', 'changed_at']
