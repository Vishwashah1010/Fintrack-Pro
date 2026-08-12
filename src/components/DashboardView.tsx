import React from 'react';
import {
  Account,
  Budget,
  SavingsGoal,
  Transaction,
  UserProfile,
  ViewTab,
} from '../types';
import { formatMoney } from '../lib/storage';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  AlertTriangle,
  ChevronRight,
  Plus,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DashboardViewProps {
  profile: UserProfile;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  onSelectTab: (tab: ViewTab) => void;
  onOpenAddTransaction: () => void;
  onDeleteTransaction: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  accounts,
  transactions,
  budgets,
  goals,
  onSelectTab,
  onOpenAddTransaction,
  onDeleteTransaction,
}) => {
  const symbol = profile.currencySymbol;

  // Total Net Worth = Assets (Checking, Savings, Investment, Cash) - Credit Card balances
  const netWorth = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  // Total Income & Expenses this month
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(1) : '0';

  // Over-budget alerts
  const overBudgets = budgets.filter((b) => b.spent > b.monthlyLimit);

  // Bar Chart Data (Monthly trend mockup)
  const monthlyTrendData = [
    { month: 'Apr', Income: 7200, Expenses: 4800 },
    { month: 'May', Income: 7800, Expenses: 5100 },
    { month: 'Jun', Income: 8100, Expenses: 4900 },
    { month: 'Jul', Income: 7900, Expenses: 5300 },
    { month: 'Aug', Income: totalIncome, Expenses: totalExpense },
  ];

  // Donut Chart Data by Category
  const categoryMap: { [cat: string]: number } = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amount;
    });

  const COLORS = ['#3b82f6', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6', '#10b981', '#f43f5e'];

  const pieData = Object.keys(categoryMap).map((cat, idx) => ({
    name: cat,
    value: categoryMap[cat],
    color: COLORS[idx % COLORS.length],
  }));

  return (
    <div className="space-y-6">
      {/* Top Banner Alert if Over Budget */}
      {overBudgets.length > 0 && (
        <div className="p-6 rounded-[2rem] bg-[#171717] border border-[#262626] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-white shadow-xl">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#262626] border border-[#3f3f46] flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-bold">
                Budget Limit Exceeded in {overBudgets.length} Category!
              </p>
              <p className="text-xs text-[#a1a1aa] mt-0.5">
                Over limit in: {overBudgets.map((b) => b.category).join(', ')}.
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectTab('budgets')}
            className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            Review Budgets
          </button>
        </div>
      )}

      {/* Financial Snapshot Cards - Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Worth */}
        <div className="bg-[#171717] border border-[#262626] rounded-[2rem] p-6 flex flex-col justify-between relative overflow-hidden group hover:border-[#3f3f46] transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa]">
              Total Net Worth
            </span>
            <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-white">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-2">
              {formatMoney(netWorth, symbol)}
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#262626] rounded-full border border-[#3f3f46] text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>+4.2% vs last month</span>
            </div>
          </div>
        </div>

        {/* Total Monthly Income */}
        <div className="bg-[#171717] border border-[#262626] rounded-[2rem] p-6 flex flex-col justify-between relative overflow-hidden group hover:border-[#3f3f46] transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa]">
              Monthly Income
            </span>
            <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-emerald-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-2">
              {formatMoney(totalIncome, symbol)}
            </div>
            <div className="text-xs text-[#a1a1aa]">
              Target: <span className="text-white font-medium">{formatMoney(profile.monthlyIncomeTarget, symbol)}</span>
            </div>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-[#171717] border border-[#262626] rounded-[2rem] p-6 flex flex-col justify-between relative overflow-hidden group hover:border-[#3f3f46] transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa]">
              Monthly Expenses
            </span>
            <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-rose-400">
              <TrendingDown className="h-5 w-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-2">
              {formatMoney(totalExpense, symbol)}
            </div>
            <div className="text-xs text-[#a1a1aa]">
              {transactions.filter((t) => t.type === 'expense').length} Recorded Expenses
            </div>
          </div>
        </div>

        {/* Net Savings & Rate */}
        <div className="bg-[#171717] border border-[#262626] rounded-[2rem] p-6 flex flex-col justify-between relative overflow-hidden group hover:border-[#3f3f46] transition-all">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa]">
              Savings Rate
            </span>
            <div className="w-10 h-10 bg-[#262626] rounded-xl flex items-center justify-center text-purple-400">
              <PiggyBank className="h-5 w-5" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-white mb-2">
              {savingsRate}%
            </div>
            <div className="text-xs font-semibold text-emerald-400">
              {formatMoney(netSavings, symbol)} saved
            </div>
          </div>
        </div>
      </div>

      {/* Main Charts Row - Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Income vs Expenses Bar Chart */}
        <div className="lg:col-span-2 bg-[#171717] border border-[#262626] rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#a1a1aa]">
                Income & Expense Trends
              </h3>
              <p className="text-sm font-semibold text-white mt-1">
                Monthly cashflow over time
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-wider">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-white"></span>
                <span className="text-white">Income</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3f3f46]"></span>
                <span className="text-[#a1a1aa]">Expenses</span>
              </div>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="month" stroke="#a1a1aa" fontSize={11} tickLine={false} />
                <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171717',
                    borderColor: '#262626',
                    borderRadius: '1rem',
                    color: '#ffffff',
                  }}
                  formatter={(value: any) => [`${symbol}${value}`, '']}
                />
                <Bar dataKey="Income" fill="#ffffff" radius={[6, 6, 0, 0]} barSize={20} />
                <Bar dataKey="Expenses" fill="#3f3f46" radius={[6, 6, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Donut Chart */}
        <div className="bg-[#171717] border border-[#262626] rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-[#a1a1aa] mb-1">
              Expense Distribution
            </h3>
            <p className="text-sm font-semibold text-white mb-4">
              Category allocation
            </p>

            <div className="h-48 w-full flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#171717',
                        borderColor: '#262626',
                        borderRadius: '1rem',
                        color: '#ffffff',
                      }}
                      formatter={(val: any) => [`${symbol}${val}`, 'Spent']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-[#a1a1aa]">No expenses recorded yet.</p>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-[#262626]">
            {pieData.slice(0, 4).map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  <span className="text-[#a1a1aa] truncate max-w-[120px]">{item.name}</span>
                </div>
                <span className="font-bold text-white">
                  {formatMoney(item.value, symbol)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Advice Callout & Recent Transactions - Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions Feed */}
        <div className="lg:col-span-2 bg-[#171717] border border-[#262626] rounded-[2rem] p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-[#a1a1aa]">
                Recent Transactions
              </h3>
              <p className="text-sm font-semibold text-white mt-0.5">
                Latest account activity
              </p>
            </div>
            <button
              onClick={() => onSelectTab('transactions')}
              className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-[#262626] text-white hover:bg-[#3f3f46] border border-[#3f3f46] flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>View All</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {transactions.slice(0, 5).map((tx) => (
              <div
                key={tx.id}
                className="p-4 rounded-2xl bg-[#262626]/50 border border-[#262626] flex items-center justify-between hover:border-[#3f3f46] transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      tx.type === 'income'
                        ? 'bg-white text-black'
                        : tx.type === 'transfer'
                        ? 'bg-[#262626] text-white border border-[#3f3f46]'
                        : 'bg-[#262626] text-[#a1a1aa]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : tx.type === 'transfer' ? '↔' : '-'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{tx.title}</p>
                    <div className="flex items-center gap-2 text-[11px] text-[#a1a1aa] mt-0.5">
                      <span className="px-2 py-0.5 rounded-full bg-[#262626] text-white font-semibold">
                        {tx.category}
                      </span>
                      <span>• {tx.date}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p
                    className={`text-sm font-bold ${
                      tx.type === 'income'
                        ? 'text-white'
                        : tx.type === 'transfer'
                        ? 'text-cyan-400'
                        : 'text-[#ededed]'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : tx.type === 'transfer' ? '' : '-'}
                    {formatMoney(tx.amount, symbol)}
                  </p>
                  <span className="text-[10px] text-[#a1a1aa] uppercase font-bold">{tx.accountName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FinTrack AI Co-pilot Widget */}
        <div className="bg-[#171717] border border-[#262626] rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-white">
                <Sparkles className="h-5 w-5 text-white" />
                <span className="text-xs font-bold uppercase tracking-widest text-[#a1a1aa]">
                  AI Financial Audit
                </span>
              </div>
              <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-full bg-white text-black">
                Active
              </span>
            </div>

            <p className="text-sm text-white leading-relaxed mb-6 font-medium">
              "Based on your recent transactions, dining out expenses represent{' '}
              <strong className="text-white underline">22% of total budget</strong>.
              Saving $150 on dining this month will put you on track for your Japan Summer Trip goal!"
            </p>

            <div className="p-4 rounded-2xl bg-[#262626] border border-[#3f3f46] mb-6 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#a1a1aa] font-bold uppercase tracking-wider">Health Index:</span>
                <span className="font-extrabold text-white">84 / 100 (Strong)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#171717] overflow-hidden">
                <div className="h-full bg-white rounded-full w-[84%]"></div>
              </div>
            </div>
          </div>

          <button
            onClick={() => onSelectTab('advisor')}
            className="w-full py-3.5 rounded-full font-bold text-xs uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Zap className="h-4 w-4" />
            <span>Full AI Financial Audit</span>
          </button>
        </div>
      </div>
    </div>
  );
};
