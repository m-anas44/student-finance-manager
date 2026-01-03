
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart as RePieChart,
  Pie
} from 'recharts';
import { Wallet, ArrowUpRight, ArrowDownRight, CreditCard, ChevronRight } from 'lucide-react';
import { Transaction, TransactionType, User, Category, CURRENCY_SYMBOLS } from '../types';

interface DashboardProps {
  user: User;
  transactions: Transaction[];
  onQuickAdd: () => void;
  onViewAll: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, transactions, onQuickAdd, onViewAll }) => {
  const symbol = CURRENCY_SYMBOLS[user.currency] || '$';

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyIncome = transactions
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear && t.type === TransactionType.Income;
      })
      .reduce((acc, t) => acc + t.amount, 0);

    const monthlyExpenses = transactions
      .filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === currentMonth && d.getFullYear() === currentYear && t.type === TransactionType.Expense;
      })
      .reduce((acc, t) => acc + t.amount, 0);

    const categoryData = Object.values(Category)
      .filter(cat => cat !== Category.Income)
      .map(cat => ({
        name: cat,
        value: transactions
          .filter(t => t.category === cat && t.type === TransactionType.Expense)
          .reduce((acc, t) => acc + t.amount, 0)
      })).filter(c => c.value > 0);

    const dailySpending = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const amount = transactions
        .filter(t => t.date === dateStr && t.type === TransactionType.Expense)
        .reduce((acc, t) => acc + t.amount, 0);
      return { day: d.toLocaleDateString('en-US', { weekday: 'short' }), amount };
    });

    return { monthlyIncome, monthlyExpenses, categoryData, dailySpending };
  }, [transactions]);

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'];

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800">Welcome back, {user.name}!</h2>
          <p className="text-sm text-slate-500">Here's a quick overview of your campus finances.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onQuickAdd}
            className="flex-1 md:flex-none bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
          >
            <ArrowUpRight size={18} />
            Quick Add
          </button>
        </div>
      </header>

      {/* Main Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Wallet size={20} className="md:hidden" />
              <Wallet size={24} className="hidden md:block" />
            </div>
            <div>
              <p className="text-xs md:text-sm text-slate-500">Total Balance</p>
              <h3 className="text-xl md:text-2xl font-bold text-slate-800">{symbol}{user.totalBalance.toLocaleString()}</h3>
            </div>
          </div>
          <div className="text-[10px] md:text-xs text-slate-400">Updated just now</div>
        </div>

        <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center flex-shrink-0">
              <ArrowUpRight size={24} />
            </div>
            <div>
              <p className="text-xs md:text-sm text-slate-500">Monthly Income</p>
              <h3 className="text-xl md:text-2xl font-bold text-slate-800">{symbol}{stats.monthlyIncome.toLocaleString()}</h3>
            </div>
          </div>
          <div className="text-[10px] md:text-xs text-blue-500 flex items-center gap-1">
             Monthly sources
          </div>
        </div>

        <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center flex-shrink-0">
              <ArrowDownRight size={24} />
            </div>
            <div>
              <p className="text-xs md:text-sm text-slate-500">Monthly Spending</p>
              <h3 className="text-xl md:text-2xl font-bold text-slate-800">{symbol}{stats.monthlyExpenses.toLocaleString()}</h3>
            </div>
          </div>
          <div className="text-[10px] md:text-xs text-slate-400">Across {stats.categoryData.length} categories</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Spending Bar Chart */}
        <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h4 className="text-base md:text-lg font-bold text-slate-800 mb-6">Recent Weekly Spending</h4>
          <div className="h-48 md:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.dailySpending}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  formatter={(value: number) => [`${symbol}${value.toLocaleString()}`, 'Amount']}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)'}}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {stats.dailySpending.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 6 ? '#10b981' : '#e2e8f0'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Pie Chart */}
        <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm">
          <h4 className="text-base md:text-lg font-bold text-slate-800 mb-6">Spending by Category</h4>
          <div className="h-48 md:h-64 flex items-center justify-center">
            {stats.categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={stats.categoryData}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {stats.categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [`${symbol}${value.toLocaleString()}`, 'Spent']}
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)'}}
                  />
                </RePieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-400 text-sm">No expenses logged this month</div>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 justify-center">
            {stats.categoryData.map((cat, i) => (
              <div key={cat.name} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}} />
                <span className="text-[10px] md:text-xs text-slate-500">{cat.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="bg-white p-5 md:p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-base md:text-lg font-bold text-slate-800">Recent Transactions</h4>
          <button 
            onClick={onViewAll}
            className="text-emerald-600 text-sm font-semibold hover:underline flex items-center gap-1"
          >
            View All <ChevronRight size={16} />
          </button>
        </div>
        <div className="space-y-4">
          {transactions.slice(0, 5).map(tx => (
            <div key={tx.id} className="flex items-center justify-between py-1">
              <div className="flex items-center gap-3 md:gap-4 overflow-hidden">
                <div className={`w-9 h-9 md:w-10 md:h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  tx.type === TransactionType.Income ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                }`}>
                  <CreditCard size={18} />
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold text-slate-700 truncate">{tx.description}</p>
                  <p className="text-[10px] md:text-xs text-slate-400">{tx.category} • {new Date(tx.date).toLocaleDateString()}</p>
                </div>
              </div>
              <div className={`text-sm md:text-base font-bold flex-shrink-0 ml-2 ${
                tx.type === TransactionType.Income ? 'text-emerald-600' : 'text-slate-700'
              }`}>
                {tx.type === TransactionType.Income ? '+' : '-'}{symbol}{tx.amount.toLocaleString()}
              </div>
            </div>
          ))}
          {transactions.length === 0 && (
            <div className="py-12 text-center text-slate-400 text-sm italic">
              No transactions yet. Tap "Quick Add" to start tracking!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
