"""
Assistance app serializers
"""
from rest_framework import serializers
from .models import AssistanceType, AssistanceRecord


class AssistanceTypeSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = AssistanceType
        fields = [
            'id', 'name', 'category', 'category_display', 'description',
            'min_scoring_percentage', 'required_documents', 'eligibility_criteria',
            'fixed_amount', 'min_amount', 'max_amount',
            'duration_days', 'is_recurring', 'recurring_interval_days',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']


class AssistanceRecordSerializer(serializers.ModelSerializer):
    family_name = serializers.CharField(source='family.head_full_name', read_only=True)
    assistance_type_name = serializers.CharField(source='assistance_type.name', read_only=True)
    application_reference = serializers.CharField(source='application.reference_number', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    assigned_by_name = serializers.CharField(source='assigned_by.get_full_name', read_only=True)
    delivered_by_name = serializers.CharField(source='delivered_by.get_full_name', read_only=True)
    
    class Meta:
        model = AssistanceRecord
        fields = [
            'id', 'application', 'application_reference',
            'family', 'family_name',
            'assistance_type', 'assistance_type_name',
            'status', 'status_display', 'amount', 'description',
            'planned_date', 'delivered_date', 'delivery_notes',
            'recipient_name', 'recipient_signature', 'confirmation_photo',
            'gps_latitude', 'gps_longitude',
            'assigned_by', 'assigned_by_name',
            'delivered_by', 'delivered_by_name',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['assigned_by', 'created_at', 'updated_at']
    
    def create(self, validated_data):
        validated_data['assigned_by'] = self.context['request'].user
        return super().create(validated_data)


class AssistanceRecordListSerializer(serializers.ModelSerializer):
    """Ro'yxat uchun qisqa serializer"""
    family_name = serializers.CharField(source='family.head_full_name', read_only=True)
    assistance_type_name = serializers.CharField(source='assistance_type.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = AssistanceRecord
        fields = [
            'id', 'family', 'family_name',
            'assistance_type', 'assistance_type_name',
            'status', 'status_display', 'amount',
            'planned_date', 'delivered_date',
            'created_at'
        ]


class DeliveryConfirmationSerializer(serializers.Serializer):
    """Yetkazilishni tasdiqlash"""
    recipient_name = serializers.CharField(max_length=200)
    delivery_notes = serializers.CharField(required=False, allow_blank=True)
    confirmation_photo = serializers.ImageField(required=False)
    gps_latitude = serializers.DecimalField(max_digits=10, decimal_places=8, required=False)
    gps_longitude = serializers.DecimalField(max_digits=11, decimal_places=8, required=False)
