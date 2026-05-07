from django.contrib import admin
from .models import Family, FamilyMember, FamilyDocument


class FamilyMemberInline(admin.TabularInline):
    model = FamilyMember
    extra = 0


class FamilyDocumentInline(admin.TabularInline):
    model = FamilyDocument
    extra = 0


@admin.register(Family)
class FamilyAdmin(admin.ModelAdmin):
    list_display = ['head_full_name', 'mahalla', 'members_count', 'income_level', 'is_verified', 'created_at']
    list_filter = ['is_verified', 'is_active', 'income_level', 'housing_type', 'is_single_parent', 'region', 'district']
    search_fields = ['head_full_name', 'head_phone', 'head_pinfl', 'address']
    inlines = [FamilyMemberInline, FamilyDocumentInline]
    
    fieldsets = (
        ('Asosiy ma\'lumotlar', {
            'fields': ('head_full_name', 'head_passport_series', 'head_passport_number', 'head_pinfl', 'head_phone')
        }),
        ('Manzil', {
            'fields': ('region', 'district', 'mahalla', 'address')
        }),
        ('Uy sharoiti', {
            'fields': ('housing_type', 'housing_condition', 'total_area')
        }),
        ('Oila tarkibi', {
            'fields': ('members_count', 'children_count', 'elderly_count', 'disabled_count')
        }),
        ('Moliyaviy holat', {
            'fields': ('income_level', 'monthly_income', 'has_debt', 'debt_amount')
        }),
        ('Maxsus holatlar', {
            'fields': ('is_single_parent', 'is_orphan_family', 'has_chronic_illness')
        }),
        ('Status', {
            'fields': ('is_active', 'is_verified', 'verified_by', 'verified_at', 'notes')
        }),
    )


@admin.register(FamilyMember)
class FamilyMemberAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'family', 'relationship', 'birth_date', 'disability_type']
    list_filter = ['relationship', 'disability_type', 'is_employed', 'is_student']
    search_fields = ['full_name', 'pinfl', 'family__head_full_name']


@admin.register(FamilyDocument)
class FamilyDocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'family', 'document_type', 'uploaded_by', 'uploaded_at']
    list_filter = ['document_type', 'uploaded_at']
    search_fields = ['title', 'family__head_full_name']
