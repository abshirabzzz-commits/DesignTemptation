from django.db import models
from django.conf import settings
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from datetime import timedelta
import hashlib
import secrets

class CustomerProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='customer_profile',
        verbose_name="User Account"
    )
    phone = models.CharField(max_length=50, blank=True, verbose_name="Phone / WhatsApp")
    delivery_address = models.TextField(blank=True, verbose_name="Default Delivery Address")
    city = models.CharField(max_length=100, blank=True, default="Bengaluru", verbose_name="City")
    state = models.CharField(max_length=100, blank=True, default="Karnataka", verbose_name="State")
    postal_code = models.CharField(max_length=20, blank=True, verbose_name="Postal / PIN Code")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Created At")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Last Updated")

    class Meta:
        verbose_name = "Customer Profile"
        verbose_name_plural = "Customer Profiles"

    def __str__(self):
        return f"Profile of {self.user.get_full_name() or self.user.username} ({self.user.email})"


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_or_save_customer_profile(sender, instance, created, **kwargs):
    if created:
        CustomerProfile.objects.create(user=instance)
    else:
        if hasattr(instance, 'customer_profile'):
            instance.customer_profile.save()


class PasswordResetToken(models.Model):
    """
    Single-use, time-limited, SHA-256 hashed password reset token.
    Raw tokens are never persisted in the database.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='password_reset_tokens',
        verbose_name="User Account"
    )
    token_hash = models.CharField(max_length=64, unique=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(db_index=True)
    used_at = models.DateTimeField(null=True, blank=True)
    requested_ip = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        verbose_name = "Password Reset Token"
        verbose_name_plural = "Password Reset Tokens"
        ordering = ['-created_at']

    @staticmethod
    def hash_token(raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode('utf-8')).hexdigest()

    @classmethod
    def create_for_user(cls, user, expiry_minutes: int = 30, ip_address: str | None = None):
        now = timezone.now()
        # Invalidate any prior unused tokens for this user so only the latest link works
        cls.objects.filter(user=user, used_at__isnull=True).update(used_at=now)
        raw_token = secrets.token_urlsafe(32)
        instance = cls.objects.create(
            user=user,
            token_hash=cls.hash_token(raw_token),
            expires_at=now + timedelta(minutes=expiry_minutes),
            requested_ip=ip_address,
        )
        return instance, raw_token

    @property
    def is_expired(self) -> bool:
        return timezone.now() >= self.expires_at

    @property
    def is_used(self) -> bool:
        return self.used_at is not None

    def mark_used(self):
        self.used_at = timezone.now()
        self.save(update_fields=['used_at'])
