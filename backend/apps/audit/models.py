"""
Audit app - Audit log tizimi
"""
from django.db import models
from django.conf import settings


class AuditLog(models.Model):
    """Audit log modeli - barcha amallar tarixi"""
    
    ACTION_CHOICES = [
        ('create', 'Yaratish'),
        ('update', 'Yangilash'),
        ('delete', 'O\'chirish'),
        ('view', 'Ko\'rish'),
        ('login', 'Kirish'),
        ('logout', 'Chiqish'),
        ('status_change', 'Holat o\'zgartirish'),
        ('approve', 'Tasdiqlash'),
        ('reject', 'Rad etish'),
        ('assign', 'Tayinlash'),
        ('other', 'Boshqa'),
    ]
    
    # User info
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='audit_logs',
        verbose_name="Foydalanuvchi"
    )
    user_role = models.CharField(max_length=50, blank=True, verbose_name="Foydalanuvchi roli")
    
    # Action info
    action = models.CharField(max_length=20, choices=ACTION_CHOICES, verbose_name="Amal")
    action_description = models.TextField(blank=True, verbose_name="Amal tavsifi")
    
    # Target info
    model_name = models.CharField(max_length=100, blank=True, verbose_name="Model nomi")
    object_id = models.CharField(max_length=100, blank=True, verbose_name="Ob'ekt ID")
    object_repr = models.CharField(max_length=300, blank=True, verbose_name="Ob'ekt ko'rinishi")
    
    # Data changes
    old_values = models.JSONField(null=True, blank=True, verbose_name="Eski qiymatlar")
    new_values = models.JSONField(null=True, blank=True, verbose_name="Yangi qiymatlar")
    
    # Request info
    ip_address = models.GenericIPAddressField(null=True, blank=True, verbose_name="IP manzil")
    user_agent = models.TextField(blank=True, verbose_name="User Agent")
    request_method = models.CharField(max_length=10, blank=True, verbose_name="HTTP metod")
    request_path = models.CharField(max_length=500, blank=True, verbose_name="So'rov yo'li")
    
    # Timestamp
    timestamp = models.DateTimeField(auto_now_add=True, verbose_name="Vaqt")
    
    class Meta:
        verbose_name = "Audit log"
        verbose_name_plural = "Audit loglar"
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['action', 'timestamp']),
            models.Index(fields=['model_name', 'object_id']),
        ]
    
    def __str__(self):
        return f"{self.user} - {self.action} - {self.model_name} - {self.timestamp}"
    
    @classmethod
    def log(cls, user, action, model_name='', object_id='', object_repr='',
            old_values=None, new_values=None, description='', request=None):
        """Audit log yaratish uchun helper method"""
        log_entry = cls(
            user=user if user and user.is_authenticated else None,
            user_role=getattr(user, 'role', '') if user else '',
            action=action,
            action_description=description,
            model_name=model_name,
            object_id=str(object_id) if object_id else '',
            object_repr=object_repr[:300] if object_repr else '',
            old_values=old_values,
            new_values=new_values,
        )
        
        if request:
            log_entry.ip_address = cls.get_client_ip(request)
            log_entry.user_agent = request.META.get('HTTP_USER_AGENT', '')[:500]
            log_entry.request_method = request.method
            log_entry.request_path = request.path[:500]
        
        log_entry.save()
        return log_entry
    
    @staticmethod
    def get_client_ip(request):
        """Client IP manzilini olish"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
