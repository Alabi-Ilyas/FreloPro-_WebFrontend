'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  CheckCheck, Receipt, ArrowRight, GitMerge, CalendarDays,
  AlertTriangle, ShieldCheck, Bell, Trash2, Loader2, Info
} from 'lucide-react';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import { cn } from '@/lib/utils';
import {
  useGetNotificationsQuery,
  useMarkOneReadMutation,
  useMarkAllReadMutation,
  useDeleteNotificationMutation,
} from '@/store/api/notificationApi';

const FILTERS = ['all', 'unread', 'invoice', 'project', 'appointment'] as const;
type Filter = typeof FILTERS[number];

const TYPE_CONFIG: Record<string, { icon: React.ElementType; iconBg: string; iconColor: string; accentColor: string }> = {
  invoice:     { icon: Receipt,      iconBg: 'bg-md-secondary-container/20', iconColor: 'text-md-secondary-container', accentColor: 'bg-md-secondary-container' },
  project:     { icon: GitMerge,     iconBg: 'bg-blue-500/10',               iconColor: 'text-blue-500',               accentColor: 'bg-blue-500' },
  appointment: { icon: CalendarDays, iconBg: 'bg-violet-500/10',             iconColor: 'text-violet-500',             accentColor: 'bg-violet-500' },
  security:    { icon: ShieldCheck,  iconBg: 'bg-red-500/10',                iconColor: 'text-red-500',                accentColor: 'bg-red-500' },
  system:      { icon: Info,         iconBg: 'bg-md-surface-container-high', iconColor: 'text-md-on-surface-variant',  accentColor: 'bg-md-on-surface-variant' },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return 'Just now';
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7)   return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function ClientNotifications() {
  const [filter, setFilter]   = useState<Filter>('all');
  const [page, setPage]       = useState(1);

  const { data, isLoading, isFetching } = useGetNotificationsQuery({ filter, page });
  const [markOneRead]         = useMarkOneReadMutation();
  const [markAllRead, { isLoading: markingAll }] = useMarkAllReadMutation();
  const [deleteNotification]  = useDeleteNotificationMutation();

  const notifications: any[] = data?.notifications ?? [];
  const unreadCount: number  = data?.meta?.unreadCount ?? 0;
  const total: number        = data?.meta?.total ?? 0;
  const hasMore              = notifications.length < total;

  const handleFilterChange = (f: Filter) => { setFilter(f); setPage(1); };

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />

      <main className="flex-grow pt-32 pb-24 px-8 max-w-4xl mx-auto w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="text-[10px] font-black tracking-[0.2em] uppercase text-md-secondary mb-3 block">Updates & Alerts</span>
            <div className="flex items-center gap-4">
              <h1 className="text-[3.5rem] font-black tracking-tighter text-md-primary leading-tight font-outfit uppercase">Notifications.</h1>
              {unreadCount > 0 && (
                <span className="px-3 py-1 bg-md-primary text-md-on-primary text-xs font-black rounded-full">
                  {unreadCount}
                </span>
              )}
            </div>
          </motion.div>

          {unreadCount > 0 && (
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              onClick={() => markAllRead()}
              disabled={markingAll}
              className="flex items-center justify-center gap-3 px-6 py-4 bg-md-surface-container-lowest border border-md-outline-variant/30 hover:bg-md-surface-container-low text-md-primary font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50"
            >
              {markingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCheck className="w-5 h-5" />}
              Mark All as Read
            </motion.button>
          )}
        </div>

        {/* Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex items-center space-x-3 mb-10 overflow-x-auto pb-4 no-scrollbar border-b border-md-outline-variant/20"
        >
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => handleFilterChange(f)}
              className={cn(
                'px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all',
                filter === f
                  ? 'bg-md-primary text-md-on-primary shadow-md shadow-md-primary/20 hover:scale-[1.02]'
                  : 'bg-md-surface-container-lowest border border-md-outline-variant/30 text-md-on-surface-variant hover:bg-md-surface-container-highest'
              )}
            >
              {f}
            </button>
          ))}
        </motion.div>

        {/* List */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-4 border-md-primary/20 border-t-md-primary rounded-full"
            />
            <p className="text-[10px] uppercase tracking-[0.4em] font-black text-md-primary animate-pulse">Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 gap-6 text-center"
          >
            <div className="w-20 h-20 rounded-[2rem] bg-md-surface-container-low border border-md-outline-variant/30 flex items-center justify-center">
              <Bell className="w-10 h-10 text-md-on-surface-variant/30" />
            </div>
            <div>
              <p className="font-black text-xl text-md-primary uppercase font-outfit tracking-tighter">All Clear</p>
              <p className="text-sm text-md-on-surface-variant font-medium mt-2">No notifications here.</p>
            </div>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-4">
              {notifications.map((n: any, idx: number) => {
                const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG.system;
                const Icon = cfg.icon;
                return (
                  <motion.div
                    key={n._id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                    transition={{ duration: 0.35, delay: idx * 0.04 }}
                    className={cn(
                      'group relative flex flex-col md:flex-row items-start gap-6 p-8 rounded-[2rem] border transition-all',
                      n.read
                        ? 'bg-md-surface-container-lowest/40 border-md-outline-variant/10 opacity-70'
                        : 'bg-md-surface-container-lowest border-md-outline-variant/30 ambient-shadow hover:-translate-y-0.5'
                    )}
                  >
                    {/* Icon */}
                    <div className={cn('flex-shrink-0 w-14 h-14 rounded-2xl flex items-center justify-center border shadow-sm', cfg.iconBg, n.read ? 'opacity-50 border-transparent' : 'border-current/20')}>
                      <Icon className={cn('w-6 h-6', cfg.iconColor)} />
                    </div>

                    {/* Content */}
                    <div className="flex-grow min-w-0">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
                        <h3 className={cn('text-lg font-bold tracking-tight font-outfit uppercase truncate', n.read ? 'text-md-on-surface-variant/70' : 'text-md-primary')}>
                          {n.title}
                        </h3>
                        <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 shrink-0">
                          {timeAgo(n.createdAt)}
                        </span>
                      </div>
                      <p className={cn('text-sm font-medium leading-relaxed mb-5', n.read ? 'text-md-on-surface-variant/50' : 'text-md-on-surface-variant')}>
                        {n.message}
                      </p>

                      {/* Actions */}
                      <div className="flex items-center gap-5">
                        {n.refId && (() => {
                          const href =
                            n.refModel === 'Invoice'     ? '/dashboard/client/invoices' :
                            n.refModel === 'Project'     ? `/dashboard/client/projects/${n.refId}` :
                            n.refModel === 'Appointment' ? '/dashboard/client/booking' : null;
                          return href ? (
                            <Link href={href} onClick={() => !n.read && markOneRead(n._id)}
                              className={cn('text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-colors', cfg.iconColor, 'hover:opacity-70')}>
                              View Details <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          ) : null;
                        })()}
                        {!n.read && (
                          <>
                            {n.refId && <div className="w-1 h-1 bg-md-outline-variant rounded-full hidden md:block" />}
                            <button
                              onClick={() => markOneRead(n._id)}
                              className="text-[10px] font-black text-md-on-surface-variant/50 hover:text-md-primary transition-colors uppercase tracking-widest"
                            >
                              Mark as read
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Unread dot */}
                    {!n.read && (
                      <div className={cn('absolute top-8 right-14 w-2.5 h-2.5 rounded-full ring-4 ring-md-surface-container-lowest shadow-sm', cfg.accentColor, n.type === 'security' && 'animate-pulse')} />
                    )}

                    {/* Delete button — visible on hover */}
                    <button
                      onClick={() => deleteNotification(n._id)}
                      className="absolute top-8 right-8 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-red-500/10 text-md-on-surface-variant/40 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}

        {/* Load More */}
        {hasMore && !isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="pt-12 flex justify-center"
          >
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={isFetching}
              className="flex items-center gap-3 px-10 py-5 bg-transparent border-2 border-md-outline-variant/30 text-md-on-surface-variant hover:bg-md-surface-container-low hover:border-md-primary/50 transition-all rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm disabled:opacity-50"
            >
              {isFetching && <Loader2 className="w-4 h-4 animate-spin" />}
              Load Older Notifications
            </button>
          </motion.div>
        )}
      </main>

      <DashboardFooter />
    </div>
  );
}
