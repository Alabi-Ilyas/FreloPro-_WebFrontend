'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { name: 'Features', href: '#features' },
  { name: 'Solutions', href: '#solutions' },
  { name: 'Pricing', href: '#pricing' },
  { name: 'Resources', href: '#resources' },
];

export const Navbar = () => {
  const { user } = useAuth();
  
  const dashboardPath = user?.role === 'freelancer' ? '/dashboard/freelancer' : '/dashboard/client';

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 flex justify-center p-6"
    >
      <div className="bg-md-surface/80 backdrop-blur-md border border-md-outline-variant/30 flex items-center justify-between w-full max-w-7xl px-8 py-4 rounded-2xl shadow-sm">
        <Link href="/" className="flex items-center gap-2 cursor-pointer group">
          <div className="p-2 transition-colors rounded-lg bg-md-primary/10 group-hover:bg-md-primary/20">
            <Sparkles className="w-6 h-6 text-md-primary" />
          </div>
          <span className="text-xl font-black tracking-tighter uppercase font-outfit text-md-primary">
            FreloPro
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-[11px] font-black uppercase tracking-widest transition-colors text-md-on-surface-variant/70 hover:text-md-primary"
            >
              {link.name}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <span className="hidden sm:block text-[11px] font-black uppercase tracking-widest transition-colors text-md-on-surface-variant/70 mt-0.5">
                {user.name}
              </span>
              <Link href={dashboardPath} className="px-6 py-3 text-[11px] font-black uppercase tracking-widest transition-all rounded-full primary-gradient text-md-on-primary hover:brightness-110 active:scale-95 shadow-lg shadow-md-primary/20">
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link href="/auth" className="hidden sm:block text-[11px] font-black uppercase tracking-widest transition-colors text-md-on-surface-variant/70 hover:text-md-primary">
                Sign In
              </Link>
              <Link href="/auth" className="px-6 py-3 text-[11px] font-black uppercase tracking-widest transition-all rounded-full primary-gradient text-md-on-primary hover:brightness-110 active:scale-95 shadow-lg shadow-md-primary/20">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.nav>
  );
};
