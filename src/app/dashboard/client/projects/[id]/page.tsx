'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { use } from 'react';
import Link from 'next/link';
import {
  CheckCircle2, Clock, AlertCircle, Circle, ChevronLeft,
  Calendar, Receipt, Loader2, TrendingUp, FileText, User
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import { useGetClientProjectByIdQuery } from '@/store/api/projectsApi';

// ── Task status config ────────────────────────────────────────────────────────
const TASK_CONFIG: Record<string, { icon: React.ElementType; iconColor: string; badge: string }> = {
  'Done':        { icon: CheckCircle2, iconColor: 'text-green-500',              badge: 'bg-green-500/10 text-green-600 border-green-500/20'       },
  'In Progress': { icon: Clock,        iconColor: 'text-blue-500',               badge: 'bg-blue-500/10 text-blue-600 border-blue-500/20'          },
  'Pending':     { icon: Circle,       iconColor: 'text-md-on-surface-variant/40', badge: 'bg-md-surface-container-high text-md-on-surface-variant border-md-outline-variant/30' },
  'Overdue':     { icon: AlertCircle,  iconColor: 'text-red-500',                badge: 'bg-red-500/10 text-red-500 border-red-500/20'             },
};

const INVOICE_STATUS: Record<string, string> = {
  'Paid':      'bg-green-500/10 text-green-600 border-green-500/20',
  'Unpaid':    'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  'Review':    'bg-orange-500/10 text-orange-500 border-orange-500/20',
  'Cancelled': 'bg-md-surface-container-high text-md-on-surface-variant border-md-outline-variant/30',
};

const PROJECT_STATUS: Record<string, { bg: string; dot: string }> = {
  'In Progress': { bg: 'bg-blue-500/10 text-blue-600 border-blue-500/20',    dot: 'bg-blue-500'   },
  'Pending':     { bg: 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20', dot: 'bg-yellow-500' },
  'Done':        { bg: 'bg-green-500/10 text-green-600 border-green-500/20',  dot: 'bg-green-500'  },
  'Overdue':     { bg: 'bg-red-500/10 text-red-500 border-red-500/20',        dot: 'bg-red-500'    },
  'Cancelled':   { bg: 'bg-md-surface-container-high text-md-on-surface-variant border-md-outline-variant/30', dot: 'bg-md-on-surface-variant/30' },
};

export default function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, isError } = useGetClientProjectByIdQuery(id);

  if (isLoading) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow flex items-center justify-center gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-md-primary" />
          <span className="text-sm font-medium text-md-on-surface-variant">Loading project...</span>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  if (isError || !data?.project) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow flex flex-col items-center justify-center gap-4 text-center px-8">
          <AlertCircle className="w-12 h-12 text-red-500/50" />
          <p className="font-black text-xl text-md-primary uppercase font-outfit">Project not found</p>
          <Link href="/dashboard/client/projects" className="text-[10px] font-black uppercase tracking-widest text-md-primary hover:underline flex items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> Back to Projects
          </Link>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  const { project, invoices = [] } = data;
  const tasks: any[]    = project.tasks ?? [];
  const progress        = project.progress ?? 0;
  const taskSummary     = project.taskSummary ?? { total: 0, Done: 0, 'In Progress': 0, Pending: 0, Overdue: 0 };
  const statusCfg       = PROJECT_STATUS[project.status] ?? PROJECT_STATUS['Pending'];
  const freelancerName  = project.freelancerId?.businessName || project.freelancerId?.name || '—';

  const totalInvoiced   = invoices.reduce((s: number, i: any) => s + i.amount, 0);
  const totalPaid       = invoices.filter((i: any) => i.status === 'Paid').reduce((s: number, i: any) => s + i.amount, 0);
  const totalUnpaid     = invoices.filter((i: any) => i.status === 'Unpaid').reduce((s: number, i: any) => s + i.amount, 0);

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />

      <main className="pt-32 pb-24 px-8 max-w-7xl mx-auto w-full">

        {/* Back */}
        <Link href="/dashboard/client/projects"
          className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60 hover:text-md-primary transition-colors mb-10">
          <ChevronLeft className="w-4 h-4" /> All Projects
        </Link>

        {/* Header */}
        <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className={cn('text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border flex items-center gap-1.5', statusCfg.bg)}>
                  <span className={cn('w-1.5 h-1.5 rounded-full', statusCfg.dot)} />
                  {project.status}
                </span>
                {project.freelancerId && (
                  <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> {freelancerName}
                  </span>
                )}
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-md-primary tracking-tighter font-outfit leading-none uppercase">
                {project.name}
              </h1>
              {project.description && (
                <p className="text-md-on-surface-variant font-medium max-w-2xl leading-relaxed">{project.description}</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              {project.budget > 0 && (
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50">Budget</p>
                  <p className="text-2xl font-black text-md-primary font-outfit tracking-tighter">{formatCurrency(project.budget)}</p>
                </div>
              )}
              {project.deadline && (
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50">Deadline</p>
                  <p className="text-sm font-bold text-md-primary">
                    {new Date(project.deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Progress bar */}
          <div className="bg-md-surface-container-lowest p-8 rounded-[2rem] border border-md-outline-variant/30 ambient-shadow">
            <div className="flex justify-between items-end mb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60 mb-1">Overall Progress</p>
                <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50">
                  <span className="text-green-600">{taskSummary.Done} done</span>
                  <span className="text-blue-600">{taskSummary['In Progress']} in progress</span>
                  <span>{taskSummary.Pending} pending</span>
                  {taskSummary.Overdue > 0 && <span className="text-red-500">{taskSummary.Overdue} overdue</span>}
                </div>
              </div>
              <span className="text-4xl font-black text-md-primary font-outfit tracking-tighter">{progress}%</span>
            </div>
            <div className="h-3 w-full bg-md-surface-container-low rounded-full overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1.2, delay: 0.3 }}
                className="h-full bg-gradient-to-r from-md-secondary-container to-md-secondary rounded-full shadow-sm"
              />
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

          {/* Tasks */}
          <section className="lg:col-span-8 space-y-6">
            <h2 className="text-2xl font-black text-md-primary tracking-tighter font-outfit uppercase">
              Tasks <span className="text-md-on-surface-variant/40 text-lg">({tasks.length})</span>
            </h2>

            {tasks.length === 0 ? (
              <div className="py-16 text-center bg-md-surface-container-low/30 rounded-[2rem] border border-dashed border-md-outline-variant">
                <FileText className="w-10 h-10 text-md-on-surface-variant/20 mx-auto mb-3" />
                <p className="text-sm font-black uppercase tracking-widest text-md-on-surface-variant/40">No tasks yet</p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                className="bg-md-surface-container-lowest rounded-[2rem] overflow-hidden border border-md-outline-variant/30 ambient-shadow divide-y divide-md-outline-variant/20"
              >
                {tasks.map((task: any, idx: number) => {
                  const cfg = TASK_CONFIG[task.status] ?? TASK_CONFIG['Pending'];
                  const Icon = cfg.icon;
                  const isDue = task.due && task.status !== 'Done';
                  const dueDate = task.due ? new Date(task.due) : null;
                  const isOverdue = dueDate && dueDate < new Date() && task.status !== 'Done';

                  return (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + idx * 0.04 }}
                      className={cn(
                        'flex items-center justify-between gap-4 px-8 py-6 transition-colors',
                        task.status === 'Done' ? 'opacity-60' : 'hover:bg-md-surface-container-low/50'
                      )}
                    >
                      <div className="flex items-center gap-5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-md-surface-container-low border border-md-outline-variant/20 flex items-center justify-center shrink-0">
                          <Icon className={cn('w-5 h-5', cfg.iconColor)} />
                        </div>
                        <div className="min-w-0">
                          <p className={cn(
                            'font-black text-md-primary tracking-tight uppercase text-sm truncate',
                            task.status === 'Done' && 'line-through text-md-on-surface-variant/50'
                          )}>
                            {task.text}
                          </p>
                          {isDue && dueDate && (
                            <p className={cn('text-[10px] font-medium mt-0.5 flex items-center gap-1', isOverdue ? 'text-red-500' : 'text-md-on-surface-variant/50')}>
                              <Calendar className="w-3 h-3" />
                              {dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              {isOverdue && ' · Overdue'}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className={cn('text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border shrink-0', cfg.badge)}>
                        {task.status}
                      </span>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </section>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">

            {/* Invoice summary */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="bg-md-surface-container-lowest rounded-[2rem] border border-md-outline-variant/30 ambient-shadow overflow-hidden">
              <div className="px-8 py-6 border-b border-md-outline-variant/20 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center">
                  <Receipt className="w-4 h-4 text-md-primary" />
                </div>
                <h3 className="font-black text-md-primary uppercase tracking-widest text-[10px]">Invoices</h3>
              </div>

              {invoices.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/40">No invoices yet</p>
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  {/* Financial summary */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-md-surface-container-low rounded-xl p-4">
                      <p className="text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-1">Paid</p>
                      <p className="text-lg font-black text-green-600 font-outfit tracking-tighter">{formatCurrency(totalPaid)}</p>
                    </div>
                    <div className="bg-md-surface-container-low rounded-xl p-4">
                      <p className="text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-1">Unpaid</p>
                      <p className="text-lg font-black text-yellow-600 font-outfit tracking-tighter">{formatCurrency(totalUnpaid)}</p>
                    </div>
                  </div>

                  {/* Invoice list */}
                  <div className="space-y-2">
                    {invoices.map((inv: any) => (
                      <Link key={inv._id} href={`/dashboard/client/invoices`}
                        className="flex items-center justify-between p-4 rounded-xl bg-md-surface-container-low hover:bg-md-surface-container-highest transition-colors group">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-md-primary">{inv.invoiceNumber}</p>
                          <p className="text-xs font-medium text-md-on-surface-variant/60 mt-0.5">
                            {new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-black text-md-primary">{formatCurrency(inv.amount)}</p>
                          <span className={cn('text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border', INVOICE_STATUS[inv.status] ?? '')}>
                            {inv.status}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>

                  <div className="pt-3 border-t border-md-outline-variant/20 flex justify-between items-center">
                    <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50">Total Invoiced</span>
                    <span className="text-base font-black text-md-primary font-outfit">{formatCurrency(totalInvoiced)}</span>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Project details card */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
              className="bg-md-surface-container-lowest rounded-[2rem] border border-md-outline-variant/30 ambient-shadow overflow-hidden">
              <div className="px-8 py-6 border-b border-md-outline-variant/20 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-md-primary" />
                </div>
                <h3 className="font-black text-md-primary uppercase tracking-widest text-[10px]">Project Details</h3>
              </div>
              <div className="p-6 space-y-4">
                {[
                  { label: 'Freelancer', value: freelancerName },
                  { label: 'Status',     value: project.status },
                  { label: 'Budget',     value: project.budget > 0 ? formatCurrency(project.budget) : '—' },
                  { label: 'Deadline',   value: project.deadline ? new Date(project.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
                  { label: 'Tasks',      value: `${taskSummary.total} total` },
                  { label: 'Started',    value: new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-md-outline-variant/10 last:border-0">
                    <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50">{label}</span>
                    <span className="text-xs font-bold text-md-primary">{value}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Tags */}
            {project.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag: string) => (
                  <span key={tag} className="px-3 py-1.5 bg-md-surface-container-lowest border border-md-outline-variant/30 rounded-full text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </aside>
        </div>
      </main>

      <DashboardFooter />
    </div>
  );
}
