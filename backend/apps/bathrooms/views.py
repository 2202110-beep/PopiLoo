import secrets
from decimal import Decimal
from django.db import transaction
from django.conf import settings
from django.db.models import Q
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from .models import Bathroom, BathroomPhoto, BathroomQRCode, BathroomUse, Amenity
from .serializers import (
    BathroomSerializer, BathroomPublicSerializer,
    BathroomPhotoSerializer, AmenitySerializer, QRCodeSerializer,
)
from apps.payments.models import Wallet, Transaction
from apps.partners.models import Business, PartnerWallet


# ── Endpoints públicos (app móvil) ────────────────────────────────────────────

@api_view(["GET"])
@permission_classes([AllowAny])
def list_bathrooms(request):
    """
    GET /api/bathrooms/
    Parámetros: lat, lng, radius(km), search, price_max, rating_min
    """
    qs = Bathroom.objects.filter(
        is_available=True,
        business__status="approved",
    ).select_related("business").prefetch_related("amenities", "photos")

    search = request.query_params.get("search")
    price_max = request.query_params.get("price_max")
    rating_min = request.query_params.get("rating_min")
    lat = request.query_params.get("lat")
    lng = request.query_params.get("lng")

    if search:
        qs = qs.filter(
            Q(title__icontains=search) |
            Q(business__name__icontains=search) |
            Q(business__address__icontains=search)
        )
    if price_max:
        qs = qs.filter(price__lte=Decimal(price_max))
    if rating_min:
        qs = qs.filter(rating_avg__gte=Decimal(rating_min))

    # Ordenar por distancia si se da ubicación (simplificado sin PostGIS)
    # En producción usar PostGIS + ST_DWithin
    if lat and lng:
        try:
            lat_f, lng_f = float(lat), float(lng)
            # Filtra por bounding box (radio ~5km aprox.)
            lat_d, lng_d = 0.045, 0.055
            qs = qs.filter(
                business__latitude__range=(lat_f - lat_d, lat_f + lat_d),
                business__longitude__range=(lng_f - lng_d, lng_f + lng_d),
            )
        except (ValueError, TypeError):
            pass

    serializer = BathroomPublicSerializer(qs[:50], many=True, context={"request": request})
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([AllowAny])
def bathroom_detail(request, pk):
    """GET /api/bathrooms/{id}/"""
    try:
        bathroom = Bathroom.objects.select_related("business").prefetch_related(
            "amenities", "photos", "reviews__user"
        ).get(pk=pk, business__status="approved")
    except Bathroom.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)
    return Response(BathroomPublicSerializer(bathroom, context={"request": request}).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def scan_qr(request):
    """
    POST /api/bathrooms/scan/
    Body: { "token": "<qr_token>", "nonce": "<uuid>" }

    Flujo atómico:
    1. Validar QR token
    2. Verificar que el baño esté disponible y aprobado
    3. Verificar saldo del usuario
    4. Descontar saldo del usuario
    5. Acreditar saldo al locatario (menos comisión)
    6. Registrar BathroomUse
    7. Registrar transacciones
    """
    token = request.data.get("token")
    nonce = request.data.get("nonce", secrets.token_hex(16))

    if not token:
        return Response({"detail": "Token requerido."}, status=400)

    # Verificar nonce no usado (anti replay)
    if BathroomUse.objects.filter(scan_nonce=nonce).exists():
        return Response({"detail": "Este escaneo ya fue procesado."}, status=400)

    try:
        qr = BathroomQRCode.objects.select_related(
            "bathroom__business__partner"
        ).get(token=token, is_active=True)
    except BathroomQRCode.DoesNotExist:
        return Response({"detail": "Código QR inválido."}, status=400)

    bathroom = qr.bathroom
    if not bathroom.is_available or bathroom.business.status != "approved":
        return Response({"detail": "Este baño no está disponible."}, status=400)

    price = bathroom.price
    commission_rate = Decimal(str(settings.LOO_COMMISSION_RATE))
    commission = (price * commission_rate).quantize(Decimal("0.01"))
    partner_earnings = price - commission

    try:
        with transaction.atomic():
            # Obtener/verificar wallet del usuario
            wallet = Wallet.objects.select_for_update().get(user=request.user)
            if wallet.balance < price:
                return Response(
                    {"detail": f"Saldo insuficiente. Necesitas ${price}, tienes ${wallet.balance}."},
                    status=400,
                )

            # Descontar al usuario
            wallet.balance -= price
            wallet.total_spent += price
            wallet.save()

            # Acreditar al locatario
            partner_wallet = PartnerWallet.objects.select_for_update().get(
                partner=bathroom.business.partner
            )
            partner_wallet.balance += partner_earnings
            partner_wallet.total_earned += partner_earnings
            partner_wallet.save()

            # Registrar uso
            use = BathroomUse.objects.create(
                bathroom=bathroom,
                user=request.user,
                qr_code=qr,
                amount_paid=price,
                commission=commission,
                partner_earnings=partner_earnings,
                scan_nonce=nonce,
            )

            # Transacción del usuario
            Transaction.objects.create(
                wallet=wallet,
                transaction_type=Transaction.TYPE_PAYMENT,
                amount=-price,
                balance_after=wallet.balance,
                payment_method=Transaction.METHOD_WALLET,
                description=f"Uso de baño: {bathroom.title} — {bathroom.business.name}",
                reference=str(use.id),
            )

            # Actualizar contador del baño
            bathroom.total_uses += 1
            bathroom.save(update_fields=["total_uses"])

            # Actualizar perfil del cliente
            request.user.customer_profile.total_uses += 1
            request.user.customer_profile.total_spent += price
            request.user.customer_profile.save(update_fields=["total_uses", "total_spent"])

    except Wallet.DoesNotExist:
        return Response({"detail": "No tienes billetera configurada."}, status=400)

    return Response({
        "success": True,
        "use_id": str(use.id),
        "amount_paid": str(price),
        "balance_after": str(wallet.balance),
        "bathroom": bathroom.title,
        "business": bathroom.business.name,
        "message": "¡Acceso concedido! Disfruta.",
    })


# ── Endpoints del locatario ───────────────────────────────────────────────────

@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def partner_bathroom(request):
    """GET/POST /api/bathrooms/mine/"""
    if request.user.role != "partner":
        return Response({"detail": "Solo locatarios."}, status=403)

    try:
        business = request.user.business
    except Business.DoesNotExist:
        return Response({"detail": "Primero registra tu negocio."}, status=400)

    if business.status != "approved":
        return Response({"detail": "Tu negocio no ha sido aprobado aún."}, status=400)

    if request.method == "GET":
        try:
            bathroom = business.bathroom
            return Response(BathroomSerializer(bathroom, context={"request": request}).data)
        except Bathroom.DoesNotExist:
            return Response({"detail": "No tienes baño registrado."}, status=404)

    # POST — crear baño
    if hasattr(business, "bathroom"):
        return Response({"detail": "Ya tienes un baño registrado."}, status=400)

    serializer = BathroomSerializer(data=request.data, context={"request": request})
    serializer.is_valid(raise_exception=True)
    bathroom = serializer.save(business=business)

    # Crear QR automáticamente
    BathroomQRCode.objects.create(bathroom=bathroom)

    return Response(BathroomSerializer(bathroom, context={"request": request}).data, status=201)


@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def partner_bathroom_update(request, pk):
    """PUT /api/bathrooms/mine/{id}/"""
    if request.user.role != "partner":
        return Response({"detail": "Solo locatarios."}, status=403)
    try:
        bathroom = Bathroom.objects.get(pk=pk, business__partner=request.user)
    except Bathroom.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    serializer = BathroomSerializer(
        bathroom, data=request.data, partial=(request.method == "PATCH"),
        context={"request": request}
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def partner_qr(request):
    """GET /api/bathrooms/qr/ — obtiene el QR del baño del locatario."""
    if request.user.role != "partner":
        return Response({"detail": "Solo locatarios."}, status=403)
    try:
        qr = BathroomQRCode.objects.get(bathroom__business__partner=request.user, is_active=True)
        return Response(QRCodeSerializer(qr).data)
    except BathroomQRCode.DoesNotExist:
        return Response({"detail": "No tienes QR generado."}, status=404)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser])
