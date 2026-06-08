'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, FolderOpen, Receipt, Calendar, Settings, LogOut, X, Clock, Bell, CalendarCheck, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

export const FreelancerSidebar = ({ isOpen, onClose }: { isOpen?: boolean; onClose?: () => void }) => {
  const pathname = usePathname();
  const { logout } = useAuth();

  const links = [
    { name: 'Dashboard',    href: '/dashboard/freelancer',              icon: LayoutDashboard },
    { name: 'Clients',      href: '/dashboard/freelancer/clients',      icon: Users           },
    { name: 'Projects',     href: '/dashboard/freelancer/projects',     icon: FolderOpen      },
    { name: 'Tasks',        href: '/dashboard/freelancer/tasks',        icon: CheckSquare     },
    { name: 'Invoices',     href: '/dashboard/freelancer/invoices',     icon: Receipt         },
    { name: 'Calendar',     href: '/dashboard/freelancer/calendar',     icon: Calendar        },
    { name: 'Booking',      href: '/dashboard/freelancer/booking',      icon: Clock           },
    { name: 'Availability', href: '/dashboard/freelancer/availability', icon: CalendarCheck   },
    { name: 'Settings',     href: '/dashboard/freelancer/settings',     icon: Settings        },
  ];

  return (
    <aside className={cn(
      "fixed inset-y-0 left-0 z-50 w-64 bg-fl-primary font-inter antialiased text-sm font-medium tracking-wide shadow-2xl flex-col justify-between py-8 border-r border-fl-outline-variant/10 transition-transform duration-300 ease-in-out md:translate-x-0 flex",
      isOpen ? "translate-x-0" : "-translate-x-full"
    )}>
      <div>
        <div className="px-8 mb-12 flex justify-between items-center">
          <Link href="/" className="text-2xl font-black tracking-tighter text-white font-outfit uppercase">FreloPro</Link>
          <button 
            onClick={onClose}
            className="md:hidden p-2 -mr-2 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="space-y-2 mt-8">
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== '/dashboard/freelancer' && pathname.startsWith(link.href + '/'));
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                href={link.href}
                onClick={onClose}
                className={cn(
                  "mx-3 px-5 py-3.5 flex items-center gap-3 transition-all active:scale-95 rounded-2xl font-black uppercase tracking-[0.15em] text-[9px]",
                  isActive 
                    ? "bg-fl-secondary-container text-fl-primary shadow-xl shadow-fl-secondary-container/10" 
                    : "text-white/40 hover:text-white hover:bg-white/5"
                )}
              >
                <Icon className="w-5 h-5" />
                {link.name}
              </Link>
            )
          })}
        </nav>
      </div>

      <div>
        <button onClick={logout} className="w-full text-white/60 hover:text-white hover:bg-white/5 mx-3 px-5 py-3.5 flex items-center gap-3 transition-colors active:scale-95 text-left rounded-2xl font-black uppercase tracking-[0.15em] text-[9px]">
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
};
