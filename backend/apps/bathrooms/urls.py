from django.urls import path
from .views import (
    list_bathrooms, bathroom_detail, scan_qr,
    partner_bathroom, partner_bathroom_update, partner_qr,
    upload_bathroom_photo, delete_bathroom_photo, list_amenities,
)

urlpatterns = [
    # Públicos (app móvil)
    path("", list_bathrooms, name="bathroom-list"),
    path("<uuid:pk>/", bathroom_detail, name="bathroom-detail"),
    path("scan/", scan_qr, name="scan-qr"),
    path("amenities/", list_amenities, name="amenity-list"),
    # Locatario (panel web)
    path("mine/", partner_bathroom, name="partner-bathroom"),
    path("mine/<uuid:pk>/", partner_bathroom_update, name="partner-bathroom-update"),
    path("mine/<uuid:pk>/photos/", upload_bathroom_photo, name="upload-photo"),
    path("photos/<int:pk>/", delete_bathroom_photo, name="delete-photo"),
    path("qr/", partner_qr, name="partner-qr"),
]
