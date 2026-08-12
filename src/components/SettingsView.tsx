import React, { useState } from 'react';
import { UserProfile } from '../types';
import { CURRENCIES } from '../data/mockData';
import {
  Settings,
  User,
  Globe,
  DollarSign,
  RotateCcw,
  CheckCircle2,
  Shield,
  Key,
} from 'lucide-react';

interface SettingsViewProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  onResetData: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  onUpdateProfile,
  onResetData,
}) => {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [currency, setCurrency] = useState(profile.currency);
  const [targetIncome, setTargetIncome] = useState(profile.monthlyIncomeTarget.toString());
  const [showSavedToast, setShowSavedToast] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const curr = CURRENCIES.find((c) => c.code === currency);

    onUpdateProfile({
      ...profile,
      name,
      email,
      currency,
      currencySymbol: curr ? curr.symbol : '$',
      monthlyIncomeTarget: parseFloat(targetIncome) || 8500,
    });

    setShowSavedToast(true);
    setTimeout(() => setShowSavedToast(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Top Banner */}
      <div className="p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Account & Application Preferences
          </h2>
          <p className="text-xs text-[#a1a1aa] mt-1">
            Configure currency units, profile details, and target benchmarks
          </p>
        </div>
      </div>

      {showSavedToast && (
        <div className="p-4 rounded-2xl bg-[#262626] border border-[#3f3f46] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>Profile preferences updated successfully!</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl space-y-6">
        <h3 className="font-bold text-white text-sm uppercase tracking-wider border-b border-[#262626] pb-4 flex items-center gap-2">
          <User className="h-4 w-4 text-[#a1a1aa]" />
          <span>Personal Information</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
            />
          </div>
        </div>

        <h3 className="font-bold text-white text-sm uppercase tracking-wider border-b border-[#262626] pb-4 pt-2 flex items-center gap-2">
          <Globe className="h-4 w-4 text-[#a1a1aa]" />
          <span>Regional & Currency Formatting</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
              Default Currency
            </label>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white cursor-pointer"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name} ({c.symbol})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#a1a1aa] mb-1.5">
              Target Monthly Income
            </label>
            <input
              type="number"
              value={targetIncome}
              onChange={(e) => setTargetIncome(e.target.value)}
              className="w-full px-4 py-3 bg-[#262626] border border-[#3f3f46] rounded-xl text-xs text-white"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#262626] flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors shadow-sm cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>

      {/* Reset Data Section */}
      <div className="p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl space-y-4">
        <h3 className="font-bold text-white text-sm uppercase tracking-wider flex items-center gap-2 text-rose-400">
          <RotateCcw className="h-4 w-4" />
          <span>Reset Application Data</span>
        </h3>
        <p className="text-xs text-[#a1a1aa] leading-relaxed">
          Need to start fresh or restore the default demo transaction dataset? Resetting will re-populate sample accounts, budgets, and transactions.
        </p>
        <button
          onClick={onResetData}
          className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#262626] border border-[#3f3f46] hover:bg-[#323238] text-white transition-colors cursor-pointer"
        >
          Reset to Sample Data
        </button>
      </div>
    </div>
  );
};
