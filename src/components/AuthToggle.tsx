'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface AuthToggleProps {
  activeTab: 'signin' | 'signup';
}

export const AuthToggle = ({ activeTab }: AuthToggleProps) => {
  return (
    <div className="bg-md-surface-container-low p-1.5 rounded-full flex gap-1 w-full max-w-xs transition-all mb-8">
      <Link 
        href="/auth" 
        className={cn(
          "flex-1 text-sm font-bold py-2.5 rounded-full text-center transition-all",
          activeTab === 'signin' 
            ? "bg-md-surface-container-lowest text-md-primary ambient-shadow" 
            : "text-md-on-surface-variant hover:text-md-primary"
        )}
      >
        Sign In
      </Link>
      <Link 
        href="/auth/signup" 
        className={cn(
          "flex-1 text-sm font-bold py-2.5 rounded-full text-center transition-all",
          activeTab === 'signup' 
            ? "bg-md-surface-container-lowest text-md-primary ambient-shadow" 
            : "text-md-on-surface-variant hover:text-md-primary"
        )}
      >
        Create Account
      </Link>
    </div>
  );
};
