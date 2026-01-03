
import React, { useMemo, useState } from 'react';
import { Transaction, Budget, Category, TransactionType, CURRENCY_SYMBOLS } from '../types';
import BudgetCard from '../components/BudgetCard';
import { AlertCircle, Edit2, Check, X, Plus } from 'lucide-react';

interface BudgetsProps {
  transactions: Transaction[];
  budgets: Budget[];
  onUpdateBudget: (cat: Category, limit: number) => void;
  currency: string;
}

const Budgets: React.FC<BudgetsProps> = ({ transactions, budgets, onUpdateBudget, currency }) => {
  const symbol = CURRENCY_SYMBOLS[currency] || '$';
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editValue, setEditValue] = useState('');

  const spendingByCategory = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyExpenses = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear && t.type === TransactionType.Expense;
    });

    const breakdown: Record<string, number> = {};
    Object.values(Category).forEach(cat => {
      breakdown[cat] = monthlyExpenses
        .filter(t => t.category === cat)
        .reduce((sum, t) => sum + t.amount, 0);
    });
    return breakdown;
  }, [transactions]);

  const totalBudget = budgets.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = Object.values(spendingByCategory).reduce((sum, s) => sum + s, 0);
  const overBudgetCount = budgets.filter(b => spendingByCategory[b.category] > b.limit).length;

  const handleStartEdit = (cat: Category, currentLimit: number) => {
    setEditingCategory(cat);
    setEditValue(currentLimit.toString());
  };

  const handleSaveEdit = () => {
    if (editingCategory && !isNaN(parseFloat(editValue))) {
      onUpdateBudget(editingCategory, parseFloat(editValue));
    }
    setEditingCategory(null);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800">Budget Planner</h2>
          <p className="text-sm text-slate-500">Stay on top of your monthly limits.</p>
        </div>
      </header>

      {/* Overview Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8 text-center sm:text-left">
          <div>
            <p className="text-slate-400 text-xs md:text-sm font-medium mb-1 uppercase tracking-wider">Total Monthly Budget</p>
            <h3 className="text-2xl md:text-3xl font-bold">{symbol}{totalBudget.toLocaleString()}</h3>
          </div>
          <div>
            <p className="text-slate-400 text-xs md:text-sm font-medium mb-1 uppercase tracking-wider">Total Spent</p>
            <h3 className="text-2xl md:text-3xl font-bold text-emerald-400">{symbol}{totalSpent.toLocaleString()}</h3>
          </div>
          <div className="sm:border-l sm:border-slate-800 sm:pl-8">
            <p className="text-slate-400 text-xs md:text-sm font-medium mb-1 uppercase tracking-wider">Status</p>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              {overBudgetCount > 0 ? (
                <span className="flex items-center gap-2 text-rose-400 font-bold text-sm md:text-base">
                  <AlertCircle size={18} />
                  {overBudgetCount} Over Budget
                </span>
              ) : (
                <span className="text-emerald-400 font-bold text-sm md:text-base">Safe & Balanced</span>
              )}
            </div>
          </div>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {budgets
          .filter(b => b.category !== Category.Income)
          .map(budget => (
            <div key={budget.category} className="group relative bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <BudgetCard 
                category={budget.category} 
                spent={spendingByCategory[budget.category] || 0} 
                limit={budget.limit} 
                currency={currency}
              />
              
              <div className="absolute top-4 right-4 flex items-center gap-2">
                {editingCategory === budget.category ? (
                  <div className="flex bg-white rounded-lg shadow-lg border border-slate-200 p-1 animate-in zoom-in-95 duration-200">
                    <input 
                      type="number"
                      className="w-16 px-2 py-1 text-xs font-bold text-slate-800 focus:outline-none"
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      autoFocus
                    />
                    <button onClick={handleSaveEdit} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded">
                      <Check size={14} />
                    </button>
                    <button onClick={() => setEditingCategory(null)} className="p-1 text-rose-600 hover:bg-rose-50 rounded">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => handleStartEdit(budget.category, budget.limit)}
                    className="p-1.5 bg-slate-50 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all md:opacity-0 group-hover:opacity-100"
                    title="Set Budget"
                  >
                    <Edit2 size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>

      {/* Helper info */}
      <div className="mt-8 p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-start gap-3">
        <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center text-emerald-600 flex-shrink-0">
          <AlertCircle size={18} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-emerald-800">Student Budgeting Pro-tip</h4>
          <p className="text-xs text-emerald-600 leading-relaxed mt-1">
            Try to keep your 'Fees' and 'Hostel' categories accurate as they are fixed costs. 
            Focus on optimizing 'Food' and 'Entertainment' for better monthly savings!
          </p>
        </div>
      </div>
    </div>
  );
};

export default Budgets;
