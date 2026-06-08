'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Briefcase, Handshake, CheckCircle, ArrowRight, ArrowLeft, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

export default function RoleSelectionPage() {
  const { signupData, setSignupData } = useAuth();
  const [selectedRole, setSelectedRole] = useState<'freelancer' | 'client' | null>(signupData.role || null);
  const router = useRouter();

  const handleContinue = () => {
    if (selectedRole) {
      setSignupData({ ...signupData, role: selectedRole });
      router.push('/auth/profile-setup');
    }
  };

  const roles = [
    {
      id: 'freelancer',
      title: 'Freelancer',
      description: 'Manage your architectural projects, track hours, and issue professional invoices with ease.',
      icon: Briefcase,
      features: ['Project Management', 'Financial Insights'],
      cta: 'Select Workspace',
      color: 'bg-md-secondary-container',
      onColor: 'text-md-on-secondary-container',
    },
    {
      id: 'client',
      title: 'Client',
      description: 'Oversee your ongoing developments, review milestones, and handle payments in a unified hub.',
      icon: Handshake,
      features: ['Milestone Tracking', 'Secure Payments'],
      cta: 'Select Client Portal',
      color: 'bg-md-surface-container-low',
      onColor: 'text-md-primary',
    },
  ];

  return (
    <div className="bg-md-surface font-sans text-md-on-surface antialiased min-h-screen flex flex-col selection:bg-md-secondary-container selection:text-md-on-secondary-container">
      <main className="flex-grow flex flex-col items-center justify-center px-6 py-12 md:py-24 relative overflow-hidden">
        <div className="max-w-4xl w-full z-10">
          {/* Progress Indicator */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-16 flex flex-col items-center"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[10px] uppercase tracking-[0.2em] font-black text-md-on-surface-variant">Step 2 of 4</span>
            </div>
            <div className="w-full max-w-xs h-[2px] bg-md-surface-container-highest flex rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '25%' }}
                animate={{ width: '50%' }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
                className="h-full bg-md-primary-container"
              />
            </div>
          </motion.div>

          {/* Header Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-16 space-y-4"
          >
            <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-md-primary leading-tight font-outfit uppercase">
              Define your role.
            </h1>
            <p className="text-md-on-surface-variant max-w-md mx-auto leading-relaxed font-medium text-lg">
              Select how you intend to use FreloPro. This shapes your entire architectural workspace experience.
            </p>
          </motion.div>

          {/* Role Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 mb-20">
            {roles.map((role, idx) => (
              <motion.button
                key={role.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: idx * 0.1 }}
                onClick={() => setSelectedRole(role.id as any)}
                className={cn(
                  "group relative flex flex-col text-left transition-all duration-500 transform hover:-translate-y-2 focus:outline-none",
                  selectedRole === role.id ? "scale-[1.02]" : "hover:scale-[1.01]"
                )}
              >
                <div className={cn(
                  "bg-md-surface-container-lowest p-10 xl:p-12 rounded-3xl ambient-shadow border w-full h-full flex flex-col items-start min-h-[420px] transition-all duration-300",
                  selectedRole === role.id ? "border-md-primary border-2" : "border-md-outline-variant/30 hover:border-md-primary/50"
                )}>
                  <div className="mb-auto w-full">
                    <div className={cn(
                      "w-16 h-16 rounded-2xl flex items-center justify-center mb-10 transition-all duration-500 group-hover:rotate-6",
                      role.color
                    )}>
                      <role.icon className={cn("w-8 h-8", role.onColor)} />
                    </div>
                    <h2 className="text-3xl font-black tracking-tighter text-md-primary mb-4 font-outfit uppercase">{role.title}</h2>
                    <p className="text-md-on-surface-variant text-base leading-relaxed mb-8 font-medium">
                      {role.description}
                    </p>
                    <ul className="space-y-4">
                      {role.features.map(feature => (
                        <li key={feature} className="flex items-center gap-3 text-[11px] font-black uppercase tracking-widest text-md-on-surface-variant">
                          <CheckCircle className="w-4 h-4 text-md-secondary" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={cn(
                    "mt-10 flex items-center gap-3 font-black text-sm uppercase tracking-widest transition-transform duration-300",
                    role.id === 'freelancer' ? "text-md-secondary" : "text-md-primary",
                    "group-hover:translate-x-2"
                  )}>
                    {role.cta}
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>

                {/* Selection Indicator */}
                {selectedRole === role.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-3 -right-3 w-10 h-10 bg-md-secondary-container rounded-full flex items-center justify-center shadow-xl border-4 border-md-surface-container-lowest"
                  >
                    <CheckCircle className="w-6 h-6 text-md-on-secondary-container" />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>

          {/* Navigation Actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col md:flex-row items-center justify-between gap-8 pt-10 border-t border-md-outline-variant/30"
          >
            <Link 
              href="/auth" 
              className="group flex items-center gap-2 text-md-on-surface-variant hover:text-md-primary transition-colors font-black text-[11px] uppercase tracking-widest"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              Back to authentication
            </Link>
            <div className="flex flex-col md:flex-row items-center gap-8">
              <p className="text-xs text-md-on-surface-variant/60 font-medium italic">You can change your role later in settings.</p>
              <button
                onClick={handleContinue}
                disabled={!selectedRole}
                className={cn(
                  "px-10 py-5 rounded-full font-black text-sm tracking-widest uppercase transition-all shadow-2xl active:scale-95",
                  selectedRole 
                    ? "primary-gradient text-md-on-primary hover:brightness-110 shadow-md-primary/20" 
                    : "bg-md-surface-container-highest text-md-on-surface-variant/40 cursor-not-allowed"
                )}
              >
                Continue to Step 3
              </button>
            </div>
          </motion.div>
        </div>

        {/* Decorative Background Elements */}
        <div className="fixed top-0 right-0 w-1/3 h-screen -z-10 bg-gradient-to-br from-md-surface-container-low to-transparent opacity-50 pointer-events-none"></div>
        <div className="fixed bottom-0 left-0 w-1/4 h-[512px] -z-10 bg-gradient-to-tr from-md-secondary-container/5 to-transparent pointer-events-none"></div>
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
