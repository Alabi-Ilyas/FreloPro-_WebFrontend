'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ArrowRight, Clock, Calendar as CalendarIcon, Loader2,
  ChevronDown, Video, MonitorSmartphone, Users, Link2
} from 'lucide-react';
import { useBookSlotMutation, useCreateAppointmentMutation } from '@/store/api/bookingApi';

interface Freelancer { _id: string; name: string; businessName?: string; }

interface BookingFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  selectedTime: string | null;
  mode: 'client' | 'freelancer';
  freelancers?: Freelancer[];
  selectedFreelancerId?: string;
  clients?: any[];
  selectedClientId?: string;
  onSuccess: () => void;
}

function detectPlatform(url: string) {
  const u = url.toLowerCase();
  if (u.includes('meet.google'))                              return { label: 'Google Meet',     Icon: Video             };
  if (u.includes('teams.microsoft') || u.includes('teams.live')) return { label: 'Microsoft Teams', Icon: MonitorSmartphone };
  if (u.includes('zoom.us'))                                  return { label: 'Zoom',            Icon: Video             };
  if (u.includes('whereby'))                                  return { label: 'Whereby',         Icon: Users             };
  if (u.includes('webex'))                                    return { label: 'Webex',           Icon: Video             };
  if (url.startsWith('http'))                                 return { label: 'Meeting Link',    Icon: Link2             };
  return null;
}

function fmt12(time: string) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

