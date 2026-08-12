import React, { useState } from 'react';
import {
  Wallet,
  TrendingUp,
  Moon,
  Sun,
  User,
  LogOut,
  Sparkles,
  ChevronDown,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { UserProfile } from '../types';
import { CURRENCIES } from '../data/mockData';

interface NavbarProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onOpenAuth: () => void;
  onOpenAddTransaction: () => void;
  currentTab: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  onUpdateProfile,
  onOpenAuth,
  onOpenAddTransaction,
  currentTab,
}) => {
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const toggleTheme = () => {
    onUpdateProfile({
      ...profile,
      theme: profile.theme === 'dark' ? 'light' : 'dark',
    });
  };

  const handleSelectCurrency = (currCode: string) => {
    const selected = CURRENCIES.find((c) => c.code === currCode);
    if (selected) {
      onUpdateProfile({
        ...profile,
        currency: selected.code,
        currencySymbol: selected.symbol,
      });
    }
    setShowCurrencyDropdown(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#262626] bg-[#0a0a0a]/90 backdrop-blur-md px-4 lg:px-8 py-3.5 flex items-center justify-between text-[#ededed] transition-colors">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-white text-black flex items-center justify-center font-bold shadow-sm">
          <div className="w-5 h-5 bg-black rounded-sm transform rotate-45 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-xs"></div>
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight text-white">
              FINTRACK PRO
            </span>
            <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest bg-[#262626] text-white border border-[#3f3f46] rounded-full flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-white" /> PRO
            </span>
          </div>
          <p className="text-xs text-[#a1a1aa] hidden sm:block">
            Smart Personal Finance & AI Analytics
          </p>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Add Button */}
        <button
          onClick={onOpenAddTransaction}
          className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add Transaction</span>
        </button>

        {/* Currency Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold uppercase tracking-wider rounded-xl bg-[#262626] border border-[#3f3f46] hover:border-neutral-500 text-white transition-colors cursor-pointer"
          >
            <span className="font-bold text-white">
              {profile.currencySymbol}
            </span>
            <span className="text-[#a1a1aa]">{profile.currency}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#a1a1aa]" />
          </button>

          {showCurrencyDropdown && (
            <div className="absolute right-0 mt-2 w-48 rounded-[1.5rem] bg-[#171717] border border-[#262626] shadow-2xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-4 py-1.5 text-[10px] font-bold text-[#a1a1aa] border-b border-[#262626] uppercase tracking-widest">
                Select Currency
              </div>
              {CURRENCIES.map((c) => (
                <button
                  key={c.code}
                  onClick={() => handleSelectCurrency(c.code)}
                  className={`w-full px-4 py-2.5 text-left text-xs flex items-center justify-between hover:bg-[#262626] transition-colors ${
                    profile.currency === c.code
                      ? 'text-white font-bold bg-[#262626]'
                      : 'text-[#a1a1aa]'
                  }`}
                >
                  <span>{c.name}</span>
                  <span className="font-mono text-white">{c.symbol}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          title="Toggle Dark / Light Theme"
          className="p-2.5 rounded-xl bg-[#262626] border border-[#3f3f46] text-[#a1a1aa] hover:text-white hover:bg-[#323238] transition-colors cursor-pointer"
        >
          {profile.theme === 'dark' ? (
            <Sun className="h-4 w-4 text-white" />
          ) : (
            <Moon className="h-4 w-4 text-white" />
          )}
        </button>

        {/* User Account / Profile */}
        <div className="relative">
          {profile.isLoggedIn ? (
            <button
              onClick={() => setShowUserDropdown(!showUserDropdown)}
              className="flex items-center gap-2 p-1.5 pl-3 rounded-full bg-[#262626] border border-[#3f3f46] hover:border-neutral-500 transition-colors cursor-pointer"
            >
              <span className="text-xs font-bold text-white hidden md:inline">
                {profile.name}
              </span>
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-7 w-7 rounded-full object-cover border border-white/40"
              />
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <User className="h-3.5 w-3.5" />
              <span>Login</span>
            </button>
          )}

          {showUserDropdown && profile.isLoggedIn && (
            <div className="absolute right-0 mt-2 w-56 rounded-[1.5rem] bg-[#171717] border border-[#262626] shadow-2xl py-2 z-50">
              <div className="px-4 py-2.5 border-b border-[#262626]">
                <p className="text-xs font-bold text-white">
                  {profile.name}
                </p>
                <p className="text-[11px] text-[#a1a1aa] truncate">
                  {profile.email}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowUserDropdown(false);
                  onOpenAuth();
                }}
                className="w-full text-left px-4 py-2.5 text-xs text-rose-400 hover:bg-[#262626] flex items-center gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Switch Account / Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
