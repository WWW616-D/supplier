import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  ArrowLeftRight, 
  Truck, 
  BarChart3, 
  Settings, 
  Bell, 
  Search,
  Plus,
  FileSpreadsheet,
  AlertTriangle
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { cn } from './lib/utils';

// Import all sub-views
import ProcurementView from './components/dashboard/ProcurementView';
import InventoryView from './components/dashboard/InventoryView';
import AllocationView from './components/dashboard/AllocationView';
import DeliveryView from './components/dashboard/DeliveryView';
import ReportsView from './components/dashboard/ReportsView';
import SettingsView from './components/dashboard/SettingsView';

// Mock Data
const inventoryTrendData = [
  { name: '1月', value: 4000 },
  { name: '2月', value: 3000 },
  { name: '3月', value: 5000 },
  { name: '4月', value: 2780 },
  { name: '5月', value: 4890 },
  { name: '6月', value: 6390 },
  { name: '7月', value: 5490 },
];

const categoryData = [
  { name: '生鲜蔬菜', value: 400 },
  { name: '肉类家禽', value: 300 },
  { name: '水产海鲜', value: 300 },
  { name: '粮油调味', value: 200 },
];
const COLORS = ['#16A34A', '#2563EB', '#F59E0B', '#64748B'];

export default function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const menuItems = [
    { id: 'dashboard', label: '工作台', icon: LayoutDashboard },
    { id: 'procurement', label: '采购管理', icon: ShoppingCart },
    { id: 'inventory', label: '库存管理', icon: Package },
    { id: 'allocation', label: '调拨管理', icon: ArrowLeftRight },
    { id: 'delivery', label: '配送管理', icon: Truck },
    { id: 'reports', label: '报表中心', icon: BarChart3 },
    { id: 'settings', label: '系统设置', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-card border-r flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b">
          <div className="flex items-center gap-2 text-primary">
            <Package className="w-6 h-6" />
            <span className="font-bold text-lg text-foreground tracking-tight">食材供应链系统</span>
          </div>
        </div>
        <div className="flex-1 py-4 overflow-y-auto">
          <nav className="space-y-1 px-3">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium ${
                  activeMenu === item.id 
                    ? 'bg-primary/10 text-primary' 
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-4 border-t">
          <div className="flex items-center gap-3 px-3 py-2 rounded-md bg-secondary text-sm">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold">
              A
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Admin User</p>
              <p className="text-xs text-muted-foreground truncate">超级管理员</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-card border-b flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <h1 className="text-lg font-semibold text-foreground">
              {menuItems.find(m => m.id === activeMenu)?.label || '工作台'}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="搜索单号 / 商品名称..." 
                className="pl-9 pr-4 py-2 bg-secondary border-none rounded-md text-sm w-64 focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-destructive border border-card"></span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-auto p-6 space-y-6">
          {/* Dashboard View */}
          {activeMenu === 'dashboard' && (
            <>
              {/* Quick Actions */}
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">今日概览</h2>
                  <p className="text-sm text-muted-foreground mt-1">2026年8月2日 星期日，系统运行良好。</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-md text-sm font-medium transition-colors">
                    <FileSpreadsheet className="w-4 h-4" />
                    导入计划
                  </button>
                  <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium transition-colors shadow-sm">
                    <Plus className="w-4 h-4" />
                    新建采购
                  </button>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-muted-foreground">在库商品种类</p>
                      <Package className="w-4 h-4 text-primary" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-foreground">1,248</span>
                      <span className="text-sm font-medium text-green-600">+12%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-muted-foreground">总库存价值 (¥)</p>
                      <BarChart3 className="w-4 h-4 text-blue-500" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-foreground">845.2k</span>
                      <span className="text-sm font-medium text-green-600">+5.4%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-muted-foreground">今日采购入库单</p>
                      <ShoppingCart className="w-4 h-4 text-amber-500" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-foreground">34</span>
                      <span className="text-sm font-medium text-destructive">-2%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-muted-foreground">今日配送出库单</p>
                      <Truck className="w-4 h-4 text-purple-500" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-foreground">156</span>
                      <span className="text-sm font-medium text-green-600">+18%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base font-semibold">库存总值趋势 (近7个月)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={inventoryTrendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dy={10} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 12 }} dx={-10} />
                          <Tooltip 
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          />
                          <Line type="monotone" dataKey="value" stroke="#16A34A" strokeWidth={3} dot={{ r: 4, fill: '#16A34A', strokeWidth: 2, stroke: '#FFFFFF' }} activeDot={{ r: 6 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Bottom Section: Tables & Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2">
                  <CardHeader className="flex flex-row items-center justify-between pb-4">
                    <CardTitle className="text-base font-semibold">近期采购单</CardTitle>
                    <button className="text-sm text-primary hover:underline font-medium">查看全部</button>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                          <tr>
                            <th className="px-4 py-3 font-medium rounded-tl-md">单号</th>
                            <th className="px-4 py-3 font-medium">供应商</th>
                            <th className="px-4 py-3 font-medium">金额 (¥)</th>
                            <th className="px-4 py-3 font-medium">状态</th>
                            <th className="px-4 py-3 font-medium rounded-tr-md">日期</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {[
                            { id: 'PO-20260802-001', supplier: '北京顺鑫农业', amount: '24,500.00', status: '已入库', date: '今日 09:30' },
                            { id: 'PO-20260802-002', supplier: '双汇集团华北分公司', amount: '18,200.00', status: '运输中', date: '今日 10:15' },
                            { id: 'PO-20260801-045', supplier: '中粮粮油', amount: '45,000.00', status: '已入库', date: '昨日 16:40' },
                            { id: 'PO-20260801-042', supplier: '海天味业', amount: '8,450.00', status: '已入库', date: '昨日 14:20' },
                          ].map((row, i) => (
                            <tr key={i} className="hover:bg-muted/50 transition-colors">
                              <td className="px-4 py-3 font-medium text-foreground">{row.id}</td>
                              <td className="px-4 py-3 text-muted-foreground">{row.supplier}</td>
                              <td className="px-4 py-3 text-foreground font-medium">{row.amount}</td>
                              <td className="px-4 py-3">
                                <span className={cn("px-2 py-1 text-xs rounded-full font-medium", 
                                  row.status === '已入库' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                )}>
                                  {row.status}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-muted-foreground">{row.date}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="text-base font-semibold flex items-center gap-2 text-destructive">
                      <AlertTriangle className="w-5 h-5" />
                      库存预警
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {[
                        { name: '特级五常大米 25kg', stock: 12, min: 50, unit: '袋' },
                        { name: '冷鲜五花肉', stock: 45, min: 100, unit: 'kg' },
                        { name: '海天生抽 1.9L', stock: 8, min: 20, unit: '箱' },
                        { name: '山东大白菜', stock: 120, min: 300, unit: 'kg' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between p-3 border rounded-lg bg-red-50/50 border-red-100">
                          <div>
                            <p className="text-sm font-medium text-foreground">{item.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">预警值: {item.min} {item.unit}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-destructive">{item.stock} {item.unit}</p>
                            <button className="text-xs text-primary font-medium hover:underline mt-0.5">补货</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </>
          )}

          {activeMenu === 'procurement' && <ProcurementView />}
          {activeMenu === 'inventory' && <InventoryView />}
          {activeMenu === 'allocation' && <AllocationView />}
          {activeMenu === 'delivery' && <DeliveryView />}
          {activeMenu === 'reports' && <ReportsView />}
          {activeMenu === 'settings' && <SettingsView />}
        </main>
      </div>
    </div>
  );
}
