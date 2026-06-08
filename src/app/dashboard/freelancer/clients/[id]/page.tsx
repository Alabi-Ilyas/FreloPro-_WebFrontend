'use client';

import React, { useState, use } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Mail, Phone, ChevronLeft, Loader2, AlertCircle, CheckCircle2, Eye, TrendingUp, Receipt } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useGetClientByIdQuery } from '@/store/api/freelancerApi';

const STATUS_COLORS: Record<string, string> = {
  'In Progress': 'bg-blue-100/50 text-blue-700',
  'Pending':     'bg-yellow-100/50 text-yellow-700',
  'Done':        'bg-green-100/50 text-green-700',
  'Overdue':     'bg-red-100/50 text-red-700',
  'Cancelled':   'bg-slate-100 text-slate-500',
};

const INV_COLORS: Record<string, string> = {
  'Paid':      'bg-fl-secondary-container/20 text-fl-secondary',
  'Unpaid':    'bg-yellow-100/50 text-yellow-700',
  'Review':    'bg-orange-100/50 text-orange-700',
  'Cancelled': 'bg-slate-100 text-slate-500',
};

export default function ClientDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [activeTab, setActiveTab] = useState('Overview');
  const { data, isLoading, isError } = useGetClientByIdQuery(id);

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh] gap-3">
      <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
      <span className="text-sm font-medium text-fl-on-surface-variant">Loading client...</span>
    </div>
  );

  if (isError || !data?.client) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-8">
      <AlertCircle className="w-12 h-12 text-fl-error/50" />
      <p className="font-black text-xl text-fl-primary uppercase font-outfit">Client not found</p>
      <Link href="/dashboard/freelancer/clients" className="text-[10px] font-black uppercase tracking-widest text-fl-secondary hover:underline flex items-center gap-2">
        <ChevronLeft className="w-4 h-4" /> Back to Clients
      </Link>
    </div>
  );

  const { client, projects = [], invoices = [] } = data;
  const initials = client.avatar || client.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
  const totalRevenue = invoices.filter((i: any) => i.status === 'Paid').reduce((s: number, i: any) => s + i.amount, 0);
  const unpaidTotal  = invoices.filter((i: any) => i.status === 'Unpaid').reduce((s: number, i: any) => s + i.amount, 0);

  return (
    <div className="p-4 md:p-8 max-w-[1440px] mx-auto pb-24">
      {/* Back */}
      <Link href="/dashboard/freelancer/clients" className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/50 hover:text-fl-secondary transition-colors mb-8">
        <ChevronLeft className="w-4 h-4" /> All Clients
      </Link>

      {/* Profile Header */}
      <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-8 bg-fl-surface-lowest p-8 md:p-12 rounded-[2rem] border border-fl-outline-variant/30 ambient-shadow">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="w-24 h-24 rounded-[2rem] flex items-center justify-center text-3xl font-black font-outfit text-white shadow-md shrink-0"
            style={{ backgroundColor: client.color ?? '#7C6EF8' }}>
            {initials}
          </div>
          <div className="space-y-3 text-center md:text-left">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-secondary block">Client Profile</span>
            <h1 className="text-[3rem] font-black tracking-tighter text-fl-primary leading-tight font-outfit uppercase">{client.name}.</h1>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <p className="text-fl-on-surface-variant font-bold text-sm flex items-center gap-2">
                <Mail className="w-4 h-4 text-fl-primary" />{client.email}
              </p>
              {client.phone && (
                <p className="text-fl-on-surface-variant font-bold text-sm flex items-center gap-2">
                  <Phone className="w-4 h-4 text-fl-primary" />{client.phone}
                </p>
              )}
            </div>
            {client.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {client.tags.map((tag: string) => (
                  <span key={tag} className="px-3 py-1 bg-fl-surface-low rounded-full text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/60 border border-fl-outline-variant/20">{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 shrink-0">
          {[
            { label: 'Projects', value: projects.length },
            { label: 'Revenue', value: formatCurrency(totalRevenue) },
            { label: 'Unpaid', value: formatCurrency(unpaidTotal) },
            { label: 'Portal', value: client.hasPortalAccess ? 'Active' : 'Inactive' },
          ].map(s => (
            <div key={s.label} className="bg-fl-surface-low rounded-2xl p-4 text-center">
              <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-1">{s.label}</p>
              <p className="text-lg font-black text-fl-primary font-outfit tracking-tighter">{s.value}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Tabs */}
      <div className="flex gap-8 mb-8 border-b border-fl-outline-variant/20 overflow-x-auto no-scrollbar">
        {['Overview', 'Projects', 'Invoices'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={cn('pb-4 font-black text-[10px] uppercase tracking-[0.2em] transition-all relative px-2 shrink-0',
              activeTab === tab ? 'text-fl-primary' : 'text-fl-on-surface-variant/40 hover:text-fl-on-surface-variant')}>
            {tab}
            {activeTab === tab && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-1 bg-fl-secondary-container rounded-full" />}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Overview */}
        {activeTab === 'Overview' && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <div className="md:col-span-8 bg-fl-surface-lowest p-8 md:p-10 rounded-[2rem] border border-fl-outline-variant/30 ambient-shadow">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-secondary mb-6">Notes</h3>
              {client.notes ? (
                <p className="text-fl-on-surface-variant leading-relaxed font-medium">{client.notes}</p>
              ) : (
                <p className="text-fl-on-surface-variant/40 italic text-sm">No notes added yet.</p>
              )}
              <div className="mt-8 grid grid-cols-2 gap-4">
                <div className="bg-fl-surface-low/50 p-6 rounded-2xl border border-fl-outline-variant/20">
                  <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-2">Member Since</p>
                  <p className="text-lg font-black text-fl-primary font-outfit uppercase">
                    {new Date(client.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="bg-fl-surface-low/50 p-6 rounded-2xl border border-fl-outline-variant/20">
                  <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-2">Total Revenue</p>
                  <p className="text-lg font-black text-fl-primary font-outfit uppercase">{formatCurrency(totalRevenue)}</p>
                </div>
              </div>
            </div>
            <div className="md:col-span-4 space-y-6">
              <div className="bg-fl-primary p-8 rounded-[2rem] text-white shadow-2xl shadow-fl-primary/20">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-primary-container mb-6">Quick Stats</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Active Projects', value: projects.filter((p: any) => p.status === 'In Progress').length },
                    { label: 'Completed', value: projects.filter((p: any) => p.status === 'Done').length },
                    { label: 'Invoices', value: invoices.length },
                  ].map(s => (
                    <div key={s.label} className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-fl-on-primary-container/70">{s.label}</span>
                      <span className="text-xl font-black font-outfit">{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent projects */}
            {projects.length > 0 && (
              <div className="md:col-span-12">
                <h2 className="text-2xl font-black text-fl-primary font-outfit uppercase tracking-tighter mb-6">Recent Projects</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {projects.slice(0, 3).map((proj: any, i: number) => (
                    <Link key={proj._id} href={`/dashboard/freelancer/projects/${proj._id}`}>
                      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }}
                        className="bg-fl-surface-lowest p-6 rounded-2xl border border-fl-outline-variant/10 shadow-sm hover:-translate-y-1 transition-all cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                          <span className={cn('px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest', STATUS_COLORS[proj.status] ?? STATUS_COLORS['Pending'])}>
                            {proj.status}
                          </span>
                          <TrendingUp className="w-4 h-4 text-fl-on-surface-variant/30" />
                        </div>
                        <h4 className="text-base font-black text-fl-primary font-outfit uppercase tracking-tight mb-2">{proj.name}</h4>
                        <div className="w-full bg-fl-surface-high h-1.5 rounded-full overflow-hidden mt-4">
                          <div className="bg-fl-secondary h-full rounded-full" style={{ width: `${proj.progress ?? 0}%` }} />
                        </div>
                        <p className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-widest mt-2">{proj.progress ?? 0}% complete</p>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* Projects tab */}
        {activeTab === 'Projects' && (
          <motion.div key="projects" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {projects.length === 0 ? (
              <div className="py-24 text-center">
                <TrendingUp className="w-12 h-12 text-fl-on-surface-variant/20 mx-auto mb-4" />
                <p className="font-black text-fl-on-surface-variant/40 uppercase tracking-widest text-sm">No projects yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((proj: any, i: number) => (
                  <Link key={proj._id} href={`/dashboard/freelancer/projects/${proj._id}`}>
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.08 }}
                      className="bg-fl-surface-lowest p-7 rounded-2xl border border-fl-outline-variant/10 shadow-sm hover:-translate-y-1 transition-all cursor-pointer">
                      <div className="flex justify-between items-start mb-4">
                        <span className={cn('px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest', STATUS_COLORS[proj.status] ?? STATUS_COLORS['Pending'])}>
                          {proj.status}
                        </span>
                      </div>
                      <h4 className="text-lg font-black text-fl-primary font-outfit uppercase tracking-tight mb-2">{proj.name}</h4>
                      {proj.budget > 0 && <p className="text-sm font-bold text-fl-on-surface-variant/60 mb-4">{formatCurrency(proj.budget)}</p>}
                      <div className="w-full bg-fl-surface-high h-1.5 rounded-full overflow-hidden">
                        <div className="bg-fl-secondary h-full rounded-full" style={{ width: `${proj.progress ?? 0}%` }} />
                      </div>
                      <p className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-widest mt-2">{proj.progress ?? 0}%</p>
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Invoices tab */}
        {activeTab === 'Invoices' && (
          <motion.div key="invoices" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {invoices.length === 0 ? (
              <div className="py-24 text-center">
                <Receipt className="w-12 h-12 text-fl-on-surface-variant/20 mx-auto mb-4" />
                <p className="font-black text-fl-on-surface-variant/40 uppercase tracking-widest text-sm">No invoices yet</p>
              </div>
            ) : (
              <div className="bg-fl-surface-lowest rounded-2xl border border-fl-outline-variant/10 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[700px]">
                    <thead>
                      <tr className="bg-fl-surface-low/50 text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/40">
                        <th className="px-8 py-5">Invoice #</th>
                        <th className="px-8 py-5">Project</th>
                        <th className="px-8 py-5">Date</th>
                        <th className="px-8 py-5">Amount</th>
                        <th className="px-8 py-5">Status</th>
                        <th className="px-8 py-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-fl-outline-variant/5">
                      {invoices.map((inv: any) => (
                        <tr key={inv._id} className="hover:bg-fl-surface-low/30 transition-colors group">
                          <td className="px-8 py-5 font-black text-fl-primary font-mono text-sm">{inv.invoiceNumber}</td>
                          <td className="px-8 py-5 text-sm font-bold text-fl-on-surface-variant/70">{inv.projectId?.name ?? '—'}</td>
                          <td className="px-8 py-5 text-sm font-medium text-fl-on-surface-variant/60">
                            {new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="px-8 py-5 font-black text-fl-primary font-outfit text-base">{formatCurrency(inv.amount)}</td>
                          <td className="px-8 py-5">
                            <span className={cn('px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-1.5', INV_COLORS[inv.status] ?? '')}>
                              {inv.status === 'Paid' && <CheckCircle2 className="w-3 h-3" />}
                              {inv.status}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-right">
                            <Link href={`/dashboard/freelancer/invoices/${inv._id}`} className="p-2 text-fl-outline hover:text-fl-secondary transition-all hover:bg-fl-surface-low rounded-lg inline-block">
                              <Eye className="w-5 h-5" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
