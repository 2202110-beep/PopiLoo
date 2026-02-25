from django.db import models


class Task(models.Model):
    titulo = models.CharField(max_length=200)
    descripcion = models.TextField(blank=True, default="")
    completada = models.BooleanField(default=False)
    creado_en = models.DateTimeField(auto_now_add=True)
    actualizado_en = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-creado_en"]

    def __str__(self):
        return self.titulo
