from django.shortcuts import render

# Create your views here.
from django.shortcuts import render

def home(request):
    """主页面（仪表板）"""
    return render(request, 'home.html')