export const BookingFormModal: React.FC<BookingFormModalProps> = ({
  isOpen, onClose, selectedDate, selectedTime,
  mode, freelancers = [], selectedFreelancerId = '',
  clients = [], selectedClientId = '',
  onSuccess,
}) => {
  const [title, setTitle]             = useState('');
  const [notes, setNotes]             = useState('');
  const [meetingLink, setMeetingLink] = useState('');
  const [freelancerId, setFreelancerId] = useState(selectedFreelancerId);
  const [clientId, setClientId]         = useState(selectedClientId);
  const [error, setError]             = useState('');

  const [bookSlot, { isLoading: isBooking }] = useBookSlotMutation();
  const [createAppt, { isLoading: isCreating }] = useCreateAppointmentMutation();

  const isLoading = isBooking || isCreating;

  // Sync IDs when props change
  useEffect(() => { if (mode === 'client') setFreelancerId(selectedFreelancerId); }, [selectedFreelancerId, mode]);
  useEffect(() => { if (mode === 'freelancer') setClientId(selectedClientId); }, [selectedClientId, mode]);

  if (!isOpen || !selectedDate || !selectedTime) return null;

  const formattedDate = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  const platform = meetingLink.trim() ? detectPlatform(meetingLink.trim()) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) return setError('Please enter a meeting title.');
    
    if (mode === 'client' && !freelancerId) return setError('Please select a freelancer.');
    if (mode === 'freelancer' && !clientId) return setError('Please select a client.');

    const dateStr = [
      selectedDate.getFullYear(),
      String(selectedDate.getMonth() + 1).padStart(2, '0'),
      String(selectedDate.getDate()).padStart(2, '0'),
    ].join('-');

    try {
      if (mode === 'client') {
        await bookSlot({
          freelancerId,
          title: title.trim(),
          date: dateStr,
          time: selectedTime,
          meetingLink: meetingLink.trim() || undefined,
          notes: notes.trim() || undefined,
        }).unwrap();
      } else {
        await createAppt({
          clientId,
          title: title.trim(),
          date: dateStr,
          time: selectedTime,
          meetingLink: meetingLink.trim() || undefined,
          notes: notes.trim() || undefined,
        }).unwrap();
      }
      
      setTitle(''); setNotes(''); setMeetingLink(''); setError('');
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err?.data?.message ?? 'Booking failed. Please try again.');
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/30 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-md-surface-container-lowest rounded-[2rem] ambient-shadow overflow-hidden flex flex-col max-h-[90vh]"
        >
          <button onClick={onClose} className="absolute top-6 right-6 p-2 rounded-full hover:bg-md-surface-container-low text-md-on-surface-variant transition-colors z-10">
            <X className="w-5 h-5" />
          </button>

          <div className="h-2 bg-gradient-to-r from-md-primary-container to-md-primary w-full" />

          <div className="p-10 flex flex-col gap-7 overflow-y-auto">
            <div>
              <span className="text-[10px] font-black tracking-widest text-md-secondary uppercase mb-3 block">New Booking</span>
              <h2 className="text-[2rem] font-black tracking-tighter text-md-primary leading-none font-outfit uppercase">Confirm Booking.</h2>
            </div>

            {/* Date / Time summary */}
            <div className="bg-md-surface-container-low p-5 rounded-2xl border border-md-outline-variant/30 flex gap-6">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-9 h-9 rounded-xl bg-md-surface-container-lowest border border-md-outline-variant/30 flex items-center justify-center shrink-0">
                  <CalendarIcon className="w-4 h-4 text-md-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-0.5">Date</p>
                  <p className="text-sm font-bold text-md-primary">{formattedDate}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-md-surface-container-lowest border border-md-outline-variant/30 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-md-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-0.5">Time</p>
                  <p className="text-sm font-bold text-md-primary">{fmt12(selectedTime)}</p>
                </div>
              </div>
            </div>

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              {/* Freelancer selector — only shown for client mode when >1 */}
              {mode === 'client' && freelancers.length > 1 && (
                <div>
                  <label className="block text-[10px] font-black text-md-primary uppercase tracking-widest mb-2 pl-1">Freelancer</label>
                  <div className="relative">
                    <select
                      value={freelancerId}
                      onChange={(e) => setFreelancerId(e.target.value)}
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all appearance-none cursor-pointer text-md-on-surface font-bold text-sm shadow-inner"
                    >
                      {freelancers.map((f) => (
                        <option key={f._id} value={f._id}>{f.businessName || f.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-md-on-surface-variant w-5 h-5" />
                  </div>
                </div>
              )}

              {/* Client selector — only shown for freelancer mode when >1 */}
              {mode === 'freelancer' && clients.length > 1 && (
                <div>
                  <label className="block text-[10px] font-black text-md-primary uppercase tracking-widest mb-2 pl-1">Client</label>
                  <div className="relative">
                    <select
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all appearance-none cursor-pointer text-md-on-surface font-bold text-sm shadow-inner"
                    >
                      {clients.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-md-on-surface-variant w-5 h-5" />
                  </div>
                </div>
              )}

              {/* Title */}
              <div>
                <label className="block text-[10px] font-black text-md-primary uppercase tracking-widest mb-2 pl-1">Meeting Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Project kickoff, Design review..."
                  className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 px-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all text-md-on-surface font-bold shadow-inner placeholder:text-md-on-surface-variant/40"
                />
              </div>

              {/* Meeting Link */}
              <div>
                <label className="block text-[10px] font-black text-md-primary uppercase tracking-widest mb-2 pl-1">
                  Meeting Link <span className="text-md-on-surface-variant/40 normal-case font-medium">(optional)</span>
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center">
                    {platform ? <platform.Icon className="w-4 h-4 text-md-primary" /> : <Link2 className="w-4 h-4 text-md-on-surface-variant/40" />}
                  </div>
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/... or Zoom, Teams..."
                    className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl h-14 pl-11 pr-5 focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all text-md-on-surface font-bold shadow-inner placeholder:text-md-on-surface-variant/40"
                  />
                  {platform && (
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest text-md-secondary bg-md-surface-container-low px-2 py-1 rounded-full border border-md-outline-variant/30">
                      {platform.label}
                    </span>
                  )}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-black text-md-primary uppercase tracking-widest mb-2 pl-1">
                  Notes / Agenda <span className="text-md-on-surface-variant/40 normal-case font-medium">(optional)</span>
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-md-surface-container-highest border-0 border-b-2 border-transparent rounded-xl focus:ring-0 focus:bg-md-surface focus:border-md-primary transition-all p-5 text-md-on-surface placeholder:text-md-on-surface-variant/40 resize-none shadow-inner"
                  placeholder="Briefly describe what you'd like to discuss..."
                  rows={3}
                />
              </div>

              {error && (
                <p className="text-xs font-black text-red-500 uppercase tracking-widest pl-1">{error}</p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-5 primary-gradient text-md-on-primary font-black uppercase tracking-widest text-xs rounded-xl hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-xl shadow-md-primary-container/20 disabled:opacity-60 disabled:cursor-not-allowed mt-1"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                {isLoading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
