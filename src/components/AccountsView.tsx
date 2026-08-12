import React, { useState } from 'react';
import { Account, UserProfile } from '../types';
import { formatMoney } from '../lib/storage';
import {
  CreditCard,
  Building2,
  Plus,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';

interface AccountsViewProps {
  profile: UserProfile;
  accounts: Account[];
  onAddAccount: (acc: Omit<Account, 'id'>) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  profile,
  accounts,
  onAddAccount,
}) => {
  const symbol = profile.currencySymbol;

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<Account['type']>('Checking');
  const [balance, setBalance] = useState('');
  const [institution, setInstitution] = useState('Chase');

  const totalAssets = accounts
    .filter((a) => a.type !== 'Credit Card')
    .reduce((sum, a) => sum + a.balance, 0);

  const totalLiabilities = accounts
    .filter((a) => a.type === 'Credit Card')
    .reduce((sum, a) => sum + Math.abs(a.balance), 0);

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !balance) return;

    onAddAccount({
      name,
      type,
      balance: parseFloat(balance),
      accountNumberMask: `•••• ${Math.floor(1000 + Math.random() * 9000)}`,
      institution,
      color: type === 'Savings' ? '#10b981' : type === 'Investment' ? '#8b5cf6' : '#3b82f6',
    });

    setShowAddModal(false);
    setName('');
    setBalance('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Accounts & Assets Portfolio
          </h2>
          <p className="text-xs text-[#a1a1aa] mt-1">
            Track bank accounts, credit card balances, cash reserves, and investment portfolios
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add New Account</span>
        </button>
      </div>

      {/* Financial Summary Row - Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-6 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-lg flex flex-col justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa] mb-2">
            Total Assets (Checking, Savings, Stocks)
          </p>
          <p className="text-3xl font-bold text-white">
            {formatMoney(totalAssets, symbol)}
          </p>
        </div>

        <div className="p-6 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-lg flex flex-col justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa] mb-2">
            Total Liabilities (Credit Cards)
          </p>
          <p className="text-3xl font-bold text-rose-400">
            {formatMoney(totalLiabilities, symbol)}
          </p>
        </div>

        <div className="p-6 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-lg flex flex-col justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa] mb-2">
            Net Liquidity
          </p>
          <p className="text-3xl font-bold text-white">
            {formatMoney(totalAssets - totalLiabilities, symbol)}
          </p>
        </div>
      </div>

      {/* Account Cards Grid - Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accounts.map((acc) => (
          <div
            key={acc.id}
            className="p-6 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl relative overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-black"
                    style={{ backgroundColor: acc.color }}
                  >
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white">
                      {acc.name}
                    </h3>
                    <p className="text-xs text-[#a1a1aa]">{acc.institution}</p>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full bg-[#262626] border border-[#3f3f46] text-[10px] font-bold uppercase tracking-widest text-white">
                  {acc.type}
                </span>
              </div>

              <div className="pt-4 border-t border-[#262626] flex items-baseline justify-between">
                <span className="text-xs text-[#a1a1aa] font-mono">
                  {acc.accountNumberMask}
                </span>
                <span
                  className={`text-xl font-bold ${
                    acc.type === 'Credit Card' ? 'text-rose-400' : 'text-white'
                  }`}
                >
                  {formatMoney(acc.balance, symbol)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Account Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#171717] border border-[#262626] rounded-[2rem] p-6 sm:p-8 shadow-2xl">
            <h3 className="font-bold text-white text-lg mb-4">
              Add Financial Account
            </h3>
            <form onSubmit={handleCreateAccount} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
                  Account Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fidelity Brokerage, Citi Credit Card"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
                    Account Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
                  >
                    <option value="Checking">Checking</option>
                    <option value="Savings">Savings</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Investment">Investment</option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
                    Balance ({symbol})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
                  Financial Institution
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chase, Vanguard, Robinhood"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#262626]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#262626] border border-[#3f3f46] text-white hover:bg-[#323238]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200"
                >
                  Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
