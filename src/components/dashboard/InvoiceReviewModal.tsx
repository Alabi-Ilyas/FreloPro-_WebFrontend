'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Info, Send, Loader2 } from 'lucide-react';
import { useDisputeInvoiceMutation } from '@/store/api/invoicesApi';

interface InvoiceReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: any | null;
}

export const InvoiceReviewModal: React.FC<InvoiceReviewModalProps> = ({ isOpen, onClose, invoice }) => {
  const [note, setNote]                   = useState('');
  const [error, setError]                 = useState('');
  const [disputeInvoice, { isLoading }]   = useDisputeInvoiceMutation();

  if (!isOpen || !invoice) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await disputeInvoice({ id: invoice._id, note: note.trim() || undefined }).unwrap();
      setNote('');
      onClose();
    } catch (err: any) {
      setError(err?.data?.message ?? 'Failed to submit review request.');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/30 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-md-surface-container-lowest rounded-[2rem] ambient-shadow overflow-hidden"
        >
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-md-surface-container-low text-md-on-surface-variant transition-colors">
            <X className="w-5 h-5" />
          </button>

          <div className="h-2 bg-gradient-to-r from-md-primary-container to-md-primary" />

          <div className="p-10">
            <div className="mb-8">
              <span className="text-[10px] font-black tracking-widest text-md-secondary uppercase mb-2 block">Action Required</span>
              <h2 className="text-2xl font-black tracking-tighter text-md-primary font-outfit uppercase">Flag for Review</h2>
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-md-surface-container-high rounded-full border border-md-outline-variant/30">
                <FileText className="w-4 h-4 text-md-primary" />
                <span className="text-sm font-bold text-md-primary font-mono">{invoice.invoiceNumber}</span>
                <span className="text-md-on-surface-variant/50 font-medium text-sm">·</span>
                <span className="text-sm font-bold text-md-primary">{invoice.amount != null ? `$${Number(invoice.amount).toLocaleString('en-US', { minimumFractionDigits: 2 })}` : ''}</span>
              </div>
            </div>

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-3">
                <label className="text-[10px] font-black tracking-widest text-md-on-surface-variant uppercase block">Issue Description</label>
                <textarea
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl p-5 text-md-on-surface placeholder:text-md-on-surface-variant/40 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all resize-none shadow-inner"
                  placeholder="Describe the pricing concern or specific line items that require attention..."
                  rows={5}
                />
              </div>

              <div className="flex gap-4 p-5 bg-md-surface-container-low rounded-xl border border-md-outline-variant/30">
                <Info className="w-5 h-5 text-md-primary flex-shrink-0 mt-0.5" />
                <p className="text-sm text-md-on-surface-variant leading-relaxed font-medium">
                  Submitting this request will flag the invoice for review. Your freelancer will be notified and will respond within 24 hours.
                </p>
              </div>

              {error && <p className="text-xs font-black text-red-500 uppercase tracking-widest">{error}</p>}

              <div className="flex flex-col gap-3 pt-2">
                <button type="submit" disabled={isLoading}
                  className="w-full py-4 primary-gradient text-md-on-primary font-black uppercase tracking-widest text-xs rounded-xl hover:brightness-110 active:scale-[0.98] transition-all flex justify-center items-center gap-3 shadow-lg shadow-md-primary-container/20 disabled:opacity-60">
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Submit Review Request
                </button>
                <button type="button" onClick={onClose}
                  className="w-full py-3 text-md-on-surface-variant/60 font-black text-[10px] uppercase tracking-widest hover:text-md-primary transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
