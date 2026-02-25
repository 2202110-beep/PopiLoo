import uuid
from django.db import models
from django.conf import settings


class Business(models.Model):
    """Negocio registrado por un locatario."""
    STATUS_PENDING = "pending"
    STATUS_APPROVED = "approved"
    STATUS_REJECTED = "rejected"
    STATUS_SUSPENDED = "suspended"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pendiente de revisión"),
        (STATUS_APPROVED, "Aprobado"),
        (STATUS_REJECTED, "Rechazado"),
        (STATUS_SUSPENDED, "Suspendido"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    partner = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="business",
        limit_choices_to={"role": "partner"},
    )
    # Datos del negocio
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    address = models.CharField(max_length=300)
    city = models.CharField(max_length=100, default="Guadalajara")
    state = models.CharField(max_length=100, default="Jalisco")
    zip_code = models.CharField(max_length=10, blank=True, default="")
    phone = models.CharField(max_length=20, blank=True, default="")
    website = models.URLField(blank=True, default="")
    # Geolocalización
    latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    # Google Maps
    google_place_id = models.CharField(max_length=200, blank=True, default="")
    google_verified = models.BooleanField(default=False)
    # Horario (JSON: {"lunes": "08:00-22:00", ...})
    schedule = models.JSONField(default=dict, blank=True)
    # Estado
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    rejection_reason = models.TextField(blank=True, default="")
    # Auditoría
    submitted_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name="reviewed_businesses",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Negocio"
        verbose_name_plural = "Negocios"
        ordering = ["-submitted_at"]

    def __str__(self):
        return f"{self.name} ({self.get_status_display()})"


def document_upload_path(instance, filename):
    ext = filename.rsplit(".", 1)[-1]
    return f"documents/{instance.business.id}/{instance.doc_type}.{ext}"


class BusinessDocument(models.Model):
    """Documentos de verificación del negocio."""
    DOC_INE = "ine"
    DOC_ADDRESS = "address_proof"
    DOC_TAX = "tax_id"
    DOC_CHOICES = [
        (DOC_INE, "INE / Identificación oficial"),
        (DOC_ADDRESS, "Comprobante de domicilio"),
        (DOC_TAX, "RFC / Constancia fiscal"),
    ]

    business = models.ForeignKey(Business, on_delete=models.CASCADE, related_name="documents")
    doc_type = models.CharField(max_length=30, choices=DOC_CHOICES)
    file = models.FileField(upload_to=document_upload_path)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ["business", "doc_type"]
        verbose_name = "Documento"

    def __str__(self):
        return f"{self.business.name} — {self.get_doc_type_display()}"


class PartnerWallet(models.Model):
    """Billetera del locatario (saldo acumulado por usos)."""
    partner = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="partner_wallet",
    )
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_earned = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_withdrawn = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Wallet {self.partner.full_name}: ${self.balance}"


class Withdrawal(models.Model):
    """Solicitud de retiro de dinero del locatario."""
    STATUS_PENDING = "pending"
    STATUS_APPROVED = "approved"
    STATUS_REJECTED = "rejected"
    STATUS_COMPLETED = "completed"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pendiente"),
        (STATUS_APPROVED, "Aprobado"),
        (STATUS_REJECTED, "Rechazado"),
        (STATUS_COMPLETED, "Completado"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    partner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="withdrawals",
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    bank_name = models.CharField(max_length=100)
    account_number = models.CharField(max_length=20, blank=True, default="")
    clabe = models.CharField(max_length=18)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_PENDING)
    notes = models.TextField(blank=True, default="")
    requested_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)
    processed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name="processed_withdrawals",
    )

    class Meta:
        ordering = ["-requested_at"]

    def __str__(self):
        return f"Retiro ${self.amount} — {self.partner.full_name} ({self.get_status_display()})"
