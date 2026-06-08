'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft, ChevronRight, Clock, Zap, Loader2, 
  Calendar as CalendarIcon, Filter, Layers, Layout
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppointmentDetailModal } from '@/components/dashboard/AppointmentDetailModal';
import { useGetAppointmentsQuery } from '@/store/api/freelancerApi';

function fmt12(time: string) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

const TYPE_COLORS = [
  'bg-fl-primary/10 border-fl-primary text-fl-primary shadow-sm',
  'bg-fl-secondary/10 border-fl-secondary text-fl-secondary shadow-sm',
  'bg-emerald-500/10 border-emerald-500 text-emerald-600 shadow-sm',
  'bg-amber-500/10 border-amber-500 text-amber-600 shadow-sm',
  'bg-purple-500/10 border-purple-500 text-purple-600 shadow-sm',
];

export default function FreelancerCalendar() {
  const [currentDate, setCurrentDate]   = useState(new Date());
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);

  const year  = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Fetch appointments for the current month
  const from = new Date(year, month, 1).toISOString();
  const to   = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
  const { data, isLoading } = useGetAppointmentsQuery({ from, to });
  const appointments: any[] = data?.appointments ?? [];

  const monthDays = useMemo(() => {
    const firstDayRaw      = new Date(year, month, 1).getDay();
    const firstDayAdjusted = firstDayRaw === 0 ? 6 : firstDayRaw - 1;
    const daysInMonth      = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth  = new Date(year, month, 0).getDate();
    const days: any[]      = [];

    for (let i = firstDayAdjusted - 1; i >= 0; i--) {
      days.push({ day: daysInPrevMonth - i, isCurrentMonth: false, date: new Date(year, month - 1, daysInPrevMonth - i) });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, isCurrentMonth: true, date: new Date(year, month, i), today: new Date().toDateString() === new Date(year, month, i).toDateString() });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ day: i, isCurrentMonth: false, date: new Date(year, month + 1, i) });
    }
    return days;
  }, [currentDate]);

  const getEventsForDay = (date: Date) =>
    appointments.filter(apt => {
      const d = new Date(apt.date);
      return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth() && d.getDate() === date.getDate();
    });

  const upcomingAppts = appointments
    .filter(a => new Date(a.date) >= new Date() && a.status !== 'Cancelled')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  return (
    <div className="bg-fl-surface min-h-screen flex flex-col font-sans selection:bg-fl-primary/10 text-fl-on-surface">
      <main className="flex-grow pt-10 pb-24 px-8 max-w-7xl mx-auto w-full">
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-12">
          <span className="text-[10px] font-black tracking-[0.4em] uppercase text-fl-primary mb-3 block italic">Temporal Interface</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-none font-outfit uppercase">Manifest.</h1>
          <p className="text-lg text-fl-on-surface-variant font-medium mt-4 max-w-2xl leading-relaxed">
            Orchestrate your professional temporal coordinates and visualize upcoming protocol executions.
          </p>
        </motion.div>

        {/* Controls */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-10 flex flex-col sm:flex-row items-center justify-between gap-6 bg-fl-surface-lowest/50 backdrop-blur-sm p-6 rounded-[2.5rem] border border-fl-outline-variant/10 shadow-sm"
        >
          <div className="flex items-center gap-6">
            <h2 className="text-2xl font-black tracking-tighter text-fl-primary font-outfit uppercase italic">
              {monthName} <span className="opacity-20">{year}</span>
            </h2>
            <div className="flex items-center bg-fl-surface-low rounded-[1.25rem] p-1.5 border border-fl-outline-variant/10 shadow-inner">
              <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                className="p-3 hover:bg-fl-primary hover:text-white rounded-xl transition-all active:scale-90">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={() => { const t = new Date(); setCurrentDate(new Date(t.getFullYear(), t.getMonth(), 1)); }}
                className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-fl-primary hover:bg-fl-primary hover:text-white rounded-xl transition-all italic">
                Origin
              </button>
              <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                className="p-3 hover:bg-fl-primary hover:text-white rounded-xl transition-all active:scale-90">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {isLoading && (
              <div className="flex items-center gap-2 text-fl-on-surface-variant/40 text-[10px] font-black uppercase tracking-widest animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" /> Synchronizing...
              </div>
            )}
            <div className="flex bg-fl-surface-low rounded-xl p-1 border border-fl-outline-variant/10">
              <button className="px-4 py-2 bg-fl-primary text-white text-[9px] font-black uppercase tracking-widest rounded-lg shadow-md">Grid</button>
              <button className="px-4 py-2 text-fl-on-surface-variant/60 text-[9px] font-black uppercase tracking-widest rounded-lg hover:text-fl-primary">List</button>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Calendar Grid */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}
            className="lg:col-span-8 bg-fl-surface-lowest rounded-[3rem] border border-fl-outline-variant/30 overflow-hidden ambient-shadow flex flex-col font-outfit"
          >
            <div className="grid grid-cols-7 border-b border-fl-outline-variant/10 bg-fl-surface-low/30">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <div key={day} className="py-5 text-center text-[9px] font-black uppercase tracking-[0.3em] text-fl-on-surface-variant/40">{day}</div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 grid-rows-6 divide-x divide-y divide-fl-outline-variant/5">
              {monthDays.map((d, i) => {
                const events = getEventsForDay(d.date);
                return (
                  <div key={i} className={cn(
                    'p-3 h-36 transition-all flex flex-col relative group cursor-default',
                    !d.isCurrentMonth ? 'bg-fl-surface-low/5' : 'hover:bg-fl-surface-low/20'
                  )}>
                    <div className="flex justify-between items-start mb-2">
                      <span className={cn(
                        'inline-flex items-center justify-center text-[11px] font-black tracking-tighter w-7 h-7 rounded-lg transition-all',
                        !d.isCurrentMonth ? 'text-fl-on-surface-variant/10' : 'text-fl-on-surface-variant/40 group-hover:text-fl-primary',
                        d.today && 'bg-fl-primary text-white shadow-lg scale-110'
                      )}>
                        {d.day}
                      </span>
                    </div>
                    
                    <div className="flex-1 space-y-1.5 overflow-y-auto no-scrollbar pt-1">
                      {events.map((apt: any, j: number) => (
                        <motion.button 
                          key={apt._id} 
                          whileHover={{ x: 4 }}
                          onClick={() => setSelectedAppointment(apt)}
                          className={cn(
                            'w-full p-2 rounded-xl border-l-[4px] text-left transition-all flex flex-col gap-0.5', 
                            TYPE_COLORS[j % TYPE_COLORS.length]
                          )}
                        >
                          <p className="text-[10px] font-black uppercase tracking-tight truncate font-outfit leading-none">
                            {apt.clientId?.name || apt.title}
                          </p>
                          <p className="text-[8px] font-bold opacity-60 uppercase tracking-widest leading-none font-sans">
                            {fmt12(apt.time)}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* Upcoming Widget */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
              className="bg-fl-surface-low rounded-[2.5rem] p-8 border border-fl-outline-variant/10 shadow-inner"
            >
              <div className="flex items-center justify-between mb-10 pl-2">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-fl-primary italic flex items-center gap-3">
                  <Clock className="w-5 h-5 text-fl-secondary" /> Prototypes
                </h3>
                <span className="px-2.5 py-1 rounded-full bg-fl-primary text-white text-[8px] font-black uppercase tracking-widest">{upcomingAppts.length} Active</span>
              </div>
              
              {upcomingAppts.length === 0 ? (
                <div className="py-12 text-center">
                  <CalendarIcon className="w-10 h-10 text-fl-on-surface-variant/10 mx-auto mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 italic">Temporal registry empty.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {upcomingAppts.map((apt: any) => {
                    const d = new Date(apt.date);
                    return (
                      <div key={apt._id} className="flex gap-5 group cursor-pointer" onClick={() => setSelectedAppointment(apt)}>
                        <div className="w-12 h-12 rounded-2xl bg-fl-surface-lowest flex-shrink-0 flex flex-col items-center justify-center border border-fl-outline-variant/10 shadow-sm group-hover:scale-110 transition-all font-outfit">
                          <span className="text-[8px] font-black text-fl-primary uppercase">{d.toLocaleDateString('en-US', { month: 'short' })}</span>
                          <span className="text-lg font-black text-fl-primary leading-none">{d.getDate()}</span>
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <p className="text-sm font-black text-fl-primary tracking-tight uppercase truncate leading-none font-outfit group-hover:text-fl-secondary transition-colors">{apt.title}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <span className="text-[9px] text-fl-on-surface-variant/40 font-black uppercase tracking-widest italic">{fmt12(apt.time)}</span>
                            <span className="w-1 h-1 rounded-full bg-fl-outline-variant/30" />
                            <span className="text-[9px] text-fl-on-surface-variant/40 font-bold truncate">{apt.clientId?.name || 'Protocol'}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Performance Widget */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
              className="bg-fl-primary p-8 rounded-[2.5rem] text-white shadow-2xl shadow-fl-primary/20 relative overflow-hidden group"
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-3">
                    <Zap className="w-5 h-5 text-fl-secondary" />
                    <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/60 italic">Dynamics</h3>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                    <Layout className="w-4 h-4 opacity-40" />
                  </div>
                </div>
                
                <div className="flex items-end justify-between">
                  <div className="space-y-2">
                    <p className="text-[4rem] font-black tracking-tighter leading-none font-outfit uppercase">{appointments.length}.</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50 pl-1">Total Executions</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="text-xl font-black text-fl-secondary font-outfit italic">{appointments.filter(a => a.status === 'Confirmed').length}</span>
                    <span className="text-[9px] font-black uppercase tracking-[0.1em] text-white/40">Verified</span>
                  </div>
                </div>
              </div>
              
              <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/5 rounded-full blur-[60px] pointer-events-none group-hover:scale-125 transition-transform duration-1000" />
            </motion.div>

          </div>
        </div>
      </main>

      <AppointmentDetailModal
        appointment={selectedAppointment}
        onClose={() => setSelectedAppointment(null)}
      />
    </div>
  );
}
