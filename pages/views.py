from datetime import date

from django.shortcuts import render
from inventory.models import Inventory
from procurement.models import PurchasePlan, DemandItem


def home(request):
    """主页面（仪表板）：真实数据聚合"""
    inventory_list = Inventory.objects.select_related('product').all()

    # ===== KPI 统计 =====
    total_products = inventory_list.count()  # 在库商品种类
    total_quantity = sum(i.quantity for i in inventory_list)  # 总库存数量
    total_value = sum(float(i.unit_cost or 0) * i.quantity for i in inventory_list if i.unit_cost)  # 库存总值
    today_demand_count = DemandItem.objects.filter(
        created_at__date=date.today()
    ).count()  # 今日采购入库单（今日导入的需求记录数）

    low_stock_items = [i for i in inventory_list if i.is_low()]  # 低于安全库存
    out_of_stock_items = [i for i in inventory_list if i.quantity == 0]  # 缺货

    # ===== 近期采购计划（含总金额）=====
    recent_plans = []
    for plan in PurchasePlan.objects.prefetch_related('items').order_by('-created_at')[:6]:
        total_price = 0
        for it in plan.items.all():
            qty = it.adjusted_quantity if it.adjusted_quantity is not None else it.suggested_quantity
            price = float(it.unit_price) if it.unit_price else 0
            total_price += qty * price
        recent_plans.append({'plan': plan, 'total_price': round(total_price, 2)})

    context = {
        'total_products': total_products,
        'total_quantity': total_quantity,
        'total_value': total_value,
        'today_demand_count': today_demand_count,
        'low_stock_items': low_stock_items,
        'low_stock_count': len(low_stock_items),
        'out_of_stock_items': out_of_stock_items,
        'out_of_stock_count': len(out_of_stock_items),
        'recent_plans': recent_plans,
        'demand_count': DemandItem.objects.count(),
    }
    return render(request, 'home.html', context)
