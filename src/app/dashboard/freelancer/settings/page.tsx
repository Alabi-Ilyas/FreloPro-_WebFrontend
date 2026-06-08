'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Globe, Clock, ChevronDown, CheckCircle2, Loader2, AlertCircle, CheckCircle, Trash2, Lock } from 'lucide-react';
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
const LANG_LABELS: Record<string, string> = { 'en-US': 'English (US)', 'es-LA': 'Spanish (LA)', 'fr-FR': 'French', 'de-DE': 'German', 'pt-BR': 'Portuguese (BR)' };
const TIMEZONES  = ['America/Los_Angeles', 'America/New_York', 'Europe/London', 'Europe/Paris', 'Asia/Tokyo', 'Asia/Dubai', 'Africa/Lagos'];
const TZ_LABELS: Record<string, string> = {
  'America/Los_Angeles': '(GMT-08:00) Pacific Time', 'America/New_York': '(GMT-05:00) Eastern Time',
  'Europe/London': '(GMT+00:00) London', 'Europe/Paris': '(GMT+01:00) Paris',
  'Asia/Tokyo': '(GMT+09:00) Tokyo', 'Asia/Dubai': '(GMT+04:00) Dubai', 'Africa/Lagos': '(GMT+01:00) Lagos',
};

function Toast({ toast }: { toast: { type: 'success' | 'error'; message: string } | null }) {
  if (!toast) return null;
  return (
    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
      className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl text-sm font-black uppercase tracking-widest border ${
        toast.type === 'success' ? 'bg-fl-surface-lowest border-green-500/20 text-green-600' : 'bg-fl-surface-lowest border-red-500/20 text-red-500'
      }`}>
      {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
      {toast.message}
    </motion.div>
  );
}

export default function FreelancerSettings() {
  const { logout } = useAuth();
  const { data } = useGetUserProfileQuery();
  const user = data?.user;

  const [currency, setCurrency] = useState('USD');
  const [language, setLanguage] = useState('en-US');
  const [timezone, setTimezone] = useState('America/New_York');
  const [newEmail, setNewEmail]         = useState('');
  const [emailPassword, setEmailPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [updatePreferences, { isLoading: savingPrefs }] = useUpdateUserPreferencesMutation();
  const [updateEmail,       { isLoading: savingEmail }] = useUpdateUserEmailMutation();
  const [changePassword,    { isLoading: savingPwd }]   = useChangePasswordMutation();
  const [deleteAccount,     { isLoading: deleting }]    = useDeleteAccountMutation();

  useEffect(() => {
    if (user) { setCurrency(user.currency ?? 'USD'); setLanguage(user.language ?? 'en-US'); setTimezone(user.timezone ?? 'America/New_York'); }
  }, [user]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message }); setTimeout(() => setToast(null), 3500);
  };

  const handleSavePrefs = async () => {
    try { await updatePreferences({ currency, language, timezone }).unwrap(); showToast('success', 'Preferences saved.'); }
    catch { showToast('error', 'Failed to save preferences.'); }
  };

  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !emailPassword) return showToast('error', 'All fields required.');
    try { await updateEmail({ email: newEmail, password: emailPassword }).unwrap(); setNewEmail(''); setEmailPassword(''); showToast('success', 'Email updated.'); }
    catch (err: any) { showToast('error', err?.data?.message ?? 'Failed.'); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) return showToast('error', 'Passwords do not match.');
    if (newPassword.length < 6) return showToast('error', 'Min 6 characters.');
    try { await changePassword({ currentPassword, newPassword }).unwrap(); setCurrentPassword(''); setNewPassword(''); setConfirmPassword(''); showToast('success', 'Password updated.'); }
    catch (err: any) { showToast('error', err?.data?.message ?? 'Failed.'); }
  };

  const inputCls = "w-full bg-fl-surface-low border-0 border-b-2 border-transparent rounded-2xl h-16 px-6 focus:ring-0 focus:bg-white focus:border-fl-primary transition-all text-fl-primary font-black tracking-widest shadow-inner placeholder:text-fl-on-surface-variant/20 font-outfit uppercase";

  return (
    <div className="pt-10 px-4 md:px-10 pb-20 max-w-7xl mx-auto font-sans">
      <Toast toast={toast} />
      <motion.header initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-16 text-left">
        <span className="text-[10px] font-black tracking-[0.3em] uppercase text-fl-secondary mb-3 block">Protocols & Privacy</span>
        <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-tight font-outfit uppercase">Account Settings.</h1>
      </motion.header>

      <div className="flex flex-col gap-12">
        {/* Regional Preferences */}
        <section className="bg-fl-surface-lowest rounded-[2rem] border border-fl-outline-variant/30 ambient-shadow overflow-hidden">
          <div className="px-10 py-8 border-b border-fl-outline-variant/30 bg-fl-surface-low/30">
            <h2 className="text-2xl font-black text-fl-primary tracking-tighter font-outfit uppercase flex items-center gap-4">
              <Globe className="w-6 h-6 text-fl-secondary" />Regional Preferences
            </h2>
          </div>
          <div className="p-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {[
                { label: 'Currency', value: currency, setter: setCurrency, options: CURRENCIES.map(c => ({ value: c, label: c })), icon: null },
                { label: 'Language', value: language, setter: setLanguage, options: LANGUAGES.map(l => ({ value: l, label: LANG_LABELS[l] })), icon: Globe },
              ].map(({ label, value, setter, options, icon: Icon }) => (
                <div key={label} className="flex flex-col gap-4">
                  <label className="text-[10px] font-black tracking-[0.3em] uppercase text-fl-on-surface-variant/40 pl-1">{label}</label>
                  <div className="relative">
                    <select value={value} onChange={e => setter(e.target.value)}
                      className={cn(inputCls, 'appearance-none cursor-pointer pr-12', Icon ? 'pl-14' : '')}>
                      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    {Icon && <Icon className="absolute left-6 top-1/2 -translate-y-1/2 text-fl-on-surface-variant/40 w-5 h-5" />}
                    <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-fl-on-surface-variant/40 w-5 h-5" />
                  </div>
                </div>
              ))}
              <div className="md:col-span-2 flex flex-col gap-4">
                <label className="text-[10px] font-black tracking-[0.3em] uppercase text-fl-on-surface-variant/40 pl-1">Timezone</label>
                <div className="relative">
                  <select value={timezone} onChange={e => setTimezone(e.target.value)} className={cn(inputCls, 'appearance-none cursor-pointer pr-12 pl-14')}>
                    {TIMEZONES.map(tz => <option key={tz} value={tz}>{TZ_LABELS[tz]}</option>)}
                  </select>
                  <Clock className="absolute left-6 top-1/2 -translate-y-1/2 text-fl-on-surface-variant/40 w-5 h-5" />
                  <ChevronDown className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-fl-on-surface-variant/40 w-5 h-5" />
                </div>
              </div>
            </div>
            <div className="mt-14 pt-10 border-t border-fl-outline-variant/10 flex justify-end">
              <button onClick={handleSavePrefs} disabled={savingPrefs}
                className="freelancer-gradient text-white font-black text-[10px] uppercase tracking-[0.4em] px-12 py-5 rounded-2xl shadow-2xl shadow-fl-primary/30 active:scale-[0.98] transition-all hover:brightness-110 flex items-center gap-3 disabled:opacity-60">
                {savingPrefs && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Preferences
              </button>
            </div>
          </div>
        </section>

        {/* Security */}
        <section className="bg-fl-surface-lowest rounded-[2rem] border border-fl-outline-variant/30 ambient-shadow overflow-hidden">
          <div className="px-10 py-8 border-b border-fl-outline-variant/30 bg-fl-surface-low/30">
            <h2 className="text-2xl font-black text-fl-primary tracking-tighter font-outfit uppercase flex items-center gap-4">
              <Lock className="w-6 h-6 text-fl-secondary" />Security
            </h2>
          </div>
          <div className="p-10 space-y-12">
            {/* Change Email */}
            <div>
              <h3 className="text-[10px] font-black tracking-[0.3em] uppercase text-fl-secondary mb-8">Change Email</h3>
              <form onSubmit={handleChangeEmail} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="flex flex-col gap-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1">New Email</label>
                  <input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder={user?.email ?? 'new@email.com'} className={inputCls} />
                </div>
                <div className="flex flex-col gap-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1">Confirm Password</label>
                  <input type="password" value={emailPassword} onChange={e => setEmailPassword(e.target.value)} placeholder="••••••••••••" className={inputCls} />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button type="submit" disabled={savingEmail}
                    className="freelancer-gradient text-white font-black text-[10px] uppercase tracking-[0.4em] px-12 py-5 rounded-2xl shadow-2xl shadow-fl-primary/30 active:scale-[0.98] transition-all hover:brightness-110 flex items-center gap-3 disabled:opacity-60">
                    {savingEmail && <Loader2 className="w-4 h-4 animate-spin" />}Update Email
                  </button>
                </div>
              </form>
            </div>

            <div className="border-t border-fl-outline-variant/10" />

            {/* Change Password */}
            <div>
              <h3 className="text-[10px] font-black tracking-[0.3em] uppercase text-fl-secondary mb-8">Change Password</h3>
              <form onSubmit={handleChangePassword} className="flex flex-col gap-8">
                <div className="flex flex-col gap-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1">Current Password</label>
                  <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} placeholder="••••••••••••" className={inputCls} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="flex flex-col gap-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1">New Password</label>
                    <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="••••••••••••" className={inputCls} />
                  </div>
                  <div className="flex flex-col gap-4">
                    <label className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40 pl-1">Confirm New Password</label>
                    <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="••••••••••••" className={inputCls} />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button type="submit" disabled={savingPwd}
                    className="freelancer-gradient text-white font-black text-[10px] uppercase tracking-[0.4em] px-12 py-5 rounded-2xl shadow-2xl shadow-fl-primary/30 active:scale-[0.98] transition-all hover:brightness-110 flex items-center gap-3 disabled:opacity-60">
                    {savingPwd && <Loader2 className="w-4 h-4 animate-spin" />}Update Password
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* Protection banner */}
        <div className="bg-fl-surface-low rounded-[2rem] p-10 border border-fl-outline-variant/20 relative overflow-hidden flex items-center shadow-inner">
          <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center">
            <div className="w-20 h-20 rounded-[2rem] bg-white border border-fl-outline-variant/10 flex shrink-0 items-center justify-center shadow-sm">
              <CheckCircle2 className="text-fl-secondary w-10 h-10" />
            </div>
            <div>
              <h4 className="font-black text-2xl text-fl-primary tracking-tighter font-outfit uppercase mb-3">Account Protection Active</h4>
              <p className="text-sm font-bold text-fl-on-surface-variant/60 leading-relaxed max-w-2xl">
                Your data is encrypted using AES-256 standards. No unusual login attempts detected.
              </p>
            </div>
          </div>
        </div>

        {/* Danger Zone */}
        <section className="bg-fl-surface-lowest rounded-[2rem] border border-red-500/20 ambient-shadow overflow-hidden">
          <div className="px-10 py-8 border-b border-red-500/10 bg-red-500/5">
            <h2 className="text-2xl font-black text-red-500 tracking-tighter font-outfit uppercase">Danger Zone</h2>
          </div>
          <div className="p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="font-black text-fl-primary mb-1">Deactivate Account</h3>
              <p className="text-sm text-fl-on-surface-variant font-medium max-w-md">This will deactivate your account immediately.</p>
            </div>
            {!showDeleteConfirm ? (
              <button onClick={() => setShowDeleteConfirm(true)}
                className="shrink-0 flex items-center gap-2 px-8 py-4 rounded-xl border border-red-500/30 text-red-500 font-black text-[10px] uppercase tracking-widest hover:bg-red-500/10 transition-colors">
                <Trash2 className="w-4 h-4" />Deactivate
              </button>
            ) : (
              <div className="flex items-center gap-4 shrink-0">
                <span className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant">Are you sure?</span>
                <button onClick={() => setShowDeleteConfirm(false)} className="px-6 py-3 rounded-xl border border-fl-outline-variant/30 text-fl-primary font-black text-[10px] uppercase tracking-widest hover:bg-fl-surface-low transition-colors">Cancel</button>
                <button onClick={async () => { await deleteAccount().unwrap(); logout(); }} disabled={deleting}
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-red-500 text-white font-black text-[10px] uppercase tracking-widest hover:bg-red-600 transition-colors disabled:opacity-60">
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}Confirm
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
