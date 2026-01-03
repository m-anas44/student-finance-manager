
import { Transaction, Budget, SavingsGoal, User, Category, TransactionType } from '../types';

const STORAGE_KEYS = {
  USER: 'ss_user',
  TRANSACTIONS: 'ss_transactions',
  BUDGETS: 'ss_budgets',
  GOALS: 'ss_goals'
};

const DEFAULT_USER: User = {
  id: '1',
  name: 'Alex Student',
  email: 'alex@university.edu',
  currency: 'USD',
  totalBalance: 0
};

const DEFAULT_BUDGETS: Budget[] = Object.values(Category).map(cat => ({
  category: cat,
  limit: 200
}));

export const db = {
  getUser: (): User => {
    const data = localStorage.getItem(STORAGE_KEYS.USER);
    return data ? JSON.parse(data) : DEFAULT_USER;
  },

  updateUser: (user: Partial<User>) => {
    const current = db.getUser();
    const updated = { ...current, ...user };
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updated));
    return updated;
  },

  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  addTransaction: (tx: Omit<Transaction, 'id'>) => {
    const txs = db.getTransactions();
    const newTx = { ...tx, id: Math.random().toString(36).substr(2, 9) };
    txs.unshift(newTx);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txs));
    
    // Update balance
    const user = db.getUser();
    if (tx.type === TransactionType.Income) {
      user.totalBalance += tx.amount;
    } else {
      user.totalBalance -= tx.amount;
    }
    db.updateUser(user);
    return newTx;
  },

  deleteTransaction: (id: string) => {
    const txs = db.getTransactions();
    const tx = txs.find(t => t.id === id);
    if (!tx) return;

    const filtered = txs.filter(t => t.id !== id);
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(filtered));

    const user = db.getUser();
    if (tx.type === TransactionType.Income) {
      user.totalBalance -= tx.amount;
    } else {
      user.totalBalance += tx.amount;
    }
    db.updateUser(user);
  },

  getBudgets: (): Budget[] => {
    const data = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    return data ? JSON.parse(data) : DEFAULT_BUDGETS;
  },

  updateBudget: (category: Category, limit: number) => {
    const budgets = db.getBudgets();
    const idx = budgets.findIndex(b => b.category === category);
    if (idx !== -1) {
      budgets[idx].limit = limit;
    } else {
      budgets.push({ category, limit });
    }
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
  },

  getGoals: (): SavingsGoal[] => {
    const data = localStorage.getItem(STORAGE_KEYS.GOALS);
    return data ? JSON.parse(data) : [];
  },

  addGoal: (goal: Omit<SavingsGoal, 'id'>) => {
    const goals = db.getGoals();
    const newGoal = { ...goal, id: Math.random().toString(36).substr(2, 9) };
    goals.unshift(newGoal);
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    return newGoal;
  },

  deleteGoal: (id: string) => {
    const goals = db.getGoals();
    const filtered = goals.filter(g => g.id !== id);
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(filtered));
  },

  updateGoalProgress: (id: string, amount: number) => {
    const goals = db.getGoals();
    const idx = goals.findIndex(g => g.id === id);
    if (idx !== -1) {
      goals[idx].currentAmount = amount;
      localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    }
  }
};
