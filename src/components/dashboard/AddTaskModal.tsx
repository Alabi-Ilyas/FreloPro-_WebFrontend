'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Sparkles, Loader2 } from 'lucide-react';
import { useAddTaskMutation } from '@/store/api/freelancerApi';

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
}

export const AddTaskModal = ({ isOpen, onClose, projectId }: AddTaskModalProps) => {
  const [text, setText]     = useState('');
  const [due, setDue]       = useState('');
  const [status, setStatus] = useState('Pending');
  const [error, setError]   = useState('');

  const [addTask, { isLoading }] = useAddTaskMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!text.trim()) return setError('Task name is required.');
    try {
      await addTask({ projectId, text: text.trim(), due: due || undefined, status }).unwrap();
      setText(''); setDue(''); setStatus('Pending');
      onClose();
    } catch (err: any) {
      setError(err?.data?.message ?? 'Failed to create task.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 font-sans">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-fl-primary/40 backdrop-blur-sm" />

          <motion.div initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }} transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-fl-surface-lowest w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden relative z-10 border border-fl-outline-variant/30 ambient-shadow">

            <div className="px-8 py-8 flex justify-between items-center bg-fl-surface-low/50 border-b border-fl-outline-variant/10">
              <div>
                <h2 className="text-2xl font-black tracking-tighter text-fl-primary uppercase font-outfit">Add Task.</h2>
                <p className="text-[10px] font-black tracking-[0.2em] text-fl-on-surface-variant/40 uppercase mt-1">New Milestone</p>
              </div>
              <button onClick={onClose} className="p-2.5 rounded-xl hover:bg-fl-surface-high transition-all text-fl-on-surface-variant hover:text-fl-primary">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-10 space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/60 ml-1">Task Name *</label>
                <input value={text} onChange={e => setText(e.target.value)} autoFocus
                  className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-5 text-fl-primary font-black placeholder:text-fl-on-surface-variant/20 focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner text-sm"
                  placeholder="e.g. Design System Foundation" type="text" />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/60 ml-1">Due Date</label>
                  <div className="relative">
                    <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fl-on-surface-variant/30 pointer-events-none" />
                    <input value={due} onChange={e => setDue(e.target.value)}
                      className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-5 text-fl-primary font-bold focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner appearance-none text-sm"
                      type="date" />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/60 ml-1">Status</label>
                  <select value={status} onChange={e => setStatus(e.target.value)}
                    className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-5 text-fl-primary font-black focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner appearance-none text-sm">
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Done</option>
                  </select>
                </div>
              </div>

              {error && <p className="text-xs font-black text-fl-error uppercase tracking-widest">{error}</p>}

              <div className="flex justify-end items-center gap-4 pt-2">
                <button type="button" onClick={onClose} className="px-8 py-3.5 text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant hover:text-fl-primary transition-all">
                  Discard
                </button>
                <button type="submit" disabled={isLoading}
                  className="px-10 py-4 freelancer-gradient text-white rounded-xl shadow-xl shadow-fl-primary/20 font-black text-[10px] uppercase tracking-[0.2em] active:scale-[0.98] transition-all flex items-center gap-2.5 disabled:opacity-60">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  Add Task
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
