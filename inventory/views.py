# inventory/views.py
from django.db.models import Sum, Count
from .models import Inventory, Product
from django.contrib import messages
from django.shortcuts import render, redirect
import pandas as pd
import json
from procurement import importer


def _to_float(v):
    """尽力转 float；失败返回 0。"""
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0


def create_inventory_from_records(request, records):
    """从解析记录创建/更新 Product + Inventory。名称空跳过；负数即扣减。"""
    success = 0
    ignored = 0
    for r in records:
        name = str(r.get('name', '')).strip()
        if not name:
            ignored += 1
            continue
        qty = _to_float(r.get('quantity'))
        price = _to_float(r.get('price'))
        unit = str(r.get('unit') or '').strip()
        category = str(r.get('category') or '').strip()
        safety = _to_float(r.get('safety_stock'))
        location = str(r.get('location') or '').strip() or '主仓库'
        try:
            product, created = Product.objects.get_or_create(
                name=name,
                defaults={'unit': unit or '个', 'category': category},
            )
            if not created:
                if unit:
                    product.unit = unit
                if category:
                    product.category = category
                product.save()

            inv, inv_created = Inventory.objects.get_or_create(
                product=product,
                defaults={
                    'quantity': qty,
                    'unit_cost': price if price else None,
                    'safety_stock': safety,
                    'location': location,
                },
            )
            if not inv_created:
                inv.quantity += qty  # 累加，负数即扣减
                if price:
                    inv.unit_cost = price
                if safety:
                    inv.safety_stock = safety
                if location != '主仓库':
                    inv.location = location
                inv.save()
            success += 1
        except Exception as e:
            print(f"❌ 库存创建失败 {name}: {e}")
            ignored += 1

    msg = f'库存导入完成！共 {success} 条'
    if ignored:
        msg += f'，忽略 {ignored} 行（无效数据）'
    messages.success(request, msg)
    return redirect('inventory_dashboard')


def inventory_dashboard(request):
    """库存仪表盘：显示库存总览 + 所有库存明细"""

    # 1. 获取所有库存记录（按商品名称排序）
    inventory_list = Inventory.objects.select_related('product').all()

    # 2. 计算统计数据
    total_products = inventory_list.count()  # 总商品种类
    total_quantity = inventory_list.aggregate(Sum('quantity'))['quantity__sum'] or 0  # 总库存数量
    low_stock_items = [item for item in inventory_list if item.is_low()]  # 低于安全库存的商品
    out_of_stock_items = [item for item in inventory_list if item.quantity == 0]  # 缺货商品

    # 3. 计算总价值（如果填写了进价）
    # 注意 unit_cost 是 Decimal、quantity 是 float，需先转 float 再相乘
    total_value = sum(float(item.unit_cost) * item.quantity for item in inventory_list if item.unit_cost)

    context = {
        'inventory_list': inventory_list,
        'total_products': total_products,
        'total_quantity': total_quantity,
        'total_value': total_value,
        'low_stock_items': low_stock_items,
        'out_of_stock_items': out_of_stock_items,
        'low_stock_count': len(low_stock_items),
        'out_of_stock_count': len(out_of_stock_items),
    }

    return render(request, 'inventory/dashboard.html', context)


def find_header_row(df, keywords=['商品', '数量', '单价', '金额', '行号', '合计']):
    """自动查找哪一行是真正的表头"""
    for idx, row in df.iterrows():
        row_str = ' '.join([str(cell) for cell in row if pd.notna(cell)])
        match_count = sum(1 for kw in keywords if kw in row_str)
        if match_count >= 2:
            return idx
    return 0


