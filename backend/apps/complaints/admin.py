from django.contrib import admin
from .models import Complaint, ComplaintResponse, ComplaintAttachment


class ComplaintResponseInline(admin.TabularInline):
    model = ComplaintResponse
    extra = 0


class ComplaintAttachmentInline(admin.TabularInline):
    model = ComplaintAttachment
    extra = 0


@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = [
        'reference_number', 'complainant_name', 'category',
        'subject', 'status', 'created_at'
    ]
    list_filter = ['status', 'category', 'created_at']
    search_fields = ['reference_number', 'complainant_name', 'subject', 'description']
    inlines = [ComplaintResponseInline, ComplaintAttachmentInline]
    
    fieldsets = (
        ('Shikoyatchi', {
            'fields': ('complainant', 'complainant_name', 'complainant_phone', 'complainant_email')
        }),
        ('Shikoyat', {
            'fields': ('reference_number', 'category', 'subject', 'description', 'status')
        }),
        ('Bog\'liq ariza', {
            'fields': ('application',),
            'classes': ('collapse',)
        }),
        ('Joylashuv', {
            'fields': ('region', 'district', 'mahalla'),
            'classes': ('collapse',)
        }),
        ('Tayinlash', {
            'fields': ('assigned_to', 'resolved_at')
        }),
    )
    readonly_fields = ['reference_number']


@admin.register(ComplaintResponse)
class ComplaintResponseAdmin(admin.ModelAdmin):
    list_display = ['complaint', 'responder', 'is_official', 'created_at']
    list_filter = ['is_official', 'created_at']
