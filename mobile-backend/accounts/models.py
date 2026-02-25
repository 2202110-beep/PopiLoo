from django.db import models
from django.contrib.auth.models import User


# TODO: Implementar perfil de usuario móvil
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="mobile_profile")
    telefono = models.CharField(max_length=20, blank=True, default="")
    creado_en = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Perfil móvil de {self.user.username}"
