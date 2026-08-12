import React, { useState } from 'react';
import { Budget, SavingsGoal, UserProfile } from '../types';
import { formatMoney } from '../lib/storage';
import { CATEGORIES } from '../data/mockData';
import {
  PiggyBank,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';

interface BudgetsViewProps {
  profile: UserProfile;
  budgets: Budget[];
  goals: SavingsGoal[];
  onAddBudget: (bgt: Omit<Budget, 'id' | 'spent'>) => void;
  onSelectTab: (tab: any) => void;
}

export const BudgetsView: React.FC<BudgetsViewProps> = ({
  profile,
  budgets,
  goals,
  onAddBudget,
  onSelectTab,
}) => {
  const symbol = profile.currencySymbol;

  const [showAddModal, setShowAddModal] = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [limit, setLimit] = useState('');

  const handleCreateBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!limit) return;

    onAddBudget({
      category,
      monthlyLimit: parseFloat(limit),
      color: '#3b82f6',
    });

    setShowAddModal(false);
    setLimit('');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Budgets & Savings Goals
          </h2>
          <p className="text-xs text-[#a1a1aa] mt-1">
            Monitor category spending caps and track progress on financial milestones
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>New Budget Limit</span>
        </button>
      </div>

      {/* Category Budget Cards */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-widest text-[#a1a1aa] mb-4 flex items-center gap-2">
          <PiggyBank className="h-4 w-4 text-white" />
          <span>Monthly Category Caps</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {budgets.map((bgt) => {
            const percent = Math.min(100, Math.round((bgt.spent / bgt.monthlyLimit) * 100));
            const isExceeded = bgt.spent > bgt.monthlyLimit;
            const isWarning = !isExceeded && percent >= 80;

            return (
              <div
                key={bgt.id}
                className="p-6 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-lg relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-base text-white">
                      {bgt.category}
                    </span>
                    <span
                      className={`px-3 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                        isExceeded
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : isWarning
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-[#262626] text-white border border-[#3f3f46]'
                      }`}
                    >
                      {isExceeded ? 'Exceeded' : isWarning ? 'Warning 80%' : 'On Track'}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between mb-4 text-xs">
                    <span className="text-[#a1a1aa]">
                      Spent:{' '}
                      <strong className="text-white font-bold">
                        {formatMoney(bgt.spent, symbol)}
                      </strong>
                    </span>
                    <span className="text-[#a1a1aa]">
                      Cap:{' '}
                      <strong className="text-white font-bold">
                        {formatMoney(bgt.monthlyLimit, symbol)}
                      </strong>
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-[#262626] overflow-hidden mb-3">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isExceeded
                          ? 'bg-rose-500'
                          : isWarning
                          ? 'bg-amber-400'
                          : 'bg-white'
                      }`}
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#a1a1aa] font-bold uppercase tracking-wider pt-2 border-t border-[#262626]">
                  <span>{percent}% used</span>
                  <span>
                    {isExceeded
                      ? `${formatMoney(bgt.spent - bgt.monthlyLimit, symbol)} over`
                      : `${formatMoney(bgt.monthlyLimit - bgt.spent, symbol)} left`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Savings Goals Section */}
      <div className="pt-6 border-t border-[#262626]">
        <h3 className="text-sm font-bold uppercase tracking-widest text-[#a1a1aa] mb-4 flex items-center gap-2">
          <Target className="h-4 w-4 text-white" />
          <span>Active Savings Goals</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {goals.map((goal) => {
            const goalPercent = Math.min(
              100,
              Math.round((goal.currentAmount / goal.targetAmount) * 100)
            );

            return (
              <div
                key={goal.id}
                className="p-6 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-lg relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-base text-white">{goal.title}</h4>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white bg-[#262626] border border-[#3f3f46] px-2.5 py-1 rounded-full">
                      {goal.category}
                    </span>
                  </div>

                  <p className="text-xs text-[#a1a1aa] mb-4">
                    Target Date: {goal.targetDate}
                  </p>

                  <div className="flex items-baseline justify-between mb-3">
                    <span className="text-xs text-[#a1a1aa]">
                      Saved:{' '}
                      <strong className="text-white font-bold">
                        {formatMoney(goal.currentAmount, symbol)}
                      </strong>
                    </span>
                    <span className="text-xs text-[#a1a1aa]">
                      Goal: {formatMoney(goal.targetAmount, symbol)}
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-[#262626] overflow-hidden mb-2">
                    <div
                      className="h-full bg-white rounded-full"
                      style={{ width: `${goalPercent}%` }}
                    ></div>
                  </div>
                </div>

                <div className="text-right text-[10px] text-[#a1a1aa] font-bold uppercase tracking-widest pt-2 border-t border-[#262626]">
                  {goalPercent}% Completed
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* New Budget Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#171717] border border-[#262626] rounded-[2rem] p-6 sm:p-8 shadow-2xl">
            <h3 className="font-bold text-white text-lg mb-4">
              Set Monthly Budget Cap
            </h3>
            <form onSubmit={handleCreateBudget} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
                  Monthly Cap ({symbol})
                </label>
                <input
                  type="number"
                  required
                  placeholder="e.g. 500"
                  value={limit}
                  onChange={(e) => setLimit(e.target.value)}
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
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
