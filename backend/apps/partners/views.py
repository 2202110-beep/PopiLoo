from datetime import datetime, timedelta
from decimal import Decimal
from django.db import transaction as db_transaction
from django.utils import timezone
from django.db.models import Sum, Count, Avg
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Business, BusinessDocument, PartnerWallet, Withdrawal
from .serializers import (
    BusinessSerializer, BusinessCreateSerializer,
    BusinessDocumentSerializer, PartnerDashboardSerializer,
    WithdrawalSerializer, WithdrawalCreateSerializer,
)


def is_partner(user):
    return user.is_authenticated and user.role == "partner"


def is_admin(user):
    return user.is_authenticated and user.role == "admin"


# ── Dashboard ─────────────────────────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def partner_dashboard(request):
    """GET /api/partner/dashboard/"""
    if not is_partner(request.user):
        return Response({"detail": "Solo locatarios."}, status=403)

    try:
        business = request.user.business
        bathroom = business.bathroom
    except (Business.DoesNotExist, Exception):
        return Response({
            "business": None,
            "bathroom": None,
            "stats": None,
            "message": "Completa el registro de tu negocio para ver estadísticas.",
        })

    from apps.bathrooms.models import BathroomUse
    from apps.reviews.models import Review

    now = timezone.now()
    month_start = now.replace(day=1, hour=0, minute=0, second=0)
    week_start = now - timedelta(days=7)

    uses_today = BathroomUse.objects.filter(
        bathroom=bathroom, used_at__date=now.date()
    ).count()
    uses_month = BathroomUse.objects.filter(
        bathroom=bathroom, used_at__gte=month_start
    ).count()
    revenue_month = BathroomUse.objects.filter(
        bathroom=bathroom, used_at__gte=month_start
    ).aggregate(total=Sum("partner_earnings"))["total"] or Decimal("0")

    # Ingresos últimos 30 días (para la gráfica)
    daily_revenue = []
    for i in range(29, -1, -1):
        day = (now - timedelta(days=i)).date()
        rev = BathroomUse.objects.filter(
            bathroom=bathroom, used_at__date=day
        ).aggregate(total=Sum("partner_earnings"))["total"] or Decimal("0")
        daily_revenue.append({"date": str(day), "revenue": float(rev)})

    recent_reviews = Review.objects.filter(bathroom=bathroom).order_by("-created_at")[:3]

    try:
        wallet = request.user.partner_wallet
        balance = wallet.balance
    except Exception:
        balance = Decimal("0")

    return Response({
        "business_name": business.name,
        "business_status": business.status,
        "stats": {
            "uses_today": uses_today,
            "uses_month": uses_month,
            "revenue_month": float(revenue_month),
            "total_uses": bathroom.total_uses,
            "rating_avg": float(bathroom.rating_avg),
            "rating_count": bathroom.rating_count,
            "balance": float(balance),
        },
        "daily_revenue": daily_revenue,
        "recent_reviews": [
            {
                "rating": r.rating,
                "comment": r.comment,
                "user": r.user.full_name,
                "created_at": r.created_at.isoformat(),
            }
            for r in recent_reviews
        ],
    })


# ── Negocio ───────────────────────────────────────────────────────────────────

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def partner_business(request):
    """GET/POST /api/partner/business/"""
    if not is_partner(request.user):
        return Response({"detail": "Solo locatarios."}, status=403)

    if request.method == "GET":
        try:
            business = request.user.business
            return Response(BusinessSerializer(business, context={"request": request}).data)
        except Business.DoesNotExist:
            return Response({"detail": "No tienes negocio registrado."}, status=404)

    # POST — registrar negocio
    if hasattr(request.user, "business"):
        return Response({"detail": "Ya tienes un negocio registrado."}, status=400)

    serializer = BusinessCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    business = serializer.save(partner=request.user, status=Business.STATUS_PENDING)
    return Response(BusinessSerializer(business, context={"request": request}).data, status=201)


