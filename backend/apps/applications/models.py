"""
Applications app - Arizalar moduli
"""
from django.db import models
from django.conf import settings


class Application(models.Model):
    """Ariza modeli"""
    
    STATUS_CHOICES = [
        ('new', 'Yangi'),
        ('checking', 'Tekshiruvda'),
        ('approving', 'Tasdiqlashda'),
        ('assigned', 'Yordam tayinlandi'),
        ('delivered', 'Yordam yetkazildi'),
        ('closed', 'Yopildi'),
        ('rejected', 'Rad etildi'),
    ]
    
    APPLICATION_TYPE_CHOICES = [
        ('material', 'Moddiy yordam'),
        ('food', 'Oziq-ovqat'),
        ('financial', 'Moliyaviy yordam'),
        ('medical', 'Tibbiy yordam'),
        ('housing', 'Uy-joy yordam'),
        ('education', 'Ta\'lim uchun yordam'),
        ('employment', 'Ish bilan ta\'minlash'),
        ('other', 'Boshqa'),
    ]
    
    # Reference
    reference_number = models.CharField(max_length=50, unique=True, verbose_name="Ariza raqami")
    
    # Family & Applicant
    family = models.ForeignKey(
        'families.Family', 
        on_delete=models.CASCADE, 
        related_name='applications',
        verbose_name="Oila"
    )
    applicant_name = models.CharField(max_length=200, verbose_name="Ariza beruvchi FIO")
    applicant_phone = models.CharField(max_length=20, verbose_name="Ariza beruvchi telefoni")
    
    # Application details
    application_type = models.CharField(max_length=20, choices=APPLICATION_TYPE_CHOICES, verbose_name="Ariza turi")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new', verbose_name="Holat")
    description = models.TextField(verbose_name="Ariza mazmuni")
    requested_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, verbose_name="So'ralgan summa")
    
    # Scoring
    scoring_result = models.ForeignKey(
        'scoring.ScoringResult',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='applications',
        verbose_name="Scoring natijasi"
    )
    
    # Priority
    is_urgent = models.BooleanField(default=False, verbose_name="Shoshilinch")
    priority_level = models.PositiveIntegerField(default=5, verbose_name="Muhimlik darajasi (1-10)")
    
    # Rejection reason
    rejection_reason = models.TextField(blank=True, verbose_name="Rad etish sababi")
    
    # Users involved
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_applications',
        verbose_name="Yaratgan xodim"
    )
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='assigned_applications',
        verbose_name="Tayinlangan xodim"
    )
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='approved_applications',
        verbose_name="Tasdiqlagan xodim"
    )
    
    # Dates
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    approved_at = models.DateTimeField(null=True, blank=True, verbose_name="Tasdiqlangan sana")
    closed_at = models.DateTimeField(null=True, blank=True, verbose_name="Yopilgan sana")
    
    class Meta:
        verbose_name = "Ariza"
        verbose_name_plural = "Arizalar"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.reference_number} - {self.applicant_name}"
    
    def save(self, *args, **kwargs):
        if not self.reference_number:
            # Generate reference number
            import datetime
            today = datetime.date.today()
            prefix = f"AR{today.strftime('%Y%m%d')}"
            last_app = Application.objects.filter(
                reference_number__startswith=prefix
            ).order_by('-reference_number').first()
            
            if last_app:
                last_num = int(last_app.reference_number[-4:])
                new_num = last_num + 1
            else:
                new_num = 1
            
            self.reference_number = f"{prefix}{new_num:04d}"
        
        super().save(*args, **kwargs)


class ApplicationHistory(models.Model):
    """Ariza tarixi - barcha o'zgarishlar logi"""
    
    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name='history',
        verbose_name="Ariza"
    )
    old_status = models.CharField(max_length=20, choices=Application.STATUS_CHOICES, verbose_name="Eski holat")
    new_status = models.CharField(max_length=20, choices=Application.STATUS_CHOICES, verbose_name="Yangi holat")
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="O'zgartirgan xodim"
    )
    changed_at = models.DateTimeField(auto_now_add=True, verbose_name="O'zgartirilgan sana")
    notes = models.TextField(blank=True, verbose_name="Izohlar")
    
    class Meta:
        verbose_name = "Ariza tarixi"
        verbose_name_plural = "Ariza tarixlari"
        ordering = ['-changed_at']
    
    def __str__(self):
        return f"{self.application.reference_number}: {self.old_status} -> {self.new_status}"


class ApplicationDocument(models.Model):
    """Arizaga biriktirilgan hujjatlar"""
    
    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name='documents',
        verbose_name="Ariza"
    )
    title = models.CharField(max_length=200, verbose_name="Sarlavha")
    file = models.FileField(upload_to='application_documents/%Y/%m/', verbose_name="Fayl")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Yuklagan xodim"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True, verbose_name="Yuklangan sana")
    
    class Meta:
        verbose_name = "Ariza hujjati"
        verbose_name_plural = "Ariza hujjatlari"
    
    def __str__(self):
        return f"{self.title} - {self.application.reference_number}"
