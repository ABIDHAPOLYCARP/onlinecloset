from django.http import JsonResponse
from django.shortcuts import render
from rest_framework import generics, permissions
from .serializers import RegisterSerializer

# Cfrom django.http import JsonResponse

def index(request):
    return JsonResponse({
        'message': 'Welcome to Closet Store API!'
    })


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
