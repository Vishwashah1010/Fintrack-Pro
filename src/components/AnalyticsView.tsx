import React, { useState } from 'react';
import { Transaction, UserProfile } from '../types';
import { formatMoney } from '../lib/storage';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  PieChart as PieIcon,
  Printer,
  Calendar,
  Layers,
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
  LineChart,
  Line,
} from 'recharts';

interface AnalyticsViewProps {
  profile: UserProfile;
  transactions: Transaction[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  profile,
  transactions,
}) => {
  const symbol = profile.currencySymbol;

  const [timeRange, setTimeRange] = useState<'3M' | '6M' | '1Y'>('6M');

  // Multi-month trend mock data
  const trendData = [
    { period: 'Mar 2026', Income: 6500, Expenses: 4100, Savings: 2400 },
    { period: 'Apr 2026', Income: 7200, Expenses: 4800, Savings: 2400 },
    { period: 'May 2026', Income: 7800, Expenses: 5100, Savings: 2700 },
    { period: 'Jun 2026', Income: 8100, Expenses: 4900, Savings: 3200 },
    { period: 'Jul 2026', Income: 7900, Expenses: 5300, Savings: 2600 },
    { period: 'Aug 2026', Income: 8050, Expenses: 5240, Savings: 2810 },
  ];

  // Category breakdown data
  const catTotals: { [cat: string]: number } = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
    });

  const COLORS = ['#3b82f6', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6', '#10b981', '#f43f5e'];

  const categoryBarData = Object.keys(catTotals).map((cat, idx) => ({
    category: cat,
    Amount: catTotals[cat],
    color: COLORS[idx % COLORS.length],
  }));

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Financial Reports & Analytics
          </h2>
          <p className="text-xs text-[#a1a1aa] mt-1">
            Historical cashflow trends, spending analysis, and exportable statements
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-[#262626] rounded-full border border-[#3f3f46] text-xs">
            {(['3M', '6M', '1Y'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1.5 rounded-full font-bold uppercase text-[10px] tracking-wider transition-colors cursor-pointer ${
                  timeRange === range
                    ? 'bg-white text-black'
                    : 'text-[#a1a1aa] hover:text-white'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          <button
            onClick={handlePrintReport}
            className="px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#262626] border border-[#3f3f46] hover:bg-[#323238] text-white transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-[#a1a1aa]" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Cashflow & Savings Line Chart */}
      <div className="p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl">
        <h3 className="text-base font-bold text-white mb-1">
          Historical Cashflow Trajectory
        </h3>
        <p className="text-xs text-[#a1a1aa] mb-6">
          Comparing total income vs total expenses and net savings
        </p>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="period" stroke="#a1a1aa" fontSize={11} tickLine={false} />
              <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#171717',
                  borderColor: '#262626',
                  borderRadius: '1rem',
                  color: '#ffffff',
                }}
                formatter={(val: any) => [`${symbol}${val}`, '']}
              />
              <Line type="monotone" dataKey="Income" stroke="#ffffff" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Expenses" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="Savings" stroke="#a1a1aa" strokeWidth={2} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Expense Bar Chart */}
      <div className="p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl">
        <h3 className="text-base font-bold text-white mb-1">
          Category Spending Breakdown
        </h3>
        <p className="text-xs text-[#a1a1aa] mb-6">
          Total expenditure grouped by category
        </p>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryBarData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="category" stroke="#a1a1aa" fontSize={11} tickLine={false} />
              <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#171717',
                  borderColor: '#262626',
                  borderRadius: '1rem',
                  color: '#ffffff',
                }}
                formatter={(val: any) => [`${symbol}${val}`, 'Spent']}
              />
              <Bar dataKey="Amount" fill="#ffffff" radius={[6, 6, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
