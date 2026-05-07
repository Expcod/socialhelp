"""
Accounts app - Foydalanuvchilar va autentifikatsiya
"""
from django.contrib.auth.models import AbstractUser
from django.db import models


class Region(models.Model):
    """Viloyat modeli"""
    name = models.CharField(max_length=100, verbose_name="Viloyat nomi")
    code = models.CharField(max_length=10, unique=True, verbose_name="Kod")
    
    class Meta:
        verbose_name = "Viloyat"
        verbose_name_plural = "Viloyatlar"
        ordering = ['name']
    
    def __str__(self):
        return self.name


class District(models.Model):
    """Tuman modeli"""
    name = models.CharField(max_length=100, verbose_name="Tuman nomi")
    code = models.CharField(max_length=10, unique=True, verbose_name="Kod")
    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name='districts', verbose_name="Viloyat")
    
    class Meta:
        verbose_name = "Tuman"
        verbose_name_plural = "Tumanlar"
        ordering = ['region', 'name']
    
    def __str__(self):
        return f"{self.region.name} - {self.name}"


class Mahalla(models.Model):
    """Mahalla modeli"""
    name = models.CharField(max_length=150, verbose_name="Mahalla nomi")
    code = models.CharField(max_length=20, unique=True, verbose_name="Kod")
    district = models.ForeignKey(District, on_delete=models.CASCADE, related_name='mahallas', verbose_name="Tuman")
    address = models.TextField(blank=True, verbose_name="Manzil")
    
    class Meta:
        verbose_name = "Mahalla"
        verbose_name_plural = "Mahallalar"
        ordering = ['district', 'name']
    
    def __str__(self):
        return self.name


class User(AbstractUser):
    """Custom User model with roles"""
    
    ROLE_CHOICES = [
        ('mahalla', 'Mahalla Xodimi'),
        ('tuman', 'Tuman Ijtimoiy Bo\'lim Xodimi'),
        ('admin', 'Viloyat/Markaziy Administrator'),
        ('citizen', 'Fuqaro'),
    ]
    
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='citizen', verbose_name="Rol")
    phone = models.CharField(max_length=20, blank=True, verbose_name="Telefon raqami")
    passport_series = models.CharField(max_length=2, blank=True, verbose_name="Pasport seriyasi")
    passport_number = models.CharField(max_length=7, blank=True, verbose_name="Pasport raqami")
    pinfl = models.CharField(max_length=14, blank=True, unique=True, null=True, verbose_name="PINFL")
    
    # Location
    region = models.ForeignKey(Region, on_delete=models.SET_NULL, null=True, blank=True, related_name='users', verbose_name="Viloyat")
    district = models.ForeignKey(District, on_delete=models.SET_NULL, null=True, blank=True, related_name='users', verbose_name="Tuman")
    mahalla = models.ForeignKey(Mahalla, on_delete=models.SET_NULL, null=True, blank=True, related_name='users', verbose_name="Mahalla")
    
    # Additional info
    position = models.CharField(max_length=100, blank=True, verbose_name="Lavozim")
    is_active = models.BooleanField(default=True, verbose_name="Faol")
    failed_login_attempts = models.PositiveIntegerField(default=0, verbose_name="Muvaffaqiyatsiz kirishlar")
    last_failed_login = models.DateTimeField(null=True, blank=True, verbose_name="Oxirgi muvaffaqiyatsiz kirish")
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Yaratilgan sana")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Yangilangan sana")
    
    class Meta:
        verbose_name = "Foydalanuvchi"
        verbose_name_plural = "Foydalanuvchilar"
    
    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.get_role_display()})"
    
    @property
    def is_mahalla_worker(self):
        return self.role == 'mahalla'
    
    @property
    def is_district_worker(self):
        return self.role == 'tuman'
    
    @property
    def is_administrator(self):
        return self.role == 'admin'
    
    @property
    def is_citizen(self):
        return self.role == 'citizen'
