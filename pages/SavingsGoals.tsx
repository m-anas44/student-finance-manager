
import React, { useState } from 'react';
import { Target, Plus, Trash2, Calendar, TrendingUp } from 'lucide-react';
import { SavingsGoal, CURRENCY_SYMBOLS } from '../types';

interface SavingsGoalsProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onDeleteGoal: (id: string) => void;
  onUpdateProgress: (id: string, amount: number) => void;
  currency: string;
}

const SavingsGoals: React.FC<SavingsGoalsProps> = ({ goals, onAddGoal, onDeleteGoal, onUpdateProgress, currency }) => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    deadline: new Date().toISOString().split('T')[0]
  });

  const symbol = CURRENCY_SYMBOLS[currency] || '$';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(formData.targetAmount);
    if (isNaN(target)) return;

    onAddGoal({
      name: formData.name,
      targetAmount: target,
      currentAmount: 0,
      deadline: formData.deadline
    });
    setFormData({ name: '', targetAmount: '', deadline: new Date().toISOString().split('T')[0] });
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Savings Goals</h2>
          <p className="text-slate-500">Plan for the big things—graduation trip, new laptop, or emergency fund.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
        >
          <Plus size={18} />
          New Goal
        </button>
      </header>

      {showForm && (
        <div className="bg-white p-6 rounded-3xl border border-emerald-100 shadow-md animate-in fade-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Goal Name</label>
              <input 
                type="text" required placeholder="New Macbook, Summer Trip..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Target Amount ({symbol})</label>
              <input 
                type="number" step="0.01" required placeholder="0.00"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.targetAmount}
                onChange={e => setFormData({...formData, targetAmount: e.target.value})}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Deadline</label>
              <input 
                type="date" required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.deadline}
                onChange={e => setFormData({...formData, deadline: e.target.value})}
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3">
              <button 
                type="button" 
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-700"
              >
                Cancel
              </button>
              <button type="submit" className="bg-slate-800 text-white px-6 py-2 rounded-xl text-sm font-semibold hover:bg-slate-900 transition-colors">
                Save Goal
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map(goal => {
          const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
          const remaining = goal.targetAmount - goal.currentAmount;
          const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - new Date().getTime()) / (1000 * 3600 * 24));

          return (
            <div key={goal.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm relative group overflow-hidden">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center">
                  <Target size={20} />
                </div>
                <button 
                  onClick={() => onDeleteGoal(goal.id)}
                  className="p-1 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <h3 className="font-bold text-slate-800 mb-1">{goal.name}</h3>
              <div className="flex items-center gap-2 text-xs text-slate-400 mb-4">
                <Calendar size={12} />
                <span>{daysLeft > 0 ? `${daysLeft} days left` : 'Deadline passed'}</span>
              </div>

              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 font-medium">Progress</span>
                <span className="text-slate-800 font-bold">{progress.toFixed(0)}%</span>
              </div>

              <div className="w-full bg-slate-100 rounded-full h-2 mb-4 overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-700"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Saved</p>
                  <p className="text-sm font-bold text-slate-800">{symbol}{goal.currentAmount.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Target</p>
                  <p className="text-sm font-bold text-slate-800">{symbol}{goal.targetAmount.toLocaleString()}</p>
                </div>
              </div>

              <button 
                onClick={() => {
                  const amount = prompt(`Update saved amount (${symbol}):`, goal.currentAmount.toString());
                  if (amount !== null && !isNaN(parseFloat(amount))) {
                    onUpdateProgress(goal.id, parseFloat(amount));
                  }
                }}
                className="w-full flex items-center justify-center gap-2 py-2 bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-emerald-600 rounded-xl text-xs font-bold transition-colors"
              >
                <TrendingUp size={14} />
                Update Progress
              </button>
            </div>
          );
        })}
        {goals.length === 0 && (
          <div className="md:col-span-2 lg:col-span-3 py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100 text-slate-400">
            <Target size={48} className="mx-auto mb-4 opacity-10" />
            <p className="text-sm">No savings goals yet. Break your dreams into achievable targets!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavingsGoals;
