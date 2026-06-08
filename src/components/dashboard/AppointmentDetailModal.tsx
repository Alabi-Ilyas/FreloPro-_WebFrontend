'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Calendar, Clock, User, ExternalLink, FileText,
  Video, MonitorSmartphone, Users, Link2, XCircle, Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCancelAppointmentMutation } from '@/store/api/bookingApi';
import { useAuth } from '@/context/AuthContext';

interface Appointment {
  _id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  status: string;
  meetingLink?: string;
  notes?: string;
  freelancerId?: { name: string; businessName?: string; avatarColor?: string };
  clientId?: { name: string; email?: string; avatarColor?: string; color?: string; avatar?: string };
}

interface Props {
  appointment: Appointment | null;
  onClose: () => void;
  isOpen?: boolean; // kept for backwards compatibility
}

const STATUS_STYLE: Record<string, string> = {
  Confirmed: 'bg-green-500/10 text-green-600 border-green-500/20',
  Pending:   'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  Cancelled: 'bg-red-500/10 text-red-500 border-red-500/20',
  Completed: 'bg-md-surface-container-high text-md-on-surface-variant border-md-outline-variant/30',
  'No-show': 'bg-red-500/10 text-red-400 border-red-500/20',
};

function detectPlatform(url: string): { label: string; Icon: React.ElementType; color: string } {
  const u = url.toLowerCase();
  if (u.includes('meet.google'))  return { label: 'Google Meet',       Icon: Video,             color: 'text-green-600' };
  if (u.includes('teams.microsoft') || u.includes('teams.live'))
                                  return { label: 'Microsoft Teams',   Icon: MonitorSmartphone, color: 'text-blue-600'  };
  if (u.includes('zoom.us'))      return { label: 'Zoom',              Icon: Video,             color: 'text-blue-500'  };
  if (u.includes('whereby'))      return { label: 'Whereby',           Icon: Users,             color: 'text-purple-500'};
  if (u.includes('webex'))        return { label: 'Webex',             Icon: Video,             color: 'text-md-primary'};
  return                                 { label: 'Join Meeting',       Icon: Link2,             color: 'text-md-primary'};
}

