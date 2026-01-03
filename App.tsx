
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import SavingsGoals from './pages/SavingsGoals';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { Menu } from 'lucide-react';
import { db } from './lib/mockDb';
import { Transaction, Budget, User, Category, SavingsGoal } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [shouldOpenTransactionForm, setShouldOpenTransactionForm] = useState(false);
  
  const [user, setUser] = useState<User>(db.getUser());
  const [transactions, setTransactions] = useState<Transaction[]>(db.getTransactions());
  const [budgets, setBudgets] = useState<Budget[]>(db.getBudgets());
  const [goals, setGoals] = useState<SavingsGoal[]>(db.getGoals());

  const refreshData = () => {
    setUser(db.getUser());
    setTransactions(db.getTransactions());
    setBudgets(db.getBudgets());
    setGoals(db.getGoals());
  };

  const handleAddTransaction = (tx: Omit<Transaction, 'id'>) => {
    db.addTransaction(tx);
    refreshData();
  };

  const handleDeleteTransaction = (id: string) => {
    db.deleteTransaction(id);
    refreshData();
  };

  const handleUpdateBudget = (cat: Category, limit: number) => {
    db.updateBudget(cat, limit);
    refreshData();
  };

  const handleAddGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    db.addGoal(goal);
    refreshData();
  };

  const handleDeleteGoal = (id: string) => {
    db.deleteGoal(id);
    refreshData();
  };

  const handleUpdateGoalProgress = (id: string, amount: number) => {
    db.updateGoalProgress(id, amount);
    refreshData();
  };

  const handleUpdateUser = (userData: Partial<User>) => {
    db.updateUser(userData);
    refreshData();
  };

  const navigateToTransactions = (openForm = false) => {
    setActiveTab('transactions');
    setShouldOpenTransactionForm(openForm);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            user={user} 
            transactions={transactions} 
            onQuickAdd={() => navigateToTransactions(true)}
            onViewAll={() => navigateToTransactions(false)}
          />
        );
      case 'transactions':
        return (
          <Transactions 
            transactions={transactions} 
            onAdd={handleAddTransaction} 
            onDelete={handleDeleteTransaction} 
            currency={user.currency}
            initialShowForm={shouldOpenTransactionForm}
          />
        );
      case 'budgets':
        return (
          <Budgets 
            transactions={transactions} 
            budgets={budgets} 
            onUpdateBudget={handleUpdateBudget} 
            currency={user.currency}
          />
        );
      case 'savings':
        return (
          <SavingsGoals 
            goals={goals} 
            onAddGoal={handleAddGoal} 
            onDeleteGoal={handleDeleteGoal} 
            onUpdateProgress={handleUpdateGoalProgress}
            currency={user.currency}
          />
        );
      case 'analytics':
        return <Reports transactions={transactions} currency={user.currency} />;
      case 'settings':
        return <Settings user={user} onUpdateUser={handleUpdateUser} />;
      default:
        return <Dashboard user={user} transactions={transactions} onQuickAdd={() => {}} onViewAll={() => {}} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setShouldOpenTransactionForm(false);
        }} 
        isOpen={isSidebarOpen} 
        setIsOpen={setIsSidebarOpen} 
        userName={user.name}
        userEmail={user.email}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden flex items-center justify-between h-16 px-4 bg-white border-b border-slate-200 sticky top-0 z-30">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-500"
            >
              <Menu size={24} />
            </button>
            <span className="ml-2 font-bold text-slate-800">StudentStash</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-xs">
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-6xl mx-auto pb-20 md:pb-10">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
