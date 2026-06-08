/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Mail, Lightbulb, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import {
  useGetUserProfileQuery,
  useUpdateUserProfileMutation,
} from '@/store/api/profileApi';

export default function ClientProfile() {
  const { data, isLoading, isError } = useGetUserProfileQuery();
  const [updateUserProfile, { isLoading: isSaving }] = useUpdateUserProfileMutation();

  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const user = data?.user;

  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
      setBusinessName(user.businessName ?? '');
    }
  }, [user]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSave = async () => {
    try {
      await updateUserProfile({ name, businessName }).unwrap();
      showToast('success', 'Profile saved successfully.');
    } catch {
      showToast('error', 'Failed to save profile. Please try again.');
    }
  };

  const handleDiscard = () => {
    if (user) {
      setName(user.name ?? '');
      setBusinessName(user.businessName ?? '');
    }
  };

  const completionPct = Math.round(
    ([!!name, !!businessName, !!user?.email].filter(Boolean).length / 3) * 100
  );

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (isLoading) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-4 border-md-primary/20 border-t-md-primary rounded-full"
            />
            <p className="text-[10px] uppercase tracking-[0.4em] font-black text-md-primary animate-pulse">Loading profile...</p>
          </div>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow flex items-center justify-center px-8">
          <div className="p-8 bg-red-500/5 rounded-[3rem] border border-red-500/10 space-y-4 max-w-md text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
            <h2 className="text-2xl font-black text-md-primary uppercase font-outfit">Could not load profile</h2>
            <p className="text-md-on-surface-variant font-medium text-sm">Please refresh the page or try again later.</p>
          </div>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />

      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl text-sm font-black uppercase tracking-widest border ${
            toast.type === 'success'
              ? 'bg-md-surface-container-lowest border-green-500/20 text-green-600'
              : 'bg-md-surface-container-lowest border-red-500/20 text-red-500'
          }`}
        >
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </motion.div>
      )}

      <main className="flex-grow pt-32 pb-24 px-8 max-w-7xl mx-auto w-full">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16 space-y-3"
        >
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-md-secondary block mb-2">Account Management</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-md-primary leading-tight font-outfit uppercase">Client Profile.</h1>
          <p className="text-md-on-surface-variant max-w-2xl text-lg font-medium">Manage your personal presence and communication preferences within the FreloPro ecosystem.</p>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-4 space-y-8"
          >
            {/* Avatar card */}
            <div className="bg-md-surface-container-lowest rounded-[2rem] p-10 border border-md-outline-variant/30 ambient-shadow">
              <div className="flex flex-col items-center text-center space-y-6">
                <div
                  className="w-40 h-40 rounded-full flex items-center justify-center border-4 border-md-surface-container-low shadow-sm"
                  style={{ backgroundColor: user.avatarColor ?? '#7C6EF8' }}
                >
                  <span className="text-4xl font-black text-white font-outfit">{initials || '?'}</span>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-md-primary font-outfit tracking-tighter uppercase">{name || '—'}</h2>
                  <p className="text-sm text-md-on-surface-variant mt-1 font-medium">{user.email}</p>
                  <span className="inline-block mt-2 text-[9px] px-3 py-1 bg-md-surface-container-high rounded-full uppercase font-black tracking-widest text-md-secondary border border-md-outline-variant/30">
                    Client
                  </span>
                </div>
              </div>
            </div>

            {/* Completion card */}
            <div className="primary-gradient rounded-[2rem] p-8 text-md-on-primary relative overflow-hidden shadow-xl shadow-md-primary-container/20">
              <div className="relative z-10 flex flex-col">
                <ShieldCheck className="w-10 h-10 mb-6 text-md-secondary-container opacity-90" />
                <h3 className="text-2xl font-black mb-3 text-md-on-primary font-outfit uppercase tracking-tighter">Profile Completion</h3>
                <p className="text-sm text-md-on-primary-container leading-relaxed mb-8 font-medium">
                  Your profile is {completionPct}% complete.
                </p>
                <div className="w-full bg-md-surface-container-lowest/20 h-2 rounded-full overflow-hidden p-[1px]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${completionPct}%` }}
                    transition={{ duration: 1, delay: 0.6, ease: 'easeInOut' }}
                    className="bg-md-secondary-container h-full rounded-full shadow-sm"
                  />
                </div>
              </div>
              <div className="absolute -right-16 -bottom-16 w-56 h-56 bg-white/5 rounded-full blur-[40px] pointer-events-none" />
            </div>
          </motion.aside>

          {/* Forms */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-8 space-y-8"
          >
            {/* Personal Information */}
            <section className="bg-md-surface-container-lowest rounded-[2rem] border border-md-outline-variant/30 ambient-shadow overflow-hidden">
              <div className="px-10 py-8 border-b border-md-outline-variant/30 flex items-center justify-between bg-md-surface-container-lowest/50">
                <h3 className="text-2xl font-black text-md-primary tracking-tighter font-outfit uppercase">Personal Information</h3>
                <span className="text-[9px] px-3 py-1.5 bg-md-surface-container-highest rounded-full uppercase font-black tracking-[0.2em] text-md-secondary border border-md-outline-variant/30">Required</span>
              </div>
              <div className="p-10 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1 block">Full Name</label>
                    <input
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent focus:border-md-primary focus:ring-0 focus:bg-md-surface transition-all rounded-xl px-5 py-4 text-md-on-surface font-bold tracking-tight shadow-inner placeholder:text-md-on-surface-variant/40"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your full name"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1 block">Company / Business Name</label>
                    <input
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent focus:border-md-primary focus:ring-0 focus:bg-md-surface transition-all rounded-xl px-5 py-4 text-md-on-surface font-bold tracking-tight shadow-inner placeholder:text-md-on-surface-variant/40"
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Your company (optional)"
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1 block">Email Address</label>
                  <div className="relative">
                    <input
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl px-5 py-4 pl-12 text-md-on-surface font-bold tracking-tight shadow-inner opacity-60 cursor-not-allowed"
                      type="email"
                      value={user.email}
                      readOnly
                    />
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-md-on-surface-variant" />
                  </div>
                  <p className="text-[10px] text-md-on-surface-variant/60 font-medium pl-1">To change your email, go to Settings.</p>
                </div>
              </div>
            </section>

            {/* Info tip */}
            <div className="flex items-start gap-4 p-5 bg-md-surface-container-low rounded-xl border border-md-outline-variant/30 shadow-sm text-sm text-md-on-surface-variant">
              <div className="w-8 h-8 rounded-full bg-md-surface-container-highest flex shrink-0 items-center justify-center border border-md-outline-variant/30">
                <Lightbulb className="w-4 h-4 text-md-primary" />
              </div>
              <p className="font-medium">Your name and company will be visible to freelancers you work with on FreloPro.</p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-4 pt-2">
              <button
                onClick={handleDiscard}
                disabled={isSaving}
                className="w-full sm:w-auto px-10 py-4 text-md-primary font-black text-[10px] uppercase tracking-[0.2em] hover:bg-md-surface-container-low rounded-xl transition-colors border border-transparent hover:border-md-outline-variant/30 disabled:opacity-40"
              >
                Discard Changes
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full sm:w-auto px-10 py-4 primary-gradient text-md-on-primary font-black text-[10px] uppercase tracking-[0.2em] rounded-xl shadow-xl shadow-md-primary-container/20 active:scale-[0.98] transition-all hover:brightness-110 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Profile Changes'
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </main>

      <DashboardFooter />
    </div>
  );
}
