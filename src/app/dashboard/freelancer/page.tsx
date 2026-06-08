'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  DollarSign, 
  CalendarDays, 
  ListTodo,
  MoreHorizontal,
  Clock,
  Eye,
  CheckCircle2,
  AlertCircle,
  Users,
  TrendingUp,
  XCircle
} from 'lucide-react';
import Link from 'next/link';
import { cn, formatCurrency } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useGetFreelancerDashboardQuery } from '@/store/api/dashboardApi';

// ── Types ────────────────────────────────────────────────────────────────────

interface FreelancerDashboardData {
  stats: {
    activeProjects: number;
    totalProjects: number;
    totalClients: number;
    upcoming48Count: number;
    unpaidTotal: number;
    unpaidCount: number;
    reviewCount: number;
    overdueTaskCount: number;
    pendingTaskCount: number;
    monthlyRevenue: number;
  };
  upcoming48: any[];
  pendingTasks: any[];
  recentInvoices: any[];
  projectHealth: any[];
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function statusColor(status: string) {
  switch (status) {
    case 'Paid':    return 'bg-fl-secondary-container/20 text-fl-secondary';
    case 'Unpaid':  return 'bg-slate-200/50 text-slate-500';
    case 'Overdue': return 'bg-fl-error/10 text-fl-error';
    case 'Review':  return 'bg-amber-100 text-amber-700';
    default:        return 'bg-fl-surface-low text-fl-on-surface-variant';
  }
}

function priorityLabel(task: any) {
  if (task.status === 'Overdue') return { label: 'Overdue', cls: 'text-fl-error' };
  if (task.status === 'In Progress') return { label: 'In Progress', cls: 'text-fl-secondary' };
  return { label: 'Pending', cls: 'text-fl-on-surface-variant/60' };
}

function formatAptTime(dateStr: string, time: string) {
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return `Today, ${time}`;
  if (date.toDateString() === tomorrow.toDateString()) return `Tomorrow, ${time}`;
  return `${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${time}`;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function FreelancerDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useGetFreelancerDashboardQuery();

  const errorMessage = error 
    ? (typeof error === 'object' && 'data' in error ? (error.data as any)?.message : 'Synchronization failed.') 
    : null;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-fl-primary/20 border-t-fl-primary rounded-full"
        />
        <p className="text-[10px] uppercase tracking-[0.4em] font-black text-fl-primary animate-pulse">
          Synchronizing workspace...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="p-8 bg-fl-error/5 rounded-[3rem] border border-fl-error/10 space-y-6 max-w-md">
          <AlertCircle className="w-16 h-16 text-fl-error mx-auto" />
          <h2 className="text-3xl font-black text-fl-primary uppercase font-outfit">Connection Error</h2>
          <p className="text-fl-on-surface-variant font-medium">{errorMessage || 'Could not synchronize your workspace.'}</p>
          <button
            onClick={() => refetch()}
            className="w-full bg-fl-primary text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all"
          >
            Retry Synchronization
          </button>
        </div>
      </div>
    );
  }

  const { stats, upcoming48, pendingTasks, recentInvoices } = data;

  const dashboardStats = [
    {
      label: 'Active Projects',
      value: stats.activeProjects.toString().padStart(2, '0'),
      change: `${stats.totalProjects} Total`,
      icon: Briefcase,
    },
    {
      label: 'Unpaid Invoices',
      value: formatCurrency(stats.unpaidTotal),
      change: `${stats.unpaidCount} Outstanding`,
      icon: DollarSign,
    },
    {
      label: 'Upcoming (48h)',
      value: stats.upcoming48Count.toString().padStart(2, '0'),
      change: upcoming48[0] ? `Next: ${upcoming48[0].time}` : 'Clear schedule',
      icon: CalendarDays,
    },
    {
      label: 'Pending Tasks',
      value: stats.pendingTaskCount.toString().padStart(2, '0'),
      change: stats.overdueTaskCount > 0 ? `${stats.overdueTaskCount} Overdue` : 'All on track',
      icon: ListTodo,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      {/* Page Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <p className="text-[0.75rem] uppercase tracking-[0.3em] font-black text-fl-secondary mb-3 block">Architectural Workspace</p>
        <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-none mb-6 font-outfit uppercase">
          Ready to build, {user?.name.split(' ')[0]}.
        </h1>
        <p className="text-lg text-fl-on-surface-variant max-w-2xl leading-relaxed font-medium">
          {stats.monthlyRevenue > 0
            ? `${formatCurrency(stats.monthlyRevenue)} synchronized this month. ${stats.activeProjects} architectural missions in progress.`
            : 'Your creative environment is optimized and all active parameters are performing within design specifications.'}
        </p>
      </motion.header>

      {/* 4-Stat Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {dashboardStats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              'p-8 rounded-[2rem] border border-fl-outline-variant/30 flex shadow-sm flex-col justify-between min-h-[220px] transition-all hover:-translate-y-1 ambient-shadow',
              i === 1 ? 'bg-fl-primary text-white' : 'bg-fl-surface-lowest'
            )}
          >
            <div className="space-y-4">
              <div className={cn(
                'w-12 h-12 rounded-2xl flex items-center justify-center',
                i === 1 ? 'bg-white/10' : 'bg-fl-surface-low'
              )}>
                <stat.icon className={cn('w-5 h-5', i === 1 ? 'text-fl-secondary-container' : 'text-fl-primary')} />
              </div>
              <h3 className={cn('text-[10px] uppercase tracking-[0.2em] font-black', i === 1 ? 'opacity-60' : 'text-fl-on-surface-variant/60')}>
                {stat.label}
              </h3>
            </div>
            <div>
              <p className={cn('text-3xl font-black tracking-tighter mb-2 font-outfit uppercase truncate', i === 1 ? 'text-white' : 'text-fl-primary')}>
                {stat.value}
              </p>
              <span className={cn('text-xs font-black uppercase tracking-widest', i === 1 ? 'text-fl-secondary-container' : 'text-fl-primary')}>
                {stat.change}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Two Column Layout: Appointments & To-Do */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-10">
        {/* Upcoming Appointments */}
        <motion.section
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-7 flex flex-col"
        >
          <div className="bg-fl-surface-lowest rounded-2xl ghost-border overflow-hidden h-full flex flex-col shadow-sm">
            <div className="px-8 py-6 flex justify-between items-center bg-fl-surface-low/50 border-b border-fl-outline-variant/10">
              <h2 className="text-lg font-black text-fl-primary uppercase tracking-tighter font-outfit">Upcoming Appointments</h2>
              <Link href="/dashboard/freelancer/calendar" className="text-xs font-bold text-fl-secondary hover:underline uppercase tracking-widest">View Calendar</Link>
            </div>
            <div className="p-2 space-y-1 flex-grow">
              {upcoming48.length > 0 ? (
                upcoming48.map((apt: any) => (
                  <div key={apt._id} className="flex items-center justify-between p-4 hover:bg-fl-surface-low rounded-xl transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-fl-primary text-white flex items-center justify-center text-sm font-black shadow-sm">
                        {apt.clientId?.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'FP'}
                      </div>
                      <div>
                        <h4 className="font-bold text-fl-on-surface">{apt.clientId?.name || 'Client'}</h4>
                        <p className="text-xs font-medium text-fl-on-surface-variant/70">{apt.title}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-fl-primary text-sm">{formatAptTime(apt.date, apt.time)}</p>
                      <p className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-widest">{apt.type || 'Meeting'}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center space-y-3">
                  <CalendarDays className="w-10 h-10 text-fl-on-surface-variant/20 mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/40">Clean 48 hours. Use your time wisely.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>

        {/* My To-Do List (Pending Tasks) */}
        <motion.section
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="lg:col-span-5"
        >
          <div className="bg-fl-surface-lowest rounded-2xl ghost-border h-full flex flex-col shadow-sm">
            <div className="px-8 py-6 flex justify-between items-center border-b border-fl-outline-variant/20">
              <h2 className="text-lg font-black text-fl-primary uppercase tracking-tighter font-outfit">My To-Do List</h2>
              <button className="p-2 hover:bg-fl-surface-low rounded-lg transition-colors">
                <MoreHorizontal className="w-5 h-5 text-fl-outline" />
              </button>
            </div>
            <div className="p-6 space-y-4 flex-grow">
              {pendingTasks.length > 0 ? (
                pendingTasks.map((task: any) => {
                  const { label, cls } = priorityLabel(task);
                  return (
                    <div key={task._id} className="flex items-start gap-4 p-3 rounded-xl hover:bg-fl-surface-low/50 transition-colors">
                      <input type="checkbox" readOnly className="mt-1 w-5 h-5 rounded-lg border-fl-outline-variant text-fl-secondary focus:ring-fl-secondary/20 transition-all cursor-pointer" />
                      <div>
                        <h4 className="font-bold text-[13px] text-fl-on-surface leading-snug">{task.text}</h4>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-[9px] px-2 py-0.5 rounded-full bg-fl-primary-container text-white font-black uppercase tracking-tighter">
                            {task.projectName}
                          </span>
                          <span className={cn('text-[9px] font-black flex items-center gap-1 uppercase tracking-widest', cls)}>
                            <Clock className="w-3 h-3" />
                            {task.due ? new Date(task.due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : label}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-fl-secondary/30 mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/40">All tasks cleared. Architecture is complete.</p>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-fl-outline-variant/10">
              <Link href="/dashboard/freelancer/projects" className="block w-full py-4 bg-fl-surface-low text-fl-primary font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-fl-surface-high transition-all active:scale-95 shadow-sm text-center">
                + View All Projects & Tasks
              </Link>
            </div>
          </div>
        </motion.section>
      </div>

      {/* Recent Invoices Table */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <div className="bg-fl-surface-lowest rounded-2xl ghost-border overflow-hidden shadow-sm">
          <div className="px-8 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-fl-surface-low/50 border-b border-fl-outline-variant/10 gap-4">
            <h2 className="text-lg font-black text-fl-primary uppercase tracking-tighter font-outfit">Recent Invoices</h2>
            <Link href="/dashboard/freelancer/invoices" className="text-[10px] font-black text-fl-secondary hover:underline uppercase tracking-[0.2em]">View All Invoices</Link>
          </div>
          <div className="overflow-x-auto">
            {recentInvoices.length > 0 ? (
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="border-b border-fl-outline-variant/10">
                    <th className="px-8 py-4 text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em]">Client</th>
                    <th className="px-8 py-4 text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em]">Invoice #</th>
                    <th className="px-8 py-4 text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em]">Amount</th>
                    <th className="px-8 py-4 text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em]">Status</th>
                    <th className="px-8 py-4 text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em]">Due Date</th>
                    <th className="px-8 py-4 text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em] text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-fl-outline-variant/5">
                  {recentInvoices.map((inv: any) => {
                    const initials = inv.clientId?.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || '??';
                    return (
                      <tr key={inv._id} className="hover:bg-fl-surface-low/30 transition-colors group">
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-fl-primary-container text-white flex items-center justify-center text-[10px] font-black shadow-sm">
                              {initials}
                            </div>
                            <span className="font-bold text-fl-primary text-sm">{inv.clientId?.name || 'Unknown Client'}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-xs font-mono font-bold text-fl-on-surface-variant/70">{inv.invoiceNumber}</td>
                        <td className="px-8 py-5 font-black text-fl-primary tracking-tight text-sm">{formatCurrency(inv.amount)}</td>
                        <td className="px-8 py-5">
                          <span className={cn('px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-1.5 shadow-sm', statusColor(inv.status))}>
                            {inv.status === 'Paid' && <CheckCircle2 className="w-3 h-3" />}
                            {inv.status === 'Overdue' && <XCircle className="w-3 h-3" />}
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-xs font-medium text-fl-on-surface-variant/70">
                          {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                        </td>
                        <td className="px-8 py-5 text-right">
                          <Link href={`/dashboard/freelancer/invoices/${inv._id}`} className="p-2 text-fl-outline hover:text-fl-secondary transition-all hover:bg-fl-surface-low rounded-lg inline-block">
                            <Eye className="w-5 h-5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <div className="py-16 text-center space-y-4">
                <DollarSign className="w-12 h-12 text-fl-on-surface-variant/20 mx-auto" />
                <p className="text-sm font-black uppercase tracking-widest text-fl-on-surface-variant/40">No invoices on the ledger yet.</p>
              </div>
            )}
          </div>
        </div>
      </motion.section>
    </div>
  );
}