function fmt12(time: string) {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

export const AppointmentDetailModal: React.FC<Props> = ({ appointment, onClose }) => {
  const { user: currentUser } = useAuth();
  const [cancelAppointment, { isLoading: cancelling }] = useCancelAppointmentMutation();

  if (!appointment) return null;

  const date = new Date(appointment.date);
  const formattedDate = date.toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  const platform = appointment.meetingLink ? detectPlatform(appointment.meetingLink) : null;
  const canCancel = appointment.status === 'Confirmed' || appointment.status === 'Pending';
  
  // Logic to determine what to show as "With [Name]"
  const isFreelancerView = currentUser?.role === 'freelancer';
  
  let counterpartyName = '—';
  let counterpartyColor = '#7C6EF8';

  if (isFreelancerView) {
    // Show Client details
    const client = appointment.clientId;
    if (typeof client === 'object' && client !== null) {
      counterpartyName = client.name || '—';
      counterpartyColor = client.avatarColor || client.color || '#7C6EF8';
    }
  } else {
    // Show Freelancer details
    const freelancer = appointment.freelancerId;
    if (typeof freelancer === 'object' && freelancer !== null) {
      counterpartyName = freelancer.businessName || freelancer.name || '—';
      counterpartyColor = freelancer.avatarColor || '#7C6EF8';
    }
  }

  const initials = counterpartyName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const handleCancel = async () => {
    await cancelAppointment({ id: appointment._id });
    onClose();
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
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-full hover:bg-md-surface-container-low text-md-on-surface-variant transition-colors z-10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="h-2 bg-gradient-to-r from-md-primary-container to-md-primary w-full" />

          <div className="p-10 flex flex-col gap-6 overflow-y-auto">
            {/* Header */}
            <div className="pr-8">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-[10px] font-black tracking-widest text-md-secondary uppercase">Meeting Details</span>
                <span className={cn('text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full border', STATUS_STYLE[appointment.status] ?? '')}>
                  {appointment.status}
                </span>
              </div>
              <h2 className="text-2xl font-black tracking-tighter text-md-primary font-outfit uppercase leading-tight">
                {appointment.title}
              </h2>
            </div>

            {/* Info rows */}
            <div className="bg-md-surface-container-low rounded-2xl border border-md-outline-variant/30 divide-y divide-md-outline-variant/20">
              {/* Date */}
              <div className="flex items-center gap-4 p-5">
                <div className="w-9 h-9 rounded-xl bg-md-surface-container-lowest border border-md-outline-variant/30 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 text-md-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-0.5">Date</p>
                  <p className="text-sm font-bold text-md-primary">{formattedDate}</p>
                </div>
              </div>

              {/* Time + Duration */}
              <div className="flex items-center gap-4 p-5">
                <div className="w-9 h-9 rounded-xl bg-md-surface-container-lowest border border-md-outline-variant/30 flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-md-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-0.5">Time</p>
                  <p className="text-sm font-bold text-md-primary">
                    {fmt12(appointment.time)}
                    <span className="text-md-on-surface-variant/50 font-medium ml-2">· {appointment.duration} min</span>
                  </p>
                </div>
              </div>

              {/* Counterparty (With) */}
              <div className="flex items-center gap-4 p-5">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white text-xs font-black"
                  style={{ backgroundColor: counterpartyColor }}
                >
                  {initials}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-0.5">With</p>
                  <p className="text-sm font-bold text-md-primary">{counterpartyName}</p>
                </div>
              </div>

              {/* Meeting link */}
              {platform && appointment.meetingLink && (
                <div className="flex items-center gap-4 p-5">
                  <div className="w-9 h-9 rounded-xl bg-md-surface-container-lowest border border-md-outline-variant/30 flex items-center justify-center shrink-0">
                    <platform.Icon className={cn('w-4 h-4', platform.color)} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-0.5">{platform.label}</p>
                    <a
                      href={appointment.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn('text-sm font-bold flex items-center gap-1.5 hover:underline truncate', platform.color)}
                    >
                      <span className="truncate">{appointment.meetingLink}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              )}

              {/* Notes */}
              {appointment.notes && (
                <div className="flex items-start gap-4 p-5">
                  <div className="w-9 h-9 rounded-xl bg-md-surface-container-lowest border border-md-outline-variant/30 flex items-center justify-center shrink-0 mt-0.5">
                    <FileText className="w-4 h-4 text-md-primary" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-md-on-surface-variant/50 mb-1">Notes</p>
                    <p className="text-sm font-medium text-md-on-surface-variant leading-relaxed">{appointment.notes}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              {platform && appointment.meetingLink && (
                <a
                  href={appointment.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center gap-2 py-4 primary-gradient text-md-on-primary font-black text-[10px] uppercase tracking-widest rounded-xl shadow-xl shadow-md-primary-container/20 hover:brightness-110 transition-all"
                >
                  <platform.Icon className="w-4 h-4" />
                  Join Meeting
                </a>
              )}
              {canCancel && (
                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  className={cn(
                    'flex items-center justify-center gap-2 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest border transition-all disabled:opacity-50',
                    platform?.label ? 'px-6 border-red-500/30 text-red-500 hover:bg-red-500/10' : 'flex-1 border-red-500/30 text-red-500 hover:bg-red-500/10'
                  )}
                >
                  {cancelling ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                  Cancel
                </button>
              )}
              {!canCancel && !platform?.label && (
                <button onClick={onClose} className="flex-1 py-4 bg-md-surface-container-low rounded-xl font-black text-[10px] uppercase tracking-widest text-md-on-surface-variant hover:bg-md-surface-container-high transition-all border border-md-outline-variant/30">
                  Close
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
