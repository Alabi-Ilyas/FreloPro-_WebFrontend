'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { DashboardNavbar } from '@/components/dashboard/DashboardNavbar';
import { DashboardFooter } from '@/components/dashboard/DashboardFooter';
import { cn } from '@/lib/utils';
import {
  useGetClientAvailabilityQuery,
  useUpdateClientAvailabilityMutation,
} from '@/store/api/profileApi';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
type Day = typeof DAYS[number];

interface Slot { day: Day; on: boolean; start: string; end: string; }

const DAY_LABELS: Record<Day, string> = {
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday',
  Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday',
};

const DEFAULT_SLOTS: Slot[] = DAYS.map((day) => ({
  day,
  on:    !['Sat', 'Sun'].includes(day),
  start: '09:00',
  end:   '17:00',
}));

export default function ClientAvailability() {
  const { data, isLoading } = useGetClientAvailabilityQuery();
  const [updateAvailability, { isLoading: isSaving }] = useUpdateClientAvailabilityMutation();

  const [slots, setSlots] = useState<Slot[]>(DEFAULT_SLOTS);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (data?.availability?.length) {
      // Merge API data onto the canonical DAYS order so order is always consistent
      const map = Object.fromEntries(data.availability.map((s: Slot) => [s.day, s]));
      setSlots(DAYS.map((day) => map[day] ?? DEFAULT_SLOTS.find((d) => d.day === day)!));
    }
  }, [data]);

  const showToast = (type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const toggle = (day: Day) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.day === day
          ? { ...s, on: !s.on, start: s.start || '09:00', end: s.end || '17:00' }
          : s
      )
    );
  };

  const updateTime = (day: Day, field: 'start' | 'end', value: string) => {
    setSlots((prev) => prev.map((s) => (s.day === day ? { ...s, [field]: value } : s)));
  };

  const handleDiscard = () => {
    if (data?.availability?.length) {
      const map = Object.fromEntries(data.availability.map((s: Slot) => [s.day, s]));
      setSlots(DAYS.map((day) => map[day] ?? DEFAULT_SLOTS.find((d) => d.day === day)!));
    } else {
      setSlots(DEFAULT_SLOTS);
    }
  };

  const handleSave = async () => {
    // Validate: active days must have start < end
    for (const s of slots) {
      if (s.on && s.start >= s.end) {
        return showToast('error', `${DAY_LABELS[s.day]}: start time must be before end time.`);
      }
    }
    try {
      await updateAvailability({ slots }).unwrap();
      showToast('success', 'Availability saved successfully.');
    } catch {
      showToast('error', 'Failed to save availability.');
    }
  };

  if (isLoading) {
    return (
      <div className="bg-md-surface min-h-screen flex flex-col font-sans text-md-on-surface">
        <DashboardNavbar />
        <main className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="w-10 h-10 border-4 border-md-primary/20 border-t-md-primary rounded-full"
            />
            <p className="text-[10px] uppercase tracking-[0.4em] font-black text-md-primary animate-pulse">
              Loading availability...
            </p>
          </div>
        </main>
        <DashboardFooter />
      </div>
    );
  }

  const activeCount = slots.filter((s) => s.on).length;

  return (
    <div className="bg-md-surface min-h-screen flex flex-col font-sans selection:bg-md-primary/20 selection:text-md-on-surface text-md-on-surface">
      <DashboardNavbar />

      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl text-sm font-black uppercase tracking-widest border ${
            toast.type === 'success'
              ? 'bg-md-surface-container-lowest border-green-500/20 text-green-600'
              : 'bg-md-surface-container-lowest border-red-500/20 text-red-500'
          }`}
        >
          {toast.type === 'success'
            ? <CheckCircle className="w-4 h-4" />
            : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </motion.div>
      )}

      <main className="flex-grow pt-32 pb-24 px-8 max-w-5xl mx-auto w-full">

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-md-secondary mb-3 block">
            Configuration
          </span>
          <h1 className="text-[3.5rem] font-black leading-tight tracking-tighter text-md-primary uppercase font-outfit">
            Availability.
          </h1>
          <p className="text-md-on-surface-variant font-medium text-lg mt-6 max-w-2xl leading-relaxed">
            Set the days and hours you're available for meetings and consultations. Your freelancer will use this to schedule sessions with you.
          </p>
        </motion.header>

        <div className="grid grid-cols-1 gap-12">

          {/* Summary strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-4"
          >
            {[
              { label: 'Active Days',    value: activeCount },
              { label: 'Off Days',       value: 7 - activeCount },
              { label: 'Earliest Start', value: slots.filter(s => s.on).map(s => s.start).sort()[0] ?? '—' },
              { label: 'Latest End',     value: slots.filter(s => s.on).map(s => s.end).sort().reverse()[0] ?? '—' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-md-surface-container-lowest rounded-2xl p-6 border border-md-outline-variant/30 ambient-shadow"
              >
                <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/60 mb-2">
                  {stat.label}
                </p>
                <p className="text-2xl font-black text-md-primary font-outfit tracking-tighter">
                  {stat.value}
                </p>
              </div>
            ))}
          </motion.div>

          {/* Weekly Schedule */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            <div className="mb-8">
              <h2 className="text-[1.75rem] font-black text-md-primary tracking-tighter font-outfit uppercase">
                Weekly Schedule
              </h2>
              <p className="text-md-on-surface-variant font-medium text-sm mt-2">
                Toggle days on or off and set your available hours for each.
              </p>
            </div>

            <div className="bg-md-surface-container-lowest rounded-[2rem] border border-md-outline-variant/30 ambient-shadow overflow-hidden">

              {/* Table header */}
              <div className="hidden md:grid grid-cols-12 gap-4 px-10 py-5 bg-md-surface-container-highest/50 border-b border-md-outline-variant/30 text-md-on-surface-variant text-[10px] font-black uppercase tracking-widest">
                <div className="col-span-3">Day</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-3">Start Time</div>
                <div className="col-span-3">End Time</div>
                <div className="col-span-1" />
              </div>

              <div className="divide-y divide-md-outline-variant/20">
                {slots.map((slot) => (
                  <div
                    key={slot.day}
                    className={cn(
                      'grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center px-6 md:px-10 py-6 md:py-7 transition-colors',
                      slot.on ? 'hover:bg-md-surface-container-low/40' : 'opacity-60'
                    )}
                  >
                    {/* Day label */}
                    <div className="col-span-3 font-bold text-lg md:text-base text-md-primary font-outfit uppercase tracking-tight">
                      {DAY_LABELS[slot.day]}
                    </div>

                    {/* Toggle */}
                    <div className="col-span-2">
                      <button
                        onClick={() => toggle(slot.day)}
                        className={cn(
                          'w-14 h-7 rounded-full p-1 transition-colors relative shrink-0',
                          slot.on
                            ? 'bg-md-primary'
                            : 'bg-md-surface-container-highest border border-md-outline-variant/50'
                        )}
                      >
                        <motion.div
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className={cn(
                            'w-5 h-5 rounded-full shadow-sm',
                            slot.on ? 'bg-md-on-primary ml-auto' : 'bg-md-on-surface-variant'
                          )}
                        />
                      </button>
                    </div>

                    {/* Time inputs */}
                    <AnimatePresence mode="wait">
                      {slot.on ? (
                        <>
                          <motion.div
                            key="start"
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="col-span-3"
                          >
                            <label className="md:hidden text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant mb-1 block">
                              Start
                            </label>
                            <input
                              type="time"
                              value={slot.start}
                              onChange={(e) => updateTime(slot.day, 'start', e.target.value)}
                              className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent focus:border-md-primary rounded-xl h-14 px-5 shadow-inner text-sm font-bold tracking-widest text-md-on-surface transition-all appearance-none cursor-pointer focus:ring-0 focus:bg-md-surface"
                            />
                          </motion.div>
                          <motion.div
                            key="end"
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="col-span-3"
                          >
                            <label className="md:hidden text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant mb-1 block">
                              End
                            </label>
                            <input
                              type="time"
                              value={slot.end}
                              onChange={(e) => updateTime(slot.day, 'end', e.target.value)}
                              className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent focus:border-md-primary rounded-xl h-14 px-5 shadow-inner text-sm font-bold tracking-widest text-md-on-surface transition-all appearance-none cursor-pointer focus:ring-0 focus:bg-md-surface"
                            />
                          </motion.div>
                          {/* Hours badge */}
                          <motion.div
                            key="badge"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="col-span-1 hidden md:flex justify-end"
                          >
                            {(() => {
                              const [sh, sm] = slot.start.split(':').map(Number);
                              const [eh, em] = slot.end.split(':').map(Number);
                              const hrs = ((eh * 60 + em) - (sh * 60 + sm)) / 60;
                              return hrs > 0 ? (
                                <span className="text-[10px] font-black text-md-secondary uppercase tracking-widest">
                                  {hrs % 1 === 0 ? hrs : hrs.toFixed(1)}h
                                </span>
                              ) : null;
                            })()}
                          </motion.div>
                        </>
                      ) : (
                        <>
                          <div className="col-span-3">
                            <span className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/40 italic">
                              Unavailable
                            </span>
                          </div>
                          <div className="col-span-4 hidden md:block" />
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            className="flex flex-col md:flex-row justify-between items-center gap-6 pt-8 border-t border-md-outline-variant/30"
          >
            <div className="flex items-center gap-3 text-sm text-md-on-surface-variant font-medium">
              <div className="w-10 h-10 rounded-xl bg-md-secondary-container/20 border border-md-secondary-container/50 flex shrink-0 items-center justify-center">
                <Info className="w-5 h-5 text-md-secondary" />
              </div>
              Your availability is shared with your freelancer to help schedule meetings.
            </div>

            <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
              <button
                onClick={handleDiscard}
                disabled={isSaving}
                className="flex-1 sm:flex-none px-8 py-5 bg-transparent border-2 border-md-outline-variant/30 text-md-on-surface-variant text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-md-surface-container-low hover:text-md-primary hover:border-md-primary transition-all active:scale-95 disabled:opacity-40"
              >
                Discard Changes
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 sm:flex-none flex items-center justify-center gap-3 px-12 py-5 primary-gradient text-md-on-primary font-black text-[10px] uppercase tracking-[0.2em] rounded-xl shadow-xl shadow-md-primary-container/20 active:scale-[0.98] transition-all hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Availability
              </button>
            </div>
          </motion.div>

        </div>
      </main>

      <DashboardFooter />
    </div>
  );
}
