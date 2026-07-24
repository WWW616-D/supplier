# inventory/models.py
from django.db import models


class Product(models.Model):
    """商品信息表"""
    name = models.CharField(max_length=100, unique=True, verbose_name="商品名称")
    unit = models.CharField(max_length=20, default='个', verbose_name="单位")
    category = models.CharField(max_length=50, blank=True, verbose_name="分类")
    def __str__(self):
        return self.name

class Inventory(models.Model):
    product = models.OneToOneField('Product', on_delete=models.PROTECT, verbose_name="商品")
    quantity = models.FloatField(default=0, verbose_name="当前库存数量")
    unit_cost = models.DecimalField(
        max_digits=10, decimal_places=2,
        null=True, blank=True,
        verbose_name="平均进价"
    )
    # ========== 库位字段（真实业务需要） ==========
    location = models.CharField(
        max_length=50,
        blank=True,
        default='主仓库',
        verbose_name="库位"
    )
    # ========== 控制字段（防止超卖） ==========
    safety_stock = models.FloatField(
        default=0,
        verbose_name="安全库存阈值"
    )
    max_stock = models.FloatField(
        null=True, blank=True,
        verbose_name="最大库存（容量限制）"
    )
    # ========== 状态字段 ==========
    status = models.CharField(
        max_length=20,
        default='active',
        choices=[
            ('active', '正常'),
            ('low', '低于安全库存'),
            ('out', '缺货'),
            ('discontinued', '停用'),
        ],
        verbose_name="库存状态"
    )
    # ========== 元数据 ==========
    last_updated = models.DateTimeField(
        auto_now=True,
        verbose_name="最后更新时间"
    )
    updated_by = models.CharField(
        max_length=50,
        blank=True,
        verbose_name="更新人"
    )
    class Meta:
        ordering = ['product__name']
        verbose_name = "库存"
        verbose_name_plural = "库存列表"
    def __str__(self):
        return f"{self.product.name} × {self.quantity}"
    def is_low(self):
        """判断是否低于安全库存"""
        return self.quantity <= self.safety_stock
    def can_fulfill(self, requested_qty):
        """判断是否能满足某个需求"""
        return self.quantity >= requested_qty