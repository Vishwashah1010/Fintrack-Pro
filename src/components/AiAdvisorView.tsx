import React, { useState } from 'react';
import { Account, Budget, Transaction, UserProfile, ChatMessage } from '../types';
import {
  Sparkles,
  Bot,
  Send,
  Zap,
  TrendingUp,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  MessageSquare,
} from 'lucide-react';

interface AiAdvisorViewProps {
  profile: UserProfile;
  accounts: Account[];
  transactions: Transaction[];
  budgets: Budget[];
}

export const AiAdvisorView: React.FC<AiAdvisorViewProps> = ({
  profile,
  accounts,
  transactions,
  budgets,
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'chat'>('audit');

  // AI Audit State
  const [auditText, setAuditText] = useState<string | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  // Health Score State
  const [healthScore, setHealthScore] = useState<any>({
    score: 84,
    rating: 'Strong',
    summary: 'High savings momentum with moderate dining expenditure overhead.',
    strengths: [
      'Savings rate of 28.5% exceeds recommended 20% benchmark',
      'No credit card interest accumulation detected',
    ],
    improvements: [
      'Food & Dining represents 22% of total discretionary budget',
      'Shopping & Electronics category exceeded set budget limit by $20.40',
    ],
  });
  const [isScoring, setIsScoring] = useState(false);

  // AI Chat Co-pilot State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'assistant',
      content:
        "Hello! I'm FinTrack AI, your personal financial advisor. Ask me anything about your spending habits, budget optimization, or wealth-building strategies!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Trigger Full AI Audit
  const handleGenerateAudit = async () => {
    setIsAuditing(true);
    setAuditText(null);

    const financialData = {
      profile,
      accounts,
      budgets,
      transactionsCount: transactions.length,
      monthlyIncome: transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0),
      monthlyExpenses: transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0),
      recentExpenses: transactions.filter((t) => t.type === 'expense').slice(0, 10),
    };

    try {
      const res = await fetch('/api/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ financialData }),
      });
      const data = await res.json();
      if (data.advice) {
        setAuditText(data.advice);
      } else if (data.error) {
        setAuditText(`Error: ${data.error}`);
      }
    } catch (e: any) {
      console.error(e);
      setAuditText('Failed to reach AI Advisor service.');
    } finally {
      setIsAuditing(false);
    }
  };

  // Trigger Health Score Refresh
  const handleRefreshHealthScore = async () => {
    setIsScoring(true);
    const financialData = {
      profile,
      accounts,
      budgets,
      monthlyIncome: transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0),
      monthlyExpenses: transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0),
    };

    try {
      const res = await fetch('/api/ai/health-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ financialData }),
      });
      const data = await res.json();
      if (data.score) {
        setHealthScore(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsScoring(false);
    }
  };

  // Send Message to AI Chat
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    setInputMessage('');
    setIsSending(true);

    const financialData = {
      profile,
      accounts,
      budgets,
      recentTransactions: transactions.slice(0, 5),
    };

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updated.map((m) => ({ role: m.role, content: m.content })),
          financialData,
        }),
      });
      const data = await res.json();

      if (data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_${Date.now()}_ai`,
            role: 'assistant',
            content: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else if (data.error) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg_err_${Date.now()}`,
            role: 'assistant',
            content: `Notice: ${data.error}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#262626] border border-[#3f3f46] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                FinTrack AI Financial Advisor
              </h2>
              <span className="px-3 py-0.5 text-[10px] font-bold uppercase tracking-widest rounded-full bg-white text-black">
                Gemini AI
              </span>
            </div>
            <p className="text-xs text-[#a1a1aa] mt-1">
              Personalized financial health audits, expense categorization, and smart co-pilot
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 p-1.5 bg-[#262626] rounded-full border border-[#3f3f46]">
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-white text-black shadow-sm'
                : 'text-[#a1a1aa] hover:text-white'
            }`}
          >
            Financial Audit
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'chat'
                ? 'bg-white text-black shadow-sm'
                : 'text-[#a1a1aa] hover:text-white'
            }`}
          >
            AI Copilot Chat
          </button>
        </div>
      </div>

      {activeTab === 'audit' ? (
        <div className="space-y-6">
          {/* Health Score Overview Box */}
          <div className="p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                {/* Score Circle Gauge */}
                <div className="relative h-24 w-24 shrink-0 rounded-full bg-[#262626] border-4 border-[#3f3f46] flex flex-col items-center justify-center shadow-inner">
                  <span className="text-2xl font-black text-white">
                    {healthScore.score}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#a1a1aa]">
                    / 100
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-base font-bold text-white">
                      Financial Health: {healthScore.rating}
                    </h3>
                  </div>
                  <p className="text-xs text-[#a1a1aa] leading-relaxed max-w-xl">
                    {healthScore.summary}
                  </p>
                </div>
              </div>

              <button
                onClick={handleRefreshHealthScore}
                disabled={isScoring}
                className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#262626] border border-[#3f3f46] hover:bg-[#323238] text-white transition-colors flex items-center gap-2 shrink-0 cursor-pointer"
              >
                <RefreshCw className={`h-4 w-4 ${isScoring ? 'animate-spin' : ''}`} />
                <span>Re-evaluate Score</span>
              </button>
            </div>

            {/* Strengths and Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#262626]">
              <div className="p-4 rounded-2xl bg-[#262626]/60 border border-[#3f3f46]">
                <p className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-1.5 mb-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Key Strengths
                </p>
                <ul className="space-y-1.5 text-xs text-[#a1a1aa]">
                  {healthScore.strengths.map((s: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-white">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-[#262626]/60 border border-[#3f3f46]">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5 mb-2">
                  <AlertCircle className="h-4 w-4" /> Action Items
                </p>
                <ul className="space-y-1.5 text-xs text-[#a1a1aa]">
                  {healthScore.improvements.map((imp: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="text-amber-400">•</span>
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* AI Comprehensive Audit Section */}
          <div className="p-6 sm:p-8 rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-white" />
                  <span>Comprehensive AI Financial Audit</span>
                </h3>
                <p className="text-xs text-[#a1a1aa] mt-1">
                  Generates deep CFP-level breakdown of income, expenses, and savings potential
                </p>
              </div>

              <button
                onClick={handleGenerateAudit}
                disabled={isAuditing}
                className="px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-200 transition-colors shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <Zap className="h-4 w-4" />
                <span>{isAuditing ? 'Analyzing Ledger...' : 'Run Full AI Audit'}</span>
              </button>
            </div>

            {/* Audit Result Display */}
            {auditText ? (
              <div className="p-6 rounded-2xl bg-[#262626] border border-[#3f3f46] text-[#ededed] text-xs leading-relaxed font-sans whitespace-pre-wrap animate-in fade-in duration-200">
                {auditText}
              </div>
            ) : (
              <div className="p-8 rounded-2xl border border-dashed border-[#262626] text-center text-[#a1a1aa] text-xs font-bold uppercase tracking-wider">
                Click "Run Full AI Audit" above to analyze your transactions, account balances, and budgets with Gemini AI.
              </div>
            )}
          </div>
        </div>
      ) : (
        /* AI Copilot Chat Tab */
        <div className="rounded-[2rem] bg-[#171717] border border-[#262626] shadow-xl overflow-hidden flex flex-col h-[520px]">
          {/* Messages Area */}
          <div className="flex-1 p-6 overflow-y-auto space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-4 text-xs leading-relaxed shadow-sm ${
                    m.role === 'user'
                      ? 'bg-white text-black font-semibold rounded-br-none'
                      : 'bg-[#262626] text-[#ededed] border border-[#3f3f46] rounded-bl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.content}</p>
                  <p
                    className={`text-[9px] mt-1 text-right font-bold uppercase ${
                      m.role === 'user' ? 'text-black/60' : 'text-[#a1a1aa]'
                    }`}
                  >
                    {m.timestamp}
                  </p>
                </div>
              </div>
            ))}
            {isSending && (
              <div className="flex justify-start">
                <div className="bg-[#262626] border border-[#3f3f46] text-[#a1a1aa] p-3.5 rounded-2xl text-xs flex items-center gap-2 font-bold uppercase tracking-wider">
                  <Bot className="h-4 w-4 text-white animate-pulse" />
                  <span>FinTrack AI is thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat Input Bar */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 bg-[#262626] border-t border-[#3f3f46] flex items-center gap-3"
          >
            <input
              type="text"
              placeholder="Ask FinTrack AI (e.g. How can I save $400 more this month?)"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 px-4 py-3 bg-[#171717] border border-[#3f3f46] rounded-full text-xs text-white placeholder-[#a1a1aa] focus:outline-none focus:border-white"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isSending}
              className="px-5 py-3 rounded-full bg-white text-black hover:bg-neutral-200 disabled:opacity-50 transition-colors font-bold text-xs uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
            >
              <span>Send</span>
              <Send className="h-3.5 w-3.5 stroke-[2.5]" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
