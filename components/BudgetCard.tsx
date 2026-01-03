
import React from 'react';
import { Category, CURRENCY_SYMBOLS } from '../types';

interface BudgetCardProps {
  category: Category;
  spent: number;
  limit: number;
  currency: string;
}

const BudgetCard: React.FC<BudgetCardProps> = ({ category, spent, limit, currency }) => {
  const percentage = Math.min((spent / limit) * 100, 100);
  const isOver = spent > limit;
  const symbol = CURRENCY_SYMBOLS[currency] || '$';

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-sm font-medium text-slate-500">{category}</h3>
          <p className="text-lg font-bold text-slate-800">{symbol}{spent.toLocaleString()}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-400">Limit</p>
          <p className="text-sm font-semibold text-slate-600">{symbol}{limit.toLocaleString()}</p>
        </div>
      </div>
      
      <div className="w-full bg-slate-100 rounded-full h-2 mb-2 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-500 ${isOver ? 'bg-rose-500' : 'bg-emerald-500'}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="flex justify-between text-xs">
        <span className={isOver ? 'text-rose-500 font-medium' : 'text-slate-400'}>
          {isOver ? `${symbol}${(spent - limit).toLocaleString()} over budget` : `${percentage.toFixed(0)}% used`}
        </span>
        <span className="text-slate-400">{symbol}{(limit - spent > 0 ? limit - spent : 0).toLocaleString()} remaining</span>
      </div>
    </div>
  );
};

export default BudgetCard;
