from django.shortcuts import render

# Create your views here.
# procurement/views.py
from django.db.models import Sum, Avg
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from .models import DemandItem, PurchasePlan, PurchasePlanItem
from inventory.models import Product, Inventory

# procurement/views.py
import pandas as pd
from . import importer


def _to_float(v):
    """尽力转 float；失败返回 0。"""
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0


def create_demands_from_records(request, records, business_unit=''):
    """从解析记录批量创建 DemandItem。名称空跳过(忽略)，负数照常导入。"""
    success = 0
    ignored = 0
    source_file = request.session.get('imp_file_name', '')
    for r in records:
        name = str(r.get('name', '')).strip()
        if not name:
            ignored += 1
            continue
        try:
            sheet = str(r.get('sheet', '')).strip()
            src = f"{source_file} > {sheet}".strip(' >')
            DemandItem.objects.create(
                product_name=name,
                business_unit=r.get('business_unit') or business_unit,
                quantity=_to_float(r.get('quantity')),
                unit_price=_to_float(r.get('price')),
                source_sheet=src,
            )
            success += 1
        except Exception as e:
            print(f"❌ 需求创建失败 {name}: {e}")
            ignored += 1
    msg = f'需求导入完成！共 {success} 条'
    if ignored:
        msg += f'，忽略 {ignored} 行（无效数据）'
    messages.success(request, msg)
    return redirect('generate_purchase_plan')


def upload_demand(request):
    """上传业务单元需求 Excel（双格式兼容：智能解析 + 列映射兜底）"""

    print("=" * 60)
    print("📍 upload_demand 被调用")
    print(f"请求方法：{request.method}")
    print("=" * 60)

    if request.method == 'POST':
        print("📦 处理 POST 请求")

        confirm = request.POST.get('confirm_import')
        print(f"🔍 confirm_import = '{confirm}'")

        if confirm == '1':
            # ===== 智能解析确认分支（城乡 / 自动识别 flat）=====
            records = request.session.get('imp_records')
            if records:
                bu = request.session.get('imp_business_unit', '')
                request.session.pop('imp_records', None)
                request.session.pop('imp_file_name', None)
                request.session.pop('imp_business_unit', None)
                return create_demands_from_records(request, records, bu)

            # ===== 列映射确认分支（兜底）=====
            print("✅ 进入 confirm_demand_import 分支")
            df_data = request.session.get('demand_df_data')
            if not df_data:
                messages.error(request, '请先上传文件')
                return redirect('upload_demand')
            df = pd.DataFrame(df_data)
            try:
                result = confirm_demand_import(request, df)
                request.session.pop('demand_df_data', None)
                request.session.pop('demand_file_name', None)
                return result
            except Exception as e:
                print(f"❌ confirm_demand_import 报错：{e}")
                import traceback
                traceback.print_exc()
                messages.error(request, f'导入失败：{e}')
                return redirect('upload_demand')

        file = request.FILES.get('excel_file')
        print(f"📎 文件：{file}")

        if not file:
            print("❌ 没有文件")
            messages.error(request, '请选择文件')
            return redirect('upload_demand')

        # ===== 智能解析（双格式兼容，失败则回退列映射）=====
        records = []
        style = None
        try:
            wb = importer.load_workbook(file)
            style = importer.detect_style(wb)
            if style == 'chengxiang':
                records = importer.extract_chengxiang(wb)
            else:
                records, ok = importer.extract_flat(wb)
                if not ok:
                    records = []
        except Exception as e:
            print(f"⚠️ 智能解析失败：{e}")
            import traceback
            traceback.print_exc()
            records = []

        if records:
            request.session['imp_records'] = records
            request.session['imp_file_name'] = file.name
            request.session['imp_business_unit'] = '城乡' if style == 'chengxiang' else ''
            sheet_count = len({r.get('sheet', '') for r in records})
            negative_count = sum(1 for r in records if _to_float(r.get('quantity')) < 0)
            return render(request, 'import_preview.html', {
                'preview_type': 'demand',
                'file_name': file.name,
                'total': len(records),
                'sheet_count': sheet_count,
                'negative_count': negative_count,
                'records': records[:20],
            })

        # ===== 回退：原有列映射流程 =====
        try:
            file.seek(0)
            # ===== 获取用户指定的跳过行数 =====
            skip_rows = int(request.POST.get('skip_rows', 2))
            print(f"⏭️ 跳过前 {skip_rows} 行")

            # 用用户指定的行作为表头（第 skip_rows+1 行作为表头）
            df = pd.read_excel(file, header=skip_rows if skip_rows > 0 else 0)
            df = df.fillna('')

            # 删除全空列
            df = df.dropna(axis=1, how='all')
            # 删除列名包含 Unnamed 的列
            print(f"✅ 读取成功，列名：{df.columns.tolist()}")
            print(f"✅ 数据行数：{len(df)}")

            request.session['demand_df_data'] = df.to_dict('records')
            request.session['demand_file_name'] = file.name

        except Exception as e:
            print(f"❌ 读取失败：{e}")
            import traceback
            traceback.print_exc()
            messages.error(request, f'文件读取失败：{e}')
            return redirect('upload_demand')

        columns = df.columns.tolist()
        preview = df.head(5).to_html(classes='preview-table', border=0)

        return render(request, 'procurement/upload_demand_mapping.html', {
            'columns': columns,
            'preview': preview,
            'file_name': file.name,
        })

    request.session.pop('demand_df_data', None)
    request.session.pop('demand_file_name', None)
    request.session.pop('imp_records', None)
    request.session.pop('imp_file_name', None)
    request.session.pop('imp_business_unit', None)
    return render(request, 'procurement/upload_demand.html')

