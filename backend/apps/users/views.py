from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import User
from .serializers import UserSerializer, UserAdminSerializer


class MeView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/user/me/ — perfil del usuario autenticado."""
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_users_list(request):
    """GET /api/admin/users/ — solo para admin."""
    if request.user.role != "admin":
        return Response({"detail": "Prohibido."}, status=status.HTTP_403_FORBIDDEN)

    qs = User.objects.all().order_by("-date_joined")
    role = request.query_params.get("role")
    search = request.query_params.get("search")
    if role:
        qs = qs.filter(role=role)
    if search:
        qs = qs.filter(email__icontains=search) | qs.filter(first_name__icontains=search) | qs.filter(last_name__icontains=search)

    serializer = UserAdminSerializer(qs, many=True)
    return Response(serializer.data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def suspend_user(request, pk):
    """POST /api/user/{pk}/suspend/"""
    if request.user.role != "admin":
        return Response({"detail": "Prohibido."}, status=status.HTTP_403_FORBIDDEN)
    try:
        user = User.objects.get(pk=pk)
    except User.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    user.is_suspended = True
    user.suspension_reason = request.data.get("reason", "")
    user.is_active = False
    user.save()
    return Response({"detail": "Usuario suspendido."})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def unsuspend_user(request, pk):
    """POST /api/user/{pk}/unsuspend/"""
    if request.user.role != "admin":
        return Response({"detail": "Prohibido."}, status=status.HTTP_403_FORBIDDEN)
    try:
        user = User.objects.get(pk=pk)
    except User.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    user.is_suspended = False
    user.suspension_reason = ""
    user.is_active = True
    user.save()
    return Response({"detail": "Usuario reactivado."})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def bathroom_history(request):
    """GET /api/user/history/ — historial de usos del usuario."""
    from apps.bathrooms.models import BathroomUse
    uses = BathroomUse.objects.filter(
        user=request.user
    ).select_related("bathroom__business", "qr_code").order_by("-used_at")[:50]

    data = []
    for u in uses:
        review = None
        if hasattr(u, "review"):
            review = {"rating": u.review.rating, "comment": u.review.comment}
        data.append({
            "id": str(u.id),
            "bathroom": u.bathroom.title,
            "bathroom_id": str(u.bathroom.id),
            "business": u.bathroom.business.name,
            "amount_paid": float(u.amount_paid),
            "used_at": u.used_at.isoformat(),
            "review": review,
        })
    return Response(data)
