'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { AuthToggle } from '@/components/AuthToggle';
import { useAuth } from '@/context/AuthContext';

export default function AuthPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await login(email, password);
      // Success redirect is handled in AuthContext
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(err.message || 'Access denied. Please verify your credentials.');
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      {/* Mobile Logo */}
      <div className="lg:hidden mb-16 self-start">
        <h1 className="text-4xl font-black tracking-tighter text-md-primary font-outfit">FreloPro</h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[440px] space-y-12"
      >
        <div className="space-y-4">
          <h2 className="text-5xl font-black tracking-tighter text-md-primary leading-tight font-outfit">Welcome back</h2>
          <p className="text-md-on-surface-variant/80 font-medium text-lg">Enter your credentials to access your architectural workspace.</p>
        </div>

        {/* Toggle */}
        <AuthToggle activeTab="signin" />

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-bold flex items-center gap-3 shadow-lg shadow-red-500/5"
          >
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            {error}
          </motion.div>
        )}

        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div className="group">
              <label className="block text-[11px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant mb-3 ml-1" htmlFor="email">Work Email</label>
              <input
                className="w-full bg-md-surface-container-lowest border border-md-outline-variant focus:border-md-primary focus:ring-4 focus:ring-md-primary/5 rounded-2xl py-4.5 px-6 text-md-on-surface placeholder:text-md-on-surface-variant/30 transition-all outline-none text-base"
                id="email"
                placeholder="architect@frelopro.com"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="group">
              <div className="flex justify-between items-end mb-3 ml-1">
                <label className="block text-[11px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant" htmlFor="password">Password</label>
                <a className="text-[11px] font-black text-md-primary uppercase tracking-[0.1em] hover:opacity-70 transition-opacity" href="#">Recovery</a>
              </div>
              <input
                className="w-full bg-md-surface-container-lowest border border-md-outline-variant focus:border-md-primary focus:ring-4 focus:ring-md-primary/5 rounded-2xl py-4.5 px-6 text-md-on-surface placeholder:text-md-on-surface-variant/30 transition-all outline-none text-base"
                id="password"
                placeholder="••••••••••••"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4 py-1">
            <div className="relative flex items-center">
              <input 
                className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-md-outline-variant bg-md-surface-container-lowest checked:bg-md-primary checked:border-md-primary transition-all focus:ring-2 focus:ring-md-primary/20" 
                id="remember" 
                type="checkbox" 
              />
              <svg className="absolute left-1 top-1 h-3 w-3 text-md-on-primary opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" fill="none" stroke="currentColor" strokeWidth="4" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"></path></svg>
            </div>
            <label className="text-sm font-bold text-md-on-surface-variant cursor-pointer" htmlFor="remember">Keep me logged in for 30 days</label>
          </div>

          <button
            className="w-full primary-gradient text-md-on-primary font-black py-5 rounded-2xl hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group shadow-2xl shadow-md-primary/20 text-base uppercase tracking-widest disabled:opacity-50"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <>
                Access Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
              </>
            )}
          </button>
        </form>
      </motion.div>

      {/* Mobile Footer Subtext */}
      <div className="mt-16 text-center lg:hidden">
        <p className="text-[10px] uppercase tracking-[0.4em] font-black text-md-on-surface-variant/40">Architectural Edition v1.04</p>
      </div>
    </AuthLayout>
  );
}
