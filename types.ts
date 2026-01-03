
export enum Category {
  Food = 'Food',
  Transport = 'Transport',
  Hostel = 'Hostel',
  Books = 'Books',
  Internet = 'Internet',
  Entertainment = 'Entertainment',
  Fees = 'Fees',
  Income = 'Income',
  Other = 'Other'
}

export enum TransactionType {
  Income = 'INCOME',
  Expense = 'EXPENSE'
}

export interface Transaction {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  type: TransactionType;
}

export interface Budget {
  category: Category;
  limit: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  currency: string;
  totalBalance: number;
}

export interface DashboardStats {
  monthlyIncome: number;
  monthlyExpenses: number;
  balance: number;
  categoryBreakdown: Record<Category, number>;
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  PKR: 'Rs.',
};

export const formatCurrency = (amount: number, currencyCode: string) => {
  const symbol = CURRENCY_SYMBOLS[currencyCode] || '$';
  return `${symbol}${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};
