export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  accountId: string;
  accountName?: string;
  notes?: string;
  isRecurring?: boolean;
  status: 'completed' | 'pending';
}

export interface Budget {
  id: string;
  category: string;
  monthlyLimit: number;
  spent: number;
  color: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'Checking' | 'Savings' | 'Credit Card' | 'Investment' | 'Cash';
  balance: number;
  accountNumberMask: string;
  institution: string;
  color: string;
}

export interface SavingsGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  color: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  currency: string; // e.g. "USD", "EUR", "GBP", "INR", "JPY"
  currencySymbol: string; // "$", "€", "£", "₹", "¥"
  monthlyIncomeTarget: number;
  theme: 'dark' | 'light';
  isLoggedIn: boolean;
  avatarUrl?: string;
}

export interface AIHealthScore {
  score: number;
  rating: string;
  summary: string;
  strengths: string[];
  improvements: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export type ViewTab = 'dashboard' | 'transactions' | 'budgets' | 'advisor' | 'accounts' | 'analytics' | 'settings';