def import_inventory(request):
    """导入库存 Excel（自动合并多行表头）"""

    print("=" * 60)
    print("📍 import_inventory 被调用")
    print(f"请求方法：{request.method}")
    print("=" * 60)

    if request.method == 'POST':
        print("📦 处理 POST 请求")

        # ===== 检查是否是确认导入 =====
        confirm = request.POST.get('confirm_import')
        print(f"🔍 confirm_import = '{confirm}'")

        if confirm == '1':
            # ===== 智能解析确认分支（双格式）=====
            records = request.session.get('imp_records_inv')
            if records:
                request.session.pop('imp_records_inv', None)
                request.session.pop('imp_file_name_inv', None)
                return create_inventory_from_records(request, records)

            # ===== 列映射确认分支（兜底）=====
            print("✅ 进入 confirm_import 分支")
            # 从 session 恢复 df
            df_data = request.session.get('df_data')
            if not df_data:
                messages.error(request, '请先上传文件')
                return redirect('import_inventory')
            df = pd.DataFrame(df_data)
            try:
                result = confirm_import(request, df)
                # 导入完成后清理 session
                request.session.pop('df_data', None)
                request.session.pop('file_name', None)
                return result
            except Exception as e:
                print(f"❌ confirm_import 报错：{e}")
                import traceback
                traceback.print_exc()
                messages.error(request, f'导入失败：{e}')
                return redirect('import_inventory')

        # ===== 否则：处理文件上传 =====
        file = request.FILES.get('excel_file')
        print(f"📎 文件：{file}")

        if not file:
            print("❌ 没有文件")
            messages.error(request, '请选择文件')
            return redirect('import_inventory')

        # ===== 智能解析（双格式兼容，失败则回退列映射）=====
        records = []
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
            print(f"⚠️ 库存智能解析失败：{e}")
            import traceback
            traceback.print_exc()
            records = []

        if records:
            request.session['imp_records_inv'] = records
            request.session['imp_file_name_inv'] = file.name
            sheet_count = len({r.get('sheet', '') for r in records})
            negative_count = sum(1 for r in records if _to_float(r.get('quantity')) < 0)
            return render(request, 'import_preview.html', {
                'preview_type': 'inventory',
                'file_name': file.name,
                'total': len(records),
                'sheet_count': sheet_count,
                'negative_count': negative_count,
                'records': records[:20],
            })

        # ===== 回退：原有列映射流程 =====
        try:
            file.seek(0)
            # 读取前 5 行，不设表头
            df_raw = pd.read_excel(file, header=None)
            print(f"✅ 读取成功，原始行数：{len(df_raw)}")

            # ===== 把前 3 行合并成列名 =====
            header_row1 = df_raw.iloc[1].fillna('')
            header_row2 = df_raw.iloc[2].fillna('')

            new_columns = []
            for i in range(len(header_row1)):
                col1 = str(header_row1.iloc[i]).strip()
                col2 = str(header_row2.iloc[i]).strip()
                if col1 and col1 != 'nan':
                    if col2 and col2 != 'nan' and col2 != '0':
                        new_columns.append(f"{col1}_{col2}")
                    else:
                        new_columns.append(col1)
                elif col2 and col2 != 'nan' and col2 != '0':
                    new_columns.append(col2)
                else:
                    new_columns.append(f'列{i+1}')

            # 从第 4 行开始是数据
            df = df_raw.iloc[3:].copy()
            df.columns = new_columns
            df = df.reset_index(drop=True)

            # 填充 NaN 为 0
            df = df.fillna(0)

            print(f"✅ 合并后的列名：{df.columns.tolist()}")
            print(f"✅ 数据行数：{len(df)}")

            # ===== 关键：把 df 存到 session =====
            request.session['df_data'] = df.to_dict('records')
            request.session['file_name'] = file.name
            print("✅ df 已保存到 session")

        except Exception as e:
            print(f"❌ 读取失败：{e}")
            import traceback
            traceback.print_exc()
            messages.error(request, f'文件读取失败：{e}')
            return redirect('import_inventory')

        # ===== 显示映射页面 =====
        columns = df.columns.tolist()
        preview = df.head(5).to_html(classes='preview-table', border=0)

        return render(request, 'inventory/import_mapping.html', {
            'columns': columns,
            'preview': preview,
            'file_name': file.name,
        })

    # GET 请求：清理旧的 session 数据
    request.session.pop('df_data', None)
    request.session.pop('file_name', None)
    request.session.pop('imp_records_inv', None)
    request.session.pop('imp_file_name_inv', None)
    print("📄 GET 请求，显示上传页面")
    return render(request, 'inventory/import.html')


