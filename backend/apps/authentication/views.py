from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken as BaseRefreshToken
from rest_framework_simplejwt.exceptions import TokenError


class RefreshToken(BaseRefreshToken):
    """Token personalizado que incluye el rol del usuario en el payload."""
    @classmethod
    def for_user(cls, user):
        token = super().for_user(user)
        token['role'] = user.role
        token['email'] = user.email
        token['full_name'] = user.full_name
        return token
from apps.users.serializers import UserSerializer
from .serializers import RegisterCustomerSerializer, RegisterPartnerSerializer, LoginSerializer


def _token_response(user):
    """Genera par de tokens JWT + datos del usuario."""
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    }


@api_view(["POST"])
@permission_classes([AllowAny])
def register_customer(request):
    """POST /api/auth/register/"""
    serializer = RegisterCustomerSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(_token_response(user), status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([AllowAny])
def register_partner(request):
    """POST /api/auth/register/partner/"""
    serializer = RegisterPartnerSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(_token_response(user), status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([AllowAny])
def login_view(request):
    """POST /api/auth/login/"""
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.validated_data["user"]
    return Response(_token_response(user))


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """POST /api/auth/logout/ — invalida el refresh token."""
    try:
        refresh_token = request.data.get("refresh")
        token = RefreshToken(refresh_token)
        token.blacklist()
    except (TokenError, Exception):
        pass
    return Response({"detail": "Sesión cerrada."})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def verify_token(request):
    """GET /api/auth/verify/ — verifica que el token sea válido."""
    return Response(UserSerializer(request.user).data)
