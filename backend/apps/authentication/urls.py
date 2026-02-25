from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import register_customer, register_partner, login_view, logout_view, verify_token

urlpatterns = [
    path("register/", register_customer, name="register-customer"),
    path("register/partner/", register_partner, name="register-partner"),
    path("login/", login_view, name="login"),
    path("logout/", logout_view, name="logout"),
    path("refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("verify/", verify_token, name="token-verify"),
]
