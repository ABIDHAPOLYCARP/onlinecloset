

from django.urls import path
from . import views
from .views import RegisterView
from rest_framework_simplejwt.views import TokenObtainPairView

urlpatterns = [
    path('', views.index, name='store'),
    path('Register/', RegisterView.as_view(), name='Register'),
    path('Login/', TokenObtainPairView.as_view(), name='Login'),
]
