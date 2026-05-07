"""
Scoring app - Ehtiyoj darajasini baholash
"""
from django.db import models
from django.conf import settings


class ScoringCriteria(models.Model):
    """Scoring mezonlari"""
    
    CRITERIA_TYPES = [
        ('income', 'Daromad'),
        ('housing', 'Uy sharoiti'),
        ('family_size', 'Oila a\'zolari soni'),
        ('disability', 'Nogironlik'),
        ('debt', 'Qarzorlik'),
        ('single_parent', 'Yagona ota-onalik'),
        ('elderly', 'Keksalar'),
        ('children', 'Bolalar'),
        ('chronic_illness', 'Surunkali kasallik'),
        ('other', 'Boshqa'),
    ]
    
    name = models.CharField(max_length=100, verbose_name="Mezon nomi")
    criteria_type = models.CharField(max_length=20, choices=CRITERIA_TYPES, verbose_name="Mezon turi")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    
    # Scoring parameters
    max_score = models.PositiveIntegerField(default=10, verbose_name="Maksimal ball")
    weight = models.DecimalField(max_digits=5, decimal_places=2, default=1.0, verbose_name="Vazn koeffitsiyenti")
    
    # Formula
    formula_description = models.TextField(blank=True, verbose_name="Formula tavsifi")
    
    is_active = models.BooleanField(default=True, verbose_name="Faol")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    
    class Meta:
        verbose_name = "Scoring mezoni"
        verbose_name_plural = "Scoring mezonlari"
        ordering = ['criteria_type', 'name']
    
    def __str__(self):
        return f"{self.name} ({self.get_criteria_type_display()})"


class ScoringResult(models.Model):
    """Oila uchun scoring natijasi"""
    
    CATEGORY_CHOICES = [
        ('critical', 'Juda muhtoj'),
        ('high', 'Yuqori darajada muhtoj'),
        ('medium', 'O\'rtacha muhtoj'),
        ('low', 'Past darajada muhtoj'),
        ('none', 'Muhtoj emas'),
    ]
    
    family = models.ForeignKey(
        'families.Family',
        on_delete=models.CASCADE,
        related_name='scoring_results',
        verbose_name="Oila"
    )
    
    # Individual scores
    income_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Daromad balli")
    housing_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Uy sharoiti balli")
    family_size_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Oila hajmi balli")
    disability_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Nogironlik balli")
    debt_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Qarzorlik balli")
    single_parent_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Yagona ota-onalik balli")
    elderly_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Keksalar balli")
    children_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Bolalar balli")
    chronic_illness_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Kasallik balli")
    
    # Total
    total_score = models.DecimalField(max_digits=6, decimal_places=2, default=0, verbose_name="Umumiy ball")
    max_possible_score = models.DecimalField(max_digits=6, decimal_places=2, default=100, verbose_name="Maksimal ball")
    percentage = models.DecimalField(max_digits=5, decimal_places=2, default=0, verbose_name="Foiz")
    
    # Category
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='none', verbose_name="Kategoriya")
    
    # Meta
    calculated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Hisoblovchi xodim"
    )
    calculated_at = models.DateTimeField(auto_now_add=True, verbose_name="Hisoblangan sana")
    notes = models.TextField(blank=True, verbose_name="Izohlar")
    
    is_approved = models.BooleanField(default=False, verbose_name="Tasdiqlangan")
    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='approved_scorings',
        verbose_name="Tasdiqlagan xodim"
    )
    approved_at = models.DateTimeField(null=True, blank=True, verbose_name="Tasdiqlangan sana")
    
    class Meta:
        verbose_name = "Scoring natijasi"
        verbose_name_plural = "Scoring natijalari"
        ordering = ['-calculated_at']
    
    def __str__(self):
        return f"{self.family.head_full_name} - {self.total_score} ball ({self.get_category_display()})"
    
    def calculate_category(self):
        """Foizga qarab kategoriyani aniqlash"""
        if self.percentage >= 80:
            return 'critical'
        elif self.percentage >= 60:
            return 'high'
        elif self.percentage >= 40:
            return 'medium'
        elif self.percentage >= 20:
            return 'low'
        return 'none'


class ScoringDetailItem(models.Model):
    """Scoring natijasi tafsilotlari"""
    
    scoring_result = models.ForeignKey(
        ScoringResult,
        on_delete=models.CASCADE,
        related_name='details',
        verbose_name="Scoring natijasi"
    )
    criteria = models.ForeignKey(
        ScoringCriteria,
        on_delete=models.SET_NULL,
        null=True,
        verbose_name="Mezon"
    )
    criteria_name = models.CharField(max_length=100, verbose_name="Mezon nomi")
    raw_value = models.CharField(max_length=200, verbose_name="Xom qiymat")
    score = models.DecimalField(max_digits=5, decimal_places=2, verbose_name="Ball")
    weighted_score = models.DecimalField(max_digits=5, decimal_places=2, verbose_name="Vaznli ball")
    notes = models.TextField(blank=True, verbose_name="Izoh")
    
    class Meta:
        verbose_name = "Scoring tafsiloti"
        verbose_name_plural = "Scoring tafsilotlari"
    
    def __str__(self):
        return f"{self.criteria_name}: {self.score}"
