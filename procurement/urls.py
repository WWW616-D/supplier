from django.urls import path
from . import views

urlpatterns = [
    path('upload-demand/', views.upload_demand, name='upload_demand'),
    path('plan/generate/', views.generate_purchase_plan, name='generate_purchase_plan'),
    path('plan/<int:plan_id>/', views.purchase_plan_detail, name='purchase_plan_detail'),
    path('plan/<int:plan_id>/update/', views.update_plan_items, name='update_plan_items'),
]