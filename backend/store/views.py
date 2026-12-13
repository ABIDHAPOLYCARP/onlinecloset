
from django.http import JsonResponse
from rest_framework import generics, permissions

from .serializers import RegisterSerializer


def index(request):
    return JsonResponse({
        'message': 'Welcome to SUE COLLECTION API!'
    })


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
