
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def home(request):
    return JsonResponse({
        "message": "Closet Ecommerce API is running successfully!",
        "status": "success"
    })

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', home),
    path('api/store/', include('store.urls')),
    path('api/mpesa/', include('mpesa.urls')),
    path('api/auth/', include('store.urls')),
]











