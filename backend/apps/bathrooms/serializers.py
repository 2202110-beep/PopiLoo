from rest_framework import serializers
from .models import Bathroom, BathroomPhoto, BathroomQRCode, Amenity
import qrcode
import base64
from io import BytesIO


class AmenitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Amenity
        fields = ["id", "name", "icon", "category"]


class BathroomPhotoSerializer(serializers.ModelSerializer):
    class Meta:
        model = BathroomPhoto
        fields = ["id", "image", "order", "is_primary", "uploaded_at"]


class BathroomSerializer(serializers.ModelSerializer):
    """Serializer para el locatario (panel web)."""
    photos = BathroomPhotoSerializer(many=True, read_only=True)
    amenities = AmenitySerializer(many=True, read_only=True)
    amenity_ids = serializers.PrimaryKeyRelatedField(
        many=True, queryset=Amenity.objects.all(),
        write_only=True, source="amenities", required=False,
    )
    business_name = serializers.SerializerMethodField()

    class Meta:
        model = Bathroom
        fields = [
            "id", "title", "description", "price", "is_available", "gender",
            "floor", "amenities", "amenity_ids", "photos",
            "rating_avg", "rating_count", "total_uses",
            "business_name", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "rating_avg", "rating_count", "total_uses", "created_at", "updated_at"]

    def get_business_name(self, obj):
        return obj.business.name


class BathroomPublicSerializer(serializers.ModelSerializer):
    """Serializer para la app móvil (datos públicos)."""
    photos = BathroomPhotoSerializer(many=True, read_only=True)
    amenities = AmenitySerializer(many=True, read_only=True)
    business_name = serializers.SerializerMethodField()
    address = serializers.SerializerMethodField()
    latitude = serializers.SerializerMethodField()
    longitude = serializers.SerializerMethodField()
    primary_photo = serializers.SerializerMethodField()

    class Meta:
        model = Bathroom
        fields = [
            "id", "title", "description", "price", "is_available", "gender",
            "floor", "amenities", "photos", "primary_photo",
            "rating_avg", "rating_count", "total_uses",
            "business_name", "address", "latitude", "longitude",
        ]

    def get_business_name(self, obj):
        return obj.business.name

    def get_address(self, obj):
        return obj.business.address

    def get_latitude(self, obj):
        return float(obj.business.latitude) if obj.business.latitude else None

    def get_longitude(self, obj):
        return float(obj.business.longitude) if obj.business.longitude else None

    def get_primary_photo(self, obj):
        photo = obj.photos.filter(is_primary=True).first() or obj.photos.first()
        if photo:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(photo.image.url)
        return None


class QRCodeSerializer(serializers.ModelSerializer):
    """QR con imagen base64 para mostrar en el panel del locatario."""
    qr_image_base64 = serializers.SerializerMethodField()
    bathroom_name = serializers.SerializerMethodField()
    business_name = serializers.SerializerMethodField()

    class Meta:
        model = BathroomQRCode
        fields = ["id", "token", "is_active", "created_at", "qr_image_base64",
                  "bathroom_name", "business_name"]

    def get_qr_image_base64(self, obj):
        """Genera imagen QR como base64 (para mostrar en frontend sin guardar archivo)."""
        qr = qrcode.QRCode(version=2, box_size=8, border=2)
        qr.add_data(obj.token)
        qr.make(fit=True)
        img = qr.make_image(fill_color="#1a1a2e", back_color="white")
        buffer = BytesIO()
        img.save(buffer, format="PNG")
        encoded = base64.b64encode(buffer.getvalue()).decode("utf-8")
        return f"data:image/png;base64,{encoded}"

    def get_bathroom_name(self, obj):
        return obj.bathroom.title

    def get_business_name(self, obj):
        return obj.bathroom.business.name
