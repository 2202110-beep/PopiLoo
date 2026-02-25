from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Wallet, Transaction, Recharge
from .serializers import WalletSerializer, TransactionSerializer, RechargeSerializer


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def wallet_detail(request):
    """GET /api/payments/wallet/"""
    try:
        wallet = request.user.wallet
        return Response(WalletSerializer(wallet).data)
    except Wallet.DoesNotExist:
        return Response({"detail": "No tienes billetera."}, status=404)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def transaction_history(request):
    """GET /api/payments/transactions/"""
    try:
        wallet = request.user.wallet
        transactions = wallet.transactions.all()[:50]
        return Response(TransactionSerializer(transactions, many=True).data)
    except Wallet.DoesNotExist:
        return Response([])


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def recharge_wallet(request):
    """
    POST /api/payments/recharge/
    Body: { amount: 100, payment_method: "card" }

    TODO: Integrar con Conekta o Stripe para procesamiento real.
    Por ahora simula la recarga instantánea (para desarrollo).
    """
    serializer = RechargeSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    amount = serializer.validated_data["amount"]
    payment_method = serializer.validated_data["payment_method"]

    try:
        from django.db import transaction as db_transaction
        with db_transaction.atomic():
            wallet = Wallet.objects.select_for_update().get(user=request.user)
            wallet.balance += amount
            wallet.total_recharged += amount
            wallet.save()

            Transaction.objects.create(
                wallet=wallet,
                transaction_type=Transaction.TYPE_RECHARGE,
                amount=amount,
                balance_after=wallet.balance,
                payment_method=payment_method,
                description=f"Recarga de saldo — ${amount}",
                status=Transaction.STATUS_COMPLETED,
            )

            Recharge.objects.create(
                wallet=wallet,
                amount=amount,
                payment_method=payment_method,
                status="completed",
            )

    except Wallet.DoesNotExist:
        return Response({"detail": "No tienes billetera."}, status=400)

    return Response({
        "success": True,
        "new_balance": float(wallet.balance),
        "message": f"Se acreditaron ${amount} a tu billetera.",
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def admin_all_transactions(request):
    """GET /api/payments/admin/transactions/ — solo admin."""
    if request.user.role != "admin":
        return Response({"detail": "Prohibido."}, status=403)
    transactions = Transaction.objects.select_related("wallet__user").all()[:200]
    return Response(TransactionSerializer(transactions, many=True).data)
