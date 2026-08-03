import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Search, Plus, Filter, FileSpreadsheet, MoreHorizontal, Sparkles, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function ProcurementView() {
  const [showRec, setShowRec] = useState(false);
  const [generated, setGenerated] = useState(false);

  const procurementData = [
    { id: 'PO-20260802-001', supplier: '北京顺鑫农业', amount: '24,500.00', status: '待审核', date: '2026-08-02', creator: '张三' },
    { id: 'PO-20260802-002', supplier: '双汇集团华北分公司', amount: '18,200.00', status: '运输中', date: '2026-08-02', creator: '李四' },
    { id: 'PO-20260801-045', supplier: '中粮粮油', amount: '45,000.00', status: '已入库', date: '2026-08-01', creator: '王五' },
    { id: 'PO-20260801-042', supplier: '海天味业', amount: '8,450.00', status: '已入库', date: '2026-08-01', creator: '张三' },
    { id: 'PO-20260731-011', supplier: '新发地蔬菜批发', amount: '12,300.00', status: '已取消', date: '2026-07-31', creator: '赵六' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">采购管理</h2>
          <p className="text-sm text-muted-foreground mt-1">管理采购计划、订单和供应商协同。</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowRec(!showRec)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 border rounded-md text-sm font-medium transition-colors",
              showRec ? "bg-purple-50 text-purple-700 border-purple-200" : "bg-background text-foreground hover:bg-muted"
            )}
          >
            <Sparkles className="w-4 h-4" />
            品类智能推荐
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-md text-sm font-medium transition-colors">
            <FileSpreadsheet className="w-4 h-4" />
            Excel 导入
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium transition-colors shadow-sm">
            <Plus className="w-4 h-4" />
            新建采购计划
          </button>
        </div>
      </div>

      {showRec && (
        <Card className="border-purple-200 shadow-sm bg-gradient-to-br from-purple-50/50 to-background overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
          <CardHeader className="pb-4 border-b bg-white/50 backdrop-blur-sm">
            <CardTitle className="text-base font-semibold flex items-center gap-2 text-purple-800">
              <Sparkles className="w-5 h-5 text-purple-600" />
              基于库存预警与历史销量的智能推荐
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-purple-100/50">
                  <tr>
                    <th className="px-6 py-3 font-medium">推荐品类</th>
                    <th className="px-6 py-3 font-medium">推荐商品</th>
                    <th className="px-6 py-3 font-medium text-right">建议采购量</th>
                    <th className="px-6 py-3 font-medium text-right">预估单价 (¥)</th>
                    <th className="px-6 py-3 font-medium w-1/3">推荐理由</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-100">
                  {[
                    { cat: '生鲜蔬菜', name: '山东大白菜', qty: '500 kg', price: '2.50', reason: '库存已达下限 (120kg)；近期该品类出货环比上升15%。' },
                    { cat: '调味品', name: '海天生抽 1.9L', qty: '50 箱', price: '18.90', reason: '安全库存低于20%；预测下周将有大客户集中采购需求。' },
                    { cat: '肉类', name: '冷鲜五花肉', qty: '200 kg', price: '38.50', reason: '库存周转率极高 (2.5天/次)；当前库存仅够支撑1天。' },
                  ].map((rec, i) => (
                    <tr key={i} className="bg-white/40 hover:bg-white/80 transition-colors">
                      <td className="px-6 py-4 font-medium text-purple-900">{rec.cat}</td>
                      <td className="px-6 py-4 text-foreground">{rec.name}</td>
                      <td className="px-6 py-4 text-right font-medium">{rec.qty}</td>
                      <td className="px-6 py-4 text-right text-muted-foreground">{rec.price}</td>
                      <td className="px-6 py-4 text-muted-foreground text-xs leading-relaxed">{rec.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t flex justify-end items-center gap-3 bg-white/50 backdrop-blur-sm">
              <span className="text-sm text-muted-foreground mr-auto">
                预测总金额: <strong className="text-foreground text-base">¥ 9,895.00</strong>
              </span>
              {generated ? (
                <div className="flex items-center gap-2 text-green-600 text-sm font-medium px-4 py-2">
                  <CheckCircle2 className="w-4 h-4" />
                  已生成草稿单
                </div>
              ) : (
                <button 
                  onClick={() => setGenerated(true)}
                  className="flex items-center gap-2 bg-purple-600 text-white px-5 py-2.5 rounded-md text-sm font-medium hover:bg-purple-700 transition-colors shadow-sm"
                >
                  <Sparkles className="w-4 h-4" />
                  一键生成采购计划表
                </button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: '本月采购总额', value: '¥ 1,284,500', change: '+12.5%', isUp: true },
          { title: '待审核订单', value: '12', change: '-2', isUp: false },
          { title: '运输中订单', value: '8', change: '+3', isUp: true },
          { title: '异常订单', value: '1', change: '-1', isUp: false },
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-foreground">{stat.value}</span>
                <span className={cn("text-sm font-medium", stat.isUp ? "text-green-600" : "text-destructive")}>
                  {stat.change}
                </span>
              </div>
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
                placeholder="搜索单号 / 供应商..." 
                className="pl-9 pr-4 py-2 border rounded-md text-sm w-64 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors">
              <Filter className="w-4 h-4" />
              筛选
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                <tr>
                  <th className="px-6 py-3 font-medium">采购单号</th>
                  <th className="px-6 py-3 font-medium">供应商</th>
                  <th className="px-6 py-3 font-medium">创建日期</th>
                  <th className="px-6 py-3 font-medium">创建人</th>
                  <th className="px-6 py-3 font-medium">总金额</th>
                  <th className="px-6 py-3 font-medium">状态</th>
                  <th className="px-6 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {procurementData.map((row, i) => (
                  <tr key={i} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-primary hover:underline cursor-pointer">{row.id}</td>
                    <td className="px-6 py-4 text-foreground">{row.supplier}</td>
                    <td className="px-6 py-4 text-muted-foreground">{row.date}</td>
                    <td className="px-6 py-4 text-muted-foreground">{row.creator}</td>
                    <td className="px-6 py-4 font-medium">¥ {row.amount}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2.5 py-1 text-xs rounded-full font-medium border", 
                        row.status === '已入库' ? 'bg-green-50 text-green-700 border-green-200' : 
                        row.status === '运输中' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        row.status === '已取消' ? 'bg-gray-50 text-gray-700 border-gray-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      )}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-1 text-muted-foreground hover:text-foreground">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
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