'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Wallet, 
  Clock, 
  PlusCircle, 
  TrendingUp, 
  MoreHorizontal,
  Layout,
  Loader2,
  AlertCircle,
  Receipt,
  CheckCircle2
} from 'lucide-react';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import Link from 'next/link';
import { cn, formatCurrency } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useGetClientDashboardQuery } from '@/store/api/dashboardApi';

interface DashboardData {
  stats: {
    activeProjects: number;
    totalProjects: number;
    paidTotal: number;
    unpaidTotal: number;
    unpaidCount: number;
    nextAppointment: any;
  };
  projectProgress: any[];
  upcomingAppointments: any[];
  recentInvoices: any[];
  profile: any;
}

export default function ClientDashboard() {
  const { user } = useAuth();
  const { data, isLoading, error, refetch } = useGetClientDashboardQuery();

  const errorMessage = error 
    ? (typeof error === 'object' && 'data' in error ? (error.data as any)?.message : 'Synchronization failed.') 
    : null;

  const formatAptDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return {
      day: date.getDate().toString().padStart(2, '0'),
      month: date.toLocaleString('default', { month: 'short' }).toUpperCase(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
    };
  };

  if (isLoading) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow pt-40 pb-24 px-8 max-w-7xl mx-auto w-full flex flex-col items-center justify-center space-y-8">
          <motion.div 
            animate={{ rotate: 360 }} 
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-12 h-12 border-4 border-md-primary/20 border-t-md-primary rounded-full"
          />
          <p className="text-[10px] uppercase tracking-[0.4em] font-black text-md-primary animate-pulse">Synchronizing architectural ecosystem...</p>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow pt-40 pb-24 px-8 max-w-7xl mx-auto w-full flex flex-col items-center justify-center text-center">
          <div className="p-8 bg-red-500/5 rounded-[3rem] border border-red-500/10 space-y-6 max-w-md">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto" />
            <h2 className="text-3xl font-black text-md-primary uppercase font-outfit">Connection Error</h2>
            <p className="text-md-on-surface-variant font-medium">{errorMessage || 'Could not verify your architectural ledger.'}</p>
            <button 
              onClick={() => refetch()}
              className="w-full primary-gradient text-md-on-primary py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-md-primary/20 hover:scale-[1.02] transition-all"
            >
              Retry Synchronization
            </button>
          </div>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  // Handle unlinked account
  if (!data.profile) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow pt-40 pb-24 px-8 max-w-7xl mx-auto w-full flex flex-col items-center justify-center text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-12 bg-md-surface-container-low rounded-[3.5rem] border border-md-outline-variant/30 space-y-10 max-w-2xl ambient-shadow"
          >
            <div className="w-24 h-24 bg-md-primary/10 rounded-[2rem] flex items-center justify-center mx-auto">
              <Layout className="w-12 h-12 text-md-primary" />
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-black text-md-primary uppercase font-outfit tracking-tighter">Account Pending Connection</h2>
              <p className="text-lg text-md-on-surface-variant font-medium leading-relaxed">
                Welcome to FreloPro, <span className="text-md-primary font-black">{user?.name.split(' ')[0]}</span>. Your architectural dashboard is ready, but your account isn't linked to a freelancer yet.
              </p>
            </div>
            <div className="bg-md-surface-container-high/50 p-6 rounded-3xl border border-md-outline-variant/20 text-left space-y-4">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-md-primary">Next Steps:</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 text-sm font-medium text-md-on-surface/80">
                  <div className="w-5 h-5 rounded-full bg-md-primary/20 flex items-center justify-center text-[10px] font-black text-md-primary shrink-0 mt-0.5">1</div>
                  Wait for your freelancer to send you a portal invitation.
                </li>
                <li className="flex items-start gap-3 text-sm font-medium text-md-on-surface/80">
                  <div className="w-5 h-5 rounded-full bg-md-primary/20 flex items-center justify-center text-[10px] font-black text-md-primary shrink-0 mt-0.5">2</div>
                  Once they invite you using your email <span className="font-bold underline">{user?.email}</span>, your projects and invoices will appear here automatically.
                </li>
              </ul>
            </div>
            <button 
              className="w-full primary-gradient text-md-on-primary py-5 rounded-[2rem] font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-md-primary/20 hover:scale-[1.02] transition-all"
              onClick={() => refetch()}
            >
              Refresh Ecosystem
            </button>
          </motion.div>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  const { stats, projectProgress, upcomingAppointments, recentInvoices } = data;

  const dashboardStats = [
    { 
      label: 'Active Projects', 
      value: stats.activeProjects.toString().padStart(2, '0'), 
      sub: `${stats.totalProjects} Total Projects`, 
      icon: Layout, 
      color: 'text-md-primary',
      bg: 'bg-md-surface-container-lowest',
      href: '/dashboard/client/projects'
    },
    { 
      label: 'Next Appointment', 
      value: stats.nextAppointment 
        ? `${new Date(stats.nextAppointment.date).toLocaleDateString([], { weekday: 'short' })}, ${stats.nextAppointment.time}`
        : 'None Scheduled', 
      sub: stats.nextAppointment?.title || 'Open Availability', 
      icon: Calendar, 
      color: 'text-md-on-primary',
      bg: 'bg-md-primary-container',
      href: '/dashboard/client/booking'
    },
    { 
      label: 'Outstanding Balance', 
      value: formatCurrency(stats.unpaidTotal), 
      sub: `${stats.unpaidCount} Pending Invoices`, 
      icon: Wallet, 
      color: 'text-md-primary',
      bg: 'bg-md-surface-container-lowest',
      href: '/dashboard/client/invoices'
    }
  ];

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />
      
      <main className="flex-grow pt-32 pb-24 px-8 max-w-7xl mx-auto w-full">
        {/* Welcoming Header */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <span className="text-[0.75rem] uppercase tracking-[0.3em] font-black text-md-primary mb-3 block">
            CLIENT OVERVIEW
          </span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-md-primary leading-none mb-6 font-outfit uppercase">
            Welcome back, {user?.name.split(' ')[0]}.
          </h1>
          <p className="text-lg text-md-on-surface-variant max-w-2xl leading-relaxed font-medium transition-all">
            Everything in your creative ecosystem is thriving. {stats.activeProjects > 0 ? `You have ${stats.activeProjects} active projects underway.` : 'Ready to start your next architectural milestone?'}
          </p>
        </motion.section>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {dashboardStats.map((stat, idx) => (
            <Link key={stat.label} href={stat.href} className="block group">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className={cn(
                  "p-8 rounded-[2rem] border border-md-outline-variant/30 flex flex-col justify-between min-h-[220px] transition-all group-hover:-translate-y-1 ambient-shadow",
                  stat.bg,
                  idx === 1 ? "text-md-on-primary-container" : "text-md-primary"
                )}
              >
                <div className="space-y-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6",
                    idx === 1 ? "bg-white/10" : "bg-md-surface-container-low"
                  )}>
                    <stat.icon className={cn("w-6 h-6", idx === 1 ? "text-md-secondary-container" : "text-md-primary")} />
                  </div>
                  <h3 className={cn(
                    "text-[10px] uppercase tracking-[0.2em] font-black",
                    idx === 1 ? "opacity-60" : "text-md-on-surface-variant/60"
                  )}>
                    {stat.label}
                  </h3>
                </div>
                <div>
                  <p className="text-3xl font-black tracking-tighter mb-2 font-outfit uppercase truncate">
                    {stat.value}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-xs font-black uppercase tracking-widest",
                      idx === 1 ? "text-md-secondary-container" : "text-md-primary"
                    )}>
                      {stat.sub}
                    </span>
                  </div>
                </div>
              </motion.div>
            </Link>
          ))}
        </section>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Project Progress */}
          <section className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tighter text-md-primary uppercase font-outfit">Project Progress</h2>
              <Link href="/dashboard/client/projects" className="text-[10px] font-black uppercase tracking-widest text-md-primary hover:text-md-secondary/80 transition-colors">
                View All Projects
              </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {projectProgress.length > 0 ? (
                projectProgress.map((project: any, idx: number) => (
                  <Link key={project._id} href={`/dashboard/client/projects/${project._id}`} className="block">
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.6, delay: 0.3 + (idx * 0.1) }}
                      className="bg-md-surface-container-lowest/60 backdrop-blur-sm rounded-[2rem] p-8 flex flex-col gap-8 border border-md-outline-variant/30 hover:shadow-lg hover:bg-md-surface-container-lowest transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4 items-center">
                          <div className="w-12 h-12 bg-md-surface-container-lowest rounded-2xl flex items-center justify-center shadow-sm border border-md-outline-variant/30">
                            <TrendingUp className="w-6 h-6 text-md-primary" />
                          </div>
                          <div>
                            <h4 className="font-black text-md-primary tracking-tight uppercase text-sm">{project.name}</h4>
                            <p className="text-[10px] text-md-on-surface-variant/60 uppercase tracking-widest font-black mt-1">
                              {project.taskSummary.done} / {project.taskSummary.total} Milestones Complete
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-end">
                          <span className={cn(
                            "px-3 py-1 text-[9px] font-black rounded-full uppercase tracking-widest border border-black/5 ",
                            project.status === 'In Progress' ? "bg-md-secondary-container text-md-on-surface" : "bg-md-surface-container-high text-md-on-surface-variant"
                          )}>
                            {project.status}
                          </span>
                          <span className="text-xs font-black text-md-primary">{project.progress}%</span>
                        </div>
                        <div className="h-2 w-full bg-md-surface-container-low rounded-full overflow-hidden p-0.5">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${project.progress}%` }}
                            transition={{ duration: 1.2, delay: 0.8 }}
                            className="h-full bg-md-secondary-container rounded-full shadow-sm"
                          />
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                ))
              ) : (
                <div className="col-span-2 py-12 text-center bg-md-surface-container-low/30 rounded-[2rem] border border-dashed border-md-outline-variant">
                  <Layout className="w-12 h-12 text-md-on-surface-variant/20 mx-auto mb-4" />
                  <p className="text-sm font-black uppercase tracking-widest text-md-on-surface-variant/40">No projects on the horizon.</p>
                </div>
              )}
            </div>
          </section>

          {/* Schedule */}
          <section className="lg:col-span-4 space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tighter text-md-primary uppercase font-outfit">Schedule</h2>
              <MoreHorizontal className="w-5 h-5 opacity-20 cursor-pointer" />
            </div>

            <div className="bg-md-surface-container-lowest rounded-[2rem] p-8 shadow-sm border border-md-outline-variant/30 space-y-10 min-h-[300px]">
              {upcomingAppointments.length > 0 ? (
                upcomingAppointments.map((apt: any, idx: number) => {
                  const { day, month, time } = formatAptDate(apt.date);
                  const freelancerName = apt.freelancerId?.businessName || apt.freelancerId?.name || null;
                  return (
                    <div key={apt._id} className="flex gap-6 items-start group">
                      <div className="flex flex-col items-center justify-center min-w-[60px] py-4 bg-md-surface-container-low rounded-2xl border border-md-outline-variant/30 transition-transform group-hover:scale-105">
                        <span className="text-[9px] font-black text-md-primary uppercase tracking-widest mb-1">{month}</span>
                        <span className="text-2xl font-black text-md-primary font-outfit tracking-tighter leading-none">{day}</span>
                      </div>
                      <div className="space-y-2">
                        <h5 className="font-black text-md-primary uppercase text-xs tracking-tight leading-none">{apt.title}</h5>
                        <div className="flex items-center gap-2 text-[10px] text-md-on-surface-variant/60 font-bold uppercase tracking-widest">
                          <Clock className="w-3.5 h-3.5" />
                          {time} - {apt.duration || 60}m
                        </div>
                        {freelancerName && (
                          <p className="text-[9px] text-md-primary/60 font-black uppercase tracking-tighter">{freelancerName}</p>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center space-y-4">
                  <Calendar className="w-10 h-10 text-md-on-surface-variant/20 mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/40">Clean slate. Use your time wisely.</p>
                </div>
              )}

              <Link href="/dashboard/client/booking" className="w-full mt-4 py-5 bg-md-primary text-md-on-primary rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 shadow-xl shadow-md-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
                <PlusCircle className="w-5 h-5" />
                Schedule Meeting
              </Link>
            </div>
          </section>
        </div>

        {/* Recent Invoices */}
        {recentInvoices?.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-12 space-y-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-black tracking-tighter text-md-primary uppercase font-outfit">Recent Invoices</h2>
              <Link href="/dashboard/client/invoices" className="text-[10px] font-black uppercase tracking-widest text-md-primary hover:text-md-secondary/80 transition-colors">
                View All
              </Link>
            </div>
            <div className="bg-md-surface-container-lowest rounded-[2rem] border border-md-outline-variant/30 ambient-shadow overflow-hidden divide-y divide-md-outline-variant/20">
              {recentInvoices.map((inv: any, idx: number) => {
                const isPaid = inv.status === 'Paid';
                const isUnpaid = inv.status === 'Unpaid';
                return (
                  <Link key={inv._id} href="/dashboard/client/invoices"
                    className="flex items-center justify-between px-8 py-5 hover:bg-md-surface-container-low transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                        isPaid ? 'bg-green-500/10' : isUnpaid ? 'bg-yellow-500/10' : 'bg-orange-500/10'
                      )}>
                        <Receipt className={cn('w-5 h-5', isPaid ? 'text-green-600' : isUnpaid ? 'text-yellow-600' : 'text-orange-500')} />
                      </div>
                      <div>
                        <p className="font-black text-md-primary text-sm font-mono">{inv.invoiceNumber}</p>
                        <p className="text-[10px] text-md-on-surface-variant/60 font-medium mt-0.5">
                          {new Date(inv.issueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className="font-black text-md-primary font-outfit tracking-tighter">{formatCurrency(inv.amount)}</span>
                      <span className={cn(
                        'text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border',
                        isPaid ? 'bg-green-500/10 text-green-600 border-green-500/20' :
                        isUnpaid ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20' :
                        'bg-orange-500/10 text-orange-500 border-orange-500/20'
                      )}>
                        {inv.status}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.section>
        )}
      </main>

      <DashboardFooter />
    </div>
  );
}
