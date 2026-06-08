'use client';

import React from 'react';
import { Globe } from 'lucide-react';
import Link from 'next/link';

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const AuthLayout = ({ children }: AuthLayoutProps) => {
  return (
    <div className="bg-md-surface text-md-on-surface min-h-screen flex flex-col overflow-x-hidden selection:bg-md-secondary-container selection:text-md-on-secondary-container transition-colors duration-300">
      <main className="flex-grow flex flex-col lg:flex-row items-stretch justify-center relative">
        {/* Visual Section (Editorial Canvas) */}
        <section className="hidden lg:flex w-1/2 relative overflow-hidden bg-md-primary-container">
          <div className="absolute inset-0 opacity-20 dark:opacity-40 transition-opacity duration-500">
            <img
              alt="Creative workspace"
              className="w-full h-full object-cover grayscale brightness-110 dark:brightness-75 contrast-125"
              src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=1600&q=80"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-md-primary-container/80 via-transparent to-md-primary-container/20"></div>

          <div className="relative z-10 flex flex-col justify-between p-16 text-md-on-primary-container w-full">
            <div className="space-y-6">
         <Link href="/">     <h1 className="text-5xl mb-5 font-black tracking-tighter text-md-secondary-container font-outfit">FreloPro</h1></Link>
              <p className="text-white max-w-sm text-xl leading-relaxed font-light">
                The Verdant Edition. High-end workspace for modern creators and visionary independent agencies.
              </p>
            </div>
            <div className="space-y-12">
              <div className="grid grid-cols-2 gap-12">
                <div className="space-y-2">
                  <span className="block text-md-secondary-container text-3xl font-black font-outfit">01</span>
                  <span className="text-white text-xs uppercase tracking-[0.2em] font-bold">Workspace</span>
                </div>
                <div className="space-y-2">
                  <span className="block text-md-secondary-container text-3xl font-black font-outfit">02</span>
                  <span className="text-white text-xs uppercase tracking-[0.2em] font-bold">Analytics</span>
                </div>
              </div>
              <blockquote className="border-l-4 border-md-secondary-container pl-8 max-w-md">
                <p className="text-2xl italic font-light leading-snug text-white">
                  "Design is not just what it looks like and feels like. Design is how it works."
                </p>
              </blockquote>
            </div>
          </div>
        </section>

        {/* Auth Content Section */}
        <section className="flex-1 flex flex-col items-center justify-center p-6 md:p-12 lg:p-24 bg-md-surface transition-colors duration-300">
          {children}
        </section>
      </main>

      {/* Footer Component Integration (Minimal Variant) */}
      <footer className="w-full py-12 px-8 bg-md-surface-container-low border-t border-md-outline-variant text-md-on-surface-variant flex flex-col md:flex-row justify-between items-center gap-6 transition-colors duration-300">
        <div className="flex flex-col md:flex-row items-center gap-10">
          <span className="text-[10px] uppercase tracking-[0.4em] font-black opacity-40">
            © {new Date().getFullYear()} FreloPro Verdant Systems
          </span>
          <nav className="flex gap-8">
            <a className="text-[10px] uppercase tracking-[0.2em] font-bold hover:text-md-primary transition-colors" href="#">Privacy</a>
            <a className="text-[10px] uppercase tracking-[0.2em] font-bold hover:text-md-primary transition-colors" href="#">Terms</a>
            <a className="text-[10px] uppercase tracking-[0.2em] font-bold hover:text-md-primary transition-colors" href="#">Support</a>
          </nav>
        </div>
        <div className="flex items-center gap-4 bg-md-surface-container-lowest px-4 py-2 rounded-full border border-md-outline-variant shadow-sm">
          <Globe className="w-3.5 h-3.5 text-md-primary opacity-60" />
          <span className="text-[10px] uppercase tracking-[0.2em] font-black text-md-primary">English (US)</span>
        </div>
      </footer>
    </div>
  );
};
