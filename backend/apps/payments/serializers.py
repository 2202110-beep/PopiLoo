from rest_framework import serializers
from .models import Wallet, Transaction, Recharge


class WalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wallet
        fields = ["balance", "total_recharged", "total_spent", "updated_at"]


class TransactionSerializer(serializers.ModelSerializer):
    user_email = serializers.SerializerMethodField()

    class Meta:
        model = Transaction
        fields = [
            "id", "transaction_type", "amount", "balance_after",
            "payment_method", "status", "description", "created_at", "user_email",
        ]

    def get_user_email(self, obj):
        return obj.wallet.user.email


class RechargeSerializer(serializers.Serializer):
    METHODS = [("card", "Tarjeta"), ("oxxo", "OXXO"), ("spei", "SPEI")]
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=10, max_value=5000)
    payment_method = serializers.ChoiceField(choices=[m[0] for m in METHODS])
