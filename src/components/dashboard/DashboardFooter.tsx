'use client';

import React from 'react';
import Link from 'next/link';

export const DashboardFooter = () => {
  return (
    <footer className="w-full py-12 border-t border-md-outline-variant/30 bg-md-surface-container-low">
      <div className="flex flex-col md:flex-row justify-between items-center px-8 max-w-7xl mx-auto gap-4">
        <div className="flex flex-col gap-1 items-center md:items-start">
          <span className="text-[10px] uppercase tracking-[0.4em] font-black opacity-30 text-md-primary">
            © {new Date().getFullYear()} Verdant Freelance Systems. All rights reserved.
          </span>
        </div>
        <div className="flex gap-10">
          <Link href="#" className="text-[10px] uppercase tracking-[0.2em] font-black opacity-40 hover:opacity-100 text-md-primary transition-all">Privacy Policy</Link>
          <Link href="#" className="text-[10px] uppercase tracking-[0.2em] font-black opacity-40 hover:opacity-100 text-md-primary transition-all">Terms of Service</Link>
          <Link href="#" className="text-[10px] uppercase tracking-[0.2em] font-black opacity-40 hover:opacity-100 text-md-primary transition-all">Support</Link>
        </div>
      </div>
    </footer>
  );
};
