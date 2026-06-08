'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck, ChevronDown, Globe, Clock,
  CheckCircle2, Loader2, AlertCircle, CheckCircle, Trash2
} from 'lucide-react';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import {
  useGetUserProfileQuery,
  useUpdateUserPreferencesMutation,
  useUpdateUserEmailMutation,
  useChangePasswordMutation,
  useDeleteAccountMutation,
} from '@/store/api/profileApi';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'NGN'];
const LANGUAGES  = ['en-US', 'es-LA', 'fr-FR', 'de-DE', 'pt-BR'];
const LANG_LABELS: Record<string, string> = {
  'en-US': 'English (United States)', 'es-LA': 'Spanish (Latin America)',
  'fr-FR': 'French (France)', 'de-DE': 'German (Germany)', 'pt-BR': 'Portuguese (Brazil)',
};
const TIMEZONES = [
  'America/Los_Angeles', 'America/New_York', 'Europe/London',
  'Europe/Paris', 'Asia/Tokyo', 'Asia/Dubai', 'Africa/Lagos',
];
const TZ_LABELS: Record<string, string> = {
  'America/Los_Angeles': '(GMT-08:00) Pacific Time',
  'America/New_York':    '(GMT-05:00) Eastern Time',
  'Europe/London':       '(GMT+00:00) London',
  'Europe/Paris':        '(GMT+01:00) Paris / Berlin',
  'Asia/Tokyo':          '(GMT+09:00) Tokyo',
  'Asia/Dubai':          '(GMT+04:00) Dubai',
  'Africa/Lagos':        '(GMT+01:00) Lagos',
};

function Toast({ toast }: { toast: { type: 'success' | 'error'; message: string } | null }) {
  if (!toast) return null;
  return (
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
  );
}

