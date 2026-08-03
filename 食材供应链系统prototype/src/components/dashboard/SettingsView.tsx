import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { cn } from '../../lib/utils';
import { Plus, Edit, Trash2, Shield, Users, Search } from 'lucide-react';

export default function SettingsView() {
  const [activeTab, setActiveTab] = useState('basic');

  const tabs = [
    { id: 'basic', label: '基础信息' },
    { id: 'products', label: '商品管理' },
    { id: 'suppliers', label: '供应商管理' },
    { id: 'permissions', label: '权限设置' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">系统设置</h2>
        <p className="text-sm text-muted-foreground mt-1">管理企业信息、商品目录、供应商字典及系统权限参数。</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Sidebar for settings tabs */}
        <div className="w-full md:w-56 shrink-0">
          <nav className="flex flex-row md:flex-col space-y-0 md:space-y-1 overflow-x-auto pb-2 md:pb-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "px-3 py-2 text-sm font-medium rounded-md text-left whitespace-nowrap transition-colors",
                  activeTab === tab.id
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content area */}
        <div className="flex-1 w-full space-y-6">
          {activeTab === 'basic' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-semibold">企业基础信息</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <label className="text-sm font-medium">企业名称</label>
                  <input type="text" defaultValue="北京优鲜供应链管理有限公司" className="border rounded-md px-3 py-2 text-sm w-full max-w-md focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">联系人</label>
                  <input type="text" defaultValue="张经理" className="border rounded-md px-3 py-2 text-sm w-full max-w-md focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">联系电话</label>
                  <input type="text" defaultValue="13800138000" className="border rounded-md px-3 py-2 text-sm w-full max-w-md focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div className="grid gap-2">
                  <label className="text-sm font-medium">系统主时区</label>
                  <select className="border rounded-md px-3 py-2 text-sm w-full max-w-md focus:outline-none focus:ring-1 focus:ring-primary bg-background">
                    <option>Asia/Shanghai (GMT+8)</option>
                  </select>
                </div>
                <div className="pt-4">
                  <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                    保存更改
                  </button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'products' && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
                <CardTitle className="text-base font-semibold">商品类目与字典管理</CardTitle>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                  <Plus className="w-4 h-4" />
                  新增商品
                </button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="p-4 border-b">
                  <div className="relative w-full max-w-sm">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input 
                      type="text" 
                      placeholder="搜索商品名称、编码..." 
                      className="pl-9 pr-4 py-2 border rounded-md text-sm w-full focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                      <tr>
                        <th className="px-6 py-3 font-medium">编码</th>
                        <th className="px-6 py-3 font-medium">商品名称</th>
                        <th className="px-6 py-3 font-medium">默认分类</th>
                        <th className="px-6 py-3 font-medium">基本单位</th>
                        <th className="px-6 py-3 font-medium">状态</th>
                        <th className="px-6 py-3 font-medium text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {[
                        { id: 'ITM-001', name: '特级五常大米', cat: '粮油', unit: '袋', status: '启用' },
                        { id: 'ITM-002', name: '冷鲜五花肉', cat: '肉类', unit: 'kg', status: '启用' },
                        { id: 'ITM-003', name: '海天生抽 1.9L', cat: '调味', unit: '瓶', status: '停用' },
                      ].map((item) => (
                        <tr key={item.id} className="hover:bg-muted/30">
                          <td className="px-6 py-3 text-muted-foreground">{item.id}</td>
                          <td className="px-6 py-3 font-medium">{item.name}</td>
                          <td className="px-6 py-3">{item.cat}</td>
                          <td className="px-6 py-3">{item.unit}</td>
                          <td className="px-6 py-3">
                            <span className={cn("px-2 py-1 text-xs rounded-full font-medium", item.status === '启用' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700')}>
                              {item.status}
                            </span>
                          </td>
                          <td className="px-6 py-3 text-right">
                            <button className="p-1 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'suppliers' && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
                <CardTitle className="text-base font-semibold">供应商名录管理</CardTitle>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                  <Plus className="w-4 h-4" />
                  新增供应商
                </button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                      <tr>
                        <th className="px-6 py-3 font-medium">供应商名称</th>
                        <th className="px-6 py-3 font-medium">联系人</th>
                        <th className="px-6 py-3 font-medium">电话</th>
                        <th className="px-6 py-3 font-medium">结算方式</th>
                        <th className="px-6 py-3 font-medium">评级</th>
                        <th className="px-6 py-3 font-medium text-right">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {[
                        { name: '北京顺鑫农业', contact: '刘总', phone: '13911112222', settle: '月结30天', rating: 'A' },
                        { name: '中粮粮油', contact: '王经理', phone: '13855556666', settle: '现结', rating: 'A+' },
                        { name: '新发地蔬菜批发', contact: '赵老板', phone: '13788889999', settle: '周结', rating: 'B' },
                      ].map((supplier, i) => (
                        <tr key={i} className="hover:bg-muted/30">
                          <td className="px-6 py-3 font-medium">{supplier.name}</td>
                          <td className="px-6 py-3">{supplier.contact}</td>
                          <td className="px-6 py-3">{supplier.phone}</td>
                          <td className="px-6 py-3">{supplier.settle}</td>
                          <td className="px-6 py-3 text-primary font-bold">{supplier.rating}</td>
                          <td className="px-6 py-3 text-right">
                            <button className="p-1 text-muted-foreground hover:text-primary"><Edit className="w-4 h-4" /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === 'permissions' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-primary/5 border-primary/20">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-full">
                      <Shield className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">系统安全级别</p>
                      <p className="text-xs text-muted-foreground">已开启双重认证及强密码策略</p>
                    </div>
                    <button className="ml-auto text-sm text-primary font-medium hover:underline">配置</button>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="p-3 bg-secondary rounded-full">
                      <Users className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">授权账号数</p>
                      <p className="text-xs text-muted-foreground">当前活跃用户: 15 / 50</p>
                    </div>
                    <button className="ml-auto text-sm text-primary font-medium hover:underline">邀请</button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
                  <CardTitle className="text-base font-semibold">系统账号与角色分配</CardTitle>
                  <button className="flex items-center gap-2 px-3 py-1.5 border rounded-md text-sm font-medium hover:bg-muted transition-colors">
                    新建角色
                  </button>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                        <tr>
                          <th className="px-6 py-3 font-medium">账号/姓名</th>
                          <th className="px-6 py-3 font-medium">所属部门</th>
                          <th className="px-6 py-3 font-medium">系统角色</th>
                          <th className="px-6 py-3 font-medium">最后登录时间</th>
                          <th className="px-6 py-3 font-medium text-right">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {[
                          { name: 'Admin User', dept: '总办', role: '超级管理员', time: '2026-08-02 09:12' },
                          { name: '张采购', dept: '采购部', role: '采购经理', time: '2026-08-02 10:05' },
                          { name: '李库管', dept: '仓储部', role: '仓库管理员', time: '2026-08-01 18:30' },
                          { name: '王司机', dept: '配送部', role: '配送员', time: '2026-08-02 06:45' },
                        ].map((user, i) => (
                          <tr key={i} className="hover:bg-muted/30">
                            <td className="px-6 py-3 font-medium">{user.name}</td>
                            <td className="px-6 py-3 text-muted-foreground">{user.dept}</td>
                            <td className="px-6 py-3">
                              <span className={cn("px-2 py-1 text-xs rounded border", user.role === '超级管理员' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-secondary text-secondary-foreground border-border')}>
                                {user.role}
                              </span>
                            </td>
                            <td className="px-6 py-3 text-muted-foreground">{user.time}</td>
                            <td className="px-6 py-3 text-right">
                              <button className="text-primary hover:underline font-medium text-sm">配置权限</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}