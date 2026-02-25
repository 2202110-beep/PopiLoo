import uuid
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.conf import settings
from apps.bathrooms.models import Bathroom, BathroomUse


class Review(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    bathroom = models.ForeignKey(Bathroom, on_delete=models.CASCADE, related_name="reviews")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reviews"
    )
    use_record = models.OneToOneField(
        BathroomUse, on_delete=models.CASCADE,
        related_name="review", null=True, blank=True,
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)]
    )
    comment = models.TextField(blank=True, default="")
    is_reported = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        # Un usuario solo puede reseñar cada uso una vez
        unique_together = ["user", "use_record"]
        verbose_name = "Reseña"

    def __str__(self):
        return f"⭐{self.rating} — {self.bathroom} por {self.user.full_name}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self._update_bathroom_rating()

    def _update_bathroom_rating(self):
        from django.db.models import Avg, Count
        stats = Review.objects.filter(bathroom=self.bathroom).aggregate(
            avg=Avg("rating"), count=Count("id")
        )
        self.bathroom.rating_avg = stats["avg"] or 0
        self.bathroom.rating_count = stats["count"]
        self.bathroom.save(update_fields=["rating_avg", "rating_count"])
