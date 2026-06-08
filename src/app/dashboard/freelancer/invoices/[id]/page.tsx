'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, CheckCircle2, Loader2, AlertCircle, MessageSquare } from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useGetInvoiceByIdQuery, useUpdateInvoiceStatusMutation } from '@/store/api/freelancerApi';
import { useGetUserProfileQuery } from '@/store/api/profileApi';

export default function InvoiceDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, isLoading, isError } = useGetInvoiceByIdQuery(id);
  const { data: profileData } = useGetUserProfileQuery();
  const [updateStatus, { isLoading: updating }] = useUpdateInvoiceStatusMutation();

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh] gap-3">
      <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
      <span className="text-sm font-medium text-fl-on-surface-variant">Loading invoice...</span>
    </div>
  );

  if (isError || !data?.invoice) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-8">
      <AlertCircle className="w-12 h-12 text-fl-error/50" />
      <p className="font-black text-xl text-fl-primary uppercase font-outfit">Invoice not found</p>
      <Link href="/dashboard/freelancer/invoices" className="text-[10px] font-black uppercase tracking-widest text-fl-secondary hover:underline">← Back</Link>
    </div>
  );

  const inv     = data.invoice;
  const me      = profileData?.user;
  const isPaid  = inv.status === 'Paid';

  return (
    <div className="pt-10 px-4 md:px-10 pb-20 max-w-[1440px] mx-auto font-sans">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/50 mb-3">
            <Link href="/dashboard/freelancer/invoices" className="hover:text-fl-secondary transition-colors hover:underline">Invoices</Link>
            <ChevronRight className="w-3 h-3 text-fl-on-surface-variant/30" />
            <span className="text-fl-primary">{inv.invoiceNumber}</span>
          </nav>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-none font-outfit uppercase">Invoice.</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {!isPaid && (
            <button onClick={() => updateStatus({ id, status: 'Paid', paidBy: 'Manual' })} disabled={updating}
              className="flex items-center gap-2.5 px-8 py-4 freelancer-gradient text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-xl shadow-fl-primary/20 hover:opacity-90 transition-all active:scale-95 disabled:opacity-60">
              {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Mark as Paid
            </button>
          )}
        </div>
      </motion.div>

      {inv.status === 'Review' && inv.reviewNote && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="mb-8 flex items-start gap-4 p-5 bg-orange-500/10 rounded-2xl border border-orange-500/20">
          <MessageSquare className="w-5 h-5 text-orange-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-1">Client Review Message</p>
            <p className="text-sm font-medium text-orange-700/80 leading-relaxed">{inv.reviewNote}</p>
          </div>
        </motion.div>
      )}

      {/* Invoice Card */}
      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-[2rem] shadow-2xl ambient-shadow overflow-hidden relative border border-fl-outline-variant/30">

        {isPaid && (
          <div className="absolute top-16 right-16 rotate-12 opacity-5 pointer-events-none select-none">
            <span className="text-[12rem] font-black text-fl-secondary border-[12px] border-fl-secondary px-12 py-4 rounded-[4rem]">PAID</span>
          </div>
        )}

        {/* Invoice Header */}
        <div className="p-16 pb-12">
          <div className="flex flex-col md:flex-row justify-between items-start mb-20 gap-10 relative z-10">
            <div>
              <div className="text-4xl font-black tracking-tighter text-fl-primary leading-none font-outfit mb-8 italic">FreloPro.</div>
              <div className="text-xs text-fl-on-surface-variant font-bold space-y-1 uppercase tracking-tight">
                <p className="font-black text-fl-primary text-base mb-1">{me?.name ?? 'Freelancer'}</p>
                {me?.businessName && <p>{me.businessName}</p>}
                <p>{me?.email ?? ''}</p>
              </div>
            </div>
            <div className="text-left md:text-right">
              <div className={cn('inline-block px-5 py-2 rounded-full text-[10px] font-black tracking-[0.2em] uppercase mb-6 shadow-sm border border-fl-outline-variant/20',
                isPaid ? 'bg-fl-secondary-container text-fl-primary' : 'bg-yellow-100 text-yellow-700')}>
                {inv.status}
              </div>
              <h2 className="text-[4rem] font-black tracking-tighter text-fl-primary leading-none font-outfit uppercase mb-4">INVOICE.</h2>
              <p className="text-[10px] font-black text-fl-primary uppercase tracking-[0.3em]">
                ID: <span className="text-fl-secondary">#{inv.invoiceNumber}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 relative z-10">
            <div className="space-y-4">
              <p className="text-[10px] font-black text-fl-on-surface-variant/40 tracking-[0.3em] uppercase">Bill To</p>
              <div className="text-xs text-fl-on-surface-variant font-bold space-y-1 uppercase tracking-tight">
                <p className="font-black text-fl-primary text-lg mb-1">{inv.clientId?.name ?? '—'}</p>
                <p>{inv.clientId?.email ?? ''}</p>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-black text-fl-on-surface-variant/40 tracking-[0.3em] uppercase mb-2">Issue Date</p>
                <p className="text-sm font-black text-fl-primary uppercase">
                  {new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-black text-fl-on-surface-variant/40 tracking-[0.3em] uppercase mb-2">Due Date</p>
                <p className="text-sm font-black text-fl-primary uppercase">
                  {new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>
            <div className="text-left md:text-right space-y-4">
              <p className="text-[10px] font-black text-fl-on-surface-variant/40 tracking-[0.3em] uppercase">Balance Due</p>
              <p className="text-[3.5rem] font-black text-fl-primary leading-none font-outfit uppercase">
                {isPaid ? '$0.00' : formatCurrency(inv.amount)}
              </p>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="px-16 py-12 bg-fl-surface-low/30">
          <div className="grid grid-cols-12 pb-6 mb-6 border-b border-fl-outline-variant/20 text-[10px] font-black text-fl-on-surface-variant/40 tracking-[0.3em] uppercase">
            <div className="col-span-6">Description</div>
            <div className="col-span-2 text-center">Qty</div>
            <div className="col-span-2 text-right">Rate</div>
            <div className="col-span-2 text-right">Total</div>
          </div>
          {(inv.items ?? []).map((item: any, i: number) => (
            <div key={i} className="grid grid-cols-12 py-8 items-center border-b border-fl-outline-variant/10 last:border-0">
              <div className="col-span-6">
                <p className="font-black text-fl-primary uppercase tracking-tight text-base mb-1">{item.desc}</p>
              </div>
              <div className="col-span-2 text-center text-xs font-black text-fl-primary uppercase">{item.qty}</div>
              <div className="col-span-2 text-right text-xs font-black text-fl-primary uppercase">{formatCurrency(item.rate)}</div>
              <div className="col-span-2 text-right text-base font-black text-fl-primary font-outfit uppercase">{formatCurrency(item.qty * item.rate)}</div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="bg-fl-primary p-16 text-white relative overflow-hidden">
          <div className="flex flex-col md:flex-row justify-between items-start gap-12 relative z-10">
            <div className="max-w-md">
              {inv.notes && (
                <>
                  <p className="text-[10px] font-black text-fl-on-primary-container tracking-[0.3em] uppercase mb-4">Notes</p>
                  <p className="text-xs text-fl-on-primary-container/80 font-bold leading-relaxed uppercase tracking-tight italic border-l-4 border-fl-secondary-container/30 pl-6">{inv.notes}</p>
                </>
              )}
            </div>
            <div className="w-full md:w-80 space-y-4">
              <div className="flex justify-between text-xs font-black uppercase tracking-widest text-fl-on-primary-container">
                <span>Subtotal</span><span className="text-white">{formatCurrency(inv.subtotal)}</span>
              </div>
              {inv.tax > 0 && (
                <div className="flex justify-between text-xs font-black uppercase tracking-widest text-fl-on-primary-container">
                  <span>Tax ({inv.tax}%)</span><span className="text-white">{formatCurrency(inv.taxAmount)}</span>
                </div>
              )}
              <div className="pt-6 mt-6 border-t border-white/10 flex justify-between items-baseline">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-primary-container">Total</span>
                <span className="text-[2.5rem] font-black text-white font-outfit uppercase leading-none">{formatCurrency(inv.amount)}</span>
              </div>
              {isPaid && (
                <div className="flex justify-between text-xs font-black uppercase tracking-widest pt-4">
                  <span className="text-fl-secondary-container">Paid</span>
                  <span className="text-fl-secondary-container">-{formatCurrency(inv.amount)}</span>
                </div>
              )}
            </div>
          </div>
          <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-white/5 rounded-full blur-[60px] pointer-events-none" />
        </div>
      </motion.div>
    </div>
  );
}