def confirm_demand_import(request, df):
    """确认需求导入：根据映射规则入库"""

    print("=" * 60)
    print("🔍 confirm_demand_import 被调用了")
    print(f"📊 df 行数：{len(df)}")
    print(f"📋 df 列名：{df.columns.tolist()}")
    print("=" * 60)

    # 获取映射规则
    mapping = {
        'name': request.POST.get('map_name'),
        'quantity': request.POST.get('map_quantity'),
        'unit_price': request.POST.get('map_unit_price'),
        'business_unit': request.POST.get('map_business_unit'),
    }

    print(f"📋 映射规则：{mapping}")

    # 检查必填字段
    if not all([mapping['name'], mapping['quantity'], mapping['unit_price']]):
        print("❌ 必填字段缺失！")
        messages.error(request, '商品名称、需求量和单价为必填字段，请重新选择')
        return redirect('upload_demand')

    success_count = 0
    error_count = 0
    errors = []

    for index, row in df.iterrows():
        try:
            name = str(row.get(mapping['name'], '')).strip()
            quantity = float(row.get(mapping['quantity'], 0))
            unit_price = float(row.get(mapping['unit_price'], 0))

            print(f"📝 第 {index+2} 行：{name} → {quantity} @ {unit_price}")

            if not name or quantity <= 0 or unit_price <= 0:
                error_count += 1
                errors.append(f'第 {index+2} 行：数据无效')
                continue

            # 业务单元（可选）
            business_unit = ''
            if mapping.get('business_unit') and mapping['business_unit'] in df.columns:
                business_unit = str(row.get(mapping['business_unit'], '')).strip()

            # 创建需求记录
            DemandItem.objects.create(
                product_name=name,
                business_unit=business_unit,
                quantity=quantity,
                unit_price=unit_price,
                source_sheet=request.session.get('demand_file_name', ''),
            )
            success_count += 1
            print(f"   ✅ 需求已创建：{name} × {quantity} @ {unit_price}")

        except Exception as e:
            error_count += 1
            errors.append(f'第 {index+2} 行：{str(e)}')
            print(f"❌ 第 {index+2} 行出错：{e}")

    print(f"\n📊 导入结果：成功 {success_count} 条，失败 {error_count} 条")

    if errors:
        messages.warning(request, f'导入完成：成功 {success_count} 条，失败 {error_count} 条。错误详情（最多显示5条）：{"；".join(errors[:5])}')
        return redirect('upload_demand')
    else:
        messages.success(request, f'需求导入完成！共 {success_count} 条')
        return redirect('generate_purchase_plan')


def purchase_plan_list(request):
    """采购计划列表（采购管理首页）"""
    plans = PurchasePlan.objects.prefetch_related('items__product').order_by('-created_at')

    enriched = []
    for plan in plans:
        total_items = plan.items.count()
        total_price = 0
        for it in plan.items.all():
            qty = it.adjusted_quantity if it.adjusted_quantity is not None else it.suggested_quantity
            price = float(it.unit_price) if it.unit_price else 0
            total_price += qty * price
        enriched.append({
            'plan': plan,
            'total_items': total_items,
            'total_price': round(total_price, 2),
        })

    context = {
        'plans': enriched,
        'plan_count': len(enriched),
        'draft_count': PurchasePlan.objects.filter(status='draft').count(),
        'confirmed_count': PurchasePlan.objects.filter(status='confirmed').count(),
        'completed_count': PurchasePlan.objects.filter(status='completed').count(),
    }
    return render(request, 'procurement/plan_list.html', context)


