"""
Assistance app - Yordam turlari moduli
"""
from django.db import models
from django.conf import settings


class AssistanceType(models.Model):
    """Yordam turi modeli"""
    
    CATEGORY_CHOICES = [
        ('material', 'Moddiy yordam'),
        ('food', 'Oziq-ovqat'),
        ('financial', 'Moliyaviy yordam'),
        ('medical', 'Tibbiy yordam'),
        ('housing', 'Uy-joy yordam'),
        ('education', 'Ta\'lim uchun yordam'),
        ('employment', 'Ish bilan ta\'minlash'),
        ('temporary', 'Vaqtinchalik yordam'),
        ('other', 'Boshqa'),
    ]
    
    name = models.CharField(max_length=200, verbose_name="Yordam nomi")
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, verbose_name="Kategoriya")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    
    # Conditions
    min_scoring_percentage = models.PositiveIntegerField(default=0, verbose_name="Minimal scoring foizi")
    required_documents = models.TextField(blank=True, verbose_name="Talab qilinadigan hujjatlar")
    eligibility_criteria = models.TextField(blank=True, verbose_name="Muvofiqlik shartlari")
    
    # Amount
    fixed_amount = models.DecimalField(
        max_digits=12, decimal_places=2, 
        null=True, blank=True, 
        verbose_name="Qat'iy summa"
    )
    min_amount = models.DecimalField(
        max_digits=12, decimal_places=2, 
        null=True, blank=True, 
        verbose_name="Minimal summa"
    )
    max_amount = models.DecimalField(
        max_digits=12, decimal_places=2, 
        null=True, blank=True, 
        verbose_name="Maksimal summa"
    )
    
    # Duration
    duration_days = models.PositiveIntegerField(null=True, blank=True, verbose_name="Davomiyligi (kun)")
    is_recurring = models.BooleanField(default=False, verbose_name="Takrorlanadigan")
    recurring_interval_days = models.PositiveIntegerField(null=True, blank=True, verbose_name="Takrorlanish oralig'i (kun)")
    
    is_active = models.BooleanField(default=True, verbose_name="Faol")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    
    class Meta:
        verbose_name = "Yordam turi"
        verbose_name_plural = "Yordam turlari"
        ordering = ['category', 'name']
    
    def __str__(self):
        return f"{self.name} ({self.get_category_display()})"


class AssistanceRecord(models.Model):
    """Yetkazilgan yordam yozuvi"""
    
    STATUS_CHOICES = [
        ('planned', 'Rejalashtirilgan'),
        ('in_progress', 'Jarayonda'),
        ('delivered', 'Yetkazildi'),
        ('cancelled', 'Bekor qilindi'),
    ]
    
    # References
    application = models.ForeignKey(
        'applications.Application',
        on_delete=models.CASCADE,
        related_name='assistance_records',
        verbose_name="Ariza"
    )
    family = models.ForeignKey(
        'families.Family',
        on_delete=models.CASCADE,
        related_name='assistance_records',
        verbose_name="Oila"
    )
    assistance_type = models.ForeignKey(
        AssistanceType,
        on_delete=models.PROTECT,
        related_name='records',
        verbose_name="Yordam turi"
    )
    
    # Details
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned', verbose_name="Holat")
    amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, verbose_name="Summa")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    
    # Delivery info
    planned_date = models.DateField(null=True, blank=True, verbose_name="Rejalashtirilgan sana")
    delivered_date = models.DateField(null=True, blank=True, verbose_name="Yetkazilgan sana")
    delivery_notes = models.TextField(blank=True, verbose_name="Yetkazish izohlari")
    
    # Confirmation
    recipient_name = models.CharField(max_length=200, blank=True, verbose_name="Qabul qiluvchi FIO")
    recipient_signature = models.ImageField(
        upload_to='signatures/%Y/%m/', 
        null=True, blank=True, 
        verbose_name="Qabul qiluvchi imzosi"
    )
    confirmation_photo = models.ImageField(
        upload_to='confirmations/%Y/%m/', 
        null=True, blank=True, 
        verbose_name="Tasdiqlash rasmi"
    )
    gps_latitude = models.DecimalField(
        max_digits=10, decimal_places=8, 
        null=True, blank=True, 
        verbose_name="GPS kenglik"
    )
    gps_longitude = models.DecimalField(
        max_digits=11, decimal_places=8, 
        null=True, blank=True, 
        verbose_name="GPS uzunlik"
    )
    
    # Users
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='assigned_assistances',
        verbose_name="Tayinlovchi"
    )
    delivered_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='delivered_assistances',
        verbose_name="Yetkazuvchi"
    )
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    
    class Meta:
        verbose_name = "Yordam yozuvi"
        verbose_name_plural = "Yordam yozuvlari"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.assistance_type.name} -> {self.family.head_full_name}"
