from django.urls import path
from .views import index, RegisterView, LoginView

urlpatterns = [
    path('', index, name='store-home'),
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
]
