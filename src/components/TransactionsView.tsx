import React, { useState } from 'react';
import { Transaction, UserProfile } from '../types';
import { formatMoney } from '../lib/storage';
import { CATEGORIES } from '../data/mockData';
import {
  Search,
  Filter,
  Plus,
  Download,
  Upload,
  Trash2,
  Calendar,
  Tag,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
} from 'lucide-react';

interface TransactionsViewProps {
  profile: UserProfile;
  transactions: Transaction[];
  onAddTransactionClick: () => void;
  onDeleteTransaction: (id: string) => void;
  onImportCsv: (imported: Transaction[]) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  profile,
  transactions,
  onAddTransactionClick,
  onDeleteTransaction,
  onImportCsv,
}) => {
  const symbol = profile.currencySymbol;

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  // Filter logic
  const filtered = transactions.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.notes && t.notes.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All' || t.category === selectedCategory;

    const matchesType =
      selectedType === 'All' || t.type.toLowerCase() === selectedType.toLowerCase();

    return matchesSearch && matchesCategory && matchesType;
  });

  // CSV Export
  const handleExportCsv = () => {
    const headers = ['ID', 'Title', 'Amount', 'Type', 'Category', 'Date', 'Account', 'Notes'];
    const rows = filtered.map((t) => [
      t.id,
      `"${t.title.replace(/"/g, '""')}"`,
      t.amount,
      t.type,
      t.category,
      t.date,
      `"${(t.accountName || '').replace(/"/g, '""')}"`,
      `"${(t.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `fintrack_transactions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Transaction Ledger
          </h2>
          <p className="text-xs text-[#a1a1aa] mt-1">
            Manage, filter, and track all income and expenses
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#262626] border border-[#3f3f46] hover:bg-[#323238] text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[#a1a1aa]" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={onAddTransactionClick}
            className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-5 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-lg">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#a1a1aa]" />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white placeholder-[#a1a1aa] focus:outline-none focus:border-white"
          />
        </div>

        {/* Category Filter */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-4 py-2.5 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white focus:outline-none focus:border-white cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Type Filter */}
        <div>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-4 py-2.5 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white focus:outline-none focus:border-white cursor-pointer"
          >
            <option value="All">All Types (Income / Expense / Transfer)</option>
            <option value="income">Income Only</option>
            <option value="expense">Expense Only</option>
            <option value="transfer">Transfer Only</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#262626] border-b border-[#3f3f46] text-[#a1a1aa] uppercase tracking-widest text-[10px] font-bold">
              <tr>
                <th className="px-6 py-4">Transaction</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Account</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4 text-right">Amount</th>
                <th className="px-6 py-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#262626]">
              {filtered.length > 0 ? (
                filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    className="hover:bg-[#262626]/50 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold ${
                            tx.type === 'income'
                              ? 'bg-white text-black'
                              : tx.type === 'transfer'
                              ? 'bg-[#262626] text-white border border-[#3f3f46]'
                              : 'bg-[#262626] text-[#a1a1aa]'
                          }`}
                        >
                          {tx.type === 'income' ? (
                            <ArrowUpRight className="h-4 w-4" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-white">{tx.title}</p>
                          {tx.notes && (
                            <p className="text-[11px] text-[#a1a1aa] font-normal">
                              {tx.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full bg-[#262626] border border-[#3f3f46] text-white font-bold text-[10px] uppercase tracking-wider">
                        {tx.category}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-[#a1a1aa] font-medium">
                      {tx.accountName || 'Primary Checking'}
                    </td>

                    <td className="px-6 py-4 text-[#a1a1aa]">{tx.date}</td>

                    <td className="px-6 py-4 text-right font-bold text-sm">
                      <span
                        className={
                          tx.type === 'income'
                            ? 'text-white font-black'
                            : tx.type === 'transfer'
                            ? 'text-cyan-400'
                            : 'text-[#ededed]'
                        }
                      >
                        {tx.type === 'income' ? '+' : tx.type === 'transfer' ? '' : '-'}
                        {formatMoney(tx.amount, symbol)}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => onDeleteTransaction(tx.id)}
                        className="p-2 rounded-xl text-[#a1a1aa] hover:text-rose-400 hover:bg-[#262626] transition-colors cursor-pointer"
                        title="Delete Transaction"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-[#a1a1aa] text-xs font-bold uppercase tracking-wider"
                  >
                    No transactions match your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