export default function ClientSettings() {
  const { logout } = useAuth();
  const { data } = useGetUserProfileQuery();
  const user = data?.user;

  // Preferences state
  const [currency, setCurrency] = useState('USD');
  const [language, setLanguage] = useState('en-US');
  const [timezone, setTimezone] = useState('America/New_York');

  // Email change state
  const [newEmail, setNewEmail]         = useState('');
  const [emailPassword, setEmailPassword] = useState('');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Delete confirm
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [updatePreferences, { isLoading: savingPrefs }]   = useUpdateUserPreferencesMutation();
  const [updateEmail,       { isLoading: savingEmail }]   = useUpdateUserEmailMutation();
  const [changePassword,    { isLoading: savingPassword }] = useChangePasswordMutation();
  const [deleteAccount,     { isLoading: deletingAccount }] = useDeleteAccountMutation();

  useEffect(() => {
    if (user) {
      setCurrency(user.currency ?? 'USD');
      setLanguage(user.language ?? 'en-US');
      setTimezone(user.timezone ?? 'America/New_York');
    }
  }, [user]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSavePreferences = async () => {
    try {
      await updatePreferences({ currency, language, timezone }).unwrap();
      showToast('success', 'Preferences saved.');
    } catch {
      showToast('error', 'Failed to save preferences.');
    }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !emailPassword) return showToast('error', 'All fields are required.');
    try {
      await updateEmail({ email: newEmail, password: emailPassword }).unwrap();
      setNewEmail(''); setEmailPassword('');
      showToast('success', 'Email updated successfully.');
    } catch (err: any) {
      showToast('error', err?.data?.message ?? 'Failed to update email.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return showToast('error', 'New passwords do not match.');
    if (newPassword.length < 6) return showToast('error', 'Password must be at least 6 characters.');
    try {
      await changePassword({ currentPassword, newPassword }).unwrap();
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('');
      showToast('success', 'Password updated successfully.');
    } catch (err: any) {
      showToast('error', err?.data?.message ?? 'Failed to update password.');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteAccount().unwrap();
      logout();
    } catch {
      showToast('error', 'Failed to deactivate account.');
    }
  };

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />
      <Toast toast={toast} />

      <main className="flex-grow pt-32 pb-24 px-8 max-w-7xl mx-auto w-full">
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <span className="text-[10px] font-black tracking-[0.2em] uppercase text-md-secondary mb-3 block">Settings & Privacy</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-md-primary leading-tight font-outfit uppercase">Manage Account.</h1>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-col gap-12"
        >
          {/* ── Regional Preferences ─────────────────────────────────────── */}
          <section className="bg-md-surface-container-lowest rounded-[2rem] border border-md-outline-variant/30 ambient-shadow overflow-hidden">
            <div className="px-10 py-8 border-b border-md-outline-variant/30 bg-md-surface-container-lowest/50">
              <h2 className="text-2xl font-black text-md-primary tracking-tighter font-outfit uppercase">Regional Preferences</h2>
            </div>
            <div className="p-10">
              <p className="text-md-on-surface-variant font-medium mb-10 leading-relaxed max-w-2xl">
                Update your localization settings to ensure accurate invoicing, reporting, and dashboard metrics.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="flex flex-col gap-3">
                  <label className="text-[10px] font-black tracking-[0.2em] uppercase text-md-on-surface-variant pl-1">Preferred Currency</label>
                  <div className="relative">
                    <select
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all appearance-none cursor-pointer text-md-on-surface font-bold text-sm shadow-inner"
                    >
                      {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-md-on-surface-variant w-5 h-5" />
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <label className="text-[10px] font-black tracking-[0.2em] uppercase text-md-on-surface-variant pl-1">Language</label>
                  <div className="relative">
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 pl-12 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all appearance-none cursor-pointer text-md-on-surface font-bold text-sm shadow-inner"
                    >
                      {LANGUAGES.map(l => <option key={l} value={l}>{LANG_LABELS[l]}</option>)}
                    </select>
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-md-on-surface-variant w-5 h-5" />
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-md-on-surface-variant w-5 h-5" />
                  </div>
                </div>
                <div className="md:col-span-2 flex flex-col gap-3">
                  <label className="text-[10px] font-black tracking-[0.2em] uppercase text-md-on-surface-variant pl-1">Timezone</label>
                  <div className="relative">
                    <select
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 pl-12 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all appearance-none cursor-pointer text-md-on-surface font-bold text-sm shadow-inner"
                    >
                      {TIMEZONES.map(tz => <option key={tz} value={tz}>{TZ_LABELS[tz]}</option>)}
                    </select>
                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-md-on-surface-variant w-5 h-5" />
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-md-on-surface-variant w-5 h-5" />
                  </div>
                </div>
              </div>
              <div className="mt-12 pt-8 border-t border-md-outline-variant/30 flex justify-end">
                <button
                  onClick={handleSavePreferences}
                  disabled={savingPrefs}
                  className="primary-gradient text-md-on-primary font-black text-[10px] uppercase tracking-[0.2em] px-10 py-5 rounded-xl shadow-xl shadow-md-primary-container/20 active:scale-[0.98] transition-all hover:brightness-110 flex items-center gap-3 disabled:opacity-60"
                >
                  {savingPrefs && <Loader2 className="w-4 h-4 animate-spin" />}
                  Save Preferences
                </button>
              </div>
            </div>
          </section>

          {/* ── Security & Access ─────────────────────────────────────────── */}
          <section className="bg-md-surface-container-lowest rounded-[2rem] border border-md-outline-variant/30 ambient-shadow overflow-hidden">
            <div className="px-10 py-8 border-b border-md-outline-variant/30 bg-md-surface-container-lowest/50">
              <h2 className="text-2xl font-black text-md-primary tracking-tighter font-outfit uppercase">Security & Access</h2>
            </div>
            <div className="p-10 space-y-12">

              {/* Change Email */}
              <div>
                <h3 className="text-[10px] font-black tracking-[0.2em] uppercase text-md-secondary mb-8">Change Email</h3>
                <form onSubmit={handleChangeEmail} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1">New Email Address</label>
                    <input
                      type="email"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder={user?.email ?? 'new@email.com'}
                      className="bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all text-md-on-surface font-bold shadow-inner placeholder:text-md-on-surface-variant/40"
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1">Confirm Password</label>
                    <input
                      type="password"
                      value={emailPassword}
                      onChange={(e) => setEmailPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all text-md-on-surface font-bold tracking-widest shadow-inner placeholder:text-md-on-surface-variant/40"
                    />
                  </div>
                  <div className="md:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingEmail}
                      className="primary-gradient text-md-on-primary font-black text-[10px] uppercase tracking-[0.2em] px-10 py-5 rounded-xl shadow-xl shadow-md-primary-container/20 active:scale-[0.98] transition-all hover:brightness-110 flex items-center gap-3 disabled:opacity-60"
                    >
                      {savingEmail && <Loader2 className="w-4 h-4 animate-spin" />}
                      Update Email
                    </button>
                  </div>
                </form>
              </div>

              <div className="border-t border-md-outline-variant/30" />

              {/* Change Password */}
              <div>
                <h3 className="text-[10px] font-black tracking-[0.2em] uppercase text-md-secondary mb-8">Change Password</h3>
                <form onSubmit={handleChangePassword} className="flex flex-col gap-8">
                  <div className="flex flex-col gap-3">
                    <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1">Current Password</label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all text-md-on-surface font-bold tracking-widest shadow-inner placeholder:text-md-on-surface-variant/40"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="flex flex-col gap-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1">New Password</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all text-md-on-surface font-bold tracking-widest shadow-inner placeholder:text-md-on-surface-variant/40"
                      />
                    </div>
                    <div className="flex flex-col gap-3">
                      <label className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant pl-1">Confirm New Password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••••••"
                        className="bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all text-md-on-surface font-bold tracking-widest shadow-inner placeholder:text-md-on-surface-variant/40"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="primary-gradient text-md-on-primary font-black text-[10px] uppercase tracking-[0.2em] px-10 py-5 rounded-xl shadow-xl shadow-md-primary-container/20 active:scale-[0.98] transition-all hover:brightness-110 flex items-center gap-3 disabled:opacity-60"
                    >
                      {savingPassword && <Loader2 className="w-4 h-4 animate-spin" />}
                      Update Password
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>

          {/* ── Account Protection Banner ─────────────────────────────────── */}
          <div className="bg-md-surface-container-highest/30 rounded-[2rem] p-10 border border-md-outline-variant/30 relative overflow-hidden flex items-center">
            <div className="absolute top-0 right-0 w-48 h-48 bg-md-secondary-container/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-[40px] pointer-events-none" />
            <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-center">
              <div className="w-16 h-16 rounded-3xl bg-md-surface-container-lowest border border-md-outline-variant/30 flex shrink-0 items-center justify-center shadow-sm">
                <CheckCircle2 className="text-md-primary w-8 h-8" />
              </div>
              <div>
                <h4 className="font-black text-xl text-md-primary tracking-tighter font-outfit uppercase mb-2">Account Protection is Active</h4>
                <p className="text-sm font-medium text-md-on-surface-variant leading-relaxed max-w-xl">
                  Your data is encrypted using AES-256 standards. No unusual login attempts have been detected on your account.
                </p>
              </div>
            </div>
          </div>

          {/* ── Danger Zone ───────────────────────────────────────────────── */}
          <section className="bg-md-surface-container-lowest rounded-[2rem] border border-red-500/20 ambient-shadow overflow-hidden">
            <div className="px-10 py-8 border-b border-red-500/10 bg-red-500/5">
              <h2 className="text-2xl font-black text-red-500 tracking-tighter font-outfit uppercase">Danger Zone</h2>
            </div>
            <div className="p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-black text-md-primary mb-1">Deactivate Account</h3>
                <p className="text-sm text-md-on-surface-variant font-medium max-w-md">
                  This will deactivate your account. You won't be able to log in until reactivated by support.
                </p>
              </div>
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="shrink-0 flex items-center gap-2 px-8 py-4 rounded-xl border border-red-500/30 text-red-500 font-black text-[10px] uppercase tracking-widest hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Deactivate
                </button>
              ) : (
                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant">Are you sure?</span>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-6 py-3 rounded-xl border border-md-outline-variant/30 text-md-primary font-black text-[10px] uppercase tracking-widest hover:bg-md-surface-container-low transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleDeleteAccount}
                    disabled={deletingAccount}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500 text-white font-black text-[10px] uppercase tracking-widest hover:bg-red-600 transition-colors disabled:opacity-60"
                  >
                    {deletingAccount ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    Confirm
                  </button>
                </div>
              )}
            </div>
          </section>

        </motion.div>
      </main>

      <DashboardFooter />
    </div>
  );
}
