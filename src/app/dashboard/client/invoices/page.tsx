'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertCircle, CheckCircle2, Clock, Eye, MessageSquare,
  Loader2, Receipt, TrendingDown, Wallet
} from 'lucide-react';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import { InvoiceReviewModal } from '@/components/dashboard/InvoiceReviewModal';
import { InvoiceViewModal } from '@/components/dashboard/InvoiceViewModal';
import { cn, formatCurrency } from '@/lib/utils';
import { useGetClientInvoicesQuery } from '@/store/api/invoicesApi';

const STATUS_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  Paid:      { icon: CheckCircle2, color: 'text-green-600',  bg: 'bg-green-500/10 border-green-500/20',    label: 'Paid'         },
  Unpaid:    { icon: Clock,        color: 'text-yellow-600', bg: 'bg-yellow-500/10 border-yellow-500/20',  label: 'Unpaid'       },
  Review:    { icon: AlertCircle,  color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20',  label: 'Under Review' },
  Cancelled: { icon: AlertCircle,  color: 'text-md-on-surface-variant', bg: 'bg-md-surface-container-high border-md-outline-variant/30', label: 'Cancelled' },
};

const FILTERS = ['All', 'Unpaid', 'Paid', 'Review'] as const;
type Filter = typeof FILTERS[number];

