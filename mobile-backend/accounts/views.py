from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer, LoginSerializer


class RegisterView(APIView):
    """
    POST /api/auth/register/
    TODO: Implementar lógica real de registro
    """
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # TODO: crear User + UserProfile, hashear contraseña, devolver token
        return Response(
            {"detail": "Endpoint no implementado aún. (TODO)"},
            status=status.HTTP_501_NOT_IMPLEMENTED,
        )


class LoginView(APIView):
    """
    POST /api/auth/login/
    TODO: Implementar lógica real de autenticación
    """
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # TODO: autenticar usuario, generar token JWT, devolver respuesta
        return Response(
            {"detail": "Endpoint no implementado aún. (TODO)"},
            status=status.HTTP_501_NOT_IMPLEMENTED,
        )