def confirm_import(request, df):
    """确认导入：根据映射规则入库（以商品名称为唯一基准）"""
    print("你好！！！")
    print("=" * 60)
    print("🔍 confirm_import 被调用了")
    print(f"📊 df 行数：{len(df)}")
    print(f"📋 df 列名：{df.columns.tolist()}")
    print("=" * 60)

    # 获取映射规则
    mapping = {
        'name': request.POST.get('map_name'),
        'quantity': request.POST.get('map_quantity'),
        'unit': request.POST.get('map_unit'),
        'category': request.POST.get('map_category'),
        'safety_stock': request.POST.get('map_safety_stock'),
        'location': request.POST.get('map_location'),
    }

    print(f"📋 映射规则：{mapping}")

    # 检查必填字段
    if not all([mapping['name'], mapping['quantity']]):
        print("❌ 必填字段缺失！")
        messages.error(request, '商品名称和数量为必填字段，请重新选择')
        return redirect('import_inventory')

    success_count = 0
    error_count = 0
    errors = []

    for index, row in df.iterrows():
        try:
            # 根据映射取数据
            name = str(row.get(mapping['name'], '')).strip()
            quantity = float(row.get(mapping['quantity'], 0))

            print(f"📝 第 {index+2} 行：{name} → {quantity}")

            if not name:
                error_count += 1
                errors.append(f'第 {index + 2} 行：商品名称为空')
                continue

            # 单位
            unit = '个'
            if mapping.get('unit') and mapping['unit'] in df.columns:
                unit = str(row.get(mapping['unit'], '个')).strip() or '个'

            # 分类
            category = ''
            if mapping.get('category') and mapping['category'] in df.columns:
                category = str(row.get(mapping['category'], '')).strip()

            # 安全库存
            safety_stock = 0
            if mapping.get('safety_stock') and mapping['safety_stock'] in df.columns:
                try:
                    safety_stock = float(row.get(mapping['safety_stock'], 0))
                except:
                    safety_stock = 0

            # 库位
            location = '主仓库'
            if mapping.get('location') and mapping['location'] in df.columns:
                location = str(row.get(mapping['location'], '主仓库')).strip() or '主仓库'

            # ===== 获取或创建商品 =====
            product, created = Product.objects.get_or_create(
                name=name,
                defaults={
                    'unit': unit,
                    'category': category,
                }
            )

            print(f"   ✅ 商品：{product.name}，{'新建' if created else '已存在'}")

            # 如果商品已存在但单位或分类变了，更新
            if not created:
                if product.unit != unit:
                    product.unit = unit
                if product.category != category:
                    product.category = category
                product.save()

            # ===== 获取或创建库存 =====
            inventory, inv_created = Inventory.objects.get_or_create(
                product=product,
                defaults={
                    'quantity': quantity,
                    'safety_stock': safety_stock,
                    'location': location,
                }
            )

            # ===== 关键改动：数量累加，而不是覆盖 =====
            if not inv_created:
                # 库存已存在 → 累加数量
                inventory.quantity += quantity
                # 安全库存用最新值（如果用户填了新的就更新）
                if safety_stock > 0:
                    inventory.safety_stock = safety_stock
                # 库位用最新值
                if location != '主仓库':
                    inventory.location = location
                inventory.save()
                print(f"   ✅ 库存已更新：{inventory.quantity}（累加了 {quantity}）")
            else:
                # 库存是新创建的，直接用 quantity
                print(f"   ✅ 库存已创建：{inventory.quantity}")

            success_count += 1

        except Exception as e:
            error_count += 1
            errors.append(f'第 {index + 2} 行：{str(e)}')
            print(f"❌ 第 {index+2} 行出错：{e}")

    print(f"\n📊 导入结果：成功 {success_count} 条，失败 {error_count} 条")

    if errors:
        messages.warning(request, f'导入完成：成功 {success_count} 条，失败 {error_count} 条。错误详情（最多显示5条）：{"；".join(errors[:5])}')
        print("❌ 有错误，跳转到 import_inventory")
        return redirect('import_inventory')
    else:
        messages.success(request, f'导入完成！成功 {success_count} 条')
        print("✅ 全部成功，跳转到 inventory_dashboard")
        return redirect('inventory_dashboard')