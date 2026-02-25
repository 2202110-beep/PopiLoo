from django.urls import path
from .views import (
    partner_dashboard, partner_business, partner_business_update,
    upload_document, partner_withdrawals,
    admin_applications, approve_application, reject_application,
    approve_withdrawal,
)

urlpatterns = [
    # Locatario
    path("dashboard/", partner_dashboard, name="partner-dashboard"),
    path("business/", partner_business, name="partner-business"),
    path("business/<uuid:pk>/", partner_business_update, name="partner-business-update"),
    path("business/<uuid:pk>/documents/", upload_document, name="upload-document"),
    path("withdrawals/", partner_withdrawals, name="partner-withdrawals"),
    # Admin
    path("applications/", admin_applications, name="admin-applications"),
    path("applications/<uuid:pk>/approve/", approve_application, name="approve-application"),
    path("applications/<uuid:pk>/reject/", reject_application, name="reject-application"),
    path("withdrawals/<uuid:pk>/approve/", approve_withdrawal, name="approve-withdrawal"),
]
