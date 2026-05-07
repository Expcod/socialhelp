"""
Families app - Oilalar reyestri
"""
from django.db import models
from django.conf import settings


class Family(models.Model):
    """Oila modeli"""
    
    HOUSING_CHOICES = [
        ('own', 'Shaxsiy uy'),
        ('rent', 'Ijaraga olgan'),
        ('relative', 'Qarindoshlari bilan'),
        ('dormitory', 'Yotoqxona'),
        ('homeless', 'Uysiz'),
        ('other', 'Boshqa'),
    ]
    
    INCOME_LEVEL_CHOICES = [
        ('none', 'Daromad yo\'q'),
        ('very_low', 'Juda past (< 500,000 so\'m)'),
        ('low', 'Past (500,000 - 1,000,000 so\'m)'),
        ('medium', 'O\'rtacha (1,000,000 - 2,000,000 so\'m)'),
        ('above_medium', 'O\'rtachadan yuqori (> 2,000,000 so\'m)'),
    ]
    
    # Basic info
    head_full_name = models.CharField(max_length=200, verbose_name="Oila boshlig'i FIO")
    head_passport_series = models.CharField(max_length=2, verbose_name="Pasport seriyasi")
    head_passport_number = models.CharField(max_length=7, verbose_name="Pasport raqami")
    head_pinfl = models.CharField(max_length=14, unique=True, verbose_name="PINFL")
    head_phone = models.CharField(max_length=20, verbose_name="Telefon raqami")
    
    # Location
    region = models.ForeignKey('accounts.Region', on_delete=models.PROTECT, verbose_name="Viloyat")
    district = models.ForeignKey('accounts.District', on_delete=models.PROTECT, verbose_name="Tuman")
    mahalla = models.ForeignKey('accounts.Mahalla', on_delete=models.PROTECT, verbose_name="Mahalla")
    address = models.TextField(verbose_name="To'liq manzil")
    
    # Living conditions
    housing_type = models.CharField(max_length=20, choices=HOUSING_CHOICES, verbose_name="Uy turi")
    housing_condition = models.PositiveIntegerField(
        default=5, 
        help_text="1 dan 10 gacha baho",
        verbose_name="Uy holati"
    )
    total_area = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True, verbose_name="Uy maydoni (m²)")
    
    # Family info
    members_count = models.PositiveIntegerField(default=1, verbose_name="Oila a'zolari soni")
    children_count = models.PositiveIntegerField(default=0, verbose_name="Bolalar soni")
    elderly_count = models.PositiveIntegerField(default=0, verbose_name="Keksalar soni (60+)")
    disabled_count = models.PositiveIntegerField(default=0, verbose_name="Nogironlar soni")
    
    # Financial info
    income_level = models.CharField(max_length=20, choices=INCOME_LEVEL_CHOICES, verbose_name="Daromad darajasi")
    monthly_income = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, verbose_name="Oylik daromad")
    has_debt = models.BooleanField(default=False, verbose_name="Qarzdorlik mavjudmi")
    debt_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, verbose_name="Qarz miqdori")
    
    # Special conditions
    is_single_parent = models.BooleanField(default=False, verbose_name="Yagona ota-onalik")
    is_orphan_family = models.BooleanField(default=False, verbose_name="Yetim oila")
    has_chronic_illness = models.BooleanField(default=False, verbose_name="Surunkali kasallik mavjud")
    
    # Status
    is_active = models.BooleanField(default=True, verbose_name="Faol")
    is_verified = models.BooleanField(default=False, verbose_name="Tasdiqlangan")
    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True, blank=True,
        related_name='verified_families',
        verbose_name="Tasdiqlagan xodim"
    )
    verified_at = models.DateTimeField(null=True, blank=True, verbose_name="Tasdiqlangan sana")
    
    # Notes
    notes = models.TextField(blank=True, verbose_name="Izohlar")
    
    # Tracking
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True,
        related_name='created_families',
        verbose_name="Yaratgan xodim"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    
    class Meta:
        verbose_name = "Oila"
        verbose_name_plural = "Oilalar"
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.head_full_name} - {self.mahalla.name}"
    
    @property
    def has_disabled_members(self):
        return self.disabled_count > 0


