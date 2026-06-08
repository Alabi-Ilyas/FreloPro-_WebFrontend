'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ChevronRight, Building2, CalendarDays, PlusCircle, AlarmClock,
  CheckCircle2, AlertCircle, Edit2, Trash2, Receipt, Loader2, Circle, Clock
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { AddTaskModal } from '@/components/dashboard/AddTaskModal';
import { useGetProjectByIdQuery, useUpdateTaskStatusMutation, useDeleteTaskMutation } from '@/store/api/freelancerApi';

const TASK_STATUS_COLORS: Record<string, string> = {
  'Done':        'bg-green-100 text-green-700',
  'In Progress': 'bg-fl-secondary-container/20 text-fl-primary',
  'Pending':     'bg-slate-100 text-slate-500',
  'Overdue':     'bg-red-100 text-red-700',
};

const TASK_ICONS: Record<string, React.ElementType> = {
  'Done':        CheckCircle2,
  'In Progress': Clock,
  'Pending':     Circle,
  'Overdue':     AlertCircle,
};

export default function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useGetProjectByIdQuery(id);
  const [updateTaskStatus] = useUpdateTaskStatusMutation();
  const [deleteTask, { isLoading: deleting }] = useDeleteTaskMutation();

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh] gap-3">
      <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
      <span className="text-sm font-medium text-fl-on-surface-variant">Loading project...</span>
    </div>
  );

  if (isError || !data?.project) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-8">
      <AlertCircle className="w-12 h-12 text-fl-error/50" />
      <p className="font-black text-xl text-fl-primary uppercase font-outfit">Project not found</p>
      <Link href="/dashboard/freelancer/projects" className="text-[10px] font-black uppercase tracking-widest text-fl-secondary hover:underline">
        ← Back to Projects
      </Link>
    </div>
  );

  const { project } = data;
  const tasks: any[]   = project.tasks ?? [];
  const progress       = project.progress ?? 0;
  const clientName     = project.clientId?.name ?? '—';

  const handleToggleStatus = async (task: any) => {
    const next = task.status === 'Done' ? 'Pending' : task.status === 'Pending' ? 'In Progress' : task.status === 'In Progress' ? 'Done' : 'Pending';
    await updateTaskStatus({ projectId: id, taskId: task._id, status: next });
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask({ projectId: id, taskId });
  };

  return (
    <div className="pt-10 px-4 md:px-10 pb-20 max-w-7xl mx-auto font-sans">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 mb-10 text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/50">
        <Link href="/dashboard/freelancer/projects" className="hover:text-fl-secondary transition-colors hover:underline">Projects</Link>
        <ChevronRight className="w-3 h-3 text-fl-on-surface-variant/30" />
        <span className="text-fl-primary">{project.name}</span>
      </nav>

      {/* Project Header */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-fl-surface-lowest p-10 md:p-14 rounded-[2rem] ambient-shadow border border-fl-outline-variant/30 mb-8 relative overflow-hidden">
        <div className="absolute top-10 right-10">
          <span className="bg-fl-secondary-container text-fl-primary px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-sm border border-fl-outline-variant/30">
            {project.status}
          </span>
        </div>
        <div className="max-w-4xl">
          <h1 className="text-[3rem] font-black tracking-tighter text-fl-primary leading-tight font-outfit uppercase mb-6">{project.name}.</h1>
          <div className="flex flex-wrap items-center gap-8 mb-6">
            <div className="flex items-center gap-2.5 text-fl-secondary font-black uppercase tracking-widest text-xs">
              <Building2 className="w-5 h-5" />{clientName}
            </div>
            {project.deadline && (
              <div className="flex items-center gap-2 text-fl-on-surface-variant/60 font-bold text-xs">
                <CalendarDays className="w-5 h-5 text-fl-primary/40" />
                Due {new Date(project.deadline).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </div>
            )}
            {project.budget > 0 && (
              <div className="flex items-center gap-2 text-fl-on-surface-variant/60 font-bold text-xs">
                <Receipt className="w-5 h-5 text-fl-primary/40" />
                {formatCurrency(project.budget)}
              </div>
            )}
          </div>
          {project.description && (
            <p className="text-fl-on-surface-variant/80 leading-relaxed text-lg font-bold italic font-outfit uppercase">
              "{project.description}"
            </p>
          )}
          {/* Progress bar */}
          <div className="mt-8">
            <div className="flex justify-between text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-widest mb-2">
              <span>Progress</span><span className="text-fl-primary">{progress}%</span>
            </div>
            <div className="w-full h-2 bg-fl-surface-high rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1 }}
                className="h-full bg-fl-secondary rounded-full shadow-sm" />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Tasks */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-8 space-y-8">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
            className="bg-fl-surface-lowest rounded-[2rem] p-10 ambient-shadow border border-fl-outline-variant/30">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h2 className="text-2xl font-black text-fl-primary tracking-tighter uppercase font-outfit">Tasks</h2>
                <p className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em] mt-1">
                  {tasks.filter(t => t.status === 'Done').length}/{tasks.length} complete
                </p>
              </div>
              <button onClick={() => setIsTaskModalOpen(true)}
                className="freelancer-gradient text-white px-6 py-3.5 rounded-xl transition-all shadow-xl shadow-fl-primary/20 flex items-center gap-2.5 font-black text-[10px] uppercase tracking-widest active:scale-95">
                <PlusCircle className="w-4 h-4" />Add Task
              </button>
            </div>

            {tasks.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-10 h-10 text-fl-on-surface-variant/20 mx-auto mb-3" />
                <p className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/40">No tasks yet. Add one above.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks.map((task: any) => {
                  const Icon = TASK_ICONS[task.status] ?? Circle;
                  const isOverdue = task.status === 'Overdue';
                  return (
                    <div key={task._id} className="group flex items-center justify-between p-6 bg-fl-surface-low/50 hover:bg-fl-surface-low transition-all rounded-[1.5rem] border border-transparent hover:border-fl-outline-variant/30">
                      <div className="flex items-center gap-5">
                        <button onClick={() => handleToggleStatus(task)}
                          className="w-6 h-6 rounded-lg border-2 border-fl-outline-variant/50 flex items-center justify-center transition-all hover:border-fl-primary">
                          {task.status === 'Done' && <CheckCircle2 className="w-5 h-5 text-fl-secondary" />}
                          {task.status === 'In Progress' && <Clock className="w-4 h-4 text-fl-primary" />}
                          {task.status === 'Overdue' && <AlertCircle className="w-4 h-4 text-fl-error" />}
                        </button>
                        <div>
                          <h3 className={cn('font-black text-fl-primary uppercase tracking-tight text-sm',
                            task.status === 'Done' && 'line-through opacity-40')}>
                            {task.text}
                          </h3>
                          {task.due && (
                            <p className={cn('text-[9px] font-black flex items-center gap-1.5 mt-1 uppercase tracking-widest',
                              isOverdue ? 'text-fl-error' : 'text-fl-on-surface-variant/40')}>
                              {isOverdue ? <AlertCircle className="w-3.5 h-3.5" /> : <AlarmClock className="w-3.5 h-3.5" />}
                              {isOverdue ? 'Overdue: ' : 'Due: '}
                              {new Date(task.due).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={cn('px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm', TASK_STATUS_COLORS[task.status] ?? TASK_STATUS_COLORS['Pending'])}>
                          {task.status}
                        </span>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => handleDelete(task._id)} disabled={deleting}
                            className="p-2.5 bg-white text-fl-error hover:bg-fl-error hover:text-white transition-all rounded-xl shadow-sm border border-fl-outline-variant/20 disabled:opacity-40">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>

        {/* Sidebar */}
        <aside className="md:col-span-4 space-y-8">
          {/* Project details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
            className="bg-fl-surface-lowest rounded-[2rem] p-8 ambient-shadow border border-fl-outline-variant/30">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/40 mb-6">Project Details</h3>
            <div className="space-y-4">
              {[
                { label: 'Client', value: clientName },
                { label: 'Status', value: project.status },
                { label: 'Budget', value: project.budget > 0 ? formatCurrency(project.budget) : '—' },
                { label: 'Deadline', value: project.deadline ? new Date(project.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—' },
                { label: 'Tasks', value: `${tasks.length} total` },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between items-center py-2 border-b border-fl-outline-variant/10 last:border-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/40">{label}</span>
                  <span className="text-xs font-bold text-fl-primary">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Task summary */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
            className="bg-fl-primary rounded-[2rem] p-8 text-white shadow-2xl shadow-fl-primary/30 relative overflow-hidden">
            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-primary-container mb-6 relative z-10">Task Summary</h3>
            <div className="space-y-3 relative z-10">
              {[
                { label: 'Done', value: tasks.filter(t => t.status === 'Done').length, color: 'text-fl-secondary-container' },
                { label: 'In Progress', value: tasks.filter(t => t.status === 'In Progress').length, color: 'text-white' },
                { label: 'Pending', value: tasks.filter(t => t.status === 'Pending').length, color: 'text-white/60' },
                { label: 'Overdue', value: tasks.filter(t => t.status === 'Overdue').length, color: 'text-red-300' },
              ].map(s => (
                <div key={s.label} className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-fl-on-primary-container/70">{s.label}</span>
                  <span className={cn('text-xl font-black font-outfit', s.color)}>{s.value}</span>
                </div>
              ))}
            </div>
            <div className="absolute -right-10 -bottom-10 w-32 h-32 bg-white/5 rounded-full blur-[30px]" />
          </motion.div>
        </aside>
      </div>

      <AddTaskModal isOpen={isTaskModalOpen} onClose={() => { setIsTaskModalOpen(false); refetch(); }} projectId={id} />
    </div>
  );
}
