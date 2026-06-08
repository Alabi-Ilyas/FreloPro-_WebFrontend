'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2 } from 'lucide-react';
import { AuthLayout } from '@/components/AuthLayout';
import { AuthToggle } from '@/components/AuthToggle';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

export default function SignupPage() {
  const { setSignupData, signupData } = useAuth();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    email: signupData.email || '',
    password: signupData.password || '',
    businessName: signupData.businessName || '',
  });
  const [errors, setErrors] = useState({
    email: '',
    password: '',
  });

  const validate = () => {
    let isValid = true;
    const newErrors = { email: '', password: '' };

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Work email is required';
      isValid = false;
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
      newErrors.email = 'Please provide a valid email';
      isValid = false;
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Security key is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Security key must be at least 6 characters';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setIsSubmitting(true);
    
    // Store data in context for the next steps
    setSignupData({ ...signupData, ...formData });
    
    // Smooth transition to Step 2
    setTimeout(() => {
      router.push('/auth/role-selection');
    }, 600);
  };

  const isFormValid = formData.email.includes('@') && formData.password.length >= 6 && formData.businessName;

  return (
    <AuthLayout>
      {/* Mobile Logo */}
      <div className="lg:hidden mb-12 self-start">
        <h1 className="text-3xl font-black tracking-tighter text-md-primary font-outfit uppercase">FreloPro</h1>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[440px] space-y-10"
      >
        <div className="space-y-4">
          <h2 className="text-4xl font-black tracking-tighter text-md-primary leading-tight font-outfit uppercase">Join the Collective</h2>
          <p className="text-md-on-surface-variant font-medium text-lg leading-relaxed">Create your architectural workspace and start managing your freedom.</p>
        </div>

        {/* Toggle */}
        <AuthToggle activeTab="signup" />

        {/* Progress Indicator */}
        <div className="flex items-center gap-4 py-2">
          <div className="flex-grow h-1.5 bg-md-surface-container-highest rounded-full overflow-hidden">
            <div className="h-full bg-md-secondary-container w-1/4"></div>
          </div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant whitespace-nowrap">
            Step 1 of 4
          </span>
        </div>

        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="space-y-6">
            <div className="group">
              <label className="block text-[11px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant mb-3 ml-1" htmlFor="business_name">Business Name</label>
              <input
                className="w-full bg-md-surface-container-lowest border border-md-outline-variant focus:border-md-primary focus:ring-4 focus:ring-md-primary/5 rounded-2xl py-4.5 px-6 text-md-on-surface placeholder:text-md-on-surface-variant/20 transition-all ambient-shadow outline-none font-medium"
                id="business_name"
                placeholder="e.g. Studio Vertex"
                type="text"
                required
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              />
            </div>
            <div className="group">
              <label className="block text-[11px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant mb-3 ml-1" htmlFor="email">Work Email</label>
              <input
                className={cn(
                  "w-full bg-md-surface-container-lowest border rounded-2xl py-4.5 px-6 text-md-on-surface placeholder:text-md-on-surface-variant/20 transition-all ambient-shadow outline-none font-medium",
                  errors.email ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/5" : "border-md-outline-variant focus:border-md-primary focus:ring-md-primary/5"
                )}
                id="email"
                placeholder="architect@frelopro.com"
                type="email"
                required
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
              />
              {errors.email && (
                <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-[10px] text-red-500 font-black uppercase tracking-widest mt-2 ml-1">
                  {errors.email}
                </motion.p>
              )}
            </div>
            <div className="group">
              <label className="block text-[11px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant mb-3 ml-1" htmlFor="password">Security Key</label>
              <input
                className={cn(
                  "w-full bg-md-surface-container-lowest border rounded-2xl py-4.5 px-6 text-md-on-surface placeholder:text-md-on-surface-variant/20 transition-all ambient-shadow outline-none font-medium",
                  errors.password ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/5" : "border-md-outline-variant focus:border-md-primary focus:ring-md-primary/5"
                )}
                id="password"
                placeholder="Minimum 6 characters"
                type="password"
                required
                value={formData.password}
                onChange={(e) => {
                  setFormData({ ...formData, password: e.target.value });
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
              />
              {errors.password && (
                <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-[10px] text-red-500 font-black uppercase tracking-widest mt-2 ml-1">
                  {errors.password}
                </motion.p>
              )}
            </div>
          </div>

          <button
            className="w-full primary-gradient text-md-on-primary font-black py-5 rounded-full hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 group shadow-2xl shadow-md-primary/20 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-widest text-sm"
            type="submit"
            disabled={isSubmitting || !isFormValid}
          >
            {isSubmitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Launch Workspace
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
              </>
            )}
          </button>
        </form>
      </motion.div>
    </AuthLayout>
  );
}
