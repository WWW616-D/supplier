from django.urls import path
from . import views

urlpatterns = [
    path('', views.inventory_dashboard, name='inventory_dashboard'),  # ✅ 必须有 name='inventory_dashboard'
    path('import/', views.import_inventory, name='import_inventory'),
]