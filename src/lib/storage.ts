import { Account, Budget, SavingsGoal, Transaction, UserProfile } from '../types';
import { initialAccounts, initialBudgets, initialProfile, initialSavingsGoals, initialTransactions } from '../data/mockData';

const STORAGE_KEYS = {
  PROFILE: 'fintrack_profile_v1',
  TRANSACTIONS: 'fintrack_transactions_v1',
  BUDGETS: 'fintrack_budgets_v1',
  ACCOUNTS: 'fintrack_accounts_v1',
  GOALS: 'fintrack_goals_v1',
};

// Listeners for store updates
type StoreListener = () => void;
const listeners: Set<StoreListener> = new Set();

export const subscribeToStore = (listener: StoreListener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyStoreChange = () => {
  listeners.forEach((l) => l());
};

// Profile
export const getStoredProfile = (): UserProfile => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return initialProfile;
    return JSON.parse(raw);
  } catch (e) {
    return initialProfile;
  }
};

export const saveStoredProfile = (profile: UserProfile): void => {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  notifyStoreChange();
};

// Transactions
export const getStoredTransactions = (): Transaction[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (!raw) return initialTransactions;
    return JSON.parse(raw);
  } catch (e) {
    return initialTransactions;
  }
};

export const saveStoredTransactions = (transactions: Transaction[]): void => {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  notifyStoreChange();
};

export const addTransaction = (tx: Omit<Transaction, 'id'>): Transaction => {
  const current = getStoredTransactions();
  const newTx: Transaction = {
    ...tx,
    id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
  };
  const updated = [newTx, ...current];
  saveStoredTransactions(updated);

  // Update account balance if matching account exists
  if (tx.accountId) {
    const accounts = getStoredAccounts();
    const updatedAccounts = accounts.map((acc) => {
      if (acc.id === tx.accountId) {
        let delta = tx.amount;
        if (tx.type === 'expense') delta = -tx.amount;
        if (acc.type === 'Credit Card') {
          // Credit card balance increases with expenses (negative direction)
          delta = tx.type === 'expense' ? -tx.amount : tx.amount;
        }
        return { ...acc, balance: acc.balance + delta };
      }
      return acc;
    });
    saveStoredAccounts(updatedAccounts);
  }

  // Update budget spent if expense
  if (tx.type === 'expense') {
    const budgets = getStoredBudgets();
    const updatedBudgets = budgets.map((bgt) => {
      if (bgt.category.toLowerCase() === tx.category.toLowerCase()) {
        return { ...bgt, spent: bgt.spent + tx.amount };
      }
      return bgt;
    });
    saveStoredBudgets(updatedBudgets);
  }

  return newTx;
};

export const deleteTransaction = (id: string): void => {
  const current = getStoredTransactions();
  const target = current.find((t) => t.id === id);
  if (target && target.type === 'expense') {
    // Revert budget spent
    const budgets = getStoredBudgets();
    const updatedBudgets = budgets.map((bgt) => {
      if (bgt.category.toLowerCase() === target.category.toLowerCase()) {
        return { ...bgt, spent: Math.max(0, bgt.spent - target.amount) };
      }
      return bgt;
    });
    saveStoredBudgets(updatedBudgets);
  }
  const updated = current.filter((t) => t.id !== id);
  saveStoredTransactions(updated);
};

// Budgets
export const getStoredBudgets = (): Budget[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    if (!raw) return initialBudgets;
    return JSON.parse(raw);
  } catch (e) {
    return initialBudgets;
  }
};

export const saveStoredBudgets = (budgets: Budget[]): void => {
  localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
  notifyStoreChange();
};

export const addBudget = (budget: Omit<Budget, 'id' | 'spent'>): Budget => {
  const current = getStoredBudgets();
  const newBudget: Budget = {
    ...budget,
    id: `bgt_${Date.now()}`,
    spent: 0,
  };
  saveStoredBudgets([...current, newBudget]);
  return newBudget;
};

// Accounts
export const getStoredAccounts = (): Account[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    if (!raw) return initialAccounts;
    return JSON.parse(raw);
  } catch (e) {
    return initialAccounts;
  }
};

export const saveStoredAccounts = (accounts: Account[]): void => {
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  notifyStoreChange();
};

export const addAccount = (acc: Omit<Account, 'id'>): Account => {
  const current = getStoredAccounts();
  const newAcc: Account = {
    ...acc,
    id: `acc_${Date.now()}`,
  };
  saveStoredAccounts([...current, newAcc]);
  return newAcc;
};

// Goals
export const getStoredGoals = (): SavingsGoal[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.GOALS);
    if (!raw) return initialSavingsGoals;
    return JSON.parse(raw);
  } catch (e) {
    return initialSavingsGoals;
  }
};

export const saveStoredGoals = (goals: SavingsGoal[]): void => {
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  notifyStoreChange();
};

export const resetToSampleData = (): void => {
  localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(initialProfile));
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(initialTransactions));
  localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(initialBudgets));
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(initialAccounts));
  localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(initialSavingsGoals));
  notifyStoreChange();
};

// Helper for formatting currency
export const formatMoney = (amount: number, symbol = '$'): string => {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const formatted = absAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return isNegative ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
};
