
import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart as RePieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { Transaction, TransactionType, Category, CURRENCY_SYMBOLS } from '../types';
import { Calendar, Download, CheckCircle2 } from 'lucide-react';

interface ReportsProps {
  transactions: Transaction[];
  currency: string;
}

const Reports: React.FC<ReportsProps> = ({ transactions, currency }) => {
  const [period, setPeriod] = useState<'year' | 'semester'>('year');
  const [isExporting, setIsExporting] = useState(false);
  const symbol = CURRENCY_SYMBOLS[currency] || '$';
  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

  const semesterInfo = useMemo(() => {
    const now = new Date();
    const month = now.getMonth(); // 0-11
    const year = now.getFullYear();
    
    // Simple university semester logic
    if (month >= 0 && month <= 4) return { name: 'Spring Semester', start: 0, end: 4, year };
    if (month >= 5 && month <= 6) return { name: 'Summer Session', start: 5, end: 6, year };
    return { name: 'Fall Semester', start: 7, end: 11, year };
  }, []);

  const reportsData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    
    // Filter transactions based on selected period
    const filteredTxs = transactions.filter(t => {
      const d = new Date(t.date);
      if (d.getFullYear() !== currentYear) return false;
      
      if (period === 'semester') {
        const m = d.getMonth();
        return m >= semesterInfo.start && m <= semesterInfo.end;
      }
      return true;
    });

    // Group expenses by category (Exclude Income category for spending concentration)
    const categoryBreakdown = Object.values(Category)
      .filter(cat => cat !== Category.Income)
      .map(cat => ({
        name: cat,
        value: filteredTxs
          .filter(t => t.category === cat && t.type === TransactionType.Expense)
          .reduce((sum, t) => sum + t.amount, 0)
      }))
      .filter(c => c.value > 0);

    // Group transactions by month for trend
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentMonthIdx = new Date().getMonth();
    
    // Determine range for the trend chart
    const startIdx = period === 'semester' ? semesterInfo.start : 0;
    const endIdx = period === 'semester' ? semesterInfo.end : currentMonthIdx;

    const monthlyTrend = months.map((month, idx) => {
      const income = filteredTxs
        .filter(t => new Date(t.date).getMonth() === idx && t.type === TransactionType.Income)
        .reduce((sum, t) => sum + t.amount, 0);
      const expense = filteredTxs
        .filter(t => new Date(t.date).getMonth() === idx && t.type === TransactionType.Expense)
        .reduce((sum, t) => sum + t.amount, 0);
      return { month, income, expense, rawIdx: idx };
    }).filter(m => m.rawIdx >= startIdx && m.rawIdx <= endIdx);

    return { categoryBreakdown, monthlyTrend };
  }, [transactions, period, semesterInfo]);

  const exportToCSV = () => {
    setIsExporting(true);
    
    const headers = ['Date', 'Description', 'Category', 'Type', 'Amount', 'Currency'];
    const csvRows = transactions.map(t => [
      t.date,
      `"${t.description.replace(/"/g, '""')}"`,
      t.category,
      t.type,
      t.amount,
      currency
    ]);

    const csvString = [headers, ...csvRows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    link.setAttribute('href', url);
    link.setAttribute('download', `studentstash_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setTimeout(() => setIsExporting(false), 2000);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Financial Reports</h2>
          <p className="text-slate-500">Deep dive into your spending habits for {period === 'year' ? 'this year' : semesterInfo.name}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={() => setPeriod(period === 'year' ? 'semester' : 'year')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
              period === 'semester' 
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100' 
              : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Calendar size={18} />
            {period === 'year' ? 'This Semester' : 'Show Full Year'}
          </button>
          <button 
            onClick={exportToCSV}
            disabled={isExporting}
            className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all shadow-md ${
              isExporting 
              ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 cursor-default' 
              : 'bg-slate-800 text-white hover:bg-slate-900 active:scale-95'
            }`}
          >
            {isExporting ? <CheckCircle2 size={18} /> : <Download size={18} />}
            {isExporting ? 'Exported!' : 'Export CSV'}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expense Trend */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
          <h4 className="text-lg font-bold text-slate-800 mb-6 flex items-center justify-between">
            Financial Flux
            <span className="text-xs font-normal text-slate-400">Monthly breakdown</span>
          </h4>
          <div className="h-72">
            {reportsData.monthlyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reportsData.monthlyTrend}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip 
                    formatter={(value: number) => [`${symbol}${value.toLocaleString()}`, '']}
                    contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  />
                  <Area type="monotone" dataKey="income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={3} />
                  <Area type="monotone" dataKey="expense" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
                <Calendar size={40} className="opacity-10" />
                <p className="text-sm">No data for the selected period</p>
              </div>
            )}
          </div>
        </div>

        {/* Category breakdown table and pie */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
          <h4 className="text-lg font-bold text-slate-800 mb-6 flex items-center justify-between">
            Spending Concentration
            <span className="text-xs font-normal text-slate-400">Where the money goes</span>
          </h4>
          <div className="h-72 flex flex-col md:flex-row items-center gap-6">
            <div className="flex-1 w-full h-full min-h-[200px]">
              {reportsData.categoryBreakdown.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={reportsData.categoryBreakdown}
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={8}
                      dataKey="value"
                      animationBegin={0}
                      animationDuration={1500}
                    >
                      {reportsData.categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: number) => [`${symbol}${value.toLocaleString()}`, 'Spent']}
                      contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} 
                    />
                  </RePieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2">
                  <PieChartIcon size={40} className="opacity-10" />
                  <p className="text-sm">No expense data available</p>
                </div>
              )}
            </div>
            <div className="flex-1 w-full space-y-3">
              {reportsData.categoryBreakdown.slice(0, 5).map((cat, i) => (
                <div key={cat.name} className="flex items-center justify-between group">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{backgroundColor: COLORS[i % COLORS.length]}} />
                    <span className="text-sm text-slate-600 font-medium group-hover:text-slate-900 transition-colors">{cat.name}</span>
                  </div>
                  <span className="text-sm text-slate-800 font-bold">{symbol}{cat.value.toLocaleString()}</span>
                </div>
              ))}
              {reportsData.categoryBreakdown.length > 5 && (
                <p className="text-[10px] text-slate-400 text-center mt-2 italic">Showing top 5 categories</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
        <h4 className="text-lg font-bold text-slate-800 mb-6">Volume of Expenditure</h4>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportsData.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
              <Tooltip 
                cursor={{fill: '#f8fafc'}}
                formatter={(value: number) => [`${symbol}${value.toLocaleString()}`, 'Expenses']}
                contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
              />
              <Bar dataKey="expense" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

// Simple icon for placeholder
const PieChartIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
    <path d="M22 12A10 10 0 0 0 12 2v10z" />
  </svg>
);

export default Reports;
