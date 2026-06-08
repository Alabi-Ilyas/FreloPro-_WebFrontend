'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  X, FolderOpen, ChevronDown, Plus, Trash2, Sparkles,
  Loader2, Calendar, DollarSign, Tag, FileText, User
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCreateProjectMutation, useGetClientsQuery, useAddTaskMutation } from '@/store/api/freelancerApi';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (projectId: string) => void;
}

const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NGN'];
const STATUS_OPTIONS = ['Pending', 'In Progress'];

export const CreateProjectDrawer: React.FC<Props> = ({ isOpen, onClose, onCreated }) => {
  const router = useRouter();

  // Form state
  const [name, setName]             = useState('');
  const [clientId, setClientId]     = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget]         = useState('');
  const [currency, setCurrency]     = useState('USD');
  const [deadline, setDeadline]     = useState('');
  const [status, setStatus]         = useState('Pending');
  const [tagInput, setTagInput]     = useState('');
  const [tags, setTags]             = useState<string[]>([]);
  const [initialTasks, setInitialTasks] = useState<string[]>(['']);
  const [error, setError]           = useState('');

  const { data: clientsData, isLoading: clientsLoading } = useGetClientsQuery();
  const clients: any[] = clientsData?.clients ?? [];

  const [createProject, { isLoading }] = useCreateProjectMutation();
  const [addTask] = useAddTaskMutation();

  const addTag = () => {
    const t = tagInput.trim().toLowerCase();
    if (t && !tags.includes(t)) { setTags([...tags, t]); setTagInput(''); }
  };

  const removeTag = (t: string) => setTags(tags.filter(x => x !== t));

  const addTaskRow = () => setInitialTasks([...initialTasks, '']);
  const updateTask = (i: number, v: string) => setInitialTasks(initialTasks.map((t, idx) => idx === i ? v : t));
  const removeTask = (i: number) => setInitialTasks(initialTasks.filter((_, idx) => idx !== i));

  const reset = () => {
    setName(''); setClientId(''); setDescription(''); setBudget('');
    setCurrency('USD'); setDeadline(''); setStatus('Pending');
    setTagInput(''); setTags([]); setInitialTasks(['']); setError('');
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim())  return setError('Project name is required.');
    if (!clientId)     return setError('Please select a client.');

    try {
      const result = await createProject({
        name: name.trim(),
        clientId,
        description: description.trim() || undefined,
        budget: budget ? parseFloat(budget) : undefined,
        currency,
        deadline: deadline || undefined,
        tags: tags.length ? tags : undefined,
      }).unwrap();

      const projectId = result.project._id;

      // Create initial tasks in parallel
      const taskTexts = initialTasks.filter(t => t.trim());
      if (taskTexts.length) {
        await Promise.all(
          taskTexts.map((text, order) =>
            addTask({ projectId, text: text.trim(), status: 'Pending' }).unwrap().catch(() => {})
          )
        );
      }
      reset();
      onClose();
      if (onCreated) onCreated(projectId);
      else router.push(`/dashboard/freelancer/projects/${projectId}`);
    } catch (err: any) {
      setError(err?.data?.message ?? 'Failed to create project.');
    }
  };

  const inputCls = "w-full bg-fl-surface-low border-0 border-b-2 border-transparent focus:border-fl-primary focus:ring-0 focus:bg-white transition-all rounded-xl px-5 py-4 text-fl-primary font-bold shadow-inner placeholder:text-fl-on-surface-variant/30 text-sm";
  const labelCls = "text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/50 pl-1 block mb-2";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-fl-primary/30 backdrop-blur-sm z-[100]" />

          <motion.div
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 220 }}
            className="fixed inset-y-0 right-0 w-full max-w-2xl bg-fl-surface-lowest shadow-2xl z-[101] flex flex-col font-sans border-l border-fl-outline-variant/20"
          >
            {/* Header */}
            <div className="px-8 pt-10 pb-8 border-b border-fl-outline-variant/10 flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-fl-secondary-container flex items-center justify-center shadow-sm">
                  <FolderOpen className="w-6 h-6 text-fl-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-fl-primary tracking-tighter uppercase font-outfit">New Project.</h2>
                  <p className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em] mt-1">Create & Connect</p>
                </div>
              </div>
              <button onClick={handleClose}
                className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-fl-surface-low transition-all text-fl-on-surface-variant hover:text-fl-primary">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Scrollable body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-8 py-10 space-y-10">

              {/* ── Client selector ── */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-7 h-7 rounded-lg bg-fl-primary text-white flex items-center justify-center text-[10px] font-black">01</span>
                  <h3 className="font-black text-fl-on-surface-variant/60 uppercase tracking-[0.2em] text-[10px]">Connect Client</h3>
                </div>
                <label className={labelCls}>Client *</label>
                {clientsLoading ? (
                  <div className="flex items-center gap-2 text-fl-on-surface-variant/50 text-sm py-4">
                    <Loader2 className="w-4 h-4 animate-spin" /> Loading clients...
                  </div>
                ) : clients.length === 0 ? (
                  <p className="text-sm text-fl-on-surface-variant/50 italic py-2">No clients yet. Add a client first.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {clients.map((c: any) => {
                      const initials = (c.avatar || c.name.split(' ').map((n: string) => n[0]).join('')).slice(0, 2).toUpperCase();
                      const selected = clientId === c._id;
                      return (
                        <button key={c._id} type="button" onClick={() => setClientId(c._id)}
                          className={cn(
                            'flex items-center gap-3 p-4 rounded-2xl border-2 transition-all text-left',
                            selected
                              ? 'border-fl-primary bg-fl-primary/5 shadow-md'
                              : 'border-fl-outline-variant/20 bg-fl-surface-low hover:border-fl-primary/40 hover:bg-fl-surface-lowest'
                          )}>
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black shrink-0"
                            style={{ backgroundColor: c.color ?? '#7C6EF8' }}>
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p className={cn('font-black text-sm uppercase tracking-tight truncate', selected ? 'text-fl-primary' : 'text-fl-on-surface-variant')}>{c.name}</p>
                            <p className="text-[10px] text-fl-on-surface-variant/50 font-medium truncate">{c.email}</p>
                          </div>
                          {selected && (
                            <div className="ml-auto w-5 h-5 rounded-full bg-fl-primary flex items-center justify-center shrink-0">
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* ── Project details ── */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-7 h-7 rounded-lg bg-fl-primary text-white flex items-center justify-center text-[10px] font-black">02</span>
                  <h3 className="font-black text-fl-on-surface-variant/60 uppercase tracking-[0.2em] text-[10px]">Project Details</h3>
                </div>
                <div className="space-y-6">
                  <div>
                    <label className={labelCls}>Project Name *</label>
                    <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Brand Identity Redesign"
                      className={inputCls} type="text" />
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)}
                      placeholder="What does this project involve?"
                      className={cn(inputCls, 'resize-none')} rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className={labelCls}>Status</label>
                      <div className="relative">
                        <select value={status} onChange={e => setStatus(e.target.value)}
                          className={cn(inputCls, 'appearance-none pr-10 cursor-pointer')}>
                          {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fl-on-surface-variant/40 pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Deadline</label>
                      <div className="relative">
                        <input value={deadline} onChange={e => setDeadline(e.target.value)}
                          className={cn(inputCls, 'pr-10')} type="date" />
                        <Calendar className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fl-on-surface-variant/30 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className={labelCls}>Budget</label>
                      <div className="relative">
                        <input value={budget} onChange={e => setBudget(e.target.value)}
                          placeholder="0.00" className={cn(inputCls, 'pl-8')} type="number" min="0" step="0.01" />
                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-fl-on-surface-variant/30" />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Currency</label>
                      <div className="relative">
                        <select value={currency} onChange={e => setCurrency(e.target.value)}
                          className={cn(inputCls, 'appearance-none pr-10 cursor-pointer')}>
                          {CURRENCIES.map(c => <option key={c}>{c}</option>)}
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fl-on-surface-variant/40 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Tags ── */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-7 h-7 rounded-lg bg-fl-primary text-white flex items-center justify-center text-[10px] font-black">03</span>
                  <h3 className="font-black text-fl-on-surface-variant/60 uppercase tracking-[0.2em] text-[10px]">Tags</h3>
                </div>
                <div className="flex gap-3 mb-3">
                  <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                    placeholder="e.g. branding, design, web"
                    className={cn(inputCls, 'flex-1')} type="text" />
                  <button type="button" onClick={addTag}
                    className="px-5 py-3 bg-fl-surface-low rounded-xl text-fl-primary font-black text-[10px] uppercase tracking-widest hover:bg-fl-primary hover:text-white transition-all border border-fl-outline-variant/20">
                    Add
                  </button>
                </div>
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {tags.map(t => (
                      <span key={t} className="flex items-center gap-1.5 px-3 py-1.5 bg-fl-secondary-container/20 text-fl-primary rounded-full text-[10px] font-black uppercase tracking-widest border border-fl-outline-variant/20">
                        {t}
                        <button type="button" onClick={() => removeTag(t)} className="hover:text-fl-error transition-colors">
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Initial tasks ── */}
              <div>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-7 h-7 rounded-lg bg-fl-primary text-white flex items-center justify-center text-[10px] font-black">04</span>
                  <h3 className="font-black text-fl-on-surface-variant/60 uppercase tracking-[0.2em] text-[10px]">Initial Tasks <span className="text-fl-on-surface-variant/30 normal-case font-medium">(optional)</span></h3>
                </div>
                <div className="space-y-3">
                  {initialTasks.map((task, i) => (
                    <div key={i} className="flex items-center gap-3 group">
                      <div className="w-6 h-6 rounded-lg border-2 border-fl-outline-variant/30 flex items-center justify-center shrink-0 text-[10px] font-black text-fl-on-surface-variant/30">
                        {i + 1}
                      </div>
                      <input value={task} onChange={e => updateTask(i, e.target.value)}
                        placeholder={`Task ${i + 1} — e.g. Initial discovery call`}
                        className={cn(inputCls, 'flex-1')} type="text" />
                      {initialTasks.length > 1 && (
                        <button type="button" onClick={() => removeTask(i)}
                          className="p-2 text-fl-on-surface-variant/30 hover:text-fl-error transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={addTaskRow}
                    className="flex items-center gap-2 text-fl-secondary text-[10px] font-black uppercase tracking-widest mt-2 hover:bg-fl-secondary/5 px-4 py-2.5 rounded-xl transition-all w-fit border border-transparent hover:border-fl-secondary/20">
                    <Plus className="w-4 h-4" /> Add Task
                  </button>
                </div>
                <p className="text-[10px] text-fl-on-surface-variant/40 font-medium mt-3 pl-1">
                  Tasks with text will be created automatically after the project is saved.
                </p>
              </div>

              {error && (
                <p className="text-xs font-black text-fl-error uppercase tracking-widest px-1">{error}</p>
              )}
            </form>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-fl-outline-variant/10 bg-fl-surface-low/30 flex items-center justify-between gap-4">
              <button type="button" onClick={handleClose}
                className="px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant hover:text-fl-primary transition-colors">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={isLoading}
                className="flex items-center gap-3 px-10 py-4 freelancer-gradient text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-fl-primary/20 active:scale-95 transition-all disabled:opacity-60">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                Create Project
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
