
// @google/genai guidelines followed: Component logic updated to support dynamic form visibility.
import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, Filter, ReceiptText, X } from 'lucide-react';
import { Transaction, Category, TransactionType, CURRENCY_SYMBOLS } from '../types';

interface TransactionsProps {
  transactions: Transaction[];
  onAdd: (tx: Omit<Transaction, 'id'>) => void;
  onDelete: (id: string) => void;
  currency: string;
  // Added optional prop to fix type error in App.tsx
  initialShowForm?: boolean;
}

const Transactions: React.FC<TransactionsProps> = ({ 
  transactions, 
  onAdd, 
  onDelete, 
  currency, 
  initialShowForm = false 
}) => {
  const [showForm, setShowForm] = useState(initialShowForm);
  const [filter, setFilter] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    category: Category.Food,
    description: '',
    date: new Date().toISOString().split('T')[0],
    type: TransactionType.Expense
  });

  const symbol = CURRENCY_SYMBOLS[currency] || '$';

  // Open form if the initialShowForm prop changes
  useEffect(() => {
    if (initialShowForm) setShowForm(true);
  }, [initialShowForm]);

  // When type changes to Income, ensure category is set to Income
  useEffect(() => {
    if (formData.type === TransactionType.Income) {
      setFormData(prev => ({ ...prev, category: Category.Income }));
    } else if (formData.category === Category.Income) {
      // If switching back to expense from income, reset category to something else
      setFormData(prev => ({ ...prev, category: Category.Food }));
    }
  }, [formData.type]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formData.amount);
    if (isNaN(amount) || amount <= 0) return;

    onAdd({
      amount: amount,
      category: formData.type === TransactionType.Income ? Category.Income : formData.category,
      description: formData.description || (formData.type === TransactionType.Income ? 'Income Source' : formData.category),
      date: formData.date,
      type: formData.type
    });
    setFormData({
      amount: '',
      category: Category.Food,
      description: '',
      date: new Date().toISOString().split('T')[0],
      type: TransactionType.Expense
    });
    setShowForm(false);
  };

  const filteredTransactions = transactions.filter(t => 
    t.description.toLowerCase().includes(filter.toLowerCase()) ||
    t.category.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-800">Transactions</h2>
          <p className="text-sm text-slate-500">Track every penny on campus.</p>
        </div>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? 'Close Form' : 'Add Transaction'}
        </button>
      </header>

      {showForm && (
        <div className="bg-white p-5 md:p-6 rounded-3xl border border-emerald-100 shadow-md animate-in fade-in slide-in-from-top-4 duration-300">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Type</label>
              <select 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value as TransactionType})}
              >
                <option value={TransactionType.Expense}>Expense</option>
                <option value={TransactionType.Income}>Income</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Amount ({symbol})</label>
              <input 
                type="number" step="0.01" required placeholder="0.00"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.amount}
                onChange={e => setFormData({...formData, amount: e.target.value})}
              />
            </div>
            <div className={`space-y-1 ${formData.type === TransactionType.Income ? 'opacity-50 pointer-events-none' : ''}`}>
              <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
              <select 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.category}
                onChange={e => setFormData({...formData, category: e.target.value as Category})}
                disabled={formData.type === TransactionType.Income}
              >
                {Object.values(Category)
                  .filter(cat => cat !== Category.Income)
                  .map(cat => <option key={cat} value={cat}>{cat}</option>)}
                {formData.type === TransactionType.Income && <option value={Category.Income}>Income</option>}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Date</label>
              <input 
                type="date" required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.date}
                onChange={e => setFormData({...formData, date: e.target.value})}
              />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full bg-slate-800 text-white py-2 rounded-xl text-sm font-semibold hover:bg-slate-900 transition-colors shadow-lg">
                Save
              </button>
            </div>
            <div className="sm:col-span-2 lg:col-span-5 space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Description (Optional)</label>
              <input 
                type="text" placeholder={formData.type === TransactionType.Income ? "Monthly Allowance, Freelance Pay..." : "Lunch at cafeteria, Book for CS101..."}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-50 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search transactions..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={filter}
              onChange={e => setFilter(e.target.value)}
            />
          </div>
          <button className="hidden sm:flex p-2 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
            <Filter size={20} />
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left min-w-[600px]">
            <thead className="bg-slate-50 text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTransactions.map(tx => (
                <tr key={tx.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-xs md:text-sm text-slate-500">{new Date(tx.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-xs md:text-sm font-medium text-slate-700">{tx.description}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[9px] md:text-[10px] font-bold uppercase ${
                      tx.category === Category.Income 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'bg-slate-100 text-slate-500'
                    }`}>
                      {tx.category}
                    </span>
                  </td>
                  <td className={`px-6 py-4 text-xs md:text-sm font-bold ${
                    tx.type === TransactionType.Income ? 'text-emerald-600' : 'text-slate-700'
                  }`}>
                    {tx.type === TransactionType.Income ? '+' : '-'}{symbol}{tx.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => onDelete(tx.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredTransactions.length === 0 && (
            <div className="py-20 text-center text-slate-400">
              <ReceiptText size={48} className="mx-auto mb-4 opacity-20" />
              <p className="text-sm">No transactions found matching your search.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Transactions;