def upload_bathroom_photo(request, pk):
    """POST /api/bathrooms/mine/{id}/photos/"""
    if request.user.role != "partner":
        return Response({"detail": "Solo locatarios."}, status=403)
    try:
        bathroom = Bathroom.objects.get(pk=pk, business__partner=request.user)
    except Bathroom.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)

    if bathroom.photos.count() >= 5:
        return Response({"detail": "Máximo 5 fotos por baño."}, status=400)

    image = request.FILES.get("image")
    if not image:
        return Response({"detail": "Imagen requerida."}, status=400)

    is_primary = bathroom.photos.count() == 0
    photo = BathroomPhoto.objects.create(bathroom=bathroom, image=image, is_primary=is_primary)
    return Response(BathroomPhotoSerializer(photo, context={"request": request}).data, status=201)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_bathroom_photo(request, pk):
    """DELETE /api/bathrooms/photos/{id}/"""
    try:
        photo = BathroomPhoto.objects.get(pk=pk, bathroom__business__partner=request.user)
        photo.delete()
        return Response(status=204)
    except BathroomPhoto.DoesNotExist:
        return Response({"detail": "No encontrado."}, status=404)


@api_view(["GET"])
@permission_classes([AllowAny])
def list_amenities(request):
    """GET /api/bathrooms/amenities/"""
    amenities = Amenity.objects.filter(is_active=True)
    return Response(AmenitySerializer(amenities, many=True).data)
