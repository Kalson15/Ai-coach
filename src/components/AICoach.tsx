import { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, onSnapshot, getDocs } from 'firebase/firestore';
import { Transaction, Goal, AIAnalysisResponse } from '../types';
import { geminiService } from '../services/geminiService';
import { Bot, Sparkles, BrainCircuit, Lightbulb, TrendingUp, Info, ChevronRight, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface AICoachProps {
  user: User;
}

export function AICoach({ user }: AICoachProps) {
  const [analysis, setAnalysis] = useState<AIAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get data for analysis
      const txsSnap = await getDocs(collection(db, `users/${user.uid}/transactions`));
      const goalsSnap = await getDocs(collection(db, `users/${user.uid}/goals`));
      
      const transactions = txsSnap.docs.map(d => d.data() as Transaction);
      const goals = goalsSnap.docs.map(d => d.data() as Goal);
      
      const result = await geminiService.analyzeSpending(transactions, goals, 'medium');
      setAnalysis(result);
    } catch (err) {
      setError("I couldn't analyze your data right now. Please try again in a moment.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Optionally auto-run on first visit or just let user trigger it
    runAnalysis();
  }, [user.uid]);

  const educationalResources = [
    { title: "Understand Compound Interest", desc: "The 'eighth wonder of the world' and how it grows your wealth.", category: "Investing" },
    { title: "The 50/30/20 Rule", desc: "A simple budgeting framework for everyday life.", category: "Budgeting" },
    { title: "Risk vs Reward", desc: "How to balance your portfolio based on your goals.", category: "Strategy" },
  ];

  return (
    <div className="space-y-8 pb-20 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">AI Augmented Intelligence</h1>
          <p className="text-xs text-slate-500 mt-1 uppercase font-bold tracking-widest">Direct synaptic link to financial market trends</p>
        </div>
        <button
          onClick={runAnalysis}
          disabled={loading}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold bg-indigo-600 text-white text-xs uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50",
            loading && "animate-pulse"
          )}
        >
          {loading ? <BrainCircuit className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? 'Resyncing...' : 'Sync Insight'}
        </button>
      </div>

      {loading && !analysis ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-200 border-dashed">
           <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
              <Bot className="w-8 h-8 text-indigo-600 animate-bounce" />
           </div>
           <p className="text-slate-900 font-black text-sm uppercase tracking-[0.2em]">Analyzing Neural Patterns</p>
           <p className="text-slate-400 mt-2 text-[10px] font-bold uppercase tracking-widest">Cross-referencing transactions with goal vectors</p>
        </div>
      ) : analysis ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Summary */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-12 bg-slate-900 p-8 rounded-2xl text-white shadow-xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BrainCircuit className="w-32 h-32" />
            </div>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="px-2 py-1 bg-indigo-600 rounded text-[10px] font-black uppercase tracking-widest">AI RECO</div>
                <span className="text-[10px] font-bold text-slate-500 tracking-widest">CORE ASSESSMENT</span>
              </div>
              <div className="bg-indigo-500 px-2 py-0.5 rounded text-[10px] font-bold">READY</div>
            </div>
            <p className="text-lg font-bold leading-relaxed tracking-tight text-slate-100 max-w-4xl">
              {analysis.summary}
            </p>
          </motion.div>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">Actionable Directives</h3>
            <div className="space-y-3">
              {analysis.recommendations.map((rec, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex gap-4 hover:border-indigo-400 transition-colors"
                >
                  <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex-shrink-0 flex items-center justify-center font-black text-xs">
                    0{i + 1}
                  </div>
                  <p className="text-slate-700 text-sm font-bold leading-snug">{rec}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">Market Sentiment & Tips</h3>
            <div className="grid grid-cols-1 gap-3">
               {analysis.predictions.map((pred, i) => (
                 <div key={i} className="bg-white p-5 rounded-xl border border-slate-200 flex gap-4">
                    <TrendingUp className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <p className="text-slate-600 text-[11px] font-bold leading-relaxed italic">"{pred}"</p>
                 </div>
               ))}
               {analysis.tips.map((tip, i) => (
                 <div key={i} className="bg-indigo-50/50 p-5 rounded-xl border border-indigo-100 flex gap-4">
                    <Lightbulb className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                    <p className="text-indigo-900 text-[11px] font-bold leading-relaxed">{tip}</p>
                 </div>
               ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Educational Resources */}
      <section className="space-y-6 pt-10 border-t border-slate-200">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">Financial Literacy Modules</h2>
          <button className="text-indigo-600 font-bold text-xs flex items-center gap-2 hover:gap-3 transition-all uppercase tracking-widest">
            Module Archive <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {educationalResources.map((res, i) => (
            <div key={i} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:bg-indigo-50/50">
              <div className="w-10 h-10 bg-slate-50 text-slate-400 rounded-lg flex items-center justify-center mb-4 group-hover:bg-white group-hover:text-indigo-600 transition-colors">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest block mb-1">{res.category}</span>
              <h4 className="text-sm font-bold text-slate-900 mb-2 truncate">{res.title}</h4>
              <p className="text-slate-400 text-[11px] font-medium leading-relaxed line-clamp-2">{res.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