export default function ClientInvoices() {
  const [filter, setFilter]           = useState<Filter>('All');
  const [viewInvoice, setViewInvoice] = useState<any | null>(null);
  const [reviewInvoice, setReviewInvoice] = useState<any | null>(null);

  const { data, isLoading, isError } = useGetClientInvoicesQuery();

  const allInvoices: any[] = data?.invoices ?? [];
  const summary = data?.summary ?? { paid: 0, unpaid: 0, review: 0 };

  const invoices = filter === 'All'
    ? allInvoices
    : allInvoices.filter(i => i.status === filter);

  const unpaidCount = allInvoices.filter(i => i.status === 'Unpaid').length;

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />

      <main className="flex-grow pt-32 pb-24 px-8 max-w-7xl mx-auto w-full">

        {/* Header */}
        <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-12">
          <span className="text-[0.75rem] font-black tracking-[0.2em] uppercase text-md-primary mb-4 block">Financial Overview</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-md-primary font-outfit uppercase leading-none">Invoices.</h1>
        </motion.header>

        {/* Stats */}
        {!isLoading && !isError && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">

            {/* Outstanding */}
            <div className="md:col-span-1 bg-md-surface-container-lowest p-8 rounded-[2rem] border border-md-outline-variant/30 ambient-shadow flex flex-col justify-between">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-yellow-600" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60">Outstanding</span>
              </div>
              <p className="text-4xl font-black text-md-primary font-outfit tracking-tighter">{formatCurrency(summary.unpaid)}</p>
              {unpaidCount > 0 && (
                <div className="mt-4 flex items-center gap-2 text-yellow-600 bg-yellow-500/10 w-fit px-3 py-1.5 rounded-xl border border-yellow-500/20">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{unpaidCount} unpaid</span>
                </div>
              )}
            </div>

            {/* Paid */}
            <div className="bg-md-surface-container-lowest p-8 rounded-[2rem] border border-md-outline-variant/30 ambient-shadow flex flex-col justify-between">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60">Total Paid</span>
              </div>
              <p className="text-4xl font-black text-md-primary font-outfit tracking-tighter">{formatCurrency(summary.paid)}</p>
            </div>

            {/* Under Review */}
            <div className="primary-gradient p-8 rounded-[2rem] shadow-xl shadow-md-primary-container/20 flex flex-col justify-between">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-md-on-primary" />
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-md-on-primary/70">Under Review</span>
              </div>
              <p className="text-4xl font-black text-md-on-primary font-outfit tracking-tighter">{formatCurrency(summary.review)}</p>
            </div>
          </motion.div>
        )}

        {/* Filter tabs */}
        <div className="flex items-center gap-0 mb-8 border-b border-md-outline-variant/30 overflow-x-auto no-scrollbar">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={cn(
                'px-6 py-4 text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all border-b-2 relative top-px',
                filter === f
                  ? 'border-md-primary text-md-primary'
                  : 'border-transparent text-md-on-surface-variant/50 hover:text-md-on-surface-variant'
              )}>
              {f === 'Review' ? 'Under Review' : f}
              {f !== 'All' && (
                <span className="ml-1.5 opacity-50">
                  {allInvoices.filter(i => i.status === f).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="flex items-center justify-center py-32 gap-3">
            <Loader2 className="w-5 h-5 animate-spin text-md-primary" />
            <span className="text-sm font-medium text-md-on-surface-variant">Loading invoices...</span>
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
            <AlertCircle className="w-12 h-12 text-red-500/50" />
            <p className="font-black text-md-primary uppercase font-outfit">Failed to load invoices</p>
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-5 text-center">
            <div className="w-20 h-20 rounded-[2rem] bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center">
              <Receipt className="w-10 h-10 text-md-on-surface-variant/20" />
            </div>
            <div>
              <p className="font-black text-xl text-md-primary uppercase font-outfit tracking-tighter">No invoices found</p>
              <p className="text-sm text-md-on-surface-variant font-medium mt-2">
                {filter === 'All' ? 'Your freelancer hasn\'t issued any invoices yet.' : `No ${filter.toLowerCase()} invoices.`}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {/* Table header — desktop */}
            <div className="hidden md:grid grid-cols-12 px-8 py-3 text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/40">
              <div className="col-span-2">Invoice #</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-3">Project</div>
              <div className="col-span-2">From</div>
              <div className="col-span-1 text-right">Amount</div>
              <div className="col-span-1 text-center">Status</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>

            <AnimatePresence mode="popLayout">
              {invoices.map((inv: any, idx: number) => {
                const cfg = STATUS_CONFIG[inv.status] ?? STATUS_CONFIG['Unpaid'];
                const StatusIcon = cfg.icon;
                const freelancerName = inv.freelancerId?.businessName || inv.freelancerId?.name || '—';
                const projectName    = inv.projectId?.name || '—';
                const isPaid         = inv.status === 'Paid';
                const canDispute     = inv.status === 'Unpaid';

                return (
                  <motion.div
                    key={inv._id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, delay: idx * 0.04 }}
                    className={cn(
                      'group rounded-2xl border transition-all',
                      isPaid
                        ? 'bg-md-surface-container-lowest/50 border-md-outline-variant/10 opacity-80 hover:opacity-100'
                        : 'bg-md-surface-container-lowest border-md-outline-variant/30 ambient-shadow hover:border-md-primary/20'
                    )}
                  >
                    {/* Desktop row */}
                    <div className="hidden md:grid grid-cols-12 items-center px-8 py-5 gap-2">
                      <div className="col-span-2">
                        <span className="font-black text-md-primary font-mono text-sm tracking-tight">{inv.invoiceNumber}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="text-sm font-medium text-md-on-surface-variant">
                          {new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      <div className="col-span-3 truncate">
                        <span className="text-sm font-bold text-md-primary truncate">{projectName}</span>
                      </div>
                      <div className="col-span-2 truncate">
                        <span className="text-sm font-medium text-md-on-surface-variant/70 truncate">{freelancerName}</span>
                      </div>
                      <div className="col-span-1 text-right">
                        <span className="font-black text-md-primary font-outfit tracking-tighter">{formatCurrency(inv.amount)}</span>
                      </div>
                      <div className="col-span-1 flex justify-center">
                        <span className={cn('flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border', cfg.bg, cfg.color)}>
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                      </div>
                      <div className="col-span-1 flex justify-end items-center gap-3">
                        <button onClick={() => setViewInvoice(inv)}
                          className="p-2 rounded-lg hover:bg-md-surface-container-low text-md-on-surface-variant/50 hover:text-md-primary transition-colors"
                          title="View">
                          <Eye className="w-4 h-4" />
                        </button>
                        {canDispute && (
                          <button onClick={() => setReviewInvoice(inv)}
                            className="p-2 rounded-lg hover:bg-orange-500/10 text-md-on-surface-variant/50 hover:text-orange-500 transition-colors"
                            title="Dispute">
                            <MessageSquare className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Mobile card */}
                    <div className="md:hidden p-6 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="font-black text-md-primary font-mono text-sm">{inv.invoiceNumber}</span>
                          <p className="text-xs text-md-on-surface-variant/60 font-medium mt-0.5">{projectName}</p>
                        </div>
                        <span className={cn('flex items-center gap-1 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border', cfg.bg, cfg.color)}>
                          <StatusIcon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/40 mb-0.5">From</p>
                          <p className="text-sm font-bold text-md-primary">{freelancerName}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/40 mb-0.5">Amount</p>
                          <p className="text-xl font-black text-md-primary font-outfit tracking-tighter">{formatCurrency(inv.amount)}</p>
                        </div>
                      </div>
                      <div className="flex gap-3 pt-2 border-t border-md-outline-variant/20">
                        <button onClick={() => setViewInvoice(inv)}
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-md-surface-container-low text-md-primary font-black text-[10px] uppercase tracking-widest hover:bg-md-surface-container-highest transition-colors">
                          <Eye className="w-4 h-4" /> View
                        </button>
                        {canDispute && (
                          <button onClick={() => setReviewInvoice(inv)}
                            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-orange-500/30 text-orange-500 font-black text-[10px] uppercase tracking-widest hover:bg-orange-500/10 transition-colors">
                            <MessageSquare className="w-4 h-4" /> Dispute
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Count */}
            <p className="text-center text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/40 pt-8">
              Showing {invoices.length} of {allInvoices.length} invoice{allInvoices.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </main>

      <DashboardFooter />

      <InvoiceViewModal
        isOpen={!!viewInvoice}
        onClose={() => setViewInvoice(null)}
        invoice={viewInvoice}
        onDispute={() => setReviewInvoice(viewInvoice)}
      />

      <InvoiceReviewModal
        isOpen={!!reviewInvoice}
        onClose={() => setReviewInvoice(null)}
        invoice={reviewInvoice}
      />
    </div>
  );
}
