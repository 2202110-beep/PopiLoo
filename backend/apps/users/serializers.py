from rest_framework import serializers
from .models import User, CustomerProfile


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name", "full_name",
            "phone", "role", "avatar", "is_suspended", "date_joined",
        ]
        read_only_fields = ["id", "role", "is_suspended", "date_joined"]


class UserAdminSerializer(serializers.ModelSerializer):
    """Serializer extendido para uso del admin."""
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            "id", "email", "first_name", "last_name", "full_name",
            "phone", "role", "avatar", "is_suspended", "suspension_reason",
            "date_joined", "is_active", "last_login",
        ]
