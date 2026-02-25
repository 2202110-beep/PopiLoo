from decimal import Decimal
from datetime import timedelta
from django.utils import timezone
from django.db.models import Sum, Count, Avg
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


def is_admin(user):
    return user.is_authenticated and user.role == "admin"


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_dashboard(request):
    """GET /api/admin/dashboard/ — métricas globales para el admin."""
    if not is_admin(request.user):
        return Response({"detail": "Prohibido."}, status=403)

    from apps.users.models import User
    from apps.bathrooms.models import Bathroom, BathroomUse
    from apps.payments.models import Transaction
    from apps.partners.models import Business, Withdrawal

    now = timezone.now()
    today = now.date()
    month_start = now.replace(day=1, hour=0, minute=0, second=0)

    total_users = User.objects.filter(role="customer").count()
    total_partners = User.objects.filter(role="partner").count()
    active_bathrooms = Bathroom.objects.filter(is_available=True, business__status="approved").count()
    pending_applications = Business.objects.filter(status="pending").count()
    pending_withdrawals = Withdrawal.objects.filter(status="pending").count()

    uses_today = BathroomUse.objects.filter(used_at__date=today).count()
    revenue_today = BathroomUse.objects.filter(used_at__date=today).aggregate(
        t=Sum("amount_paid")
    )["t"] or Decimal("0")
    revenue_total = BathroomUse.objects.aggregate(t=Sum("amount_paid"))["t"] or Decimal("0")
    commission_total = BathroomUse.objects.aggregate(t=Sum("commission"))["t"] or Decimal("0")

    # Ingresos por mes — últimos 12 meses
    monthly = []
    for i in range(11, -1, -1):
        ref = now - timedelta(days=i * 30)
        m_start = ref.replace(day=1, hour=0, minute=0, second=0)
        m_end = (m_start + timedelta(days=32)).replace(day=1)
        rev = BathroomUse.objects.filter(
            used_at__gte=m_start, used_at__lt=m_end
        ).aggregate(t=Sum("amount_paid"))["t"] or Decimal("0")
        monthly.append({
            "month": m_start.strftime("%b %Y"),
            "revenue": float(rev),
        })

    # Top 5 baños por ingresos
    top_bathrooms = BathroomUse.objects.values(
        "bathroom__title", "bathroom__business__name"
    ).annotate(
        total_revenue=Sum("amount_paid"),
        total_uses=Count("id"),
    ).order_by("-total_revenue")[:5]

    # Transacciones recientes
    recent_uses = BathroomUse.objects.select_related(
        "user", "bathroom__business"
    ).order_by("-used_at")[:10]

    return Response({
        "stats": {
            "total_users": total_users,
            "total_partners": total_partners,
            "active_bathrooms": active_bathrooms,
            "pending_applications": pending_applications,
            "pending_withdrawals": pending_withdrawals,
            "uses_today": uses_today,
            "revenue_today": float(revenue_today),
            "revenue_total": float(revenue_total),
            "commission_total": float(commission_total),
        },
        "monthly_revenue": monthly,
        "top_bathrooms": list(top_bathrooms),
        "recent_activity": [
            {
                "user": u.user.full_name,
                "bathroom": u.bathroom.title,
                "business": u.bathroom.business.name,
                "amount": float(u.amount_paid),
                "date": u.used_at.isoformat(),
            }
            for u in recent_uses
        ],
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_bathrooms(request):
    """GET /api/admin/bathrooms/ — vista de todos los baños."""
    if not is_admin(request.user):
        return Response({"detail": "Prohibido."}, status=403)

    from apps.bathrooms.models import Bathroom
    from apps.bathrooms.serializers import BathroomPublicSerializer

    qs = Bathroom.objects.select_related("business__partner").prefetch_related("photos")
    status_filter = request.query_params.get("status")
    if status_filter == "active":
        qs = qs.filter(is_available=True, business__status="approved")
    elif status_filter == "inactive":
        qs = qs.filter(is_available=False)

    data = [{
        "id": str(b.id),
        "title": b.title,
        "business": b.business.name,
        "partner": b.business.partner.full_name,
        "price": float(b.price),
        "is_available": b.is_available,
        "rating_avg": float(b.rating_avg),
        "total_uses": b.total_uses,
        "business_status": b.business.status,
    } for b in qs]

    return Response(data)
