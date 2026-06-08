'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Edit2, ShieldCheck, Mail, Lightbulb, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useGetUserProfileQuery, useUpdateUserProfileMutation } from '@/store/api/profileApi';

export default function FreelancerProfile() {
  const { data, isLoading, isError } = useGetUserProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateUserProfileMutation();

  const [name, setName]               = useState('');
  const [businessName, setBusinessName] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const user = data?.user;

  useEffect(() => {
    if (user) { setName(user.name ?? ''); setBusinessName(user.businessName ?? ''); }
  }, [user]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSave = async () => {
    try {
      await updateProfile({ name, businessName }).unwrap();
      showToast('success', 'Profile saved.');
    } catch {
      showToast('error', 'Failed to save profile.');
    }
  };

  const completionPct = Math.round(([!!name, !!businessName, !!user?.email].filter(Boolean).length / 3) * 100);
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  if (isLoading) return (
    <div className="flex items-center justify-center min-h-[60vh] gap-3">
      <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
    </div>
  );

  return (
    <div className="pt-10 px-4 md:px-10 pb-20 max-w-7xl mx-auto font-sans">
      {toast && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl text-sm font-black uppercase tracking-widest border ${
            toast.type === 'success' ? 'bg-fl-surface-lowest border-green-500/20 text-green-600' : 'bg-fl-surface-lowest border-red-500/20 text-red-500'
          }`}>
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </motion.div>
      )}

      <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="mb-16 space-y-3 text-left">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-fl-secondary block mb-2">Professional Presence</span>
        <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-tight font-outfit uppercase">Freelancer Profile.</h1>
        <p className="text-fl-on-surface-variant/80 max-w-2xl text-lg font-medium leading-relaxed">Manage your professional credentials within the FreloPro ecosystem.</p>
      </motion.header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Sidebar */}
        <motion.aside initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="lg:col-span-4 space-y-10">
          <div className="bg-fl-surface-lowest rounded-[2rem] p-10 border border-fl-outline-variant/30 ambient-shadow">
            <div className="flex flex-col items-center text-center space-y-8">
              <div className="w-40 h-40 rounded-full flex items-center justify-center border-4 border-fl-surface-low shadow-sm text-4xl font-black text-white font-outfit"
                style={{ backgroundColor: user?.avatarColor ?? '#7C6EF8' }}>
                {initials}
              </div>
              <div>
                <h2 className="text-xl font-bold text-fl-primary font-outfit tracking-tighter uppercase">{name || '—'}</h2>
                <p className="text-sm text-fl-on-surface-variant/60 mt-1 font-medium">{user?.email}</p>
                {businessName && <p className="text-[10px] text-fl-secondary font-black uppercase tracking-widest mt-1">{businessName}</p>}
              </div>
            </div>
          </div>

          <div className="freelancer-gradient rounded-[2rem] p-10 text-white relative overflow-hidden shadow-xl shadow-fl-primary/20">
            <div className="relative z-10 flex flex-col items-start text-left">
              <ShieldCheck className="w-10 h-10 mb-8 text-fl-secondary-container" />
              <h3 className="text-2xl font-black mb-3 text-white font-outfit uppercase tracking-tighter">Profile Completion</h3>
              <p className="text-sm text-fl-on-primary-container leading-relaxed mb-10 font-medium">
                Your profile is {completionPct}% complete.
              </p>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden p-[1px] border border-white/5">
                <motion.div initial={{ width: 0 }} animate={{ width: `${completionPct}%` }} transition={{ duration: 1, delay: 0.6 }}
                  className="bg-fl-secondary-container h-full rounded-full" />
              </div>
            </div>
            <div className="absolute -right-16 -bottom-16 w-56 h-56 bg-white/5 rounded-full blur-[40px] pointer-events-none" />
          </div>
        </motion.aside>

        {/* Forms */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
          className="lg:col-span-8 space-y-10">
          <section className="bg-fl-surface-lowest rounded-[2rem] border border-fl-outline-variant/30 ambient-shadow overflow-hidden">
            <div className="px-10 py-8 border-b border-fl-outline-variant/30 flex items-center justify-between bg-fl-surface-low/30">
              <h3 className="text-2xl font-black text-fl-primary tracking-tighter font-outfit uppercase">Personal Information</h3>
              <span className="text-[9px] px-4 py-2 bg-fl-surface-low rounded-full uppercase font-black tracking-[0.2em] text-fl-secondary border border-fl-outline-variant/30">Required</span>
            </div>
            <div className="p-10 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4 text-left">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1 block">Full Name</label>
                  <input value={name} onChange={e => setName(e.target.value)}
                    className="w-full bg-fl-surface-low border-0 border-b-2 border-transparent focus:border-fl-primary focus:ring-0 focus:bg-white transition-all rounded-2xl px-6 py-5 text-fl-primary font-black tracking-tight shadow-inner placeholder:text-fl-on-surface-variant/20 font-outfit"
                    type="text" placeholder="Your full name" />
                </div>
                <div className="space-y-4 text-left">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1 block">Business Name</label>
                  <input value={businessName} onChange={e => setBusinessName(e.target.value)}
                    className="w-full bg-fl-surface-low border-0 border-b-2 border-transparent focus:border-fl-primary focus:ring-0 focus:bg-white transition-all rounded-2xl px-6 py-5 text-fl-primary font-black tracking-tight shadow-inner placeholder:text-fl-on-surface-variant/20 font-outfit"
                    type="text" placeholder="Your studio or business name" />
                </div>
              </div>
              <div className="space-y-4 text-left">
                <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1 block">Email</label>
                <div className="relative">
                  <input value={user?.email ?? ''} readOnly
                    className="w-full bg-fl-surface-low border-0 border-b-2 border-transparent rounded-2xl px-6 py-5 pl-14 text-fl-primary font-black tracking-tight shadow-inner opacity-60 cursor-not-allowed font-outfit"
                    type="email" />
                  <Mail className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-fl-on-surface-variant/40" />
                </div>
                <p className="text-[10px] text-fl-on-surface-variant/40 font-medium pl-1">Change email in Settings.</p>
              </div>
            </div>
          </section>

          <div className="flex items-start gap-5 p-6 bg-fl-surface-low rounded-[2rem] border border-fl-outline-variant/10 shadow-sm text-[11px] font-black text-fl-primary uppercase tracking-widest italic text-left">
            <div className="w-10 h-10 rounded-2xl bg-white flex shrink-0 items-center justify-center border border-fl-outline-variant/10 shadow-sm">
              <Lightbulb className="w-5 h-5 text-fl-secondary" />
            </div>
            <p className="leading-relaxed opacity-80">Your profile is visible to clients you work with on FreloPro.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-end gap-6 pt-6">
            <button onClick={() => { if (user) { setName(user.name ?? ''); setBusinessName(user.businessName ?? ''); } }}
              className="w-full sm:w-auto px-12 py-5 text-fl-on-surface-variant/60 font-black text-[10px] uppercase tracking-[0.3em] hover:text-fl-primary rounded-2xl transition-all">
              Discard Changes
            </button>
            <button onClick={handleSave} disabled={isSaving}
              className="w-full sm:w-auto px-12 py-5 freelancer-gradient text-white font-black text-[10px] uppercase tracking-[0.3em] rounded-2xl shadow-2xl shadow-fl-primary/30 active:scale-[0.98] transition-all hover:brightness-110 flex items-center justify-center gap-3 disabled:opacity-60">
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Save Profile
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
