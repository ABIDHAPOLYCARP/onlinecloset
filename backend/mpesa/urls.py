


from django.urls import path
from . import views



  
urlpatterns = [
    path("stk-push/", views.initiate_stk_push, name="initiate_stk_push"),
    path("callback/", views.mpesa_callback, name="mpesa_callback"),
    path("status/<int:order_id>/", views.check_order_status, name="check_order_status"),
]