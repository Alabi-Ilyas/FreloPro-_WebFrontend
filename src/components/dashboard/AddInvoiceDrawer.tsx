'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, ChevronDown, Sparkles, CreditCard, Loader2 } from 'lucide-react';
import { useCreateInvoiceMutation, useGetClientsQuery, useGetProjectsQuery } from '@/store/api/freelancerApi';

interface AddInvoiceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface LineItem { id: string; description: string; quantity: number; rate: number; }

export const AddInvoiceDrawer = ({ isOpen, onClose }: AddInvoiceDrawerProps) => {
  const [clientId, setClientId]   = useState('');
  const [projectId, setProjectId] = useState('');
  const [tax, setTax]             = useState(0);
  const [dueDate, setDueDate]     = useState('');
  const [notes, setNotes]         = useState('');
  const [error, setError]         = useState('');
  const [lineItems, setLineItems] = useState<LineItem[]>([{ id: '1', description: '', quantity: 1, rate: 0 }]);

  const { data: clientsData } = useGetClientsQuery();
  const { data: projectsData } = useGetProjectsQuery(clientId ? { clientId } : undefined);
  const clients: any[]  = clientsData?.clients ?? [];
  const projects: any[] = projectsData?.projects ?? [];

  const [createInvoice, { isLoading }] = useCreateInvoiceMutation();

  const addLineItem = () => setLineItems([...lineItems, { id: Math.random().toString(), description: '', quantity: 1, rate: 0 }]);
  const removeLineItem = (id: string) => { if (lineItems.length > 1) setLineItems(lineItems.filter(i => i.id !== id)); };
  const updateLineItem = (id: string, field: keyof LineItem, value: string | number) =>
    setLineItems(lineItems.map(i => i.id === id ? { ...i, [field]: value } : i));

  const subtotal = lineItems.reduce((acc, i) => acc + i.quantity * i.rate, 0);
  const taxAmount = subtotal * (tax / 100);
  const total = subtotal + taxAmount;

  const handleSubmit = async () => {
    setError('');
    if (!clientId)  return setError('Please select a client.');
    if (!dueDate)   return setError('Due date is required.');
    const items = lineItems.filter(i => i.description.trim());
    if (!items.length) return setError('At least one line item with a description is required.');
    try {
      await createInvoice({
        clientId,
        projectId: projectId || undefined,
        items: items.map(i => ({ desc: i.description, qty: i.quantity, rate: i.rate })),
        tax,
        dueDate,
        notes: notes.trim() || undefined,
      }).unwrap();
      setClientId(''); setProjectId(''); setTax(0); setDueDate(''); setNotes('');
      setLineItems([{ id: '1', description: '', quantity: 1, rate: 0 }]);
      onClose();
    } catch (err: any) {
      setError(err?.data?.message ?? 'Failed to create invoice.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end font-sans">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-fl-primary/40 backdrop-blur-sm" />

          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="bg-fl-surface-lowest w-full max-w-xl h-full shadow-2xl relative z-10 flex flex-col border-l border-fl-outline-variant/30">

            <div className="px-8 py-8 border-b border-fl-outline-variant/10 flex justify-between items-center bg-fl-surface-low/50">
              <div>
                <h2 className="text-2xl font-black tracking-tighter text-fl-primary uppercase font-outfit">Create Invoice.</h2>
                <p className="text-[10px] font-black tracking-[0.2em] text-fl-on-surface-variant/40 uppercase mt-1">Billing Registry</p>
              </div>
              <button onClick={onClose} className="p-2.5 rounded-xl hover:bg-fl-surface-high transition-all text-fl-on-surface-variant hover:text-fl-primary">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-8 py-10 space-y-10">
              {/* Client & Project */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-xl bg-fl-primary text-white flex items-center justify-center text-[10px] font-black shadow-lg">01</span>
                  <h3 className="font-black text-fl-on-surface-variant/60 uppercase tracking-[0.2em] text-[10px]">Client & Project</h3>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-fl-primary uppercase tracking-widest ml-1">Client *</label>
                    <div className="relative">
                      <select value={clientId} onChange={e => { setClientId(e.target.value); setProjectId(''); }}
                        className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-4 text-xs font-black text-fl-primary focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner appearance-none pr-12">
                        <option value="">Select client</option>
                        {clients.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fl-on-surface-variant/40 pointer-events-none" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-fl-primary uppercase tracking-widest ml-1">Project</label>
                    <div className="relative">
                      <select value={projectId} onChange={e => setProjectId(e.target.value)} disabled={!clientId}
                        className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-4 text-xs font-black text-fl-primary focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner appearance-none pr-12 disabled:opacity-40">
                        <option value="">No project</option>
                        {projects.map((p: any) => <option key={p._id} value={p._id}>{p.name}</option>)}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fl-on-surface-variant/40 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </section>

              {/* Line Items */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-xl bg-fl-primary text-white flex items-center justify-center text-[10px] font-black shadow-lg">02</span>
                  <h3 className="font-black text-fl-on-surface-variant/60 uppercase tracking-[0.2em] text-[10px]">Line Items</h3>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-12 gap-4 px-4 text-[9px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em]">
                    <div className="col-span-6">Description</div>
                    <div className="col-span-2 text-center">Qty</div>
                    <div className="col-span-2 text-center">Rate</div>
                    <div className="col-span-2 text-right">Total</div>
                  </div>
                  {lineItems.map(item => (
                    <div key={item.id} className="grid grid-cols-12 gap-4 items-center group">
                      <div className="col-span-6">
                        <input className="w-full bg-fl-surface-low border-none rounded-xl px-5 py-3 text-xs font-bold text-fl-primary placeholder:text-fl-on-surface-variant/20 focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner"
                          placeholder="e.g. Design work" type="text" value={item.description}
                          onChange={e => updateLineItem(item.id, 'description', e.target.value)} />
                      </div>
                      <div className="col-span-2">
                        <input className="w-full bg-fl-surface-low border-none rounded-xl px-4 py-3 text-xs font-black text-fl-primary text-center focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner"
                          type="number" min="0.01" step="0.01" value={item.quantity}
                          onChange={e => updateLineItem(item.id, 'quantity', parseFloat(e.target.value) || 0)} />
                      </div>
                      <div className="col-span-2">
                        <input className="w-full bg-fl-surface-low border-none rounded-xl px-4 py-3 text-xs font-black text-fl-primary text-center focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner"
                          type="number" min="0" value={item.rate}
                          onChange={e => updateLineItem(item.id, 'rate', parseFloat(e.target.value) || 0)} />
                      </div>
                      <div className="col-span-2 text-right flex items-center justify-end gap-2">
                        <span className="text-sm font-black text-fl-primary font-outfit">${(item.quantity * item.rate).toFixed(2)}</span>
                        {lineItems.length > 1 && (
                          <button onClick={() => removeLineItem(item.id)} className="p-1.5 text-fl-on-surface-variant/30 hover:text-fl-error transition-colors opacity-0 group-hover:opacity-100">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  <button onClick={addLineItem} className="flex items-center gap-2 text-fl-secondary text-[10px] font-black uppercase tracking-widest mt-4 hover:bg-fl-secondary/5 px-4 py-2.5 rounded-xl transition-all w-fit active:scale-95 border border-transparent hover:border-fl-secondary/20">
                    <Plus className="w-4 h-4" />Add Line Item
                  </button>
                </div>
              </section>

              {/* Logistics */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <span className="w-8 h-8 rounded-xl bg-fl-primary text-white flex items-center justify-center text-[10px] font-black shadow-lg">03</span>
                  <h3 className="font-black text-fl-on-surface-variant/60 uppercase tracking-[0.2em] text-[10px]">Details</h3>
                </div>
                <div className="grid grid-cols-2 gap-6 mb-6">
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-fl-primary uppercase tracking-widest ml-1">Tax Rate (%)</label>
                    <input className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-4 text-xs font-black text-fl-primary focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner"
                      type="number" min="0" max="100" value={tax} onChange={e => setTax(parseFloat(e.target.value) || 0)} />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-[10px] font-black text-fl-primary uppercase tracking-widest ml-1">Due Date *</label>
                    <input className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-4 text-xs font-black text-fl-primary focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner"
                      type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="block text-[10px] font-black text-fl-primary uppercase tracking-widest ml-1">Notes</label>
                  <textarea className="w-full bg-fl-surface-low border-none rounded-2xl px-6 py-5 text-xs font-medium text-fl-primary placeholder:text-fl-on-surface-variant/20 focus:ring-0 focus:bg-fl-surface-lowest transition-all shadow-inner resize-none"
                    placeholder="Payment terms, notes..." rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
                </div>
                {error && <p className="text-xs font-black text-fl-error uppercase tracking-widest mt-4">{error}</p>}
              </section>
            </div>

            {/* Footer */}
            <div className="px-8 py-8 bg-fl-surface-low border-t border-fl-outline-variant/10">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-fl-primary/5 flex items-center justify-center text-fl-primary border border-fl-primary/10">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-fl-on-surface-variant uppercase tracking-widest">Total</p>
                    <p className="text-xs font-black text-fl-primary uppercase tracking-tighter">
                      {tax > 0 ? `Subtotal $${subtotal.toFixed(2)} + ${tax}% tax` : 'No tax'}
                    </p>
                  </div>
                </div>
                <p className="text-[2.5rem] font-black tracking-tighter text-fl-primary leading-none font-outfit">${total.toFixed(2)}</p>
              </div>
              <button onClick={handleSubmit} disabled={isLoading}
                className="w-full freelancer-gradient text-white py-5 rounded-[1.5rem] font-black text-xs uppercase tracking-[0.2em] hover:opacity-90 active:scale-[0.98] transition-all shadow-2xl shadow-fl-primary/30 flex items-center justify-center gap-3 disabled:opacity-60">
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                Create Invoice
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
