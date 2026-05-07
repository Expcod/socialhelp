from django.contrib import admin
from .models import ScoringCriteria, ScoringResult, ScoringDetailItem


class ScoringDetailItemInline(admin.TabularInline):
    model = ScoringDetailItem
    extra = 0
    readonly_fields = ['criteria_name', 'raw_value', 'score', 'weighted_score']


@admin.register(ScoringCriteria)
class ScoringCriteriaAdmin(admin.ModelAdmin):
    list_display = ['name', 'criteria_type', 'max_score', 'weight', 'is_active']
    list_filter = ['criteria_type', 'is_active']
    search_fields = ['name', 'description']


@admin.register(ScoringResult)
class ScoringResultAdmin(admin.ModelAdmin):
    list_display = [
        'family', 'total_score', 'percentage', 
        'category', 'is_approved', 'calculated_at'
    ]
    list_filter = ['category', 'is_approved', 'calculated_at']
    search_fields = ['family__head_full_name']
    inlines = [ScoringDetailItemInline]
    
    fieldsets = (
        ('Oila', {
            'fields': ('family',)
        }),
        ('Ballar', {
            'fields': (
                'income_score', 'housing_score', 'family_size_score',
                'disability_score', 'debt_score', 'single_parent_score',
                'elderly_score', 'children_score', 'chronic_illness_score'
            )
        }),
        ('Natija', {
            'fields': ('total_score', 'max_possible_score', 'percentage', 'category')
        }),
        ('Tasdiqlash', {
            'fields': ('is_approved', 'approved_by', 'approved_at', 'notes')
        }),
    )
    readonly_fields = [
        'income_score', 'housing_score', 'family_size_score',
        'disability_score', 'debt_score', 'single_parent_score',
        'elderly_score', 'children_score', 'chronic_illness_score',
        'total_score', 'max_possible_score', 'percentage', 'category'
    ]
