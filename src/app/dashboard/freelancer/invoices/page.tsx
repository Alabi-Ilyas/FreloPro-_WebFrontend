'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  TrendingUp, CheckCircle, Clock, Eye, ChevronLeft, ChevronRight,
  Plus, Loader2, AlertCircle, CheckCircle2, XCircle
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { AddInvoiceDrawer } from '@/components/dashboard/AddInvoiceDrawer';
import { EditInvoiceDrawer } from '@/components/dashboard/EditInvoiceDrawer';
import { useGetInvoicesQuery, useUpdateInvoiceStatusMutation } from '@/store/api/freelancerApi';

const STATUS_CLASS: Record<string, string> = {
  'Paid':      'bg-[#16A34A]/10 text-[#16A34A]',
  'Unpaid':    'bg-[#D97706]/10 text-[#D97706]',
  'Review':    'bg-orange-100/50 text-orange-700',
  'Cancelled': 'bg-slate-100 text-slate-500',
};

const TABS = ['All', 'Unpaid', 'Paid', 'Review'] as const;
type Tab = typeof TABS[number];

export default function FreelancerInvoices() {
  const [activeTab, setActiveTab] = useState<Tab>('All');
  const [isAddInvoiceOpen, setIsAddInvoiceOpen] = useState(false);
  const [editInvoice, setEditInvoice] = useState<any>(null);

  const { data, isLoading, isError, refetch } = useGetInvoicesQuery(
    activeTab !== 'All' ? { status: activeTab } : undefined
  );
  const [updateStatus] = useUpdateInvoiceStatusMutation();

  const invoices: any[] = data?.invoices ?? [];
  const summary = data?.summary ?? {};

  const stats = [
    { label: 'Total Outstanding', value: formatCurrency(summary?.Unpaid?.total ?? 0), icon: TrendingUp, color: 'text-fl-error' },
    { label: 'Collected This Month', value: formatCurrency(summary?.Paid?.total ?? 0), icon: CheckCircle, color: 'text-fl-secondary' },
    { label: 'Under Review', value: formatCurrency(summary?.Review?.total ?? 0), icon: Clock, color: 'text-fl-primary/60' },
  ];

  const handleMarkPaid = async (id: string) => {
    await updateStatus({ id, status: 'Paid', paidBy: 'Manual' });
  };

  return (
    <div className="pt-10 px-4 md:px-10 pb-20 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <span className="text-[0.75rem] font-black tracking-[0.3em] uppercase text-fl-secondary mb-3 block">Financial Ledger</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-none font-outfit uppercase">Invoices.</h1>
        </div>
        <div className="flex bg-fl-surface-low p-1.5 rounded-2xl border border-fl-outline-variant/10">
          {TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={cn('px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all',
                activeTab === tab ? 'bg-fl-surface-lowest text-fl-primary shadow-sm' : 'text-fl-on-surface-variant/60 hover:text-fl-primary')}>
              {tab}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-fl-surface-lowest p-8 rounded-[2rem] border border-fl-outline-variant/20 ambient-shadow">
              <p className="text-[9px] uppercase tracking-[0.2em] font-black text-fl-on-surface-variant/40 mb-3">{stat.label}</p>
              <h2 className="text-3xl font-black text-fl-primary tracking-tight font-outfit">{stat.value}</h2>
              <div className={cn('mt-4 flex items-center text-[10px] font-black uppercase tracking-wider', stat.color)}>
                <Icon className="w-4 h-4 mr-1.5" />
                {(summary?.[activeTab === 'All' ? 'Unpaid' : activeTab]?.count ?? 0)} invoices
              </div>
            </motion.div>
          );
        })}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-fl-primary p-8 rounded-[2rem] shadow-2xl shadow-fl-primary/20 flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10">
            <p className="text-[9px] uppercase tracking-[0.3em] font-black text-fl-on-primary-container/60 mb-3">Total Invoices</p>
            <h2 className="text-3xl font-black text-white tracking-tight font-outfit">{invoices.length}</h2>
          </div>
          <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-white/5 rounded-full blur-[20px] pointer-events-none" />
        </motion.div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-24 gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
          <span className="text-sm font-medium text-fl-on-surface-variant">Loading invoices...</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-fl-error/50" />
          <p className="font-black text-fl-primary uppercase font-outfit">Failed to load invoices</p>
        </div>
      ) : (
        <motion.div layout initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
          className="bg-fl-surface-lowest rounded-[2rem] ambient-shadow border border-fl-outline-variant/30 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="bg-fl-surface-low/50">
                  {['Invoice #', 'Client', 'Project', 'Issued', 'Due', 'Amount', 'Status', 'Actions'].map(h => (
                    <th key={h} className="px-8 py-5 text-[9px] uppercase tracking-[0.2em] font-black text-fl-on-surface-variant/40">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-fl-outline-variant/10">
                <AnimatePresence mode="popLayout">
                  {invoices.length === 0 ? (
                    <tr><td colSpan={8} className="px-8 py-16 text-center text-sm font-black text-fl-on-surface-variant/40 uppercase tracking-widest">No invoices found</td></tr>
                  ) : invoices.map((inv: any) => {
                    const initials = inv.clientId?.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() ?? '??';
                    const isPastDue = inv.status === 'Unpaid' && new Date(inv.dueDate) < new Date();
                    return (
                      <motion.tr layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        key={inv._id} className="hover:bg-fl-surface-low/30 transition-all group">
                        <td className="px-8 py-6 font-black text-fl-primary font-outfit uppercase tracking-tight text-sm">{inv.invoiceNumber}</td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-fl-secondary-container/20 flex items-center justify-center text-fl-primary font-black text-[10px] uppercase">{initials}</div>
                            <span className="font-black text-fl-primary uppercase tracking-tight text-sm">{inv.clientId?.name ?? '—'}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-sm font-bold text-fl-on-surface-variant/60 italic">{inv.projectId?.name ?? '—'}</td>
                        <td className="px-8 py-6 text-xs font-bold text-fl-on-surface-variant/60">
                          {new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className={cn('px-8 py-6 text-xs font-black uppercase tracking-widest', isPastDue ? 'text-fl-error' : 'text-fl-on-surface-variant/60')}>
                          {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-8 py-6 font-black text-fl-primary font-outfit text-base">{formatCurrency(inv.amount)}</td>
                        <td className="px-8 py-6">
                          <span className={cn('px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm', STATUS_CLASS[inv.status] ?? '')}>
                            {inv.status}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                            {inv.status === 'Unpaid' && (
                              <button onClick={() => handleMarkPaid(inv._id)}
                                className="px-4 py-2 border border-fl-secondary text-fl-secondary rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-fl-secondary hover:text-white transition-all whitespace-nowrap">
                                Mark Paid
                              </button>
                            )}
                            {(inv.status === 'Unpaid' || inv.status === 'Review') && (
                              <button onClick={() => setEditInvoice(inv)}
                                className="px-4 py-2 border border-fl-primary/30 text-fl-primary rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-fl-primary hover:text-white transition-all whitespace-nowrap">
                                Edit
                              </button>
                            )}
                            <Link href={`/dashboard/freelancer/invoices/${inv._id}`}
                              className="p-2.5 bg-white text-fl-primary hover:bg-fl-primary hover:text-white transition-all rounded-xl shadow-sm border border-fl-outline-variant/20">
                              <Eye className="w-4 h-4" />
                            </Link>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          <div className="px-8 py-6 bg-fl-surface-low/30 border-t border-fl-outline-variant/10 flex justify-between items-center">
            <span className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em]">
              {invoices.length} invoice{invoices.length !== 1 ? 's' : ''}
            </span>
          </div>
        </motion.div>
      )}

      {/* FAB */}
      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
        onClick={() => setIsAddInvoiceOpen(true)}
        className="fixed bottom-10 right-10 w-16 h-16 freelancer-gradient text-white rounded-2xl shadow-2xl flex items-center justify-center z-50 group">
        <Plus className="w-8 h-8" />
        <span className="absolute right-20 bg-fl-primary text-white text-[9px] font-black px-4 py-2 rounded-xl opacity-0 group-hover:opacity-100 whitespace-nowrap transition-all shadow-xl uppercase tracking-[0.2em] pointer-events-none">
          New Invoice
        </span>
      </motion.button>

      <AddInvoiceDrawer isOpen={isAddInvoiceOpen} onClose={() => { setIsAddInvoiceOpen(false); refetch(); }} />
      <EditInvoiceDrawer isOpen={!!editInvoice} invoice={editInvoice} onClose={() => { setEditInvoice(null); refetch(); }} />
    </div>
  );
}
