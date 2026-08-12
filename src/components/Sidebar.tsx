import React from 'react';
import {
  LayoutDashboard,
  Receipt,
  PiggyBank,
  Sparkles,
  CreditCard,
  BarChart3,
  Settings,
  Bot,
} from 'lucide-react';
import { ViewTab } from '../types';

interface SidebarProps {
  currentTab: ViewTab;
  onSelectTab: (tab: ViewTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab }) => {
  const navItems = [
    {
      id: 'dashboard' as ViewTab,
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'transactions' as ViewTab,
      label: 'Transactions',
      icon: Receipt,
      badge: null,
    },
    {
      id: 'budgets' as ViewTab,
      label: 'Budgets & Goals',
      icon: PiggyBank,
      badge: null,
    },
    {
      id: 'advisor' as ViewTab,
      label: 'AI Financial Advisor',
      icon: Bot,
      badge: 'AI',
    },
    {
      id: 'accounts' as ViewTab,
      label: 'Accounts & Assets',
      icon: CreditCard,
      badge: null,
    },
    {
      id: 'analytics' as ViewTab,
      label: 'Reports & Analytics',
      icon: BarChart3,
      badge: null,
    },
    {
      id: 'settings' as ViewTab,
      label: 'Settings',
      icon: Settings,
      badge: null,
    },
  ];

  return (
    <aside className="w-full lg:w-64 bg-[#0a0a0a] border-r border-[#262626] flex flex-col shrink-0">
      {/* Navigation List */}
      <nav className="p-4 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-white text-black shadow-md'
                  : 'text-[#a1a1aa] hover:text-white hover:bg-[#171717]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? 'text-black' : 'text-[#a1a1aa]'
                  }`}
                />
                <span className="tracking-wide">{item.label}</span>
              </div>
              {item.badge && (
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                  isActive ? 'bg-black text-white' : 'bg-white text-black'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* AI Assistant Banner */}
      <div className="mt-auto p-5 m-3 rounded-[2rem] bg-[#171717] border border-[#262626] text-[#ededed]">
        <div className="flex items-center gap-2 mb-2 text-white">
          <Sparkles className="h-4 w-4 text-white" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa]">
            FinTrack AI Active
          </span>
        </div>
        <p className="text-xs text-[#a1a1aa] leading-relaxed mb-4">
          Instant spending audits, budget auto-categorization & AI financial co-pilot.
        </p>
        <button
          onClick={() => onSelectTab('advisor')}
          className="w-full text-center px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors shadow-sm cursor-pointer"
        >
          Ask FinTrack AI
        </button>
      </div>
    </aside>
  );
};
