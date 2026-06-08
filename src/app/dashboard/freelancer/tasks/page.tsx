'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Clock, AlertCircle, CheckCircle2, LayoutGrid,
  Loader2, Trash2, ChevronDown, ChevronUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  useGetAllTasksQuery,
  useGetProjectsQuery,
  useAddTaskMutation,
  useUpdateTaskStatusMutation,
  useDeleteTaskMutation,
} from '@/store/api/freelancerApi';

const STATUS_CONFIG: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  'Pending':     { label: 'Pending',     bg: 'bg-yellow-500/10', text: 'text-yellow-600', dot: 'bg-yellow-500' },
  'In Progress': { label: 'In Progress', bg: 'bg-blue-500/10',   text: 'text-blue-600',   dot: 'bg-blue-500'   },
  'Done':        { label: 'Done',        bg: 'bg-emerald-500/10',text: 'text-emerald-600',dot: 'bg-emerald-500' },
  'Overdue':     { label: 'Overdue',     bg: 'bg-red-500/10',    text: 'text-red-500',    dot: 'bg-red-500'     },
};

const STATUSES = ['Pending', 'In Progress', 'Done', 'Overdue'] as const;
const FILTERS  = ['All', ...STATUSES] as const;
type Filter = typeof FILTERS[number];

export default function FreelancerTasks() {
  const [filter, setFilter]         = useState<Filter>('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [projectId, setProjectId]   = useState('');
  const [taskText, setTaskText]     = useState('');
  const [taskDue, setTaskDue]       = useState('');
  const [taskStatus, setTaskStatus] = useState<string>('Pending');
  const [expandedTask, setExpandedTask] = useState<string | null>(null);

  const { data: tasksData, isLoading, isError, refetch } = useGetAllTasksQuery(
    filter !== 'All' ? { status: filter } : undefined
  );
  const { data: projectsData } = useGetProjectsQuery();
  const [addTask,          { isLoading: adding }]   = useAddTaskMutation();
  const [updateTaskStatus, { isLoading: updating }] = useUpdateTaskStatusMutation();
  const [deleteTask,       { isLoading: deleting }] = useDeleteTaskMutation();

  const tasks: any[]    = tasksData?.tasks ?? [];
  const projects: any[] = projectsData?.projects ?? [];

  const stats = {
    total:      tasks.length,
    overdue:    tasks.filter(t => t.status === 'Overdue').length,
    done:       tasks.filter(t => t.status === 'Done').length,
    inProgress: tasks.filter(t => t.status === 'In Progress').length,
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId || !taskText.trim()) return;
    await addTask({ projectId, text: taskText.trim(), due: taskDue || undefined, status: taskStatus });
    setTaskText(''); setTaskDue(''); setProjectId(''); setTaskStatus('Pending');
    setIsFormOpen(false);
    refetch();
  };

  const handleStatusCycle = async (task: any) => {
    const order = ['Pending', 'In Progress', 'Done'];
    const next  = order[(order.indexOf(task.status) + 1) % order.length];
    await updateTaskStatus({ projectId: task.projectId, taskId: task._id, status: next });
    refetch();
  };

  const handleDelete = async (task: any) => {
    await deleteTask({ projectId: task.projectId, taskId: task._id });
    refetch();
  };

  return (
    <div className="p-4 md:p-10 max-w-7xl mx-auto min-h-screen pb-24">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <span className="text-[0.75rem] font-black tracking-[0.3em] uppercase text-fl-secondary mb-3 block">Task Registry</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-none font-outfit uppercase">Tasks.</h1>
          <p className="text-lg text-fl-on-surface-variant max-w-2xl leading-relaxed font-medium mt-3">
            Track and manage all your tasks across every project.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(v => !v)}
          className="flex items-center gap-3 px-8 py-4 freelancer-gradient text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-fl-primary/20 active:scale-95 transition-all hover:brightness-110 shrink-0"
        >
          <Plus className="w-5 h-5" /> New Task
        </button>
      </motion.div>

      {/* Stats strip */}
      {!isLoading && !isError && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Total',       value: stats.total,      icon: LayoutGrid,   color: 'text-fl-primary'  },
            { label: 'In Progress', value: stats.inProgress, icon: Clock,        color: 'text-blue-600'    },
            { label: 'Overdue',     value: stats.overdue,    icon: AlertCircle,  color: 'text-red-500'     },
            { label: 'Done',        value: stats.done,       icon: CheckCircle2, color: 'text-emerald-600' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-fl-surface-lowest rounded-2xl p-5 border border-fl-outline-variant/20 flex items-center gap-3 ambient-shadow">
              <div className="w-9 h-9 rounded-xl bg-fl-surface-low border border-fl-outline-variant/20 flex items-center justify-center shrink-0">
                <Icon className={cn('w-4 h-4', color)} />
              </div>
              <div>
                <p className="text-lg font-black text-fl-primary font-outfit tracking-tighter leading-none">{value}</p>
                <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* Add Task Form */}
      <AnimatePresence>
        {isFormOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-8"
          >
            <form onSubmit={handleAddTask}
              className="bg-fl-surface-lowest rounded-[2rem] p-8 border border-fl-outline-variant/30 ambient-shadow space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-secondary">New Task</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Project selector */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 pl-1">Project</label>
                  <div className="relative">
                    <select
                      value={projectId}
                      onChange={e => setProjectId(e.target.value)}
                      required
                      className="w-full bg-fl-surface-low border border-fl-outline-variant/20 rounded-xl h-12 px-4 pr-10 focus:ring-0 focus:border-fl-primary transition-all appearance-none cursor-pointer text-fl-on-surface font-bold text-sm"
                    >
                      <option value="">Select a project…</option>
                      {projects.map((p: any) => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-fl-on-surface-variant w-4 h-4" />
                  </div>
                </div>

                {/* Status selector */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 pl-1">Status</label>
                  <div className="relative">
                    <select
                      value={taskStatus}
                      onChange={e => setTaskStatus(e.target.value)}
                      className="w-full bg-fl-surface-low border border-fl-outline-variant/20 rounded-xl h-12 px-4 pr-10 focus:ring-0 focus:border-fl-primary transition-all appearance-none cursor-pointer text-fl-on-surface font-bold text-sm"
                    >
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-fl-on-surface-variant w-4 h-4" />
                  </div>
                </div>

                {/* Task text */}
                <div className="md:col-span-2 flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 pl-1">Task Description</label>
                  <input
                    type="text"
                    value={taskText}
                    onChange={e => setTaskText(e.target.value)}
                    placeholder="Describe the task…"
                    required
                    className="w-full bg-fl-surface-low border border-fl-outline-variant/20 rounded-xl h-12 px-4 focus:ring-0 focus:border-fl-primary transition-all text-fl-on-surface font-medium text-sm"
                  />
                </div>

                {/* Due date */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 pl-1">Due Date (optional)</label>
                  <input
                    type="date"
                    value={taskDue}
                    onChange={e => setTaskDue(e.target.value)}
                    className="w-full bg-fl-surface-low border border-fl-outline-variant/20 rounded-xl h-12 px-4 focus:ring-0 focus:border-fl-primary transition-all text-fl-on-surface font-medium text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-2">
                <button type="button" onClick={() => setIsFormOpen(false)}
                  className="px-6 py-3 rounded-xl border border-fl-outline-variant/30 text-fl-on-surface-variant font-black text-[10px] uppercase tracking-widest hover:bg-fl-surface-low transition-colors">
                  Cancel
                </button>
                <button type="submit" disabled={adding}
                  className="flex items-center gap-2 px-8 py-3 freelancer-gradient text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-fl-primary/20 hover:brightness-110 transition-all disabled:opacity-60">
                  {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Add Task
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter tabs */}
      <div className="flex bg-fl-surface-low p-1.5 rounded-2xl gap-1 border border-fl-outline-variant/10 shadow-inner flex-wrap mb-8">
        {FILTERS.map(tab => (
          <button key={tab} onClick={() => setFilter(tab)}
            className={cn('px-5 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap',
              filter === tab ? 'bg-white text-fl-primary shadow-sm' : 'text-fl-on-surface-variant/40 hover:text-fl-primary')}>
            {tab}
            {tab !== 'All' && (
              <span className="ml-1.5 opacity-50">{tasks.filter(t => t.status === tab).length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Task list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-32 gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
          <span className="text-sm font-medium text-fl-on-surface-variant">Loading tasks...</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-fl-error/50" />
          <p className="font-black text-fl-primary uppercase font-outfit">Failed to load tasks</p>
          <button onClick={() => refetch()} className="text-fl-secondary font-black text-[10px] uppercase tracking-widest hover:underline">Retry</button>
        </div>
      ) : tasks.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-32 gap-6 text-center">
          <div className="w-24 h-24 rounded-[2rem] bg-fl-surface-low border border-fl-outline-variant/20 flex items-center justify-center">
            <LayoutGrid className="w-12 h-12 text-fl-on-surface-variant/20" />
          </div>
          <div>
            <p className="font-black text-2xl text-fl-primary uppercase font-outfit tracking-tighter">No tasks found</p>
            <p className="text-fl-on-surface-variant/60 font-medium mt-2">
              {filter === 'All' ? 'Create your first task to get started.' : `No ${filter.toLowerCase()} tasks.`}
            </p>
          </div>
          <button onClick={() => setIsFormOpen(true)}
            className="flex items-center gap-2 px-8 py-4 freelancer-gradient text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-fl-primary/20 hover:brightness-110 transition-all">
            <Plus className="w-4 h-4" /> Create First Task
          </button>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <div className="space-y-3">
            {tasks.map((task: any, idx: number) => {
              const cfg      = STATUS_CONFIG[task.status] ?? STATUS_CONFIG['Pending'];
              const isExpanded = expandedTask === task._id;
              const isPastDue  = task.due && new Date(task.due) < new Date() && task.status !== 'Done';

              return (
                <motion.div key={task._id} layout
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3, delay: idx * 0.03 }}
                  className={cn(
                    'group bg-fl-surface-lowest rounded-[1.5rem] border transition-all ambient-shadow',
                    task.status === 'Done'
                      ? 'border-fl-outline-variant/10 opacity-70 hover:opacity-100'
                      : 'border-fl-outline-variant/30 hover:border-fl-primary/20'
                  )}
                >
                  {/* Main row */}
                  <div className="flex items-center gap-4 p-5 md:p-6">
                    {/* Status dot / checkbox */}
                    <button
                      onClick={() => handleStatusCycle(task)}
                      disabled={updating}
                      title="Cycle status"
                      className={cn(
                        'w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all hover:scale-110',
                        task.status === 'Done'
                          ? 'bg-emerald-500 border-emerald-500'
                          : `border-current ${cfg.text}`
                      )}
                    >
                      {task.status === 'Done' && <CheckCircle2 className="w-4 h-4 text-white" />}
                    </button>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <p className={cn(
                        'font-bold text-sm text-fl-primary leading-snug truncate',
                        task.status === 'Done' && 'line-through opacity-50'
                      )}>
                        {task.text}
                      </p>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className={cn('text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full flex items-center gap-1', cfg.bg, cfg.text)}>
                          <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />
                          {cfg.label}
                        </span>
                        {task.projectName && (
                          <span className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 px-2 py-0.5 bg-fl-surface-low rounded-full border border-fl-outline-variant/20">
                            {task.projectName}
                          </span>
                        )}
                        {task.due && (
                          <span className={cn('text-[9px] font-black uppercase tracking-widest flex items-center gap-1', isPastDue ? 'text-red-500' : 'text-fl-on-surface-variant/40')}>
                            <Clock className="w-3 h-3" />
                            {new Date(task.due).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setExpandedTask(isExpanded ? null : task._id)}
                        className="p-2 rounded-lg text-fl-on-surface-variant/40 hover:text-fl-primary hover:bg-fl-surface-low transition-colors"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleDelete(task)}
                        disabled={deleting}
                        className="p-2 rounded-lg text-fl-on-surface-variant/40 hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded detail */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden border-t border-fl-outline-variant/10"
                      >
                        <div className="px-6 py-5 flex flex-wrap gap-6">
                          <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-1">Project</p>
                            <p className="text-sm font-bold text-fl-primary">{task.projectName || '—'}</p>
                          </div>
                          <div>
                            <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-1">Status</p>
                            <div className="flex gap-2 flex-wrap">
                              {STATUSES.map(s => (
                                <button key={s} onClick={() => updateTaskStatus({ projectId: task.projectId, taskId: task._id, status: s }).then(() => refetch())}
                                  className={cn(
                                    'text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border transition-all',
                                    task.status === s
                                      ? `${STATUS_CONFIG[s].bg} ${STATUS_CONFIG[s].text} border-current/20`
                                      : 'bg-fl-surface-low text-fl-on-surface-variant/50 border-fl-outline-variant/20 hover:border-fl-primary/30'
                                  )}>
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                          {task.due && (
                            <div>
                              <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-1">Due Date</p>
                              <p className={cn('text-sm font-bold', isPastDue ? 'text-red-500' : 'text-fl-primary')}>
                                {new Date(task.due).toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}
                              </p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </AnimatePresence>
      )}

      {/* FAB */}
      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
        onClick={() => setIsFormOpen(v => !v)}
        className="fixed bottom-10 right-10 w-16 h-16 freelancer-gradient text-white rounded-2xl shadow-2xl flex items-center justify-center z-50 group">
        <Plus className="w-8 h-8" />
        <span className="absolute right-20 bg-fl-primary text-white text-[9px] font-black px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 whitespace-nowrap transition-all shadow-xl uppercase tracking-[0.2em] pointer-events-none">
          New Task
        </span>
      </motion.button>
    </div>
  );
}
