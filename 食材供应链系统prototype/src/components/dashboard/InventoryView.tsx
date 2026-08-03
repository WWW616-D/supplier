import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Search, Filter, AlertTriangle, ArrowDownToLine } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function InventoryView() {
  const inventoryData = [
    { id: 'ITM-001', name: '特级五常大米', category: '粮油', stock: 450, unit: '袋', status: '正常', location: 'A区-01' },
    { id: 'ITM-002', name: '冷鲜五花肉', category: '肉类', stock: 45, unit: 'kg', status: '低库存', location: 'C区-冷库2' },
    { id: 'ITM-003', name: '海天生抽 1.9L', category: '调味', stock: 120, unit: '箱', status: '正常', location: 'B区-05' },
    { id: 'ITM-004', name: '山东大白菜', category: '生鲜', stock: 850, unit: 'kg', status: '充足', location: 'D区-01' },
    { id: 'ITM-005', name: '进口三文鱼', category: '水产', stock: 12, unit: 'kg', status: '预警', location: 'C区-冷冻1' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">库存管理</h2>
          <p className="text-sm text-muted-foreground mt-1">实时监控库存状态、出入库记录及库位管理。</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors">
            <ArrowDownToLine className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: '商品总数', value: '1,248', desc: 'SKU' },
          { title: '低库存预警', value: '24', desc: '需尽快补货', alert: true },
          { title: '临期商品', value: '5', desc: '30天内过期', alert: true },
          { title: '本周盘点差异', value: '0.02%', desc: '正常范围内' },
        ].map((stat, i) => (
          <Card key={i} className={stat.alert ? "border-red-200 bg-red-50/30" : ""}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                {stat.alert && <AlertTriangle className="w-4 h-4 text-destructive" />}
              </div>
              <div className="mt-2 flex items-end gap-2">
                <span className={cn("text-3xl font-bold", stat.alert ? "text-destructive" : "text-foreground")}>
                  {stat.value}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between border-b">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="搜索商品编码 / 名称..." 
                className="pl-9 pr-4 py-2 border rounded-md text-sm w-64 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors">
              <Filter className="w-4 h-4" />
              分类筛选
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                <tr>
                  <th className="px-6 py-3 font-medium">商品编码</th>
                  <th className="px-6 py-3 font-medium">商品名称</th>
                  <th className="px-6 py-3 font-medium">分类</th>
                  <th className="px-6 py-3 font-medium">当前库存</th>
                  <th className="px-6 py-3 font-medium">库位</th>
                  <th className="px-6 py-3 font-medium">状态</th>
                  <th className="px-6 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {inventoryData.map((row, i) => (
                  <tr key={i} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-muted-foreground">{row.id}</td>
                    <td className="px-6 py-4 font-medium text-foreground">{row.name}</td>
                    <td className="px-6 py-4 text-muted-foreground">{row.category}</td>
                    <td className="px-6 py-4 font-medium">
                      {row.stock} <span className="text-muted-foreground font-normal">{row.unit}</span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{row.location}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2.5 py-1 text-xs rounded-full font-medium border", 
                        row.status === '正常' || row.status === '充足' ? 'bg-green-50 text-green-700 border-green-200' : 
                        'bg-red-50 text-red-700 border-red-200'
                      )}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-primary hover:underline text-sm font-medium">详情</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}