from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework import status
from .models import Review
from .serializers import ReviewSerializer, ReviewCreateSerializer
from apps.bathrooms.models import Bathroom, BathroomUse


@api_view(["GET"])
@permission_classes([AllowAny])
def bathroom_reviews(request, bathroom_pk):
    """GET /api/reviews/bathroom/{id}/"""
    reviews = Review.objects.filter(
        bathroom_id=bathroom_pk
    ).select_related("user").order_by("-created_at")[:20]
    return Response(ReviewSerializer(reviews, many=True).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_review(request, bathroom_pk):
    """POST /api/reviews/bathroom/{id}/"""
    try:
        bathroom = Bathroom.objects.get(pk=bathroom_pk)
    except Bathroom.DoesNotExist:
        return Response({"detail": "Baño no encontrado."}, status=404)

    # Verificar que el usuario haya usado el baño
    use_id = request.data.get("use_id")
    use = None
    if use_id:
        try:
            use = BathroomUse.objects.get(id=use_id, user=request.user, bathroom=bathroom)
        except BathroomUse.DoesNotExist:
            return Response({"detail": "No se encontró el registro de uso."}, status=400)
        # Verificar que no haya reseña para este uso
        if hasattr(use, "review"):
            return Response({"detail": "Ya calificaste este uso."}, status=400)

    serializer = ReviewCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    review = Review.objects.create(
        bathroom=bathroom,
        user=request.user,
        use_record=use,
        rating=serializer.validated_data["rating"],
        comment=serializer.validated_data.get("comment", ""),
    )
    return Response(ReviewSerializer(review).data, status=201)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def partner_reviews(request):
    """GET /api/reviews/mine/ — reseñas del baño del locatario."""
    if request.user.role != "partner":
        return Response({"detail": "Solo locatarios."}, status=403)
    try:
        bathroom = request.user.business.bathroom
        reviews = Review.objects.filter(bathroom=bathroom).select_related("user").order_by("-created_at")
        return Response(ReviewSerializer(reviews, many=True).data)
    except Exception:
        return Response([])
