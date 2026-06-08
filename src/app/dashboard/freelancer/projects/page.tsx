'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Plus, TrendingUp, Loader2, AlertCircle, FolderOpen,
  Calendar, DollarSign, ArrowRight, CheckCircle2
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useGetProjectsQuery } from '@/store/api/freelancerApi';
import { CreateProjectDrawer } from '@/components/dashboard/CreateProjectDrawer';

const STATUS_CONFIG: Record<string, { label: string; bg: string; dot: string; bar: string }> = {
  'In Progress': { label: 'In Progress', bg: 'bg-blue-500/10 text-blue-600 border-blue-500/20',       dot: 'bg-blue-500',    bar: 'bg-blue-500'    },
  'Pending':     { label: 'Pending',     bg: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',  dot: 'bg-yellow-500',  bar: 'bg-yellow-500'  },
  'Done':        { label: 'Done',        bg: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20', dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
  'Overdue':     { label: 'Overdue',     bg: 'bg-red-500/10 text-red-500 border-red-500/20',            dot: 'bg-red-500',     bar: 'bg-red-500'     },
  'Cancelled':   { label: 'Cancelled',   bg: 'bg-slate-100 text-slate-500 border-slate-200',            dot: 'bg-slate-400',   bar: 'bg-slate-300'   },
};

const FILTERS = ['All', 'In Progress', 'Pending', 'Done', 'Overdue'] as const;
type Filter = typeof FILTERS[number];

function daysUntil(dateStr: string) {
  const days = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
  if (days < 0)   return { label: `${Math.abs(days)}d overdue`, cls: 'text-red-500' };
  if (days === 0) return { label: 'Due today',                  cls: 'text-orange-500' };
  if (days <= 7)  return { label: `${days}d left`,              cls: 'text-yellow-600' };
  return              { label: `${days}d left`,              cls: 'text-fl-on-surface-variant/40' };
}

export default function FreelancerProjects() {
  const [filter, setFilter]         = useState<Filter>('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [view, setView]             = useState<'grid' | 'table'>('grid');

  const { data, isLoading, isError, refetch } = useGetProjectsQuery(
    filter !== 'All' ? { status: filter } : undefined
  );
  const allProjects: any[] = data?.projects ?? [];

  const stats = {
    total:   allProjects.length,
    active:  allProjects.filter(p => p.status === 'In Progress').length,
    overdue: allProjects.filter(p => p.status === 'Overdue').length,
    done:    allProjects.filter(p => p.status === 'Done').length,
    revenue: allProjects.reduce((s: number, p: any) => s + (p.budget ?? 0), 0),
  };

  return (
    <div className="p-4 md:p-10 max-w-7xl mx-auto min-h-screen pb-24">

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
        <div>
          <span className="text-[0.75rem] font-black tracking-[0.3em] uppercase text-fl-secondary mb-3 block">Portfolio Directory</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-none font-outfit uppercase">Projects.</h1>
          <p className="text-lg text-fl-on-surface-variant max-w-2xl leading-relaxed font-medium mt-3">
            Manage assignments, track milestones, and deliver outstanding work.
          </p>
        </div>
        <button onClick={() => setIsDrawerOpen(true)}
          className="flex items-center gap-3 px-8 py-4 freelancer-gradient text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] shadow-xl shadow-fl-primary/20 active:scale-95 transition-all hover:brightness-110 shrink-0">
          <Plus className="w-5 h-5" /> New Project
        </button>
      </motion.div>

      {/* Stats */}
      {!isLoading && !isError && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          {[
            { label: 'Total',    value: stats.total,                   icon: FolderOpen,   color: 'text-fl-primary'  },
            { label: 'Active',   value: stats.active,                  icon: TrendingUp,   color: 'text-blue-600'    },
            { label: 'Overdue',  value: stats.overdue,                 icon: AlertCircle,  color: 'text-red-500'     },
            { label: 'Done',     value: stats.done,                    icon: CheckCircle2, color: 'text-emerald-600' },
            { label: 'Pipeline', value: formatCurrency(stats.revenue), icon: DollarSign,   color: 'text-fl-secondary'},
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

      {/* Filters + view toggle */}
      <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
        <div className="flex bg-fl-surface-low p-1.5 rounded-2xl gap-1 border border-fl-outline-variant/10 shadow-inner flex-wrap">
          {FILTERS.map(tab => (
            <button key={tab} onClick={() => setFilter(tab)}
              className={cn('px-5 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all whitespace-nowrap',
                filter === tab ? 'bg-white text-fl-primary shadow-sm' : 'text-fl-on-surface-variant/40 hover:text-fl-primary')}>
              {tab}
              {tab !== 'All' && (
                <span className="ml-1.5 opacity-50">{allProjects.filter(p => p.status === tab).length}</span>
              )}
            </button>
          ))}
        </div>
        <div className="flex bg-fl-surface-low p-1 rounded-xl border border-fl-outline-variant/10 gap-1">
          {(['grid', 'table'] as const).map(v => (
            <button key={v} onClick={() => setView(v)}
              className={cn('px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all',
                view === v ? 'bg-white text-fl-primary shadow-sm' : 'text-fl-on-surface-variant/40 hover:text-fl-primary')}>
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-32 gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
          <span className="text-sm font-medium text-fl-on-surface-variant">Loading projects...</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-fl-error/50" />
          <p className="font-black text-fl-primary uppercase font-outfit">Failed to load projects</p>
          <button onClick={() => refetch()} className="text-fl-secondary font-black text-[10px] uppercase tracking-widest hover:underline">Retry</button>
        </div>
      ) : allProjects.length === 0 ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-32 gap-6 text-center">
          <div className="w-24 h-24 rounded-[2rem] bg-fl-surface-low border border-fl-outline-variant/20 flex items-center justify-center">
            <FolderOpen className="w-12 h-12 text-fl-on-surface-variant/20" />
          </div>
          <div>
            <p className="font-black text-2xl text-fl-primary uppercase font-outfit tracking-tighter">No projects yet</p>
            <p className="text-fl-on-surface-variant/60 font-medium mt-2">Create your first project to get started.</p>
          </div>
          <button onClick={() => setIsDrawerOpen(true)}
            className="flex items-center gap-2 px-8 py-4 freelancer-gradient text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-fl-primary/20 hover:brightness-110 transition-all">
            <Plus className="w-4 h-4" /> Create First Project
          </button>
        </motion.div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {allProjects.map((proj: any, idx: number) => {
              const cfg      = STATUS_CONFIG[proj.status] ?? STATUS_CONFIG['Pending'];
              const progress = proj.progress ?? 0;
              const deadline = proj.deadline ? daysUntil(proj.deadline) : null;
              const isDone   = proj.status === 'Done' || proj.status === 'Cancelled';
              const taskSummary = proj.taskSummary ?? { total: 0, Done: 0 };

              return (
                <motion.div key={proj._id} layout
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}>
                  <Link href={`/dashboard/freelancer/projects/${proj._id}`}
                    className={cn('group block rounded-[2rem] p-8 border transition-all hover:-translate-y-1 ambient-shadow h-full',
                      isDone
                        ? 'bg-fl-surface-lowest/60 border-fl-outline-variant/10 opacity-75 hover:opacity-100'
                        : 'bg-fl-surface-lowest border-fl-outline-variant/30 hover:border-fl-primary/20')}>

                    <div className="flex items-start justify-between mb-6">
                      <span className={cn('text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border flex items-center gap-1.5', cfg.bg)}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />{cfg.label}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-fl-surface-low border border-fl-outline-variant/20 flex items-center justify-center group-hover:bg-fl-primary group-hover:border-transparent transition-all">
                        <ArrowRight className="w-4 h-4 text-fl-on-surface-variant/40 group-hover:text-white transition-colors" />
                      </div>
                    </div>

                    <h3 className="text-xl font-black text-fl-primary tracking-tighter font-outfit uppercase leading-tight mb-1 group-hover:text-fl-secondary transition-colors">
                      {proj.name}
                    </h3>
                    <p className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 mb-4">
                      {proj.clientId?.name ?? '—'}
                    </p>
                    {proj.description && (
                      <p className="text-sm text-fl-on-surface-variant/60 font-medium leading-relaxed mb-5 line-clamp-2">{proj.description}</p>
                    )}

                    {/* Tags */}
                    {proj.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {proj.tags.slice(0, 3).map((tag: string) => (
                          <span key={tag} className="px-2 py-0.5 bg-fl-surface-low rounded-full text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 border border-fl-outline-variant/20">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Progress */}
                    <div className="space-y-2 mt-auto">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/50">
                          {taskSummary.Done}/{taskSummary.total} tasks
                        </span>
                        <span className="text-xs font-black text-fl-primary">{progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-fl-surface-high rounded-full overflow-hidden p-0.5">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }}
                          transition={{ duration: 1, delay: 0.2 + idx * 0.05 }}
                          className={cn('h-full rounded-full', cfg.bar)} />
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-fl-outline-variant/10">
                      <div className="flex items-center gap-1.5 text-[10px] font-medium text-fl-on-surface-variant/50">
                        <Calendar className="w-3.5 h-3.5" />
                        {proj.deadline
                          ? new Date(proj.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                          : 'No deadline'}
                      </div>
                      <div className="flex items-center gap-3">
                        {deadline && !isDone && (
                          <span className={cn('text-[10px] font-black uppercase tracking-widest', deadline.cls)}>{deadline.label}</span>
                        )}
                        {proj.budget > 0 && (
                          <span className="text-[10px] font-black text-fl-primary">{formatCurrency(proj.budget)}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* Add new card */}
          <motion.button initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: allProjects.length * 0.05 }}
            onClick={() => setIsDrawerOpen(true)}
            className="rounded-[2rem] p-8 border-2 border-dashed border-fl-outline-variant/30 flex flex-col items-center justify-center gap-4 text-fl-on-surface-variant hover:border-fl-secondary/50 hover:bg-fl-surface-low/30 transition-all group min-h-[280px]">
            <div className="w-16 h-16 rounded-[1.5rem] bg-fl-surface-low flex items-center justify-center group-hover:bg-fl-secondary-container transition-all shadow-sm">
              <Plus className="w-7 h-7 text-fl-on-surface-variant/40 group-hover:text-fl-primary transition-colors" />
            </div>
            <div className="text-center">
              <p className="font-black text-lg uppercase tracking-tighter text-fl-primary font-outfit">New Project</p>
              <p className="text-xs font-medium text-fl-on-surface-variant/50 mt-1">Connect a client and start tracking</p>
            </div>
          </motion.button>
        </div>
      ) : (
        /* Table view */
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
          className="bg-fl-surface-lowest rounded-[2rem] ambient-shadow border border-fl-outline-variant/30 overflow-hidden">
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-fl-surface-low/30 text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/40 border-b border-fl-outline-variant/10">
                  <th className="px-8 py-5 text-left">Project</th>
                  <th className="px-6 py-5 text-left">Client</th>
                  <th className="px-6 py-5 text-left">Status</th>
                  <th className="px-6 py-5 text-left">Deadline</th>
                  <th className="px-6 py-5 text-left">Progress</th>
                  <th className="px-6 py-5 text-left">Budget</th>
                  <th className="px-8 py-5 text-right">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fl-outline-variant/5">
                <AnimatePresence mode="popLayout">
                  {allProjects.map((proj: any) => {
                    const cfg      = STATUS_CONFIG[proj.status] ?? STATUS_CONFIG['Pending'];
                    const progress = proj.progress ?? 0;
                    return (
                      <motion.tr layout key={proj._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="group hover:bg-fl-surface-low/30 transition-colors">
                        <td className="px-8 py-6">
                          <div className="font-black text-fl-primary uppercase tracking-tighter text-sm font-outfit">{proj.name}</div>
                          {proj.description && <div className="text-[10px] text-fl-on-surface-variant/50 font-medium mt-1 truncate max-w-[220px]">{proj.description}</div>}
                        </td>
                        <td className="px-6 py-6 text-sm font-bold text-fl-on-surface-variant uppercase tracking-tight">{proj.clientId?.name ?? '—'}</td>
                        <td className="px-6 py-6">
                          <span className={cn('px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border flex items-center gap-1.5 w-fit', cfg.bg)}>
                            <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />{cfg.label}
                          </span>
                        </td>
                        <td className="px-6 py-6 text-sm font-black text-fl-primary font-outfit uppercase">
                          {proj.deadline ? new Date(proj.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                        </td>
                        <td className="px-6 py-6">
                          <div className="w-full max-w-[140px]">
                            <div className="flex justify-between text-[10px] font-black text-fl-primary mb-1.5"><span>{progress}%</span></div>
                            <div className="w-full h-1.5 bg-fl-surface-high rounded-full overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1 }}
                                className={cn('h-full rounded-full', cfg.bar)} />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6 text-sm font-bold text-fl-on-surface-variant/70">{proj.budget > 0 ? formatCurrency(proj.budget) : '—'}</td>
                        <td className="px-8 py-6 text-right">
                          <Link href={`/dashboard/freelancer/projects/${proj._id}`}
                            className="p-2.5 bg-fl-surface-low text-fl-on-surface-variant/40 hover:text-fl-primary transition-all rounded-xl border border-transparent hover:border-fl-outline-variant/30 hover:bg-white shadow-sm inline-flex items-center justify-center">
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          <div className="px-8 py-5 bg-fl-surface-low/30 border-t border-fl-outline-variant/10 flex justify-between items-center">
            <span className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-widest">
              {allProjects.length} project{allProjects.length !== 1 ? 's' : ''}
            </span>
            <button onClick={() => setIsDrawerOpen(true)}
              className="flex items-center gap-2 text-fl-secondary font-black text-[10px] uppercase tracking-widest hover:underline">
              <Plus className="w-4 h-4" /> New Project
            </button>
          </div>
        </motion.div>
      )}

      <CreateProjectDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onCreated={() => refetch()}
      />
    </div>
  );
}
