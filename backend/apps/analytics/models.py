from django.db import models
from apps.bathrooms.models import Bathroom


class DailyBathroomStats(models.Model):
    """
    Snapshot diario por baño (generado via management command o Celery).
    Permite reportes históricos sin recalcular aggregations pesadas.
    """
    bathroom = models.ForeignKey(Bathroom, on_delete=models.CASCADE, related_name="daily_stats")
    date = models.DateField()
    uses_count = models.PositiveIntegerField(default=0)
    revenue = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    avg_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)

    class Meta:
        unique_together = ["bathroom", "date"]
        ordering = ["-date"]

    def __str__(self):
        return f"{self.bathroom} — {self.date}: {self.uses_count} usos, ${self.revenue}"
