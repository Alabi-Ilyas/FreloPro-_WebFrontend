'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Clock, ChevronDown,
  Loader2, CalendarX, PlusCircle, Calendar, Bell
} from 'lucide-react';
import { BookingFormModal } from '@/components/dashboard/BookingFormModal';
import { AppointmentDetailModal } from '@/components/dashboard/AppointmentDetailModal';
import { cn } from '@/lib/utils';
import {
  useGetClientsQuery,
  useGetClientAvailableSlotsQuery,
  useGetFreelancerAppointmentsQuery,
  skipToken,
} from '@/store/api/bookingApi';

function toDateStr(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

function fmt12(time: string) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

const STATUS_STYLE: Record<string, string> = {
  Confirmed: 'bg-green-500/10 text-green-600 border-green-500/20',
  Pending:   'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  Cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
  Completed: 'bg-fl-surface-container-high text-fl-on-surface-variant border-fl-outline-variant/30',
  'No-show': 'bg-red-500/10 text-red-400 border-red-500/20',
};

type Tab = 'appointments' | 'new';

export default function FreelancerBooking() {
  const today = new Date(); today.setHours(0, 0, 0, 0);

  const [tab, setTab]                   = useState<Tab>('appointments');
  const [currentDate, setCurrentDate]   = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [detailAppt, setDetailAppt]     = useState<any | null>(null);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [apptFilter, setApptFilter]     = useState<'upcoming' | 'past' | 'all'>('upcoming');

  const { data: clientsData, isLoading: clientsLoading } = useGetClientsQuery();
  const clients: any[] = clientsData?.clients ?? [];
  const activeClientId = selectedClientId || clients[0]?._id || '';

  const dateStr = selectedDate ? toDateStr(selectedDate) : '';
  const { data: slotsData, isFetching: slotsFetching } = useGetClientAvailableSlotsQuery(
    activeClientId && dateStr ? { profileId: activeClientId, date: dateStr } : skipToken
  );

  const { data: apptData, isLoading: apptLoading, refetch } = useGetFreelancerAppointmentsQuery();
  const allAppointments: any[] = apptData?.appointments ?? [];

  const filteredAppts = allAppointments.filter(a => {
    const d = new Date(a.date);
    if (apptFilter === 'upcoming') return d >= today && a.status !== 'Cancelled';
    if (apptFilter === 'past')     return d < today || a.status === 'Completed' || a.status === 'No-show';
    return true;
  }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const availableSlots: string[] = slotsData?.available ?? [];
  const slotDuration: number     = slotsData?.slotDuration ?? 30;

  const year  = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth    = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const emptyOffset    = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const monthLabel     = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const isPast     = (day: number) => new Date(year, month, day) < today;
  const isSelected = (day: number) =>
    selectedDate?.getDate() === day && selectedDate?.getMonth() === month && selectedDate?.getFullYear() === year;

  // Highlight days that have existing appointments
  const apptDays = new Set(
    allAppointments
      .filter(a => a.status !== 'Cancelled')
      .map(a => {
        const d = new Date(a.date);
        return d.getFullYear() === year && d.getMonth() === month ? d.getDate() : null;
      })
      .filter(Boolean)
  );

  return (
    <div className="bg-fl-surface min-h-screen flex flex-col font-sans selection:bg-fl-primary/20 selection:text-fl-on-surface text-fl-on-surface">
      <main className="flex-grow pt-10 pb-24 px-8 max-w-7xl mx-auto w-full">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mb-10">
          <span className="text-[0.75rem] font-black tracking-widest uppercase text-fl-on-surface-variant block mb-3 italic">Temporal Sync</span>
          <h1 className="text-[3.5rem] font-black leading-tight tracking-tighter text-fl-primary mb-4 font-outfit uppercase">Engagements.</h1>
          <p className="text-lg text-fl-on-surface-variant max-w-2xl font-medium">
            Manage your scheduled protocols or initiate a new connection with your clients.
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex gap-3 mb-10 border-b border-fl-outline-variant/20 pb-0">
          {([['appointments', 'My Engagements', Calendar], ['new', 'Initiate New', PlusCircle]] as const).map(([key, label, Icon]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                'flex items-center gap-2 px-6 py-4 font-black text-[10px] uppercase tracking-widest transition-all border-b-4 -mb-px',
                tab === key
                  ? 'border-fl-primary text-fl-primary bg-fl-primary/5'
                  : 'border-transparent text-fl-on-surface-variant/60 hover:text-fl-primary'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
              {key === 'appointments' && allAppointments.filter(a => new Date(a.date) >= today && a.status === 'Confirmed').length > 0 && (
                <span className="ml-1 px-1.5 py-0.5 bg-fl-secondary text-white text-[9px] font-black rounded-full">
                  {allAppointments.filter(a => new Date(a.date) >= today && a.status === 'Confirmed').length}
                </span>
              )}
            </button>
          ))}
        </motion.div>

        <AnimatePresence mode="wait">

          {/* ── APPOINTMENTS TAB ─────────────────────────────────────────── */}
          {tab === 'appointments' && (
            <motion.div key="appointments" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>

              {/* Filter pills */}
              <div className="flex gap-3 mb-8">
                {(['upcoming', 'past', 'all'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setApptFilter(f)}
                    className={cn(
                      'px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border',
                      apptFilter === f
                        ? 'bg-fl-primary text-white border-fl-primary shadow-xl shadow-fl-primary/20'
                        : 'bg-fl-surface-low border-fl-outline-variant/30 text-fl-on-surface-variant hover:bg-fl-surface-lowest'
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {apptLoading ? (
                <div className="flex items-center justify-center py-24 gap-3">
                  <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
                  <span className="text-sm font-medium text-fl-on-surface-variant">Synchronizing list...</span>
                </div>
              ) : filteredAppts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
                  <div className="w-20 h-20 rounded-[2rem] bg-fl-surface-low border border-fl-outline-variant/30 flex items-center justify-center">
                    <Bell className="w-10 h-10 text-fl-on-surface-variant/20" />
                  </div>
                  <div>
                    <p className="font-black text-xl text-fl-primary uppercase font-outfit tracking-tighter">No protocols found</p>
                    <p className="text-sm text-fl-on-surface-variant font-medium mt-2">
                      {apptFilter === 'upcoming' ? 'No future engagements scheduled. Initiate one now.' : 'Registry is empty.'}
                    </p>
                  </div>
                  {apptFilter === 'upcoming' && (
                    <button
                      onClick={() => setTab('new')}
                      className="flex items-center gap-2 px-8 py-4 bg-fl-primary text-white font-black text-[10px] uppercase tracking-widest rounded-2xl shadow-xl shadow-fl-primary/20 hover:brightness-110 transition-all font-outfit"
                    >
                      <PlusCircle className="w-4 h-4" /> Start New Engagement
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredAppts.map((apt, idx) => {
                    const d = new Date(apt.date);
                    const clientName = apt.clientId?.name || 'Client';
                    return (
                      <motion.button
                        key={apt._id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, delay: idx * 0.05 }}
                        onClick={() => setDetailAppt(apt)}
                        className={cn(
                          'text-left w-full p-8 rounded-[2.5rem] border transition-all hover:-translate-y-1 ambient-shadow group',
                          apt.status === 'Cancelled' || apt.status === 'Completed' || apt.status === 'No-show'
                            ? 'bg-fl-surface-low/50 border-fl-outline-variant/10 opacity-70'
                            : 'bg-fl-surface-low border-fl-outline-variant/30 hover:border-fl-primary/30'
                        )}
                      >
                        {/* Date badge + status */}
                        <div className="flex items-start justify-between mb-6">
                          <div className="flex flex-col items-center justify-center w-14 h-14 rounded-2xl bg-fl-surface-lowest border border-fl-outline-variant/30 shadow-inner">
                            <span className="text-[9px] font-black text-fl-primary uppercase leading-none">
                              {d.toLocaleDateString('en-US', { month: 'short' })}
                            </span>
                            <span className="text-2xl font-black text-fl-primary font-outfit leading-none">{d.getDate()}</span>
                          </div>
                          <span className={cn('text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full border', STATUS_STYLE[apt.status] ?? '')}>
                            {apt.status}
                          </span>
                        </div>

                        {/* Title */}
                        <h3 className="font-black text-fl-primary text-base uppercase tracking-tight font-outfit mb-2 truncate">
                          {apt.title}
                        </h3>

                        {/* Meta */}
                        <div className="space-y-1.5">
                          <p className="text-[10px] text-fl-on-surface-variant/60 font-medium flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            {fmt12(apt.time)} · {apt.duration} min
                          </p>
                          <p className="text-[10px] text-fl-on-surface-variant/60 font-medium truncate italic text-fl-secondary">
                            Engagement with {clientName}
                          </p>
                          {apt.meetingLink && (
                            <p className="text-[10px] text-fl-primary font-black uppercase tracking-widest flex items-center gap-1.5 mt-3">
                              <span className="w-1.5 h-1.5 rounded-full bg-fl-secondary inline-block animate-pulse" />
                              Virtual Link Attached
                            </p>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* ── BOOK NEW TAB ─────────────────────────────────────────────── */}
          {tab === 'new' && (
            <motion.div key="new" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>

              {/* Client selector */}
              {clientsLoading ? (
                <div className="flex items-center gap-3 mb-10 text-fl-on-surface-variant">
                  <Loader2 className="w-4 h-4 animate-spin text-fl-primary" />
                  <span className="text-sm font-medium">Loading client registry...</span>
                </div>
              ) : clients.length === 0 ? (
                <div className="mb-10 p-10 bg-fl-surface-low rounded-[2.5rem] border border-fl-outline-variant/30 text-sm font-medium text-fl-on-surface-variant text-center italic">
                  No clients found in your registry. Please add a client to schedule engagements.
                </div>
              ) : (
                <div className="mb-10 flex flex-col sm:flex-row items-start sm:items-center gap-5">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant shrink-0 italic">Link Session with</span>
                  <div className="relative w-full sm:w-80">
                    <select
                      value={activeClientId}
                      onChange={(e) => { setSelectedClientId(e.target.value); setSelectedDate(null); setSelectedTime(null); }}
                      className="w-full bg-fl-surface-low border border-fl-outline-variant/30 rounded-2xl h-14 px-5 pr-12 focus:ring-0 focus:border-fl-primary transition-all appearance-none cursor-pointer text-fl-on-surface font-black text-sm shadow-sm font-outfit uppercase tracking-tight"
                    >
                      {clients.map((c: any) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-fl-on-surface-variant w-5 h-5" />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">

                {/* Calendar */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
                  className="lg:col-span-7 bg-fl-surface-low rounded-[3rem] p-10 border border-fl-outline-variant/30 ambient-shadow"
                >
                  <div className="flex justify-between items-center mb-12">
                    <h2 className="text-2xl font-black tracking-tighter text-fl-primary font-outfit uppercase italic">{monthLabel}</h2>
                    <div className="flex space-x-4">
                      <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-fl-surface-lowest hover:bg-fl-primary hover:text-white transition-all border border-fl-outline-variant/10 active:scale-95 shadow-sm">
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="w-12 h-12 flex items-center justify-center rounded-2xl bg-fl-surface-lowest hover:bg-fl-primary hover:text-white transition-all border border-fl-outline-variant/10 active:scale-95 shadow-sm">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 mb-6 px-2">
                    {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
                      <div key={d} className="text-center text-[10px] font-black text-fl-on-surface-variant/40 uppercase tracking-[0.2em] py-2">{d}</div>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-3 px-2">
                    {Array.from({ length: emptyOffset }).map((_, i) => <div key={`e-${i}`} className="h-16" />)}
                    {Array.from({ length: daysInMonth }).map((_, i) => {
                      const day = i + 1;
                      const past     = isPast(day);
                      const selected = isSelected(day);
                      const hasAppt  = apptDays.has(day);
                      return (
                        <button
                          key={day}
                          onClick={() => { if (!isPast(day)) { setSelectedDate(new Date(year, month, day)); setSelectedTime(null); } }}
                          disabled={past || !activeClientId}
                          className={cn(
                            'h-16 flex flex-col items-center justify-center rounded-2xl font-black text-xs transition-all border relative font-outfit',
                            past
                              ? 'text-fl-on-surface-variant/10 cursor-not-allowed border-transparent'
                              : selected
                              ? 'bg-fl-primary text-white shadow-2xl shadow-fl-primary/30 scale-105 border-transparent'
                              : 'bg-fl-surface-lowest text-fl-primary hover:border-fl-primary/50 border-fl-outline-variant/10 active:scale-95 shadow-sm hover:translate-y-[-2px]'
                          )}
                        >
                          {day}
                          {hasAppt && !selected && (
                            <span className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-fl-secondary" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>

                {/* Slots */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
                  className="lg:col-span-5"
                >
                  <div className="bg-fl-surface-low rounded-[3rem] p-10 border border-fl-outline-variant/30 shadow-inner min-h-[400px] flex flex-col">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/40 mb-10 pl-1 italic">
                      {selectedDate ? `Client Opening Registry — ${selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : 'Client Opening Registry'}
                    </h3>

                    {!selectedDate || !activeClientId ? (
                      <div className="flex-grow flex items-center justify-center text-center text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/20 p-8 italic leading-relaxed">
                        {!activeClientId ? 'Initialize client record to verify availability.' : 'Select a date from the temporal registry to view available engagement slots.'}
                      </div>
                    ) : slotsFetching ? (
                      <div className="flex-grow flex items-center justify-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
                        <span className="text-sm font-black uppercase tracking-widest text-fl-on-surface-variant/60">Scanning...</span>
                      </div>
                    ) : availableSlots.length === 0 ? (
                      <div className="flex-grow flex flex-col items-center justify-center gap-4 text-center p-8">
                        <CalendarX className="w-12 h-12 text-fl-on-surface-variant/20" />
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-fl-on-surface-variant/50">
                            {slotsData?.message ?? 'No slots detected'}
                          </p>
                          <p className="text-[10px] text-fl-on-surface-variant/30 font-medium mt-2 italic">Retry with a different temporal coordinate.</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-[10px] text-fl-on-surface-variant/40 font-black uppercase tracking-widest mb-6 pl-1 italic">
                          {slotDuration}-min segments · {availableSlots.length} slot{availableSlots.length !== 1 ? 's' : ''} detected
                        </p>
                        <div className="grid grid-cols-2 gap-4">
                          {availableSlots.map((time) => (
                            <button
                              key={time}
                              onClick={() => { setSelectedTime(time); setIsBookingOpen(true); }}
                              className={cn(
                                'py-6 px-4 rounded-2xl border transition-all text-center font-black tracking-[0.1em] text-xs shadow-sm active:scale-95 flex items-center justify-center gap-2 font-outfit uppercase',
                                selectedTime === time
                                  ? 'bg-fl-secondary text-white border-fl-secondary shadow-xl scale-[1.05]'
                                  : 'bg-fl-surface-lowest text-fl-primary hover:border-fl-primary border-fl-outline-variant/10 hover:shadow-lg'
                              )}
                            >
                              <Clock className="w-3.5 h-3.5 opacity-60" />
                              {fmt12(time)}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Booking form modal */}
      <BookingFormModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
        mode="freelancer"
        clients={clients}
        selectedClientId={activeClientId}
        onSuccess={() => { setSelectedTime(null); refetch(); }}
      />

      {/* Appointment detail modal */}
      <AppointmentDetailModal
        appointment={detailAppt}
        onClose={() => { setDetailAppt(null); refetch(); }}
      />
    </div>
  );
}