def generate_purchase_plan(request):
    """生成采购计划"""

    # 1. 汇总所有需求（按商品名称分组）
    demand_summary = DemandItem.objects.values(
        'product_name'
    ).annotate(total_demand=Sum('quantity')).order_by('product_name')

    # 2. 生成采购建议
    suggestions = []
    for item in demand_summary:
        product_name = item['product_name']
        total_demand = item['total_demand']

        # 根据商品名称查找 Product；不存在则自动创建，保证需求一定能生成计划
        try:
            product = Product.objects.get(name=product_name)
        except Product.DoesNotExist:
            product = Product.objects.create(name=product_name, unit='个', category='')
            print(f"⚠️ 商品 '{product_name}' 不存在，已自动创建")

        # 获取当前库存和安全库存
        try:
            inventory = Inventory.objects.get(product=product)
            current_stock = inventory.quantity
            safety_stock = inventory.safety_stock
        except Inventory.DoesNotExist:
            current_stock = 0
            safety_stock = 0

        # 获取需求中的平均单价
        price_info = DemandItem.objects.filter(
            product_name=product_name
        ).aggregate(avg=Avg('unit_price'))
        unit_price = float(price_info['avg'] or 0)

        # 计算建议采购数量
        suggested = total_demand - current_stock + safety_stock

        if suggested > 0:
            suggestions.append({
                'product': product,
                'total_demand': total_demand,
                'current_stock': current_stock,
                'safety_stock': safety_stock,
                'suggested_quantity': suggested,
                'unit_price': unit_price,
            })

    # 3. 如果已经生成过草稿，显示已有草稿
    draft_plan = PurchasePlan.objects.filter(status='draft').first()

    if draft_plan:
        draft_plan.items.all().delete()
        for s in suggestions:
            PurchasePlanItem.objects.create(
                plan=draft_plan,
                product=s['product'],
                suggested_quantity=s['suggested_quantity'],
                unit_price=s['unit_price'],
            )
    else:
        draft_plan = PurchasePlan.objects.create(status='draft')
        for s in suggestions:
            PurchasePlanItem.objects.create(
                plan=draft_plan,
                product=s['product'],
                suggested_quantity=s['suggested_quantity'],
                unit_price=s['unit_price'],
            )

    return redirect('purchase_plan_detail', plan_id=draft_plan.id)

def purchase_plan_detail(request, plan_id):
    """采购计划详情"""
    plan = get_object_or_404(PurchasePlan, id=plan_id)
    items = plan.items.select_related('product').all()

    # 构建富数据：关联需求汇总、库存信息、单价、行金额
    enriched_items = []
    for item in items:
        # 获取需求汇总（按商品名称）
        demand_info = DemandItem.objects.filter(
            product_name=item.product.name
        ).aggregate(
            total_demand=Sum('quantity'),
            avg_price=Avg('unit_price'),
        )

        # 获取库存信息
        try:
            inventory = Inventory.objects.get(product=item.product)
            current_stock = inventory.quantity
            safety_stock = inventory.safety_stock
        except Inventory.DoesNotExist:
            current_stock = 0
            safety_stock = 0

        # 单价：优先取计划项已填的，否则取需求的均价
        unit_price = float(item.unit_price) if item.unit_price else float(demand_info['avg_price'] or 0)
        # 调整后数量：优先取调整后的，否则取建议的
        adjusted_qty = item.adjusted_quantity if item.adjusted_quantity is not None else item.suggested_quantity
        # 行金额
        line_total = round(adjusted_qty * unit_price, 2)

        enriched_items.append({
            'id': item.id,
            'product': item.product,
            'total_demand': demand_info['total_demand'] or 0,
            'current_stock': current_stock,
            'safety_stock': safety_stock,
            'suggested_quantity': item.suggested_quantity,
            'adjusted_quantity': item.adjusted_quantity,
            'unit_price': unit_price,
            'line_total': line_total,
        })

    # 计算汇总
    total_items = len(enriched_items)
    total_quantity = sum(
        (it['adjusted_quantity'] if it['adjusted_quantity'] is not None else it['suggested_quantity'])
        for it in enriched_items
    )
    total_price = sum(it['line_total'] for it in enriched_items)

    context = {
        'plan': plan,
        'items': enriched_items,
        'total_items': total_items,
        'total_quantity': total_quantity,
        'total_price': total_price,
    }
    return render(request, 'procurement/plan_detail.html', context)


def update_plan_items(request, plan_id):
    """更新采购计划项"""
    plan = get_object_or_404(PurchasePlan, id=plan_id)

    if request.method == 'POST':
        action = request.POST.get('action')

        # 更新每个项的调整数量和单价
        for key, value in request.POST.items():
            if key.startswith('adjusted_'):
                item_id = int(key.split('_')[1])
                item = PurchasePlanItem.objects.get(id=item_id, plan=plan)
                if value:
                    item.adjusted_quantity = float(value)
                    item.save()
            elif key.startswith('price_'):
                item_id = int(key.split('_')[1])
                item = PurchasePlanItem.objects.get(id=item_id, plan=plan)
                if value:
                    item.unit_price = float(value)
                    item.save()

        if action == 'confirm':
            plan.status = 'confirmed'
            plan.save()
            messages.success(request, '采购计划已确认！')
            return redirect('purchase_plan_detail', plan_id=plan.id)

        messages.success(request, '已保存！')

    return redirect('purchase_plan_detail', plan_id=plan.id)
