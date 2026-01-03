
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User as UserIcon, Loader2, Sparkles } from 'lucide-react';
import { getFinancialAdvice, chatWithAdvisor } from '../services/geminiService';
import { Transaction, Budget } from '../types';

interface AIAdvisorProps {
  transactions: Transaction[];
  budgets: Budget[];
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ transactions, budgets }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [autoAdvice, setAutoAdvice] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchInitialAdvice = async () => {
      setLoading(true);
      const advice = await getFinancialAdvice(transactions, budgets);
      if (advice) setAutoAdvice(advice);
      setLoading(false);
    };
    fetchInitialAdvice();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    const response = await chatWithAdvisor(messages, userMsg);
    setMessages(prev => [...prev, { role: 'model', text: response || 'Sorry, I failed to respond.' }]);
    setLoading(false);
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col gap-6">
      <header>
        <h2 className="text-2xl font-bold text-slate-800">AI Financial Advisor</h2>
        <p className="text-slate-500">Personalized smart advice for your campus budget.</p>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
        {/* Chat Interface */}
        <div className="lg:col-span-2 flex flex-col bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-50 flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
              <Bot size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">StudentStash AI</p>
              <p className="text-[10px] text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                Active & Thinking
              </p>
            </div>
          </div>

          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
          >
            {messages.length === 0 && (
              <div className="text-center py-20 text-slate-400">
                <Sparkles size={40} className="mx-auto mb-4 opacity-20" />
                <p className="max-w-xs mx-auto">Ask me anything! "How can I save for graduation?" or "Analyze my food spending."</p>
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex gap-3 max-w-[80%] ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${
                    m.role === 'user' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {m.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-tr-none' 
                      : 'bg-slate-50 text-slate-700 rounded-tl-none'
                  }`}>
                    {m.text}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none text-slate-400">
                  <Loader2 className="animate-spin" size={16} />
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSend} className="p-4 border-t border-slate-50 flex gap-3">
            <input 
              type="text" 
              placeholder="Type your question..."
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={loading}
            />
            <button 
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-slate-900 text-white p-2.5 rounded-xl hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              <Send size={20} />
            </button>
          </form>
        </div>

        {/* Smart Tips Panel */}
        <div className="bg-emerald-900 rounded-3xl p-6 text-white overflow-y-auto custom-scrollbar">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="text-emerald-400" size={24} />
            <h3 className="text-lg font-bold">Monthly Insights</h3>
          </div>
          {loading && !autoAdvice ? (
            <div className="space-y-4">
              <div className="h-4 bg-emerald-800/50 rounded w-full animate-pulse"></div>
              <div className="h-4 bg-emerald-800/50 rounded w-2/3 animate-pulse"></div>
              <div className="h-4 bg-emerald-800/50 rounded w-3/4 animate-pulse"></div>
            </div>
          ) : (
            <div className="prose prose-invert prose-sm">
              <div className="whitespace-pre-wrap leading-relaxed text-emerald-100/90">
                {autoAdvice || "No specific advice available yet. Add more transactions for a better analysis!"}
              </div>
            </div>
          )}

          <div className="mt-8 p-4 bg-emerald-800/30 rounded-2xl border border-emerald-700/50">
            <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2">Student Tip</h4>
            <p className="text-xs text-emerald-100 italic">"Using your student ID can save you up to 15% at local eateries near the student union."</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAdvisor;
