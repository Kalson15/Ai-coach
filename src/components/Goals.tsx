import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { Goal } from '../types';
import { Plus, Target, CheckCircle2, MoreVertical, Trash2, Edit2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';

interface GoalsProps {
  user: User;
}

export function Goals({ user }: GoalsProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
    category: 'savings',
  });

  useEffect(() => {
    const q = query(collection(db, `users/${user.uid}/goals`));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setGoals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Goal)));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}/goals`);
    });
    return () => unsubscribe();
  }, [user.uid]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.targetAmount) return;

    try {
      await addDoc(collection(db, `users/${user.uid}/goals`), {
        title: formData.title,
        targetAmount: parseFloat(formData.targetAmount),
        currentAmount: parseFloat(formData.currentAmount || '0'),
        deadline: formData.deadline ? new Date(formData.deadline).getTime() : null,
        category: formData.category,
        userId: user.uid,
      });
      setShowAddForm(false);
      setFormData({ title: '', targetAmount: '', currentAmount: '', deadline: '', category: 'savings' });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/goals`);
    }
  };

  const handleUpdateAmount = async (goal: Goal, increment: number) => {
    try {
      const newAmount = Math.max(0, goal.currentAmount + increment);
      await updateDoc(doc(db, `users/${user.uid}/goals`, goal.id), {
        currentAmount: newAmount,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/goals/${goal.id}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this goal?')) return;
    try {
      await deleteDoc(doc(db, `users/${user.uid}/goals`, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/goals/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Active Financial Objectives</h1>
          <p className="text-sm text-slate-500 mt-1">Dynamic tracking of multi-stage financial targets.</p>
        </div>
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
        >
          <Plus className="w-4 h-4" />
          Initiate New Goal
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <AnimatePresence>
          {goals.map((goal) => {
            const progress = (goal.currentAmount / goal.targetAmount) * 100;
            const isCompleted = progress >= 100;

            return (
              <motion.div
                key={goal.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col group relative overflow-hidden"
              >
                <div className="flex items-start justify-between mb-6 relative z-10">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    isCompleted ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"
                  )}>
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Target className="w-5 h-5" />}
                  </div>
                  <button onClick={() => handleDelete(goal.id)} className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex-1 relative z-10">
                  <h3 className="text-md font-bold text-slate-900 mb-0.5">{goal.title}</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-6">{goal.category}</p>
                  
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Efficiency</p>
                      <p className="text-lg font-black text-slate-900">{Math.round(progress)}%</p>
                    </div>
                    
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(100, progress)}%` }}
                        className={cn(
                          "h-full rounded-full transition-all duration-1000",
                          isCompleted ? "bg-emerald-500" : "bg-indigo-600"
                        )}
                      />
                    </div>

                    <div className="flex justify-between text-[11px] font-bold pt-1">
                        <span className="text-slate-900">${goal.currentAmount.toLocaleString()}</span>
                        <span className="text-slate-400">/ ${goal.targetAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex gap-2 relative z-10">
                  <button
                    onClick={() => handleUpdateAmount(goal, 100)}
                    className="flex-1 py-2 bg-slate-50 text-slate-700 rounded-lg font-bold text-[10px] hover:bg-slate-100 transition-all border border-slate-200/50"
                  >
                    +$100
                  </button>
                  <button
                    onClick={() => handleUpdateAmount(goal, 500)}
                    className="flex-1 py-2 bg-slate-50 text-slate-700 rounded-lg font-bold text-[10px] hover:bg-slate-100 transition-all border border-slate-200/50"
                  >
                    +$500
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {goals.length === 0 && (
          <div className="col-span-full py-20 text-center bg-gray-50 rounded-[32px] border-2 border-dashed border-gray-200">
            <Target className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No goals set yet. Start by setting your first financial target!</p>
          </div>
        )}
      </div>

      {/* Add Form Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-[32px] w-full max-w-lg p-10 shadow-2xl"
            >
              <h2 className="text-2xl font-semibold mb-8 tracking-tight">Identify Your Goal</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. New Car, Emergency Fund, House Deposit..."
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Target Amount</label>
                    <input
                      required
                      type="number"
                      placeholder="0.00"
                      value={formData.targetAmount}
                      onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Initial Savings</label>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={formData.currentAmount}
                      onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold appearance-none bg-no-repeat bg-[right_1rem_center]"
                  >
                    <option value="savings">Savings</option>
                    <option value="investment">Investment</option>
                    <option value="purchase">Large Purchase</option>
                    <option value="debt">Debt Payoff</option>
                  </select>
                </div>

                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-4 bg-gray-900 text-white rounded-2xl font-bold hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
                  >
                    Create Goal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
