"""
Complaints app serializers
"""
from rest_framework import serializers
from .models import Complaint, ComplaintResponse, ComplaintAttachment


class ComplaintResponseSerializer(serializers.ModelSerializer):
    responder_name = serializers.CharField(source='responder.get_full_name', read_only=True)
    
    class Meta:
        model = ComplaintResponse
        fields = [
            'id', 'complaint', 'responder', 'responder_name',
            'message', 'is_official', 'created_at'
        ]
        read_only_fields = ['responder', 'created_at']
    
    def create(self, validated_data):
        validated_data['responder'] = self.context['request'].user
        return super().create(validated_data)


class ComplaintAttachmentSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.CharField(source='uploaded_by.get_full_name', read_only=True)
    
    class Meta:
        model = ComplaintAttachment
        fields = [
            'id', 'complaint', 'file', 'title',
            'uploaded_by', 'uploaded_by_name', 'uploaded_at'
        ]
        read_only_fields = ['uploaded_by', 'uploaded_at']
    
    def create(self, validated_data):
        validated_data['uploaded_by'] = self.context['request'].user
        return super().create(validated_data)


class ComplaintListSerializer(serializers.ModelSerializer):
    """Shikoyatlar ro'yxati uchun"""
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Complaint
        fields = [
            'id', 'reference_number', 'complainant_name',
            'category', 'category_display',
            'subject', 'status', 'status_display',
            'created_at'
        ]


class ComplaintDetailSerializer(serializers.ModelSerializer):
    """Shikoyat to'liq ma'lumotlari"""
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    complainant_username = serializers.CharField(source='complainant.username', read_only=True)
    application_reference = serializers.CharField(source='application.reference_number', read_only=True)
    region_name = serializers.CharField(source='region.name', read_only=True)
    district_name = serializers.CharField(source='district.name', read_only=True)
    mahalla_name = serializers.CharField(source='mahalla.name', read_only=True)
    assigned_to_name = serializers.CharField(source='assigned_to.get_full_name', read_only=True)
    responses = ComplaintResponseSerializer(many=True, read_only=True)
    attachments = ComplaintAttachmentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Complaint
        fields = [
            'id', 'reference_number',
            'complainant', 'complainant_username',
            'complainant_name', 'complainant_phone', 'complainant_email',
            'application', 'application_reference',
            'category', 'category_display',
            'subject', 'description',
            'status', 'status_display',
            'region', 'region_name',
            'district', 'district_name',
            'mahalla', 'mahalla_name',
            'assigned_to', 'assigned_to_name',
            'created_at', 'updated_at', 'resolved_at',
            'responses', 'attachments'
        ]
        read_only_fields = ['reference_number', 'complainant', 'created_at', 'updated_at', 'resolved_at']


class ComplaintCreateSerializer(serializers.ModelSerializer):
    """Shikoyat yaratish uchun"""
    
    class Meta:
        model = Complaint
        fields = [
            'complainant_name', 'complainant_phone', 'complainant_email',
            'application', 'category', 'subject', 'description',
            'region', 'district', 'mahalla'
        ]
    
    def create(self, validated_data):
        user = self.context['request'].user
        if user.is_authenticated:
            validated_data['complainant'] = user
        return super().create(validated_data)
