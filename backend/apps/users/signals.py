from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import User, CustomerProfile


@receiver(post_save, sender=User)
def create_user_related_objects(sender, instance, created, **kwargs):
    if not created:
        return

    if instance.role == User.ROLE_CUSTOMER:
        # Crear perfil de cliente
        CustomerProfile.objects.get_or_create(user=instance)
        # Crear wallet
        from apps.payments.models import Wallet
        Wallet.objects.get_or_create(user=instance)

    elif instance.role == User.ROLE_PARTNER:
        # Crear wallet del locatario
        from apps.partners.models import PartnerWallet
        PartnerWallet.objects.get_or_create(partner=instance)