class FamilyMember(models.Model):
    """Oila a'zosi modeli"""
    
    RELATIONSHIP_CHOICES = [
        ('head', 'Oila boshlig\'i'),
        ('spouse', 'Turmush o\'rtog\'i'),
        ('child', 'Farzand'),
        ('parent', 'Ota-ona'),
        ('sibling', 'Aka-uka/Opa-singil'),
        ('grandparent', 'Buvi/Bobo'),
        ('grandchild', 'Nevara'),
        ('other', 'Boshqa'),
    ]
    
    DISABILITY_CHOICES = [
        ('none', 'Yo\'q'),
        ('group1', 'I guruh'),
        ('group2', 'II guruh'),
        ('group3', 'III guruh'),
        ('child_disabled', 'Bolalar nogironligi'),
    ]
    
    family = models.ForeignKey(Family, on_delete=models.CASCADE, related_name='members', verbose_name="Oila")
    full_name = models.CharField(max_length=200, verbose_name="FIO")
    birth_date = models.DateField(verbose_name="Tug'ilgan sana")
    relationship = models.CharField(max_length=20, choices=RELATIONSHIP_CHOICES, verbose_name="Qarindoshlik")
    
    # Documents
    passport_series = models.CharField(max_length=2, blank=True, verbose_name="Pasport seriyasi")
    passport_number = models.CharField(max_length=7, blank=True, verbose_name="Pasport raqami")
    pinfl = models.CharField(max_length=14, blank=True, verbose_name="PINFL")
    
    # Employment & Education
    is_employed = models.BooleanField(default=False, verbose_name="Ishlaydimi")
    workplace = models.CharField(max_length=200, blank=True, verbose_name="Ish joyi")
    is_student = models.BooleanField(default=False, verbose_name="O'qiydimi")
    education_place = models.CharField(max_length=200, blank=True, verbose_name="O'quv joyi")
    
    # Health
    disability_type = models.CharField(max_length=20, choices=DISABILITY_CHOICES, default='none', verbose_name="Nogironlik turi")
    has_chronic_illness = models.BooleanField(default=False, verbose_name="Surunkali kasallik")
    chronic_illness_details = models.TextField(blank=True, verbose_name="Kasallik tafsilotlari")
    
    # Income
    monthly_income = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, verbose_name="Oylik daromad")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    
    class Meta:
        verbose_name = "Oila a'zosi"
        verbose_name_plural = "Oila a'zolari"
        ordering = ['family', 'relationship']
    
    def __str__(self):
        return f"{self.full_name} ({self.get_relationship_display()})"


class FamilyDocument(models.Model):
    """Oilaga tegishli hujjatlar"""
    
    DOCUMENT_TYPES = [
        ('passport', 'Pasport nusxasi'),
        ('housing', 'Uy sharoiti dalolatnomasi'),
        ('income', 'Daromad haqida ma\'lumotnoma'),
        ('disability', 'Nogironlik guvohnomasi'),
        ('photo', 'Rasm'),
        ('video', 'Video'),
        ('other', 'Boshqa'),
    ]
    
    family = models.ForeignKey(Family, on_delete=models.CASCADE, related_name='documents', verbose_name="Oila")
    document_type = models.CharField(max_length=20, choices=DOCUMENT_TYPES, verbose_name="Hujjat turi")
    title = models.CharField(max_length=200, verbose_name="Sarlavha")
    file = models.FileField(upload_to='family_documents/%Y/%m/', verbose_name="Fayl")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        null=True,
        verbose_name="Yuklagan xodim"
    )
    uploaded_at = models.DateTimeField(auto_now_add=True, verbose_name="Yuklangan sana")
    
    class Meta:
        verbose_name = "Oila hujjati"
        verbose_name_plural = "Oila hujjatlari"
        ordering = ['-uploaded_at']
    
    def __str__(self):
        return f"{self.title} - {self.family}"
