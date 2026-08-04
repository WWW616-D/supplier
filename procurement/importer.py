# procurement/importer.py
"""灵活的 Excel 导入解析器：采购需求 & 库存共用。

支持两类格式（自动识别，且对列名/结构略有差异的文件有一定容忍度）：
- chengxiang : 多 sheet 送货明细（如 城乡库存表），名称行与数量行上下配对
- flat       : 单 sheet 扁平表（如 环科院对账单），关键字自动映射列

统一输出记录: {name, quantity, price, unit?, category?, safety_stock?, location?, sheet?}
负数量保留；商品名称为空的行跳过。
"""
import pandas as pd

# ===== 关键字分组（按优先级排列）=====
NAME_KW = ['商品名称', '商品全名', '送货名称', '品名', '商品', '名称', '货品']
QTY_KW = ['数量', '合计', '总数']
PRICE_KW = ['单价', '价格', '进价']
UNIT_KW = ['单位', '规格']
CATEGORY_KW = ['分类', '类别', '品类']
SAFETY_KW = ['安全库存', '安全']
LOCATION_KW = ['库位', '仓库']


# ===== 工具函数 =====
def _txt(v):
    """单元格转去除首尾空白的字符串；空/NaN 返回 ''。"""
    if v is None or (isinstance(v, float) and pd.isna(v)):
        return ''
    s = str(v).strip()
    return '' if s == 'nan' else s


def _to_float(v):
    """尽力转 float；失败返回 0。"""
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0


def load_workbook(file):
    """读取 Excel 文件 → {sheet_name: DataFrame(header=None)}。"""
    xl = pd.ExcelFile(file)
    return {s: xl.parse(s, header=None) for s in xl.sheet_names}


def detect_style(wb):
    """判断文件风格: 'chengxiang' | 'flat'。"""
    sheets = list(wb.keys())
    if not sheets:
        return 'flat'
    # 城乡风格：多 sheet，且任一 sheet 前几行标题/表头含送货类关键词
    for s in sheets[:3]:
        df = wb[s]
        for i in range(min(4, len(df))):
            cells = [_txt(v) for v in df.iloc[i]]
            joined = ''.join(cells)
            if ('送货' in joined or '配送' in joined or '明细' in joined) \
                    and any(('送货名称' in c or '送货数量' in c) for c in cells):
                return 'chengxiang'
    return 'flat'


# ===== 城乡风格提取 =====
def extract_chengxiang(wb):
    """多 sheet 送货明细 → 名称行 + 下一行同列数量配对。"""
    records = []
    for sheet_name, df in wb.items():
        # 1. 找表头行：含 送货名称/数量 或 价格
        header_idx = None
        for i in range(min(6, len(df))):
            cells = [_txt(v) for v in df.iloc[i]]
            if any(('送货名称' in c or '送货数量' in c or c == '价格') for c in cells):
                header_idx = i
                break
        if header_idx is None:
            header_idx = 1 if len(df) > 1 else 0
        header = df.iloc[header_idx]

        # 2. 价格列：表头含「价格」
        price_col = None
        for c in range(len(header)):
            if '价格' in _txt(header[c]):
                price_col = c
                break
        if price_col is None:
            price_col = 0

        # 3. 名称列块：从「送货名称/数量」列 到「总数」列（不含总数）
        name_start = None
        total_col = None
        for c in range(len(header)):
            h = _txt(header[c])
            if name_start is None and ('送货名称' in h or '送货数量' in h):
                name_start = c
            if total_col is None and h == '总数':
                total_col = c
        if name_start is None:
            name_start = price_col + 1
        name_end = total_col if (total_col and total_col > name_start) else min(len(header), price_col + 12)
        name_cols = list(range(name_start, name_end))

        # 4. 逐行配对：名称行(价格列为有效数字 + 名称列块有文本) → 下一行同列数量
        for i in range(header_idx + 1, len(df) - 1):
            row_a = df.iloc[i]
            pv = row_a[price_col]
            if not (isinstance(pv, (int, float)) and pd.notna(pv)):
                continue  # 数量行(价格列为空)跳过
            price = float(pv)
            names = [(c, _txt(row_a[c])) for c in name_cols
                     if isinstance(row_a[c], str) and _txt(row_a[c])]
            if not names:
                continue
            row_b = df.iloc[i + 1]
            for c, nm in names:
                records.append({
                    'name': nm,
                    'quantity': _to_float(row_b[c]),
                    'price': price,
                    'sheet': sheet_name,
                })
    return records


