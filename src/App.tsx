import React, { useState, useEffect } from 'react';
import {
  Account,
  Budget,
  SavingsGoal,
  Transaction,
  UserProfile,
  ViewTab,
} from './types';
import {
  getStoredAccounts,
  getStoredBudgets,
  getStoredGoals,
  getStoredProfile,
  getStoredTransactions,
  saveStoredProfile,
  addTransaction,
  deleteTransaction,
  addBudget,
  addAccount,
  resetToSampleData,
  subscribeToStore,
} from './lib/storage';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AuthModal } from './components/AuthModal';
import { TransactionModal } from './components/TransactionModal';

import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { BudgetsView } from './components/BudgetsView';
import { AiAdvisorView } from './components/AiAdvisorView';
import { AccountsView } from './components/AccountsView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(getStoredProfile());
  const [accounts, setAccounts] = useState<Account[]>(getStoredAccounts());
  const [transactions, setTransactions] = useState<Transaction[]>(getStoredTransactions());
  const [budgets, setBudgets] = useState<Budget[]>(getStoredBudgets());
  const [goals, setGoals] = useState<SavingsGoal[]>(getStoredGoals());

  const [currentTab, setCurrentTab] = useState<ViewTab>('dashboard');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);

  // Subscribe to storage changes
  useEffect(() => {
    const updateStore = () => {
      setProfile(getStoredProfile());
      setAccounts(getStoredAccounts());
      setTransactions(getStoredTransactions());
      setBudgets(getStoredBudgets());
      setGoals(getStoredGoals());
    };

    const unsubscribe = subscribeToStore(updateStore);
    return () => unsubscribe();
  }, []);

  const handleUpdateProfile = (updated: UserProfile) => {
    saveStoredProfile(updated);
  };

  const handleAddTransaction = (tx: Omit<Transaction, 'id'>) => {
    addTransaction(tx);
  };

  const handleDeleteTransaction = (id: string) => {
    deleteTransaction(id);
  };

  const handleAddBudget = (bgt: Omit<Budget, 'id' | 'spent'>) => {
    addBudget(bgt);
  };

  const handleAddAccount = (acc: Omit<Account, 'id'>) => {
    addAccount(acc);
  };

  const handleReset = () => {
    resetToSampleData();
  };

  return (
    <div className="min-h-screen font-sans bg-[#0a0a0a] text-[#ededed] flex flex-col selection:bg-white selection:text-black">
      {/* Navbar */}
      <Navbar
        profile={profile}
        onUpdateProfile={handleUpdateProfile}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenAddTransaction={() => setIsAddTxOpen(true)}
        currentTab={currentTab}
      />

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <Sidebar currentTab={currentTab} onSelectTab={setCurrentTab} />

        {/* Main Content Area */}
        <main className="flex-1 p-4 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {currentTab === 'dashboard' && (
            <DashboardView
              profile={profile}
              accounts={accounts}
              transactions={transactions}
              budgets={budgets}
              goals={goals}
              onSelectTab={setCurrentTab}
              onOpenAddTransaction={() => setIsAddTxOpen(true)}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {currentTab === 'transactions' && (
            <TransactionsView
              profile={profile}
              transactions={transactions}
              onAddTransactionClick={() => setIsAddTxOpen(true)}
              onDeleteTransaction={handleDeleteTransaction}
              onImportCsv={() => {}}
            />
          )}

          {currentTab === 'budgets' && (
            <BudgetsView
              profile={profile}
              budgets={budgets}
              goals={goals}
              onAddBudget={handleAddBudget}
              onSelectTab={setCurrentTab}
            />
          )}

          {currentTab === 'advisor' && (
            <AiAdvisorView
              profile={profile}
              accounts={accounts}
              transactions={transactions}
              budgets={budgets}
            />
          )}

          {currentTab === 'accounts' && (
            <AccountsView
              profile={profile}
              accounts={accounts}
              onAddAccount={handleAddAccount}
            />
          )}

          {currentTab === 'analytics' && (
            <AnalyticsView profile={profile} transactions={transactions} />
          )}

          {currentTab === 'settings' && (
            <SettingsView
              profile={profile}
              onUpdateProfile={handleUpdateProfile}
              onResetData={handleReset}
            />
          )}
        </main>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentProfile={profile}
        onLoginSuccess={handleUpdateProfile}
      />

      {/* Add Transaction Modal */}
      <TransactionModal
        isOpen={isAddTxOpen}
        onClose={() => setIsAddTxOpen(false)}
        accounts={accounts}
        onAddTransaction={handleAddTransaction}
      />
    </div>
  );
}
