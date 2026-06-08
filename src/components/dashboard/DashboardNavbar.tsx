'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Bell, Settings, Command, LayoutDashboard, Briefcase, FileText, User, Calendar, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useGetNotificationsQuery } from '@/store/api/notificationApi';
import { useGetUserProfileQuery } from '@/store/api/profileApi';

export const DashboardNavbar = () => {
  const pathname   = usePathname();
  const { user, logout } = useAuth();

  // Determine if this is a client or freelancer dashboard
  const isClient   = pathname.startsWith('/dashboard/client');
  const isFreelancer = pathname.startsWith('/dashboard/freelancer');

  const { data: profileData } = useGetUserProfileQuery();
  const { data: notifData }   = useGetNotificationsQuery({ filter: 'unread', page: 1 });

  const unreadCount: number = notifData?.meta?.unreadCount ?? 0;
  const fullUser = profileData?.user ?? user;
  const initials = fullUser?.name
    ? fullUser.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';
  const avatarColor = fullUser?.avatarColor ?? '#7C6EF8';

  const clientNavLinks = [
    { label: 'Dashboard',    href: '/dashboard/client' },
    { label: 'Projects',     href: '/dashboard/client/projects' },
    { label: 'Invoices',     href: '/dashboard/client/invoices' },
    { label: 'Booking',      href: '/dashboard/client/booking' },
    { label: 'Availability', href: '/dashboard/client/availability' },
  ];

  const freelancerNavLinks = [
    { label: 'Dashboard', href: '/dashboard/freelancer' },
    { label: 'Projects',  href: '/dashboard/freelancer/projects' },
    { label: 'Clients',   href: '/dashboard/freelancer/clients' },
    { label: 'Invoices',  href: '/dashboard/freelancer/invoices' },
    { label: 'Calendar',  href: '/dashboard/freelancer/calendar' },
  ];

  const navLinks = isFreelancer ? freelancerNavLinks : clientNavLinks;

  const notifHref    = isFreelancer ? '/dashboard/freelancer/notifications' : '/dashboard/client/notifications';
  const settingsHref = isFreelancer ? '/dashboard/freelancer/settings'      : '/dashboard/client/settings';
  const profileHref  = isFreelancer ? '/dashboard/freelancer/profile'       : '/dashboard/client/profile';

  const mobileNavLinks = isClient ? [
    { label: 'Home',    href: '/dashboard/client',              icon: LayoutDashboard },
    { label: 'Jobs',    href: '/dashboard/client/projects',     icon: Briefcase       },
    { label: 'Alerts',  href: '/dashboard/client/notifications',icon: Bell            },
    { label: 'Billing', href: '/dashboard/client/invoices',     icon: FileText        },
    { label: 'Avail.',  href: '/dashboard/client/availability', icon: Calendar        },
    { label: 'Profile', href: '/dashboard/client/profile',      icon: User            },
  ] : [
    { label: 'Home',     href: '/dashboard/freelancer',              icon: LayoutDashboard },
    { label: 'Projects', href: '/dashboard/freelancer/projects',     icon: Briefcase       },
    { label: 'Alerts',   href: '/dashboard/freelancer/notifications',icon: Bell            },
    { label: 'Invoices', href: '/dashboard/freelancer/invoices',     icon: FileText        },
    { label: 'Calendar', href: '/dashboard/freelancer/calendar',     icon: Calendar        },
    { label: 'Profile',  href: '/dashboard/freelancer/profile',      icon: User            },
  ];

  return (
    <>
      <header className="fixed top-0 w-full h-20 z-50 bg-md-surface/80 backdrop-blur-md shadow-sm border-b border-md-outline-variant/30 transition-colors">
        <div className="flex justify-between items-center px-6 md:px-8 w-full max-w-7xl mx-auto h-full text-md-primary">
          <div className="flex items-center gap-12">
            <Link href="/" className="text-2xl font-black tracking-tighter font-outfit uppercase">FreloPro</Link>
            <nav className="hidden md:flex gap-8 h-full items-center">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.label}
                    href={link.href}
                    className={cn(
                      'text-sm font-bold tracking-tight transition-all h-full flex items-center pt-1 border-b-2',
                      isActive
                        ? 'border-md-primary text-md-primary'
                        : 'opacity-60 hover:opacity-100 border-transparent hover:border-md-outline-variant/50'
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden lg:flex items-center bg-md-surface-container-low px-4 py-2 rounded-xl border border-md-outline-variant/30 shadow-inner">
              <Search className="w-4 h-4 opacity-40 text-md-primary" />
              <input
                className="bg-transparent border-none focus:ring-0 text-sm placeholder:text-md-primary/30 font-bold ml-3 w-40 text-md-primary"
                placeholder="Search..."
                type="text"
              />
              <div className="flex items-center gap-1 opacity-40">
                <Command className="w-3 h-3 text-md-primary" />
                <span className="text-[10px] font-black text-md-primary pl-0.5">K</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Notification bell with live unread badge */}
              <Link
                href={notifHref}
                className="p-2.5 opacity-60 hover:opacity-100 hover:bg-md-surface-container-lowest rounded-xl transition-all border border-transparent hover:border-md-outline-variant/30 hidden sm:block relative"
              >
                <Bell className="w-5 h-5 text-md-primary" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 bg-md-primary text-md-on-primary text-[9px] font-black rounded-full flex items-center justify-center px-1 ring-2 ring-md-surface">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              <Link
                href={settingsHref}
                className="p-2.5 opacity-60 hover:opacity-100 hover:bg-md-surface-container-lowest rounded-xl transition-all border border-transparent hover:border-md-outline-variant/30 hidden sm:block"
              >
                <Settings className="w-5 h-5 text-md-primary" />
              </Link>

              {/* Dynamic avatar */}
              <Link
                href={profileHref}
                className="w-10 h-10 rounded-full border-2 border-md-outline-variant/30 flex items-center justify-center shadow-sm ml-2 cursor-pointer hover:border-md-primary transition-all overflow-hidden shrink-0"
                style={{ backgroundColor: avatarColor }}
              >
                <span className="text-xs font-black text-white font-outfit">{initials}</span>
              </Link>

              {/* Logout */}
              <button
                onClick={logout}
                className="p-2.5 opacity-60 hover:opacity-100 hover:bg-red-500/10 rounded-xl transition-all border border-transparent hover:border-red-500/20 hidden sm:block"
                title="Log out"
              >
                <LogOut className="w-5 h-5 text-red-500" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navbar Dock */}
      <nav className="md:hidden fixed bottom-6 left-4 right-4 z-[100] bg-md-surface-container-lowest/95 backdrop-blur-xl border border-md-outline-variant/40 shadow-2xl rounded-2xl flex justify-around items-center px-2 py-3">
        {mobileNavLinks.map((link) => {
          const isActive = pathname === link.href;
          const Icon = link.icon;
          const isNotif = link.href.includes('notifications');
          return (
            <Link
              key={link.label}
              href={link.href}
              className={cn(
                'flex flex-col items-center justify-center p-2 rounded-xl transition-all min-w-[52px] relative',
                isActive
                  ? 'bg-md-secondary-container text-md-on-surface shadow-sm scale-110'
                  : 'text-md-on-surface-variant hover:bg-md-surface-container-low hover:text-md-primary'
              )}
            >
              <Icon className={cn('w-5 h-5 mb-1', isActive ? 'text-md-primary' : 'opacity-70')} />
              {isNotif && unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-md-primary rounded-full" />
              )}
              <span className={cn('text-[9px] font-black uppercase tracking-widest', isActive ? 'text-md-primary' : '')}>{link.label}</span>
            </Link>
          );
        })}

        {/* Mobile logout */}
        <button
          onClick={logout}
          className="flex flex-col items-center justify-center p-2 rounded-xl transition-all min-w-[52px] text-red-500 hover:bg-red-500/10"
        >
          <LogOut className="w-5 h-5 mb-1" />
          <span className="text-[9px] font-black uppercase tracking-widest">Logout</span>
        </button>
      </nav>
    </>
  );
};
