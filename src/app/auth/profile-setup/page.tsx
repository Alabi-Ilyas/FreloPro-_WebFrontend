'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, UserCircle2 } from 'lucide-react';
import Link from 'next/link';
import { AuthLayout } from '@/components/AuthLayout';
import { useAuth } from '@/context/AuthContext';

export default function ProfileSetupPage() {
  const { signupData, setSignupData, register } = useAuth();
  const [name, setName] = useState(signupData.name || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validation
    if (name.length > 100) {
      setError('Name must be less than 100 characters');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Final merge of data
      const finalData = { ...signupData, name };
      setSignupData(finalData);
      
      // Call the actual registration API
      await register(finalData);
      
      // Success is handled by the redirect in AuthContext.register
    } catch (err: any) {
      console.error('Registration failed:', err);
      
      // Attempt to extract structured errors from backend
      const backendErrors = err.data?.errors;
      if (backendErrors && Array.isArray(backendErrors) && backendErrors.length > 0) {
        setError(backendErrors[0].message);
      } else {
        setError(err.message || 'Calibration failed. Please verify your credentials and try again.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="lg:hidden mb-12 self-start">
        <h1 className="text-3xl font-black tracking-tighter text-md-primary font-outfit">FreloPro</h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-[440px] space-y-10"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-md-primary">
            <UserCircle2 className="w-8 h-8" />
            <h2 className="text-4xl font-black tracking-tighter leading-tight font-outfit uppercase">Identity Calibration</h2>
          </div>
          <p className="text-md-on-surface-variant font-medium text-lg leading-relaxed">
            Finalize your professional persona. How should the collective address you?
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-grow h-1.5 bg-md-surface-container-highest rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: '50%' }}
              animate={{ width: '75%' }}
              className="h-full bg-md-secondary-container"
            ></motion.div>
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant whitespace-nowrap">
            Step 3 of 4
          </span>
        </div>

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

        <form className="space-y-10" onSubmit={handleSubmit}>
          <div className="group">
            <label className="block text-[11px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant mb-3 ml-1" htmlFor="full_name">
              Full Legal Name / Display Name
            </label>
            <input
              className="w-full bg-md-surface-container-lowest border border-md-outline-variant focus:border-md-primary focus:ring-4 focus:ring-md-primary/5 rounded-2xl py-5 px-6 text-xl tracking-tight text-md-on-surface placeholder:text-md-on-surface-variant/20 transition-all ambient-shadow outline-none font-medium"
              id="full_name"
              placeholder="e.g. Elena Vance"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <p className="text-[10px] text-md-on-surface-variant/40 uppercase tracking-widest font-black mt-4 ml-1">
              This will be used for your architectural profiles and invoices.
            </p>
          </div>

          <div className="flex flex-col gap-4">
            <button
              className="w-full primary-gradient text-md-on-primary font-black py-5 rounded-full hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group shadow-2xl shadow-md-primary/20 disabled:opacity-50 disabled:cursor-not-allowed text-base uppercase tracking-widest"
              type="submit"
              disabled={isSubmitting || !name}
            >
              {isSubmitting ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  Synchronize Profile
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                </>
              )}
            </button>
            <Link 
              href="/auth/role-selection"
              className="w-full py-4 text-[11px] uppercase tracking-widest font-black text-md-on-surface-variant hover:text-md-primary transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Role Selection
            </Link>
          </div>
        </form>
      </motion.div>

      {/* Trust Badge */}
      <div className="mt-12 lg:mt-24 pt-8 border-t border-md-outline-variant/10 text-center">
        <p className="text-[9px] uppercase tracking-[0.5em] font-black text-md-on-surface-variant/30">
          Encrypted Authentication Vector v1.4
        </p>
      </div>
    </AuthLayout>
  );
}
