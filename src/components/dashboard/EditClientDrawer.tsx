'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail, Phone, User, FileText, Save, Loader2 } from 'lucide-react';
import { useUpdateClientMutation } from '@/store/api/freelancerApi';

interface EditClientDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  client: any | null;
}

export const EditClientDrawer = ({ isOpen, onClose, client }: EditClientDrawerProps) => {
  const [name, setName]   = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const [updateClient, { isLoading }] = useUpdateClientMutation();

  useEffect(() => {
    if (client) {
      setName(client.name ?? '');
      setEmail(client.email ?? '');
      setPhone(client.phone ?? '');
      setNotes(client.notes ?? '');
      setError('');
    }
  }, [client]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim())  return setError('Name is required.');
    if (!email.trim()) return setError('Email is required.');
    try {
      await updateClient({ id: client._id, name: name.trim(), email: email.trim(), phone: phone.trim() || undefined, notes: notes.trim() || undefined }).unwrap();
      onClose();
    } catch (err: any) {
      setError(err?.data?.message ?? 'Failed to update client.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} className="fixed inset-0 bg-fl-primary/30 backdrop-blur-sm z-[100]" />

          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-lg bg-fl-surface-lowest shadow-2xl z-[101] flex flex-col font-sans">

            {/* Header */}
            <div className="px-8 pt-10 pb-8 border-b border-fl-outline-variant/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-fl-secondary-container flex items-center justify-center text-fl-primary shadow-sm">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-fl-primary tracking-tighter uppercase font-outfit">Edit Client.</h2>
                    <p className="text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em] mt-1">Update Info</p>
                  </div>
                </div>
                <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-xl hover:bg-fl-surface-low transition-all text-fl-on-surface-variant hover:text-fl-primary">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-8 py-10 space-y-8">
              {[
                { label: 'Full Name *', value: name, setter: setName, type: 'text', icon: User, placeholder: 'Jane Smith' },
                { label: 'Email Address *', value: email, setter: setEmail, type: 'email', icon: Mail, placeholder: 'jane@company.com' },
                { label: 'Phone Number', value: phone, setter: setPhone, type: 'tel', icon: Phone, placeholder: '+1 (555) 000-0000' },
              ].map(({ label, value, setter, type, icon: Icon, placeholder }) => (
                <div key={label} className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant pl-1">{label}</label>
                  <div className="relative">
                    <input
                      type={type}
                      value={value}
                      onChange={e => setter(e.target.value)}
                      placeholder={placeholder}
                      className="w-full bg-fl-surface-low border-0 border-b-2 border-transparent focus:border-fl-primary focus:ring-0 focus:bg-fl-surface-lowest transition-all rounded-xl px-6 py-5 pl-14 text-base text-fl-primary font-black shadow-inner placeholder:text-fl-on-surface-variant/30"
                    />
                    <Icon className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-fl-on-surface-variant/40" />
                  </div>
                </div>
              ))}

              <div className="space-y-3">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant pl-1">Notes</label>
                <div className="relative">
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="Any notes about this client..."
                    rows={4}
                    className="w-full bg-fl-surface-low border-0 border-b-2 border-transparent focus:border-fl-primary focus:ring-0 focus:bg-fl-surface-lowest transition-all rounded-xl px-6 py-5 pl-14 text-sm text-fl-primary font-medium shadow-inner placeholder:text-fl-on-surface-variant/30 resize-none"
                  />
                  <FileText className="absolute left-5 top-5 w-5 h-5 text-fl-on-surface-variant/40" />
                </div>
              </div>

              {error && <p className="text-xs font-black text-fl-error uppercase tracking-widest">{error}</p>}
            </form>

            {/* Footer */}
            <div className="px-8 py-6 border-t border-fl-outline-variant/10 bg-fl-surface-low/30 flex items-center justify-end gap-4">
              <button type="button" onClick={onClose} className="px-8 py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant hover:text-fl-primary transition-colors">
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={isLoading}
                className="px-10 py-4 freelancer-gradient text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl shadow-fl-primary/20 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-60">
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