# ===== 扁平风格提取 =====
def _first_col(col_headers, kw_list):
    """返回表头命中某关键词的列（按关键词优先级）。"""
    for kw in kw_list:
        for c, h in col_headers.items():
            if kw in h:
                return c
    return None


def _pick_densest(df, col_candidates, start):
    """在数据区内选非空单元格最多的列。"""
    if not col_candidates:
        return None
    if len(col_candidates) == 1:
        return col_candidates[0]
    best_col, best_n = None, -1
    for c in col_candidates:
        n = 0
        for i in range(start, len(df)):
            v = df.iloc[i][c]
            if v is not None and not (isinstance(v, float) and pd.isna(v)) and _txt(v):
                n += 1
        if n > best_n:
            best_col, best_n = c, n
    return best_col


def extract_flat(wb):
    """单 sheet 扁平表：找表头行(含子表头) → 关键字映射列 → 提取。
    返回 (records, ok)；ok=False 表示无法自动识别。"""
    sheet = list(wb.keys())[0]
    df = wb[sheet]

    # 1. 找表头行：扫描前 8 行，取名称+数量+价格关键词命中数最多者
    best = None
    for i in range(min(8, len(df))):
        cells = [_txt(v) for v in df.iloc[i]]
        score = 0
        for kw in NAME_KW:
            if any(kw in c for c in cells): score += 1
        for kw in QTY_KW:
            if any(kw in c for c in cells): score += 1
        for kw in PRICE_KW:
            if any(kw in c for c in cells): score += 1
        if score > 0 and (best is None or score > best[0]):
            best = (score, i)
    if best is None or best[0] < 2:
        return [], False
    header_idx = best[1]
    header = df.iloc[header_idx]

    # 2. 是否有子表头行（下一行含「次数/合计/数量」等列标签）
    has_sub = False
    if header_idx + 1 < len(df):
        sub_texts = [_txt(v) for v in df.iloc[header_idx + 1]]
        sub_texts = [t for t in sub_texts if t]
        if sub_texts and any(('次' in t or '合计' in t or '数量' in t or '单位' in t) for t in sub_texts):
            has_sub = True

    # 3. 合并表头列名
    col_headers = {}
    for c in range(len(header)):
        h1 = _txt(header[c])
        if has_sub:
            h2 = _txt(df.iloc[header_idx + 1][c])
            col_headers[c] = h1 if h1 else h2
        else:
            col_headers[c] = h1

    # 4. 映射列
    name_col = _first_col(col_headers, NAME_KW)
    price_col = _first_col(col_headers, PRICE_KW)
    qty_candidates = [c for c, h in col_headers.items() if any(kw in h for kw in QTY_KW)]
    data_start = header_idx + (2 if has_sub else 1)
    qty_col = _pick_densest(df, qty_candidates, data_start)
    unit_col = _first_col(col_headers, UNIT_KW)
    cat_col = _first_col(col_headers, CATEGORY_KW)
    safety_col = _first_col(col_headers, SAFETY_KW)
    loc_col = _first_col(col_headers, LOCATION_KW)

    if name_col is None or qty_col is None:
        return [], False

    # 5. 提取
    records = []
    for i in range(data_start, len(df)):
        row = df.iloc[i]
        name = _txt(row[name_col])
        if not name:
            continue
        records.append({
            'name': name,
            'quantity': _to_float(row[qty_col]),
            'price': _to_float(row[price_col]) if price_col is not None else 0,
            'unit': _txt(row[unit_col]) if unit_col is not None else '',
            'category': _txt(row[cat_col]) if cat_col is not None else '',
            'safety_stock': _to_float(row[safety_col]) if safety_col is not None else 0,
            'location': _txt(row[loc_col]) if loc_col is not None else '主仓库',
            'sheet': sheet,
        })
    return records, True
