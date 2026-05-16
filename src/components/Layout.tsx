import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { LayoutDashboard, Receipt, Target, BotMessageSquare, LogOut, Wallet, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  user: User;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function Layout({ user, activeTab, setActiveTab, onSignOut, children }: LayoutProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: Receipt },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'coach', label: 'AI Coach', icon: BotMessageSquare },
  ];

  const handleTabChange = (id: string) => {
    setActiveTab(id);
    setIsMenuOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navigation Overlay/Sidebar */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40"
            />
            {/* Sidebar Drawer */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-72 bg-slate-900 text-white flex flex-col fixed inset-y-0 left-0 z-50 shadow-2xl"
            >
              <div className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                    <div className="w-4 h-4 bg-white rounded-full opacity-90"></div>
                  </div>
                  <span className="text-xl font-bold tracking-tight">FinCoach AI</span>
                </div>
                <button 
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X className="w-6 h-6 text-slate-400" />
                </button>
              </div>

              <nav className="flex-1 px-4 py-4">
                <ul className="space-y-1.5">
                  {menuItems.map((item) => (
                    <li key={item.id}>
                      <button
                        onClick={() => handleTabChange(item.id)}
                        className={cn(
                          "w-full flex items-center gap-4 px-5 py-4 rounded-xl text-sm transition-all group",
                          activeTab === item.id
                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/20 font-bold"
                            : "text-slate-400 hover:text-white hover:bg-slate-800"
                        )}
                      >
                        <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-white" : "text-slate-400 group-hover:text-white")} />
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="px-6 py-6 border-t border-slate-800 bg-slate-900/50">
                <div className="p-4 bg-slate-800 rounded-2xl mb-6">
                  <div className="text-[10px] text-indigo-400 font-black uppercase tracking-[0.2em] mb-2">Security Status</div>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-slate-300 font-bold tracking-tight">Encrypted & Verified</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 py-2">
                  <img src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} alt="" className="w-10 h-10 rounded-xl border border-slate-700 shadow-sm" />
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-white truncate leading-tight">{user.displayName}</p>
                    <p className="text-[10px] text-slate-500 truncate font-medium">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={onSignOut}
                  className="w-full flex items-center gap-3 mt-6 px-3 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all border border-slate-800"
                >
                  <LogOut className="w-4 h-4" />
                  Terminate Session
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen relative">
        <header className="h-20 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm shadow-slate-100/50">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="p-2.5 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-all active:scale-95 shadow-sm border border-slate-200"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <h1 className="text-lg font-black text-slate-900 leading-none uppercase tracking-tight">
                {menuItems.find(item => item.id === activeTab)?.label}
              </h1>
              <p className="text-[10px] text-slate-400 mt-1.5 font-bold uppercase tracking-widest">
                AI Link Active • {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button className="hidden md:block px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors">Export DB</button>
             <button className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">
                Add Asset
             </button>
          </div>
        </header>
        
        <main className="p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>

        <footer className="mt-auto py-8 px-8 border-t border-slate-100 text-center">
            <p className="text-[10px] text-slate-300 font-bold uppercase tracking-[0.3em]">
                FinCoach AI Systems © 2024 • End-to-End Encrypted Secure Tunnel
            </p>
        </footer>
      </div>
    </div>
  );
}
