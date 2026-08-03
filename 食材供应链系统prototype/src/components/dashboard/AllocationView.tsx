import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Search, Plus, Filter, ArrowRightLeft } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function AllocationView() {
  const allocationData = [
    { id: 'ALC-20260802-01', from: '总仓 (北京)', to: '分仓 (朝阳)', items: '5 项', status: '运输中', date: '2026-08-02 09:15' },
    { id: 'ALC-20260801-05', from: '分仓 (海淀)', to: '总仓 (北京)', items: '2 项', status: '已完成', date: '2026-08-01 14:30' },
    { id: 'ALC-20260801-02', from: '总仓 (北京)', to: '分仓 (丰台)', items: '12 项', status: '已完成', date: '2026-08-01 10:00' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">调拨管理</h2>
          <p className="text-sm text-muted-foreground mt-1">管理多仓库之间的库存调拨与流转。</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium transition-colors shadow-sm">
          <Plus className="w-4 h-4" />
          新建调拨单
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: '今日调拨单数', value: '5' },
          { title: '运输中单数', value: '2' },
          { title: '本月累计调拨', value: '142' },
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-bold text-foreground">{stat.value}</span>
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
                placeholder="搜索调拨单号..." 
                className="pl-9 pr-4 py-2 border rounded-md text-sm w-64 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button className="flex items-center gap-2 px-3 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors">
              <Filter className="w-4 h-4" />
              状态筛选
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                <tr>
                  <th className="px-6 py-3 font-medium">调拨单号</th>
                  <th className="px-6 py-3 font-medium">调出仓库</th>
                  <th className="px-6 py-3 font-medium text-center">流向</th>
                  <th className="px-6 py-3 font-medium">调入仓库</th>
                  <th className="px-6 py-3 font-medium">商品项数</th>
                  <th className="px-6 py-3 font-medium">状态</th>
                  <th className="px-6 py-3 font-medium">时间</th>
                  <th className="px-6 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {allocationData.map((row, i) => (
                  <tr key={i} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-primary hover:underline cursor-pointer">{row.id}</td>
                    <td className="px-6 py-4 text-foreground">{row.from}</td>
                    <td className="px-6 py-4 text-center text-muted-foreground">
                      <ArrowRightLeft className="w-4 h-4 mx-auto" />
                    </td>
                    <td className="px-6 py-4 text-foreground">{row.to}</td>
                    <td className="px-6 py-4 text-muted-foreground">{row.items}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2.5 py-1 text-xs rounded-full font-medium border", 
                        row.status === '已完成' ? 'bg-green-50 text-green-700 border-green-200' : 
                        'bg-blue-50 text-blue-700 border-blue-200'
                      )}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{row.date}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-primary hover:underline text-sm font-medium">查看</button>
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