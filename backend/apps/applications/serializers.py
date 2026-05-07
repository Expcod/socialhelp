"""
Applications app serializers
"""
from rest_framework import serializers
from .models import Application, ApplicationHistory, ApplicationDocument


class ApplicationHistorySerializer(serializers.ModelSerializer):
    changed_by_name = serializers.CharField(source='changed_by.get_full_name', read_only=True)
    old_status_display = serializers.CharField(source='get_old_status_display', read_only=True)
    new_status_display = serializers.CharField(source='get_new_status_display', read_only=True)
    
    class Meta:
        model = ApplicationHistory
        fields = [
            'id', 'application', 'old_status', 'old_status_display',
            'new_status', 'new_status_display',
            'changed_by', 'changed_by_name', 'changed_at', 'notes'
        ]
        read_only_fields = ['changed_by', 'changed_at']


class ApplicationDocumentSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    
    class Meta:
        model = ApplicationDocument
        fields = [
            'id', 'application', 'title', 'file', 'description',
            'uploaded_by', 'uploaded_by_name', 'uploaded_at'
        ]
        read_only_fields = ['uploaded_by', 'uploaded_at']
    
    def create(self, validated_data):
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)


class ApplicationListSerializer(serializers.ModelSerializer):
    """Arizalar ro'yxati uchun"""
    family_name = serializers.CharField(source='family.head_full_name', read_only=True)
    mahalla_name = serializers.CharField(source='family.mahalla.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    type_display = serializers.CharField(source='get_application_type_display', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'id', 'reference_number', 'applicant_name', 'applicant_phone',
            'family', 'family_name', 'mahalla_name',
            'application_type', 'type_display',
            'status', 'status_display',
            'is_urgent', 'priority_level',
            'created_by', 'created_by_name', 'created_at'
        ]


class ApplicationDetailSerializer(serializers.ModelSerializer):
    """Ariza to'liq ma'lumotlari"""
    family_name = serializers.CharField(source='family.head_full_name', read_only=True)
    family_address = serializers.CharField(source='family.address', read_only=True)
    mahalla_name = serializers.CharField(source='family.mahalla.name', read_only=True)
    district_name = serializers.CharField(source='family.district.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    type_display = serializers.CharField(source='get_application_type_display', read_only=True)
    created_by_name = serializers.CharField(source='created_by.get_full_name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    approved_by_name = serializers.CharField(source='approved_by.get_full_name', read_only=True)
    history = ApplicationHistorySerializer(many=True, read_only=True)
    documents = ApplicationDocumentSerializer(many=True, read_only=True)
    scoring_score = serializers.IntegerField(source='scoring_result.total_score', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'id', 'reference_number', 'applicant_name', 'applicant_phone',
            'family', 'family_name', 'family_address', 'mahalla_name', 'district_name',
            'application_type', 'type_display',
            'status', 'status_display', 'description', 'requested_amount',
            'scoring_result', 'scoring_score',
            'is_urgent', 'priority_level', 'rejection_reason',
            'created_by', 'created_by_name',
            'assigned_to', 'assigned_to_name',
            'approved_by', 'approved_by_name',
            'created_at', 'updated_at', 'approved_at', 'closed_at',
            'history', 'documents'
        ]
        read_only_fields = [
            'reference_number', 'created_by', 'approved_by', 
            'created_at', 'updated_at', 'approved_at', 'closed_at'
        ]


class ApplicationCreateSerializer(serializers.ModelSerializer):
    """Ariza yaratish uchun"""
    
    class Meta:
        model = Application
        fields = [
            'family', 'applicant_name', 'applicant_phone',
            'application_type', 'description', 'requested_amount',
            'is_urgent', 'priority_level'
        ]
    
    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class ApplicationStatusUpdateSerializer(serializers.Serializer):
    """Ariza holatini o'zgartirish uchun"""
    new_status = serializers.ChoiceField(choices=Application.STATUS_CHOICES)
    notes = serializers.CharField(required=False, allow_blank=True)
    rejection_reason = serializers.CharField(required=False, allow_blank=True)
