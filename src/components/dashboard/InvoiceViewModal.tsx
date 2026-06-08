'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Receipt, CheckCircle2, Clock, AlertCircle,
  Loader2, Lock, ChevronDown, ChevronUp
} from 'lucide-react';
import { cn, formatCurrency } from '@/lib/utils';
import { useMarkInvoicePaidMutation } from '@/store/api/invoicesApi';

interface InvoiceViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: any | null;
  onDispute?: () => void;
}

const STATUS_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  Paid:      { icon: CheckCircle2, color: 'text-green-600',  bg: 'bg-green-500/10 border-green-500/20'   },
  Unpaid:    { icon: Clock,        color: 'text-yellow-600', bg: 'bg-yellow-500/10 border-yellow-500/20' },
  Review:    { icon: AlertCircle,  color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-500/20' },
  Cancelled: { icon: X,            color: 'text-md-on-surface-variant', bg: 'bg-md-surface-container-high border-md-outline-variant/30' },
};

const PAY_METHODS = ['Bank Transfer', 'Credit Card', 'PayPal', 'Stripe', 'Crypto', 'Other'];

export const InvoiceViewModal: React.FC<InvoiceViewModalProps> = ({
  isOpen, onClose, invoice, onDispute,
}) => {
  const [showPayForm, setShowPayForm]   = useState(false);
  const [paidBy, setPaidBy]             = useState('Bank Transfer');
  const [markPaid, { isLoading }]       = useMarkInvoicePaidMutation();
  const [error, setError]               = useState('');

  if (!isOpen || !invoice) return null;

  const cfg = STATUS_CONFIG[invoice.status] ?? STATUS_CONFIG['Unpaid'];
  const StatusIcon = cfg.icon;
  const canPay     = invoice.status === 'Unpaid';
  const canDispute = invoice.status === 'Unpaid' || invoice.status === 'Review';

  const freelancerName = invoice.freelancerId?.businessName || invoice.freelancerId?.name || '—';
  const projectName    = invoice.projectId?.name || '—';

  const handleMarkPaid = async () => {
    setError('');
    try {
      await markPaid({ id: invoice._id, paidBy }).unwrap();
      setShowPayForm(false);
      onClose();
    } catch (e: any) {
      setError(e?.data?.message ?? 'Failed to mark as paid.');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/30 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-md-surface-container-lowest rounded-[2rem] ambient-shadow overflow-hidden flex flex-col max-h-[92vh]"
        >
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-md-surface-container-low text-md-on-surface-variant transition-colors z-10">
            <X className="w-5 h-5" />
          </button>

          <div className="h-2 bg-gradient-to-r from-md-primary-container to-md-primary" />

          <div className="overflow-y-auto flex flex-col gap-6 p-8">
            {/* Header */}
            <div>
              <span className="text-[10px] font-black tracking-widest text-md-secondary uppercase mb-2 block">Invoice</span>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-black tracking-tighter text-md-primary font-outfit uppercase">{invoice.invoiceNumber}</h2>
                  <p className="text-sm text-md-on-surface-variant font-medium mt-1">From {freelancerName}</p>
                </div>
                <span className={cn('flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border shrink-0', cfg.bg, cfg.color)}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {invoice.status}
                </span>
              </div>
            </div>

            {/* Meta row */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Project',    value: projectName },
                { label: 'Issue Date', value: new Date(invoice.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
                { label: 'Due Date',   value: new Date(invoice.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) },
                { label: 'Currency',   value: invoice.currency ?? 'USD' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-md-surface-container-low rounded-xl p-4">
                  <p className="text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-1">{label}</p>
                  <p className="text-sm font-bold text-md-primary truncate">{value}</p>
                </div>
              ))}
            </div>

            {/* Line items */}
            <div className="bg-md-surface-container-low rounded-2xl overflow-hidden border border-md-outline-variant/20">
              <div className="grid grid-cols-12 px-5 py-3 text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/50 border-b border-md-outline-variant/20">
                <div className="col-span-6">Description</div>
                <div className="col-span-2 text-center">Qty</div>
                <div className="col-span-2 text-right">Rate</div>
                <div className="col-span-2 text-right">Total</div>
              </div>
              {(invoice.items ?? []).map((item: any, i: number) => (
                <div key={i} className="grid grid-cols-12 px-5 py-4 border-b border-md-outline-variant/10 last:border-0 items-center">
                  <div className="col-span-6 text-sm font-medium text-md-primary pr-2">{item.desc}</div>
                  <div className="col-span-2 text-center text-sm font-bold text-md-on-surface-variant">{item.qty}</div>
                  <div className="col-span-2 text-right text-sm font-bold text-md-on-surface-variant">{formatCurrency(item.rate)}</div>
                  <div className="col-span-2 text-right text-sm font-black text-md-primary">{formatCurrency(item.qty * item.rate)}</div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-2 px-1">
              <div className="flex justify-between text-sm">
                <span className="text-md-on-surface-variant font-medium">Subtotal</span>
                <span className="font-bold text-md-primary">{formatCurrency(invoice.subtotal)}</span>
              </div>
              {invoice.tax > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-md-on-surface-variant font-medium">Tax ({invoice.tax}%)</span>
                  <span className="font-bold text-md-primary">{formatCurrency(invoice.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-md-outline-variant/30">
                <span className="font-black text-md-primary uppercase tracking-widest text-[10px]">Total</span>
                <span className="text-2xl font-black text-md-primary font-outfit tracking-tighter">{formatCurrency(invoice.amount)}</span>
              </div>
            </div>

            {/* Paid info */}
            {invoice.status === 'Paid' && invoice.paidAt && (
              <div className="flex items-center gap-3 p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-green-600">Paid on {new Date(invoice.paidAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  {invoice.paidBy && <p className="text-xs text-green-600/70 font-medium mt-0.5">via {invoice.paidBy}</p>}
                </div>
              </div>
            )}

            {/* Review note */}
            {invoice.status === 'Review' && invoice.reviewNote && (
              <div className="p-4 bg-orange-500/10 rounded-xl border border-orange-500/20">
                <p className="text-[10px] font-black uppercase tracking-widest text-orange-500 mb-1">Under Review</p>
                <p className="text-sm text-orange-600/80 font-medium">{invoice.reviewNote}</p>
              </div>
            )}

            {/* Notes */}
            {invoice.notes && (
              <div className="p-4 bg-md-surface-container-low rounded-xl border border-md-outline-variant/20">
                <p className="text-[9px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-1">Notes</p>
                <p className="text-sm text-md-on-surface-variant font-medium leading-relaxed">{invoice.notes}</p>
              </div>
            )}

            {/* Pay form */}
            {canPay && showPayForm && (
              <div className="space-y-4 p-5 bg-md-surface-container-low rounded-2xl border border-md-outline-variant/30">
                <p className="text-[10px] font-black uppercase tracking-widest text-md-primary">Payment Method</p>
                <div className="relative">
                  <select
                    value={paidBy}
                    onChange={e => setPaidBy(e.target.value)}
                    className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-12 px-4 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all appearance-none text-md-on-surface font-bold text-sm"
                  >
                    {PAY_METHODS.map(m => <option key={m}>{m}</option>)}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-md-on-surface-variant w-4 h-4" />
                </div>
                {error && <p className="text-xs font-black text-red-500 uppercase tracking-widest">{error}</p>}
                <div className="flex gap-3">
                  <button onClick={() => setShowPayForm(false)} className="flex-1 py-3 rounded-xl border border-md-outline-variant/30 text-md-on-surface-variant font-black text-[10px] uppercase tracking-widest hover:bg-md-surface-container-highest transition-colors">
                    Cancel
                  </button>
                  <button onClick={handleMarkPaid} disabled={isLoading}
                    className="flex-1 py-3 primary-gradient text-md-on-primary rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-60">
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                    Confirm
                  </button>
                </div>
              </div>
            )}

            {/* Security note */}
            <div className="flex items-center justify-center gap-2 text-md-on-surface-variant/40">
              <Lock className="w-3.5 h-3.5" />
              <span className="text-[9px] font-black uppercase tracking-widest">SSL Secured & Encrypted</span>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              {canPay && !showPayForm && (
                <button onClick={() => setShowPayForm(true)}
                  className="w-full py-4 primary-gradient text-md-on-primary rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-md-primary-container/20 hover:brightness-110 transition-all flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Mark as Paid
                </button>
              )}
              {canDispute && onDispute && (
                <button onClick={() => { onClose(); onDispute(); }}
                  className="w-full py-3 rounded-xl border border-orange-500/30 text-orange-500 font-black text-[10px] uppercase tracking-widest hover:bg-orange-500/10 transition-colors">
                  Dispute / Request Review
                </button>
              )}
              <button onClick={onClose}
                className="w-full py-3 text-md-on-surface-variant/60 font-black text-[10px] uppercase tracking-widest hover:text-md-primary transition-colors">
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