@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def partner_business_update(request, pk):
    """PUT /api/partner/business/{id}/"""
    if not is_partner(request.user):
        return Response({"detail": "Solo locatarios."}, status=403)
    try:
        business = Business.objects.get(pk=pk, partner=request.user)
    except Business.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    serializer = BusinessCreateSerializer(
        business, data=request.data, partial=(request.method == "PATCH")
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(BusinessSerializer(business, context={"request": request}).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
def upload_document(request, pk):
    """POST /api/partner/business/{id}/documents/"""
    if not is_partner(request.user):
        return Response({"detail": "Solo locatarios."}, status=403)
    try:
        business = Business.objects.get(pk=pk, partner=request.user)
    except Business.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    serializer = BusinessDocumentSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    doc_type = serializer.validated_data["doc_type"]
    # Si ya existe ese tipo de doc, reemplazar
    BusinessDocument.objects.filter(business=business, doc_type=doc_type).delete()
    doc = BusinessDocument.objects.create(
        business=business,
        doc_type=doc_type,
        file=request.FILES.get("file"),
    )
    return Response(BusinessDocumentSerializer(doc, context={"request": request}).data, status=201)


# ── Retiros ───────────────────────────────────────────────────────────────────

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def partner_withdrawals(request):
    """GET/POST /api/partner/withdrawals/"""
    if not is_partner(request.user):
        return Response({"detail": "Solo locatarios."}, status=403)

    if request.method == "GET":
        withdrawals = Withdrawal.objects.filter(partner=request.user)
        wallet = getattr(request.user, "partner_wallet", None)
        return Response({
            "balance": float(wallet.balance) if wallet else 0,
            "withdrawals": WithdrawalSerializer(withdrawals, many=True).data,
        })

    # POST — solicitar retiro
    serializer = WithdrawalCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    amount = serializer.validated_data["amount"]

    try:
        wallet = request.user.partner_wallet
    except PartnerWallet.DoesNotExist:
        return Response({"detail": "No tienes billetera."}, status=400)

    if wallet.balance < amount:
        return Response(
            {"detail": f"Saldo insuficiente. Disponible: ${wallet.balance}"},
            status=400,
        )

    with db_transaction.atomic():
        wallet_locked = PartnerWallet.objects.select_for_update().get(pk=wallet.pk)
        wallet_locked.balance -= amount
        wallet_locked.total_withdrawn += amount
        wallet_locked.save()

        withdrawal = Withdrawal.objects.create(
            partner=request.user,
            amount=amount,
            bank_name=serializer.validated_data["bank_name"],
            account_number=serializer.validated_data.get("account_number", ""),
            clabe=serializer.validated_data["clabe"],
        )

    return Response(WithdrawalSerializer(withdrawal).data, status=201)


# ── Admin: aprobar/rechazar negocios ─────────────────────────────────────────

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_applications(request):
    """GET /api/partner/applications/?status=pending"""
    if not is_admin(request.user):
        return Response({"detail": "Prohibido."}, status=403)

    qs = Business.objects.select_related("partner").prefetch_related("documents").all()
    filter_status = request.query_params.get("status")
    if filter_status:
        qs = qs.filter(status=filter_status)

    return Response(BusinessSerializer(qs, many=True, context={"request": request}).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_application(request, pk):
    """POST /api/partner/applications/{id}/approve/"""
    if not is_admin(request.user):
        return Response({"detail": "Prohibido."}, status=403)
    try:
        business = Business.objects.get(pk=pk)
    except Business.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    business.status = Business.STATUS_APPROVED
    business.reviewed_by = request.user
    business.reviewed_at = timezone.now()
    business.rejection_reason = ""
    business.save()
    return Response({"detail": "Negocio aprobado.", "status": business.status})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def reject_application(request, pk):
    """POST /api/partner/applications/{id}/reject/"""
    if not is_admin(request.user):
        return Response({"detail": "Prohibido."}, status=403)
    try:
        business = Business.objects.get(pk=pk)
    except Business.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    reason = request.data.get("reason", "No cumple con los requisitos.")
    business.status = Business.STATUS_REJECTED
    business.rejection_reason = reason
    business.reviewed_by = request.user
    business.reviewed_at = timezone.now()
    business.save()
    return Response({"detail": "Negocio rechazado.", "status": business.status})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def approve_withdrawal(request, pk):
    """POST /api/partner/withdrawals/{id}/approve/"""
    if not is_admin(request.user):
        return Response({"detail": "Prohibido."}, status=403)
    try:
        withdrawal = Withdrawal.objects.get(pk=pk)
    except Withdrawal.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    withdrawal.status = Withdrawal.STATUS_COMPLETED
    withdrawal.processed_by = request.user
    withdrawal.processed_at = timezone.now()
    withdrawal.save()
    return Response({"detail": "Retiro procesado."})
