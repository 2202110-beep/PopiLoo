import uuid
import hashlib
import secrets
from django.db import models
from django.conf import settings
from apps.partners.models import Business


class Amenity(models.Model):
    """Catálogo de amenidades disponibles."""
    CATEGORY_BASIC = "basic"
    CATEGORY_COMFORT = "comfort"
    CATEGORY_ACCESSIBILITY = "accessibility"
    CATEGORY_CHOICES = [
        (CATEGORY_BASIC, "Básico"),
        (CATEGORY_COMFORT, "Comodidad"),
        (CATEGORY_ACCESSIBILITY, "Accesibilidad"),
    ]

    name = models.CharField(max_length=50)
    icon = models.CharField(max_length=10, default="✓")  # emoji
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default=CATEGORY_BASIC)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = "Amenidad"
        ordering = ["category", "name"]

    def __str__(self):
        return f"{self.icon} {self.name}"


class Bathroom(models.Model):
    """Baño público registrado por un locatario."""
    GENDER_ALL = "all"
    GENDER_MALE = "male"
    GENDER_FEMALE = "female"
    GENDER_MIXED = "mixed"
    GENDER_CHOICES = [
        (GENDER_ALL, "Todos"),
        (GENDER_MALE, "Hombres"),
        (GENDER_FEMALE, "Mujeres"),
        (GENDER_MIXED, "Mixto"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    business = models.OneToOneField(Business, on_delete=models.CASCADE, related_name="bathroom")
    title = models.CharField(max_length=100, default="Baño")
    description = models.TextField(blank=True, default="")
    price = models.DecimalField(max_digits=8, decimal_places=2, default=10.00)
    is_available = models.BooleanField(default=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default=GENDER_ALL)
    floor = models.CharField(max_length=20, blank=True, default="PB")
    amenities = models.ManyToManyField(Amenity, blank=True, related_name="bathrooms")
    # Métricas calculadas (se actualizan en cada uso/reseña)
    rating_avg = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    rating_count = models.PositiveIntegerField(default=0)
    total_uses = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Baño"
        verbose_name_plural = "Baños"

    def __str__(self):
        return f"{self.title} — {self.business.name}"

    @property
    def latitude(self):
        return self.business.latitude

    @property
    def longitude(self):
        return self.business.longitude

    @property
    def address(self):
        return self.business.address


def bathroom_photo_path(instance, filename):
    ext = filename.rsplit(".", 1)[-1]
    return f"photos/{instance.bathroom.id}/{uuid.uuid4()}.{ext}"


class BathroomPhoto(models.Model):
    bathroom = models.ForeignKey(Bathroom, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to=bathroom_photo_path)
    order = models.PositiveSmallIntegerField(default=0)
    is_primary = models.BooleanField(default=False)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order"]

    def save(self, *args, **kwargs):
        # Solo puede haber una foto principal
        if self.is_primary:
            BathroomPhoto.objects.filter(bathroom=self.bathroom, is_primary=True).update(is_primary=False)
        super().save(*args, **kwargs)


class BathroomQRCode(models.Model):
    """
    QR estático único por baño.
    El token es un UUID que se envía al backend al escanear.
    El backend valida el QR y procesa el pago atómicamente.
    """
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    bathroom = models.OneToOneField(Bathroom, on_delete=models.CASCADE, related_name="qr_code")
    token = models.CharField(max_length=64, unique=True, db_index=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_regenerated = models.DateTimeField(auto_now=True)

    @classmethod
    def generate_token(cls):
        return hashlib.sha256(secrets.token_bytes(32)).hexdigest()

    def save(self, *args, **kwargs):
        if not self.token:
            self.token = self.generate_token()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"QR — {self.bathroom.title} ({self.bathroom.business.name})"


class BathroomUse(models.Model):
    """Registro de cada uso del baño (corazón del sistema de pagos)."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    bathroom = models.ForeignKey(Bathroom, on_delete=models.PROTECT, related_name="uses")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="bathroom_uses"
    )
    qr_code = models.ForeignKey(BathroomQRCode, on_delete=models.PROTECT, related_name="uses")
    amount_paid = models.DecimalField(max_digits=8, decimal_places=2)
    commission = models.DecimalField(max_digits=8, decimal_places=2)
    partner_earnings = models.DecimalField(max_digits=8, decimal_places=2)
    used_at = models.DateTimeField(auto_now_add=True)
    # Prevención de uso doble: cada escaneo genera un nonce único
    scan_nonce = models.CharField(max_length=64, unique=True, db_index=True)

    class Meta:
        ordering = ["-used_at"]

    def __str__(self):
        return f"Uso: {self.user} en {self.bathroom} — ${self.amount_paid}"
