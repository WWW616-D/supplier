import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Search, Filter, Truck, MapPin } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function DeliveryView() {
  const deliveryData = [
    { id: 'DEL-0802-001', customer: '海底捞 (王府井店)', driver: '老王 (京A·88888)', items: 15, status: '配送中', time: '预计 11:30' },
    { id: 'DEL-0802-002', customer: '全聚德 (西单店)', driver: '小李 (京A·66666)', items: 8, status: '待发车', time: '--' },
    { id: 'DEL-0801-145', customer: '外婆家 (前门)', driver: '老张 (京A·12345)', items: 22, status: '已送达', time: '昨日 15:20' },
    { id: 'DEL-0801-140', customer: '西贝莜面村', driver: '小赵 (京A·54321)', items: 5, status: '已送达', time: '昨日 14:10' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">配送管理</h2>
          <p className="text-sm text-muted-foreground mt-1">管理客户订单的物流配送与司机排班。</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { title: '今日配送任务', value: '156', icon: Truck, color: 'text-blue-500' },
          { title: '待发车', value: '24', icon: Truck, color: 'text-amber-500' },
          { title: '配送中', value: '45', icon: Truck, color: 'text-blue-500' },
          { title: '已送达', value: '87', icon: Truck, color: 'text-green-500' },
        ].map((stat, i) => (
          <Card key={i}>
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-foreground">{stat.value}</span>
                </div>
              </div>
              <stat.icon className={cn("w-8 h-8 opacity-20", stat.color)} />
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
                placeholder="搜索配送单 / 客户 / 司机..." 
                className="pl-9 pr-4 py-2 border rounded-md text-sm w-72 focus:outline-none focus:ring-1 focus:ring-primary"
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
                  <th className="px-6 py-3 font-medium">配送单号</th>
                  <th className="px-6 py-3 font-medium">客户 / 门店</th>
                  <th className="px-6 py-3 font-medium">司机 / 车辆</th>
                  <th className="px-6 py-3 font-medium text-center">商品项数</th>
                  <th className="px-6 py-3 font-medium">状态</th>
                  <th className="px-6 py-3 font-medium">时间</th>
                  <th className="px-6 py-3 font-medium text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {deliveryData.map((row, i) => (
                  <tr key={i} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-primary hover:underline cursor-pointer">{row.id}</td>
                    <td className="px-6 py-4 text-foreground flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      {row.customer}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{row.driver}</td>
                    <td className="px-6 py-4 text-center font-medium">{row.items}</td>
                    <td className="px-6 py-4">
                      <span className={cn("px-2.5 py-1 text-xs rounded-full font-medium border", 
                        row.status === '已送达' ? 'bg-green-50 text-green-700 border-green-200' : 
                        row.status === '配送中' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      )}>
                        {row.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{row.time}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-primary hover:underline text-sm font-medium">轨迹</button>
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