"""
Scoring app serializers
"""
from rest_framework import serializers
from .models import ScoringCriteria, ScoringResult, ScoringDetailItem


class ScoringCriteriaSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_criteria_type_display', read_only=True)
    
    class Meta:
        model = ScoringCriteria
        fields = [
            'id', 'name', 'criteria_type', 'type_display',
            'description', 'max_score', 'weight', 
            'formula_description', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class ScoringDetailItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScoringDetailItem
        fields = [
            'id', 'criteria_name', 'raw_value', 
            'score', 'weighted_score', 'notes'
        ]


class ScoringResultSerializer(serializers.ModelSerializer):
    family_name = serializers.CharField(source='family.head_full_name', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    calculated_by_name = serializers.CharField(source='calculated_by.get_full_name', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.get_full_name', read_only=True)
    details = ScoringDetailItemSerializer(many=True, read_only=True)
    
    class Meta:
        model = ScoringResult
        fields = [
            'id', 'family', 'family_name',
            'income_score', 'housing_score', 'family_size_score',
            'disability_score', 'debt_score', 'single_parent_score',
            'elderly_score', 'children_score', 'chronic_illness_score',
            'total_score', 'max_possible_score', 'percentage',
            'category', 'category_display',
            'calculated_by', 'calculated_by_name', 'calculated_at',
            'is_approved', 'approved_by', 'approved_by_name', 'approved_at',
            'notes', 'details'
        ]
        read_only_fields = [
            'income_score', 'housing_score', 'family_size_score',
            'disability_score', 'debt_score', 'single_parent_score',
            'elderly_score', 'children_score', 'chronic_illness_score',
            'total_score', 'max_possible_score', 'percentage',
            'category', 'calculated_by', 'calculated_at',
            'approved_by', 'approved_at'
        ]


class ScoringResultListSerializer(serializers.ModelSerializer):
    """Ro'yxat uchun qisqa serializer"""
    family_name = serializers.CharField(source='family.head_full_name', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = ScoringResult
        fields = [
            'id', 'family', 'family_name',
            'total_score', 'percentage', 'category', 'category_display',
            'is_approved', 'calculated_at'
        ]


class CalculateScoringSerializer(serializers.Serializer):
    """Scoring hisoblash uchun"""
    family_id = serializers.IntegerField()
    notes = serializers.CharField(required=False, allow_blank=True)
