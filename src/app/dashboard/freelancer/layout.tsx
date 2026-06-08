'use client';

import React from 'react';
import { FreelancerSidebar } from '@/components/dashboard/FreelancerSidebar';
import { FreelancerTopBar } from '@/components/dashboard/FreelancerTopBar';

export default function FreelancerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-fl-background font-sans selection:bg-fl-secondary/10 selection:text-fl-primary overflow-x-hidden">
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-fl-primary/40 backdrop-blur-sm z-[45] md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Component with isOpen state */}
      <FreelancerSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className="md:ml-64 flex flex-col min-h-screen relative">
        <FreelancerTopBar onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="flex-grow pt-20 px-0">
          {children}
        </main>
      </div>
    </div>
  );
}
