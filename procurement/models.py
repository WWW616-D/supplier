from django.db import models
from inventory.models import Product
# Create your models here.
# procurement/models.py

class PurchasePlan(models.Model):
    """采购计划主表"""
    STATUS_CHOICES = [
        ('draft', '草稿'),
        ('confirmed', '已确认'),
        ('ordered', '已采购'),
        ('completed', '已完成'),
    ]
    created_at = models.DateTimeField('创建时间', auto_now_add=True)
    updated_at = models.DateTimeField('更新时间', auto_now=True)
    status = models.CharField('状态', max_length=20, choices=STATUS_CHOICES, default='draft')
    note = models.TextField('备注', blank=True)

    def __str__(self):
        return f"采购计划 {self.id} - {self.created_at.strftime('%Y-%m-%d')}"


class PurchasePlanItem(models.Model):
    """采购计划明细"""
    plan = models.ForeignKey(PurchasePlan, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT, verbose_name='商品')
    suggested_quantity = models.FloatField('建议采购数量', default=0)
    adjusted_quantity = models.FloatField('调整后数量', null=True, blank=True)
    actual_quantity = models.FloatField('实际采购数量', null=True, blank=True)
    unit_price = models.DecimalField('单价', max_digits=10, decimal_places=2, null=True, blank=True)

    @property
    def final_quantity(self):
        """最终数量：如果有调整用调整，否则用建议"""
        return self.adjusted_quantity or self.suggested_quantity

    @property
    def total_price(self):
        """总价"""
        if self.actual_quantity and self.unit_price:
            return float(self.actual_quantity) * float(self.unit_price)
        return None
# procurement/models.py
class DemandItem(models.Model):
    """业务单元的需求"""
    product_name = models.CharField(max_length=100, verbose_name="商品名称")
    business_unit = models.CharField(max_length=50, verbose_name="业务单元", blank=True, default='')
    quantity = models.FloatField(verbose_name="需求量")
    unit_price = models.DecimalField('单价', max_digits=10, decimal_places=2, default=0)  # 👈 新增
    source_sheet = models.CharField(max_length=255, blank=True, verbose_name="来源表格")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="创建时间")

    def __str__(self):
        return f"{self.product_name} × {self.quantity} @ {self.unit_price} ({self.business_unit})"
