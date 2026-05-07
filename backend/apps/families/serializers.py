"""
Families app serializers
"""
from rest_framework import serializers
from .models import Family, FamilyMember, FamilyDocument


class FamilyMemberSerializer(serializers.ModelSerializer):
    relationship_display = serializers.CharField(source='get_relationship_display', read_only=True)
    disability_display = serializers.CharField(source='get_disability_type_display', read_only=True)
    age = serializers.SerializerMethodField()
    
    class Meta:
        model = FamilyMember
        fields = [
            'id', 'family', 'full_name', 'birth_date', 'age',
            'relationship', 'relationship_display',
            'passport_series', 'passport_number', 'pinfl',
            'is_employed', 'workplace', 'is_student', 'education_place',
            'disability_type', 'disability_display', 'has_chronic_illness',
            'chronic_illness_details', 'monthly_income',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']
    
    def get_age(self, obj):
        from datetime import date
        today = date.today()
        return today.year - obj.birth_date.year - (
            (today.month, today.day) < (obj.birth_date.month, obj.birth_date.day)
        )


class FamilyDocumentSerializer(serializers.ModelSerializer):
    document_type_display = serializers.CharField(source='get_document_type_display', read_only=True)
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    
    class Meta:
        model = FamilyDocument
        fields = [
            'id', 'family', 'document_type', 'document_type_display',
            'title', 'file', 'description',
            'uploaded_by', 'uploaded_by_name', 'uploaded_at'
        ]
        read_only_fields = ['uploaded_by', 'uploaded_at']
    
    def create(self, validated_data):
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)


class FamilyListSerializer(serializers.ModelSerializer):
    """Oilalar ro'yxati uchun qisqa serializer"""
    region_name = serializers.CharField(source='region.name', read_only=True)
    district_name = serializers.CharField(source='district.name', read_only=True)
    mahalla_name = serializers.CharField(source='mahalla.name', read_only=True)
    income_level_display = serializers.CharField(source='get_income_level_display', read_only=True)
    housing_type_display = serializers.CharField(source='get_housing_type_display', read_only=True)
    
    class Meta:
        model = Family
        fields = [
            'id', 'head_full_name', 'head_phone',
            'region_name', 'district_name', 'mahalla_name', 'address',
            'members_count', 'children_count', 'disabled_count',
            'income_level', 'income_level_display',
            'housing_type', 'housing_type_display',
            'is_single_parent', 'is_verified', 'is_active',
            'created_at'
        ]


class FamilyDetailSerializer(serializers.ModelSerializer):
    """Oila to'liq ma'lumotlari"""
    region_name = serializers.CharField(source='region.name', read_only=True)
    district_name = serializers.CharField(source='district.name', read_only=True)
    mahalla_name = serializers.CharField(source='mahalla.name', read_only=True)
    income_level_display = serializers.CharField(source='get_income_level_display', read_only=True)
    housing_type_display = serializers.CharField(source='get_housing_type_display', read_only=True)
    members = FamilyMemberSerializer(many=True, read_only=True)
    documents = FamilyDocumentSerializer(many=True, read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    verified_by_name = serializers.CharField(source='verified_by.get_full_name', read_only=True)
    
    class Meta:
        model = Family
        fields = [
            'id', 'head_full_name', 'head_passport_series', 'head_passport_number',
            'head_pinfl', 'head_phone',
            'region', 'region_name', 'district', 'district_name',
            'mahalla', 'mahalla_name', 'address',
            'housing_type', 'housing_type_display', 'housing_condition', 'total_area',
            'members_count', 'children_count', 'elderly_count', 'disabled_count',
            'income_level', 'income_level_display', 'monthly_income',
            'has_debt', 'debt_amount',
            'is_single_parent', 'is_orphan_family', 'has_chronic_illness',
            'is_active', 'is_verified', 'verified_by', 'verified_by_name', 'verified_at',
            'notes', 'created_by', 'created_by_name', 'created_at', 'updated_at',
            'members', 'documents'
        ]
        read_only_fields = ['created_by', 'created_at', 'updated_at', 'verified_by', 'verified_at']


class FamilyCreateSerializer(serializers.ModelSerializer):
    """Oila yaratish uchun"""
    
    class Meta:
        model = Family
        fields = [
            'head_full_name', 'head_passport_series', 'head_passport_number',
            'head_pinfl', 'head_phone',
            'region', 'district', 'mahalla', 'address',
            'housing_type', 'housing_condition', 'total_area',
            'members_count', 'children_count', 'elderly_count', 'disabled_count',
            'income_level', 'monthly_income', 'has_debt', 'debt_amount',
            'is_single_parent', 'is_orphan_family', 'has_chronic_illness',
            'notes'
        ]
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)
