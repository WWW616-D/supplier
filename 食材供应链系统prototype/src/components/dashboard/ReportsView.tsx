import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { Download, Upload, ArrowRight, X, UploadCloud, FileText, CheckCircle2, ArrowLeft } from 'lucide-react';

type ImportStep = 'none' | 'upload' | 'mapping' | 'preview' | 'success';

export default function ReportsView() {
  const [step, setStep] = useState<ImportStep>('none');
  const [isDragging, setIsDragging] = useState(false);

  const data = [
    { name: '1月', 采购: 4000, 配送: 2400, 损耗: 240 },
    { name: '2月', 采购: 3000, 配送: 1398, 损耗: 221 },
    { name: '3月', 采购: 2000, 配送: 9800, 损耗: 229 },
    { name: '4月', 采购: 2780, 配送: 3908, 损耗: 200 },
    { name: '5月', 采购: 1890, 配送: 4800, 损耗: 218 },
    { name: '6月', 采购: 2390, 配送: 3800, 损耗: 250 },
    { name: '7月', 采购: 3490, 配送: 4300, 损耗: 210 },
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    // Move to next step on drop
    setStep('mapping');
  };

  if (step === 'upload') {
    return (
      <div className="space-y-6 max-w-3xl mx-auto mt-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">导入数据 - 上传文件</h2>
            <p className="text-sm text-muted-foreground mt-1">支持拖拽上传 Excel 文件 (.xlsx, .xls, .csv)。</p>
          </div>
          <button 
            onClick={() => setStep('none')}
            className="p-2 text-muted-foreground hover:text-foreground rounded-md hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div 
          className={`border-2 border-dashed rounded-xl p-16 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${
            isDragging ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => setStep('mapping')} // simulate file selection
        >
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
            <UploadCloud className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">点击或拖拽文件到此处上传</h3>
          <p className="text-muted-foreground max-w-sm">
            支持 .xlsx, .xls, .csv 格式的文件，单次最多支持导入 10,000 条数据记录。
          </p>
          <button className="mt-8 px-6 py-2.5 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors shadow-sm">
            选择文件
          </button>
        </div>
      </div>
    );
  }

  if (step === 'mapping') {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">导入数据 - 字段映射</h2>
            <p className="text-sm text-muted-foreground mt-1">请将 Excel 表格中的列与系统对应的字段进行匹配。</p>
          </div>
          <button 
            onClick={() => setShowMapping(false)}
            className="p-2 text-muted-foreground hover:text-foreground rounded-md hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                  <tr>
                    <th className="px-6 py-4 font-medium w-1/4">Excel 列 (Excel Column)</th>
                    <th className="px-6 py-4 font-medium w-1/3">系统字段 (System Field)</th>
                    <th className="px-6 py-4 font-medium w-5/12">数据示例 (Example)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    { col: 'A列', field: '商品名称', example: '特级五常大米' },
                    { col: 'B列', field: '规格', example: '25kg/袋' },
                    { col: 'C列', field: '数量', example: '100' },
                    { col: 'D列', field: '价格', example: '120.00' },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-foreground">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                            {row.col.charAt(0)}
                          </span>
                          {row.col}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <select 
                          className="w-full border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary bg-background"
                          defaultValue={row.field}
                        >
                          <option value="商品名称">商品名称 (Product Name)</option>
                          <option value="规格">规格 (Specification)</option>
                          <option value="数量">数量 (Quantity)</option>
                          <option value="价格">价格 (Price)</option>
                          <option value="单位">单位 (Unit)</option>
                          <option value="供应商">供应商 (Supplier)</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">
                        {row.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center pt-4">
          <button 
            onClick={() => setStep('upload')}
            className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            上一步 (Back)
          </button>
          <div className="flex gap-3">
            <button 
              onClick={() => setStep('none')}
              className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors"
            >
              取消 (Cancel)
            </button>
            <button 
              onClick={() => setStep('preview')}
              className="flex items-center gap-2 px-6 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium transition-colors shadow-sm"
            >
              预览数据 (Preview)
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'preview') {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">导入数据 - 预览与校验</h2>
            <p className="text-sm text-muted-foreground mt-1">确认即将导入的数据，检查是否存在异常记录。</p>
          </div>
          <button 
            onClick={() => setStep('none')}
            className="p-2 text-muted-foreground hover:text-foreground rounded-md hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-4 mb-2">
          <div className="flex-1 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-green-900">数据验证通过</p>
              <p className="text-sm text-green-700 mt-1">共检测到 45 条记录，0 条异常。数据可以安全导入。</p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader className="py-4 border-b bg-muted/20">
            <CardTitle className="text-base">预览数据 (前 5 条)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                  <tr>
                    <th className="px-6 py-3 font-medium">行号</th>
                    <th className="px-6 py-3 font-medium">商品名称</th>
                    <th className="px-6 py-3 font-medium">规格</th>
                    <th className="px-6 py-3 font-medium">数量</th>
                    <th className="px-6 py-3 font-medium">价格</th>
                    <th className="px-6 py-3 font-medium">校验结果</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    { row: 1, name: '特级五常大米', spec: '25kg/袋', qty: 100, price: '120.00' },
                    { row: 2, name: '冷鲜五花肉', spec: '1kg/包', qty: 50, price: '38.50' },
                    { row: 3, name: '海天生抽 1.9L', spec: '1.9L/瓶', qty: 24, price: '18.90' },
                    { row: 4, name: '山东大白菜', spec: '50kg/筐', qty: 10, price: '115.00' },
                    { row: 5, name: '进口三文鱼', spec: '5kg/箱', qty: 5, price: '450.00' },
                  ].map((row, i) => (
                    <tr key={i} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-3 text-muted-foreground">{row.row}</td>
                      <td className="px-6 py-3 font-medium text-foreground">{row.name}</td>
                      <td className="px-6 py-3 text-muted-foreground">{row.spec}</td>
                      <td className="px-6 py-3 text-foreground">{row.qty}</td>
                      <td className="px-6 py-3 text-foreground">¥{row.price}</td>
                      <td className="px-6 py-3">
                        <span className="flex items-center gap-1 text-green-600 text-xs font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 正常
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-between items-center pt-4">
          <button 
            onClick={() => setStep('mapping')}
            className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            上一步 (Back)
          </button>
          <div className="flex gap-3">
            <button 
              onClick={() => setStep('none')}
              className="px-4 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors"
            >
              取消 (Cancel)
            </button>
            <button 
              onClick={() => setStep('success')}
              className="px-6 py-2 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium transition-colors shadow-sm"
            >
              确认导入 (Confirm Import)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="space-y-6 max-w-3xl mx-auto mt-12">
        <div className="flex flex-col items-center justify-center text-center p-12 border rounded-xl bg-card shadow-sm">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-bold text-foreground mb-3">导入成功</h2>
          <p className="text-lg text-muted-foreground mb-8">
            成功将 <span className="font-semibold text-foreground">45</span> 条数据记录导入至系统中。
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => setStep('none')}
              className="px-6 py-2.5 border rounded-md text-sm font-medium hover:bg-muted transition-colors"
            >
              返回报表中心
            </button>
            <button 
              onClick={() => setStep('upload')}
              className="px-6 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md text-sm font-medium transition-colors shadow-sm"
            >
              继续导入
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">报表中心</h2>
          <p className="text-sm text-muted-foreground mt-1">多维度数据分析与经营报表导出。</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setStep('upload')}
            className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 rounded-md text-sm font-medium transition-colors"
          >
            <Upload className="w-4 h-4" />
            导入数据
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border rounded-md text-sm font-medium hover:bg-muted transition-colors">
            <Download className="w-4 h-4" />
            导出报表
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">采购与配送趋势 (万元)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} dx={-10} />
                  <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="采购" fill="#16A34A" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="配送" fill="#3B82F6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">库存损耗趋势</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748B' }} dx={-10} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="损耗" stroke="#EF4444" fill="#FEF2F2" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}