from django.shortcuts import render
from inventory.models import Inventory
from procurement.models import PurchasePlan, DemandItem


def home(request):
    """主页面（仪表板）：真实数据聚合"""
    inventory_list = Inventory.objects.select_related('product').all()

    # ===== KPI 统计 =====
    total_products = inventory_list.count()  # 在库商品种类
    total_quantity = sum(i.quantity for i in inventory_list)  # 总库存数量
    total_value = sum((i.unit_cost or 0) * i.quantity for i in inventory_list if i.unit_cost)  # 库存总值

    low_stock_items = [i for i in inventory_list if i.is_low()]  # 低于安全库存
    out_of_stock_items = [i for i in inventory_list if i.quantity == 0]  # 缺货

    # ===== 近期采购计划 =====
    recent_plans = PurchasePlan.objects.prefetch_related('items').order_by('-created_at')[:6]

    context = {
        'total_products': total_products,
        'total_quantity': total_quantity,
        'total_value': total_value,
        'low_stock_items': low_stock_items,
        'low_stock_count': len(low_stock_items),
        'out_of_stock_items': out_of_stock_items,
        'out_of_stock_count': len(out_of_stock_items),
        'recent_plans': recent_plans,
        'demand_count': DemandItem.objects.count(),
    }
    return render(request, 'home.html', context)
