from rest_framework import serializers
from .models import Business, BusinessDocument, Withdrawal


class BusinessDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessDocument
        fields = ["id", "doc_type", "file", "uploaded_at"]
        read_only_fields = ["id", "uploaded_at"]


class BusinessSerializer(serializers.ModelSerializer):
    documents = BusinessDocumentSerializer(many=True, read_only=True)
    partner_name = serializers.SerializerMethodField()
    partner_email = serializers.SerializerMethodField()

    class Meta:
        model = Business
        fields = [
            "id", "name", "description", "address", "city", "state", "zip_code",
            "phone", "website", "latitude", "longitude",
            "google_place_id", "google_verified", "schedule",
            "status", "rejection_reason",
            "submitted_at", "reviewed_at",
            "documents", "partner_name", "partner_email",
        ]
        read_only_fields = ["id", "status", "rejection_reason", "submitted_at", "reviewed_at"]

    def get_partner_name(self, obj):
        return obj.partner.full_name

    def get_partner_email(self, obj):
        return obj.partner.email


class BusinessCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Business
        fields = [
            "name", "description", "address", "city", "state", "zip_code",
            "phone", "website", "latitude", "longitude",
            "google_place_id", "schedule",
        ]


class PartnerDashboardSerializer(serializers.Serializer):
    business_name = serializers.CharField()
    business_status = serializers.CharField()
    stats = serializers.DictField()
    daily_revenue = serializers.ListField()
    recent_reviews = serializers.ListField()


class WithdrawalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Withdrawal
        fields = [
            "id", "amount", "bank_name", "account_number", "clabe",
            "status", "notes", "requested_at", "processed_at",
        ]


class WithdrawalCreateSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=50)
    bank_name = serializers.CharField(max_length=100)
    account_number = serializers.CharField(max_length=20, required=False, allow_blank=True)
    clabe = serializers.CharField(min_length=18, max_length=18)

    def validate_clabe(self, value):
        if not value.isdigit():
            raise serializers.ValidationError("La CLABE solo debe contener números.")
        return value
