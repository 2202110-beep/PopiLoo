import uuid
from django.db import models
from django.conf import settings


class Wallet(models.Model):
    """Billetera del usuario cliente (saldo para pagar baños)."""
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="wallet",
    )
    balance = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_recharged = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_spent = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Billetera"

    def __str__(self):
        return f"Wallet de {self.user.full_name}: ${self.balance}"


class Transaction(models.Model):
    """Registro inmutable de cada movimiento de dinero."""
    TYPE_RECHARGE = "recharge"
    TYPE_PAYMENT = "payment"
    TYPE_REFUND = "refund"
    TYPE_COMMISSION = "commission"
    TYPE_CHOICES = [
        (TYPE_RECHARGE, "Recarga"),
        (TYPE_PAYMENT, "Pago de uso"),
        (TYPE_REFUND, "Reembolso"),
        (TYPE_COMMISSION, "Comisión"),
    ]

    STATUS_PENDING = "pending"
    STATUS_COMPLETED = "completed"
    STATUS_FAILED = "failed"
    STATUS_CHOICES = [
        (STATUS_PENDING, "Pendiente"),
        (STATUS_COMPLETED, "Completado"),
        (STATUS_FAILED, "Fallido"),
    ]

    METHOD_CARD = "card"
    METHOD_OXXO = "oxxo"
    METHOD_SPEI = "spei"
    METHOD_WALLET = "wallet"
    METHOD_CHOICES = [
        (METHOD_CARD, "Tarjeta"),
        (METHOD_OXXO, "OXXO Pay"),
        (METHOD_SPEI, "SPEI"),
        (METHOD_WALLET, "Billetera LOO"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    wallet = models.ForeignKey(Wallet, on_delete=models.PROTECT, related_name="transactions")
    transaction_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)  # positivo=crédito, negativo=débito
    balance_after = models.DecimalField(max_digits=12, decimal_places=2)
    payment_method = models.CharField(max_length=20, choices=METHOD_CHOICES, blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_COMPLETED)
    reference = models.CharField(max_length=200, blank=True, default="")  # ID externo (Conekta, etc.)
    description = models.CharField(max_length=300, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Transacción"

    def __str__(self):
        sign = "+" if self.amount > 0 else ""
        return f"{self.wallet.user.full_name}: {sign}${self.amount} ({self.get_transaction_type_display()})"


class Recharge(models.Model):
    """Solicitud de recarga de saldo (integración con proveedor de pagos)."""
    STATUS_CHOICES = [
        ("pending", "Pendiente"), ("completed", "Completada"), ("failed", "Fallida"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    wallet = models.ForeignKey(Wallet, on_delete=models.PROTECT, related_name="recharges")
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=20)
    provider_reference = models.CharField(max_length=200, blank=True, default="")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
