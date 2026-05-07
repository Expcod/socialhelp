"""
Complaints app - Shikoyatlar moduli
"""
from django.db import models
from django.conf import settings


class Complaint(models.Model):
    """Shikoyat modeli"""
    
    STATUS_CHOICES = [
        ('new', 'Yangi'),
        ('in_review', 'Ko\'rib chiqilmoqda'),
        ('responded', 'Javob berildi'),
        ('resolved', 'Hal qilindi'),
        ('rejected', 'Rad etildi'),
    ]
    
    CATEGORY_CHOICES = [
        ('service', 'Xizmat ko\'rsatish sifati'),
        ('delay', 'Kechikish'),
        ('rejection', 'Noto\'g\'ri rad etish'),
        ('staff', 'Xodimlar xulqi'),
        ('corruption', 'Korruptsiya shubhasi'),
        ('other', 'Boshqa'),
    ]
    
    # Reference
    reference_number = models.CharField(max_length=50, unique=True, verbose_name="Shikoyat raqami")
    
    # Complainant
    complainant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='complaints',
        verbose_name="Shikoyatchi"
    )
    complainant_name = models.CharField(max_length=200, verbose_name="Shikoyatchi FIO")
    complainant_phone = models.CharField(max_length=20, verbose_name="Telefon raqami")
    complainant_email = models.EmailField(blank=True, verbose_name="Email")
    
    # Related application (optional)
    application = models.ForeignKey(
        'applications.Application',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='complaints',
        verbose_name="Tegishli ariza"
    )
    
    # Complaint details
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, verbose_name="Kategoriya")
    subject = models.CharField(max_length=300, verbose_name="Mavzu")
    description = models.TextField(verbose_name="Tavsif")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='new', verbose_name="Holat")
    
    # Location (optional)
    region = models.ForeignKey(
        'accounts.Region',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        verbose_name="Viloyat"
    )
    district = models.ForeignKey(
        'accounts.District',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        verbose_name="Tuman"
    )
    mahalla = models.ForeignKey(
        'accounts.Mahalla',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        verbose_name="Mahalla"
    )
    
    # Assignment
    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='assigned_complaints',
        verbose_name="Mas'ul xodim"
    )
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    resolved_at = models.DateTimeField(null=True, blank=True, verbose_name="Hal qilingan sana")
    
    class Meta:
        verbose_name = "Shikoyat"
        verbose_name_plural = "Shikoyatlar"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.reference_number} - {self.subject}"
    
    def save(self, *args, **kwargs):
        if not self.reference_number:
            import datetime
            today = datetime.date.today()
            prefix = f"SH{today.strftime('%Y%m%d')}"
            last = Complaint.objects.filter(
                reference_number__startswith=prefix
            ).order_by('-reference_number').first()
            
            if last:
                last_num = int(last.reference_number[-4:])
                new_num = last_num + 1
            else:
                new_num = 1
            
            self.reference_number = f"{prefix}{new_num:04d}"
        
        super().save(*args, **kwargs)


class ComplaintResponse(models.Model):
    """Shikoyatga javob"""
    
    complaint = models.ForeignKey(
        Complaint,
        on_delete=models.CASCADE,
        related_name='responses',
        verbose_name="Shikoyat"
    )
    responder = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Javob beruvchi"
    )
    message = models.TextField(verbose_name="Javob matni")
    is_official = models.BooleanField(default=True, verbose_name="Rasmiy javob")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    
    class Meta:
        verbose_name = "Shikoyat javobi"
        verbose_name_plural = "Shikoyat javoblari"
        ordering = ['created_at']
    
    def __str__(self):
        return f"Javob: {self.complaint.reference_number}"


class ComplaintAttachment(models.Model):
    """Shikoyatga biriktirilgan fayl"""
    
    complaint = models.ForeignKey(
        Complaint,
        on_delete=models.CASCADE,
        related_name='attachments',
        verbose_name="Shikoyat"
    )
    file = models.FileField(upload_to='complaint_attachments/%Y/%m/', verbose_name="Fayl")
    title = models.CharField(max_length=200, verbose_name="Sarlavha")
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Yuklagan"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True, verbose_name="Yuklangan sana")
    
    class Meta:
        verbose_name = "Shikoyat fayli"
        verbose_name_plural = "Shikoyat fayllari"
    
    def __str__(self):
        return f"{self.title} - {self.complaint.reference_number}"
