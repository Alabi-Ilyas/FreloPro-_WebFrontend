'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Key, ArrowRight, ShieldCheck, Globe, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function ConnectPage() {
  const [inviteCode, setInviteCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Logic for linking would go here
    setTimeout(() => {
      router.push('/dashboard/client');
    }, 1000);
  };

  return (
    <div className="bg-md-surface font-sans text-md-on-surface antialiased min-h-screen flex flex-col selection:bg-md-secondary-container selection:text-md-on-secondary-container">
      <main className="flex-grow flex items-center justify-center px-6 py-12 md:py-24 relative overflow-hidden">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-12 items-center z-10">
          
          {/* Left Side: Editorial Content & Progress */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-5 space-y-12"
          >
            <div className="space-y-4">
              {/* Brand Anchor */}
              <div className="text-3xl font-black tracking-tighter text-md-primary font-outfit uppercase">
                FreloPro
              </div>
              {/* Step Indicator */}
              <div className="flex items-center gap-4 py-2">
                <div className="flex gap-1.5">
                  <div className="h-1 w-8 rounded-full bg-md-secondary-container"></div>
                  <div className="h-1 w-8 rounded-full bg-md-secondary-container"></div>
                  <div className="h-1 w-8 rounded-full bg-md-secondary-container"></div>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: 48 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="h-1 bg-md-secondary rounded-full"
                  ></motion.div>
                </div>
                <span className="text-[10px] uppercase tracking-widest font-black text-md-on-surface-variant">Step 4 of 4</span>
              </div>
            </div>

            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-black tracking-tight text-md-primary leading-[1.1] font-outfit uppercase">
                Connect with your <span className="text-md-primary-container">Architect.</span>
              </h1>
              <p className="text-lg text-md-on-surface-variant max-w-md leading-relaxed font-medium">
                Enter the unique invite code provided by your freelancer to sync your workspace and begin the collaboration process.
              </p>
            </div>

            {/* Decorative Asset */}
            <div className="hidden lg:block relative h-64 w-full rounded-2xl overflow-hidden bg-md-surface-container-low border border-md-outline-variant/30">
              <img 
                alt="Modern architectural lines" 
                className="absolute inset-0 w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-700"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDiN5YNs6T-ZffoKnN_tFGCnBU7javxbsZ7Ks5Lb-ba9vPjKZZrb7E5g5I4eyQbvolKynkel-f_cMMkYBFDaSbZhgCETAMt6fJUW0UiE3F7q4M29VR50ZFuxgUREnq4rByA756s19CER-UNxJQ293q6ZtgTU7WB_6bkEdCctfZhXWtK_RV45DLx33IQRzy_rO38jI_zpoJy208PPW5sovX65u27LRE4bqN49HDse61Ca6pnSKrO-HxRortaga_IiBeXsMXirRK1RSYH"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-md-surface to-transparent"></div>
            </div>
          </motion.div>

          {/* Right Side: The Focus Point (Form Canvas) */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-7 flex justify-center lg:justify-end"
          >
            <div className="w-full max-w-lg bg-md-surface-container-lowest p-8 md:p-12 rounded-3xl ambient-shadow border border-md-outline-variant/30">
              <form className="space-y-10" onSubmit={handleSubmit}>
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant block ml-1" htmlFor="invite-code">
                    Invite Code
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-md-on-surface-variant/40 group-focus-within:text-md-primary transition-colors">
                      <Key className="w-5 h-5" />
                    </div>
                    <input 
                      className="block w-full pl-14 pr-4 py-5 bg-md-surface-container-low border border-md-outline-variant/30 rounded-2xl focus:ring-4 focus:ring-md-primary/5 focus:border-md-primary transition-all text-2xl font-mono tracking-widest placeholder:text-md-on-surface-variant/20 placeholder:font-sans placeholder:tracking-normal outline-none" 
                      id="invite-code" 
                      name="invite-code" 
                      placeholder="FP-XXXX-XXXX" 
                      required 
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-md-on-surface-variant/60 font-medium italic ml-1 pt-1">
                    Usually 10 characters long, starting with 'FP'
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Primary CTA */}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full primary-gradient text-md-on-primary py-5 rounded-full font-black text-sm tracking-widest uppercase shadow-2xl shadow-md-primary/20 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group text-center disabled:opacity-50" 
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        Link Account
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                      </>
                    )}
                  </button>
                  {/* Secondary / Skip CTA */}
                  <button
                    onClick={() => router.push('/dashboard/client')}
                    className="w-full bg-md-surface-container-highest/30 text-md-on-surface-variant py-4 rounded-full font-black text-[11px] uppercase tracking-widest hover:bg-md-surface-container-highest/50 transition-colors text-center block"
                  >
                    Skip for now
                  </button>
                </div>
              </form>

              {/* Trust/Security Footer */}
              <div className="mt-12 pt-8 border-t border-md-outline-variant/10 flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-md-secondary-container flex items-center justify-center text-md-on-secondary-container">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-black text-md-primary leading-none uppercase tracking-tighter">Secure Connection</p>
                  <p className="text-[10px] text-md-on-surface-variant uppercase tracking-widest font-bold mt-1.5">End-to-end encrypted linking</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Decorative Watermark */}
        <div className="hidden lg:block fixed left-0 bottom-0 p-12 opacity-5 pointer-events-none">
          <h2 className="text-[10rem] font-black tracking-tighter leading-none select-none font-outfit uppercase">
            LINK
          </h2>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-12 px-8 flex flex-col md:flex-row justify-between items-center gap-6 bg-md-surface-container-low border-t border-md-outline-variant/30 mt-auto">
        <span className="text-[10px] uppercase tracking-[0.4em] font-black text-md-on-surface-variant/40">
          © {new Date().getFullYear()} FreloPro Architectural Systems
        </span>
        <div className="flex gap-10">
          <a className="text-[10px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant/60 hover:text-md-secondary transition-colors" href="#">Privacy</a>
          <a className="text-[10px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant/60 hover:text-md-secondary transition-colors" href="#">Terms</a>
          <a className="text-[10px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant/60 hover:text-md-secondary transition-colors" href="#">Support</a>
        </div>
      </footer>
    </div>
  );
}
