'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  TrendingUp, Calendar, Clock, Loader2, Layout,
  AlertCircle, CheckCircle2, Circle, Timer
} from 'lucide-react';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import { cn, formatCurrency } from '@/lib/utils';
import { useGetClientProjectsQuery } from '@/store/api/projectsApi';

const STATUS_CONFIG: Record<string, { label: string; bg: string; dot: string }> = {
  'In Progress': { label: 'In Progress', bg: 'bg-blue-500/10 text-blue-600 border-blue-500/20',    dot: 'bg-blue-500'  },
  'Pending':     { label: 'Pending',     bg: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', dot: 'bg-yellow-500' },
  'Done':        { label: 'Completed',   bg: 'bg-green-500/10 text-green-600 border-green-500/20',   dot: 'bg-green-500'  },
  'Overdue':     { label: 'Overdue',     bg: 'bg-red-500/10 text-red-500 border-red-500/20',         dot: 'bg-red-500'    },
  'Cancelled':   { label: 'Cancelled',   bg: 'bg-md-surface-container-high text-md-on-surface-variant border-md-outline-variant/30', dot: 'bg-md-on-surface-variant/30' },
};

const FILTERS = ['All', 'In Progress', 'Pending', 'Done', 'Overdue'] as const;
type Filter = typeof FILTERS[number];

function daysUntil(date: string) {
  const diff = new Date(date).getTime() - Date.now();
  const days = Math.ceil(diff / 86400000);
  if (days < 0)  return { label: `${Math.abs(days)}d overdue`, color: 'text-red-500' };
  if (days === 0) return { label: 'Due today',                  color: 'text-orange-500' };
  if (days <= 7)  return { label: `${days}d left`,              color: 'text-yellow-600' };
  return              { label: `${days}d left`,              color: 'text-md-on-surface-variant/60' };
}

export default function ClientProjects() {
  const [filter, setFilter] = useState<Filter>('All');
  const { data, isLoading, isError } = useGetClientProjectsQuery();

  const allProjects: any[] = data?.projects ?? [];
  const projects = filter === 'All' ? allProjects : allProjects.filter(p => p.status === filter);

  // Summary stats
  const stats = {
    total:      allProjects.length,
    active:     allProjects.filter(p => p.status === 'In Progress').length,
    completed:  allProjects.filter(p => p.status === 'Done').length,
    overdue:    allProjects.filter(p => p.status === 'Overdue').length,
  };

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />

      <main className="flex-grow pt-32 pb-24 px-8 max-w-7xl mx-auto w-full">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-12">
          <span className="text-[0.75rem] font-black tracking-[0.3em] uppercase text-md-primary mb-3 block">Client Portal</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-md-primary leading-none mb-4 font-outfit uppercase">Projects.</h1>
          <p className="text-lg text-md-on-surface-variant max-w-2xl leading-relaxed font-medium">
            Track progress, milestones, and deliverables across all your active engagements.
          </p>
        </motion.div>

        {/* Stats strip */}
        {!isLoading && !isError && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Total',     value: stats.total,     icon: Layout,       color: 'text-md-primary' },
              { label: 'Active',    value: stats.active,    icon: TrendingUp,   color: 'text-blue-600'   },
              { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-green-600'  },
              { label: 'Overdue',   value: stats.overdue,   icon: AlertCircle,  color: 'text-red-500'    },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-md-surface-container-lowest rounded-2xl p-5 border border-md-outline-variant/30 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center shrink-0">
                  <Icon className={cn('w-5 h-5', color)} />
                </div>
                <div>
                  <p className="text-2xl font-black text-md-primary font-outfit tracking-tighter leading-none">{value}</p>
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60 mt-0.5">{label}</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* Filter pills */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.15 }}
          className="flex gap-3 mb-10 overflow-x-auto pb-1 no-scrollbar">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn(
                'px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all shrink-0',
                filter === f
                  ? 'bg-md-primary text-md-on-primary shadow-md shadow-md-primary/20'
                  : 'bg-md-surface-container-lowest border border-md-outline-variant/30 text-md-on-surface-variant hover:bg-md-surface-container-highest'
              )}>
              {f}
              {f !== 'All' && (
                <span className="ml-1.5 opacity-60">
                  {allProjects.filter(p => p.status === f).length}
                </span>
              )}
            </button>
          ))}
        </motion.div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-32 gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-md-primary" />
            <span className="text-sm font-medium text-md-on-surface-variant">Loading projects...</span>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
            <AlertCircle className="w-12 h-12 text-red-500/50" />
            <p className="font-black text-md-primary uppercase font-outfit">Failed to load projects</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-5 text-center">
            <div className="w-20 h-20 rounded-[2rem] bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center">
              <Layout className="w-10 h-10 text-md-on-surface-variant/20" />
            </div>
            <div>
              <p className="font-black text-xl text-md-primary uppercase font-outfit tracking-tighter">No projects found</p>
              <p className="text-sm text-md-on-surface-variant font-medium mt-2">
                {filter === 'All' ? 'Your freelancer hasn\'t created any projects yet.' : `No ${filter.toLowerCase()} projects.`}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {projects.map((project: any, idx: number) => {
              const cfg      = STATUS_CONFIG[project.status] ?? STATUS_CONFIG['Pending'];
              const progress = project.progress ?? 0;
              const taskSummary = project.taskSummary ?? { total: 0, done: 0 };
              const deadline = project.deadline ? daysUntil(project.deadline) : null;
              const freelancerName = project.freelancerId?.businessName || project.freelancerId?.name;
              const isDone = project.status === 'Done' || project.status === 'Cancelled';

              return (
                <Link key={project._id} href={`/dashboard/client/projects/${project._id}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    className={cn(
                      'group rounded-[2rem] p-8 border transition-all hover:-translate-y-1 ambient-shadow cursor-pointer flex flex-col h-full',
                      isDone
                        ? 'bg-md-surface-container-lowest/50 border-md-outline-variant/10 opacity-75 hover:opacity-100'
                        : 'bg-md-surface-container-lowest border-md-outline-variant/30 hover:border-md-primary/20'
                    )}
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between mb-6">
                      <span className={cn('text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border flex items-center gap-1.5', cfg.bg)}>
                        <span className={cn('w-1.5 h-1.5 rounded-full', cfg.dot)} />
                        {cfg.label}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-md-primary" />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl font-black text-md-primary tracking-tighter font-outfit uppercase leading-tight mb-2 group-hover:text-md-secondary transition-colors">
                      {project.name}
                    </h3>
                    {freelancerName && (
                      <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-5">
                        {freelancerName}
                      </p>
                    )}

                    {/* Progress */}
                    <div className="mt-auto space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60">
                          {taskSummary.done}/{taskSummary.total} tasks
                        </span>
                        <span className="text-xs font-black text-md-primary">{progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-md-surface-container-low rounded-full overflow-hidden p-0.5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progress}%` }}
                          transition={{ duration: 1, delay: 0.3 + idx * 0.06 }}
                          className={cn('h-full rounded-full', isDone ? 'bg-green-500/50' : 'bg-gradient-to-r from-md-secondary-container to-md-secondary')}
                        />
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-6 pt-5 border-t border-md-outline-variant/20">
                      <div className="flex items-center gap-1.5 text-[10px] font-medium text-md-on-surface-variant/60">
                        <Calendar className="w-3.5 h-3.5" />
                        {project.deadline
                          ? new Date(project.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                          : 'No deadline'}
                      </div>
                      {deadline && !isDone && (
                        <span className={cn('text-[10px] font-black uppercase tracking-widest', deadline.color)}>
                          {deadline.label}
                        </span>
                      )}
                      {project.budget > 0 && (
                        <span className="text-[10px] font-black text-md-primary">
                          {formatCurrency(project.budget)}
                        </span>
                      )}
                    </div>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <DashboardFooter />
    </div>
  );
}
