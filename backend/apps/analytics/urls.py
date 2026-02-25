from django.urls import path
from .views import admin_dashboard, admin_bathrooms

urlpatterns = [
    path("dashboard/", admin_dashboard, name="admin-dashboard"),
    path("bathrooms/", admin_bathrooms, name="admin-bathrooms"),
]
