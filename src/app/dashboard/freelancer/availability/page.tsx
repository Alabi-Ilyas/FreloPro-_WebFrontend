/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */

'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Info, CheckCircle, AlertCircle, Loader2, 
  Link2, Copy, ExternalLink, Save, RefreshCcw
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  useGetAvailabilityQuery, 
  useUpdateAvailabilityMutation 
} from '@/store/api/freelancerApi';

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

export default function FreelancerAvailability() {
  const { data, isLoading } = useGetAvailabilityQuery();
  const [updateAvailability, { isLoading: isSaving }] = useUpdateAvailabilityMutation();

  const [slots, setSlots] = useState<Slot[]>(DEFAULT_SLOTS);
  const [slotDuration, setSlotDuration] = useState(30);
  const [minNoticeHours, setMinNoticeHours] = useState(2);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (data?.availability) {
      const avail = data.availability;
      if (avail.slots?.length) {
        const map = Object.fromEntries(avail.slots.map((s: Slot) => [s.day, s]));
        setSlots(DAYS.map((day) => map[day] ?? DEFAULT_SLOTS.find((d) => d.day === day)!));
      }
      if (avail.slotDuration) setSlotDuration(avail.slotDuration);
      if (avail.minNoticeHours !== undefined) setMinNoticeHours(avail.minNoticeHours);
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
    if (data?.availability?.slots?.length) {
      const map = Object.fromEntries(data.availability.slots.map((s: Slot) => [s.day, s]));
      setSlots(DAYS.map((day) => map[day] ?? DEFAULT_SLOTS.find((d) => d.day === day)!));
      setSlotDuration(data.availability.slotDuration || 30);
      setMinNoticeHours(data.availability.minNoticeHours || 2);
    } else {
      setSlots(DEFAULT_SLOTS);
      setSlotDuration(30);
      setMinNoticeHours(2);
    }
  };

  const handleSave = async () => {
    for (const s of slots) {
      if (s.on && s.start >= s.end) {
        return showToast('error', `${DAY_LABELS[s.day]}: start time must be before end time.`);
      }
    }
    try {
      await updateAvailability({ slots, slotDuration, minNoticeHours }).unwrap();
      showToast('success', 'Configuration updated successfully.');
    } catch (err: any) {
      console.error(err);
      showToast('error', err?.data?.message || 'Failed to synchronize configuration.');
    }
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/schedule/${data?.availability?.freelancerId || 'undefined'}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="w-10 h-10 border-4 border-fl-primary/20 border-t-fl-primary rounded-full"
          />
          <p className="text-[10px] uppercase tracking-[0.4em] font-black text-fl-primary animate-pulse">
            Syncing registry...
          </p>
        </div>
      </div>
    );
  }

  const activeCount = slots.filter((s) => s.on).length;

  return (
    <div className="bg-fl-surface flex-grow font-sans selection:bg-fl-primary/20 text-fl-on-surface">
      {/* Toast */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-4 rounded-2xl shadow-xl text-sm font-black uppercase tracking-widest border bg-fl-surface-lowest",
            toast.type === 'success' ? 'border-green-500/20 text-green-600' : 'border-red-500/20 text-red-500'
          )}
        >
          {toast.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {toast.message}
        </motion.div>
      )}

      <main className="pt-10 pb-24 px-8 max-w-5xl mx-auto w-full">

        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-16"
        >
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-fl-primary mb-3 block italic">
            Registry Configuration
          </span>
          <h1 className="text-[3.5rem] font-black leading-tight tracking-tighter text-fl-primary uppercase font-outfit">
            Availability.
          </h1>
          <p className="text-fl-on-surface-variant font-medium text-lg mt-6 max-w-2xl leading-relaxed">
            Configure your standard temporal coordinates. These parameters dictate the windows when clients can initiate protocol executions with you.
          </p>
        </motion.header>

        <div className="grid grid-cols-1 gap-12">

          {/* Booking Link Section */}
          {/* <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="bg-fl-surface-lowest rounded-[2.5rem] p-10 border border-fl-outline-variant/30 ambient-shadow relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-fl-secondary/5 rounded-full -mr-32 -mt-32 blur-[80px] pointer-events-none group-hover:bg-fl-secondary/10 transition-colors duration-700" />
            
            <div className="relative z-10">
              <h2 className="text-[10px] font-black text-fl-primary uppercase tracking-[0.4em] mb-8 italic flex items-center gap-3">
                <Link2 className="w-5 h-5 text-fl-secondary" /> Public Access Point
              </h2>
              
              <div className="flex flex-col md:flex-row gap-4 items-center bg-fl-surface-low/50 backdrop-blur-sm p-6 rounded-3xl border border-fl-outline-variant/10 shadow-inner">
                <div className="flex-1 min-w-0 flex items-center gap-4 px-4 overflow-hidden">
                  <div className="w-2 h-2 rounded-full bg-fl-secondary animate-pulse shrink-0" />
                  <code className="text-fl-primary font-black text-sm truncate italic opacity-60">
                    {isMounted ? `${window.location.origin}/schedule/${data?.availability?.freelancerId || 'undefined'}` : '...'}
                  </code>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                  <button
                    onClick={handleCopyLink}
                    className="flex-1 md:flex-none flex items-center justify-center gap-3 px-8 py-5 freelancer-gradient text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all hover:brightness-110 active:scale-95 shadow-xl shadow-fl-primary/20"
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy Registry'}
                  </button>
                </div>
              </div>
            </div>
          </motion.section> */}

          {/* Stats / Controls Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {[
              { label: 'Active Windows', value: activeCount },
              { label: 'Latency (Notice)', value: `${minNoticeHours}h` },
              { label: 'Slot Quantum', value: `${slotDuration}m` },
              { label: 'Status', value: activeCount > 0 ? 'Online' : 'Hibernation' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                className="bg-fl-surface-lowest rounded-[2rem] p-8 border border-fl-outline-variant/30 ambient-shadow group hover:border-fl-primary/30 transition-colors"
              >
                <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-3 group-hover:text-fl-secondary transition-colors">
                  {stat.label}
                </p>
                <p className="text-3xl font-black text-fl-primary font-outfit tracking-tighter">
                  {stat.value}
                </p>
              </div>
            ))}
          </motion.div>

          {/* Parameters */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-fl-surface-low rounded-[2rem] p-8 border border-fl-outline-variant/20 shadow-inner">
              <label className="text-[10px] font-black uppercase tracking-widest text-fl-primary/60 block mb-4 italic pl-1">Slot Quantum (Duration)</label>
              <select 
                value={slotDuration} 
                onChange={e => setSlotDuration(Number(e.target.value))}
                className="w-full bg-fl-surface-lowest border border-fl-outline-variant/30 rounded-2xl px-6 h-16 text-sm font-black text-fl-primary focus:ring-0 appearance-none cursor-pointer focus:border-fl-primary transition-all"
              >
                {[15, 30, 45, 60].map(d => <option key={d} value={d}>{d} Minutes</option>)}
              </select>
            </div>
            
            <div className="bg-fl-surface-low rounded-[2rem] p-8 border border-fl-outline-variant/20 shadow-inner">
              <label className="text-[10px] font-black uppercase tracking-widest text-fl-primary/60 block mb-4 italic pl-1">Protocol Latency (Notice)</label>
              <div className="relative">
                <input 
                  type="number" 
                  min="0" 
                  max="72" 
                  value={minNoticeHours} 
                  onChange={e => setMinNoticeHours(Number(e.target.value))}
                  className="w-full bg-fl-surface-lowest border border-fl-outline-variant/30 rounded-2xl px-6 h-16 text-sm font-black text-fl-primary focus:ring-0 focus:border-fl-primary transition-all pr-20"
                />
                <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black uppercase text-fl-on-surface-variant/40">Hours</span>
              </div>
            </div>
          </div>

          {/* Weekly Schedule */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <div className="mb-10 pl-2">
              <h2 className="text-[1.75rem] font-black text-fl-primary tracking-tighter font-outfit uppercase italic">
                Weekly registry
              </h2>
              <p className="text-fl-on-surface-variant/60 font-black uppercase tracking-widest text-[9px] mt-2">
                Program your standard temporal window parameters.
              </p>
            </div>

            <div className="bg-fl-surface-lowest rounded-[3rem] border border-fl-outline-variant/30 ambient-shadow overflow-hidden">
              {/* Header row */}
              <div className="hidden md:grid grid-cols-12 gap-6 px-12 py-6 bg-fl-surface-low/30 text-fl-on-surface-variant/40 text-[10px] font-black uppercase tracking-[0.3em] border-b border-fl-outline-variant/10 italic">
                <div className="col-span-3">Coordinate (Day)</div>
                <div className="col-span-2">Transmission</div>
                <div className="col-span-3">Initiation</div>
                <div className="col-span-3">Termination</div>
                <div className="col-span-1" />
              </div>

              <div className="divide-y divide-fl-outline-variant/5">
                {slots.map((slot) => (
                  <div
                    key={slot.day}
                    className={cn(
                      'grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center px-8 md:px-12 py-10 transition-colors',
                      !slot.on ? 'bg-fl-surface-low/5 opacity-40' : 'hover:bg-fl-surface-low/20'
                    )}
                  >
                    {/* Day label */}
                    <div className="col-span-3 font-black text-xl md:text-lg text-fl-primary font-outfit uppercase tracking-tighter italic">
                      {DAY_LABELS[slot.day]}
                    </div>

                    {/* Toggle */}
                    <div className="col-span-2">
                      <button
                        onClick={() => toggle(slot.day)}
                        className={cn(
                          'w-14 h-7 rounded-full p-1 transition-all relative flex border',
                          slot.on
                            ? 'bg-fl-primary border-fl-primary justify-end'
                            : 'bg-fl-on-surface-variant/10 border-fl-outline-variant/20 justify-start'
                        )}
                      >
                        <motion.div
                          layout
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className={cn(
                            'w-5 h-5 rounded-full shadow-md',
                            slot.on ? 'bg-white' : 'bg-fl-on-surface-variant/40'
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
                            <input
                              type="time"
                              value={slot.start}
                              onChange={(e) => updateTime(slot.day, 'start', e.target.value)}
                              className="w-full bg-fl-surface-low border-0 border-b-2 border-transparent focus:border-fl-primary rounded-2xl h-16 px-6 shadow-inner text-xs font-black tracking-[0.2em] text-fl-primary transition-all appearance-none cursor-pointer focus:ring-0 focus:bg-fl-surface-lowest"
                            />
                          </motion.div>
                          <motion.div
                            key="end"
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="col-span-3"
                          >
                            <input
                              type="time"
                              value={slot.end}
                              onChange={(e) => updateTime(slot.day, 'end', e.target.value)}
                              className="w-full bg-fl-surface-low border-0 border-b-2 border-transparent focus:border-fl-primary rounded-2xl h-16 px-6 shadow-inner text-xs font-black tracking-[0.2em] text-fl-primary transition-all appearance-none cursor-pointer focus:ring-0 focus:bg-fl-surface-lowest"
                            />
                          </motion.div>
                          {/* Hours badge */}
                          <div className="col-span-1 hidden md:flex justify-end">
                            {(() => {
                              const [sh, sm] = slot.start.split(':').map(Number);
                              const [eh, em] = slot.end.split(':').map(Number);
                              const hrs = ((eh * 60 + em) - (sh * 60 + sm)) / 60;
                              return hrs > 0 ? (
                                <span className="text-[10px] font-black text-fl-secondary uppercase tracking-widest italic">
                                  {hrs % 1 === 0 ? hrs : hrs.toFixed(1)}H
                                </span>
                              ) : null;
                            })()}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="col-span-3">
                            <span className="text-fl-on-surface-variant/30 text-[10px] font-black uppercase tracking-[0.4em] italic">
                              Halt.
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
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col md:flex-row justify-between items-center gap-10 pt-16 border-t border-fl-outline-variant/10"
          >
            <div className="text-fl-on-surface-variant/40 font-black text-[10px] uppercase tracking-[0.15em] flex items-center gap-6 italic max-w-md">
              <div className="w-16 h-16 rounded-[1.5rem] bg-fl-surface-low/50 border border-fl-outline-variant/10 flex shrink-0 items-center justify-center shadow-inner">
                <Info className="w-8 h-8 text-fl-secondary opacity-40" />
              </div>
              Clients will utilize these temporal coordinates to schedule priority consultations.
            </div>
            
            <div className="flex flex-col sm:flex-row gap-6 w-full md:w-auto">
              <button
                onClick={handleDiscard}
                disabled={isSaving}
                className="px-10 py-5 bg-transparent border-2 border-fl-outline-variant/20 text-fl-on-surface-variant/40 text-[10px] font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-fl-surface-low hover:text-fl-primary hover:border-fl-primary transition-all active:scale-95 disabled:opacity-40"
              >
                Reset Registry
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center justify-center gap-4 px-14 py-5 freelancer-gradient text-white font-black text-[10px] uppercase tracking-[0.4em] rounded-2xl shadow-2xl shadow-fl-primary/30 active:scale-[0.98] transition-all hover:brightness-110 disabled:opacity-60"
              >
                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                Sync Registry
              </button>
            </div>
          </motion.div>

        </div>
      </main>
    </div>
  );
}
