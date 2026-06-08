'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Mail, Phone, Edit2, Trash2, Loader2, AlertCircle, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AddClientDrawer } from '@/components/dashboard/AddClientDrawer';
import { EditClientDrawer } from '@/components/dashboard/EditClientDrawer';
import { useGetClientsQuery, useDeleteClientMutation } from '@/store/api/freelancerApi';

const STATUS_COLORS: Record<string, string> = {
  active:   'bg-fl-secondary-container/20 text-fl-secondary',
  inactive: 'bg-slate-100 text-slate-500',
};

export default function FreelancerClients() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editClient, setEditClient]       = useState<any>(null);
  const [deleteTarget, setDeleteTarget]   = useState<any>(null);
  const [search, setSearch]               = useState('');

  const { data, isLoading, isError, refetch } = useGetClientsQuery(search ? { search } : undefined);
  const [deleteClient, { isLoading: deleting }] = useDeleteClientMutation();
  const clients: any[] = data?.clients ?? [];
  const total: number  = data?.meta?.total ?? 0;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteClient(deleteTarget._id);
    setDeleteTarget(null);
  };

  return (
    <div className="pt-10 px-4 md:px-10 pb-12 max-w-7xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <span className="text-[0.75rem] font-black tracking-[0.3em] uppercase text-fl-secondary mb-3 block">Client Directory</span>
          <h1 className="text-[3.5rem] font-black tracking-tighter text-fl-primary leading-none font-outfit uppercase">Clients.</h1>
          <p className="text-lg text-fl-on-surface-variant max-w-2xl leading-relaxed font-medium mt-4">
            Manage your professional relationships and track project milestones.
          </p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-fl-on-surface-variant/40" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search clients..."
              className="w-full bg-fl-surface-low border border-fl-outline-variant/20 rounded-xl h-11 pl-10 pr-4 text-sm font-medium text-fl-primary focus:ring-0 focus:border-fl-primary transition-all"
            />
          </div>
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="px-6 py-3 freelancer-gradient text-white rounded-xl flex items-center gap-2 shadow-xl shadow-fl-primary/10 active:scale-95 transition-all font-bold text-[10px] uppercase tracking-[0.2em] shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Add Client
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      {!isLoading && !isError && (
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: 'Total Clients', value: total },
            { label: 'Active', value: clients.filter(c => c.hasPortalAccess).length },
            { label: 'Pending Invite', value: clients.filter(c => c.portalInviteSent && !c.hasPortalAccess).length },
          ].map(s => (
            <div key={s.label} className="bg-fl-surface-lowest rounded-2xl p-5 border border-fl-outline-variant/20">
              <p className="text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/40 mb-1">{s.label}</p>
              <p className="text-2xl font-black text-fl-primary font-outfit tracking-tighter">{s.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-32 gap-3">
          <Loader2 className="w-5 h-5 animate-spin text-fl-primary" />
          <span className="text-sm font-medium text-fl-on-surface-variant">Loading clients...</span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4 text-center">
          <AlertCircle className="w-12 h-12 text-fl-error/50" />
          <p className="font-black text-fl-primary uppercase font-outfit">Failed to load clients</p>
          <button onClick={() => refetch()} className="text-fl-secondary font-black text-[10px] uppercase tracking-widest hover:underline">Retry</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {clients.map((client: any, i: number) => {
            const initials = client.avatar || client.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase();
            return (
              <motion.div key={client._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.06 }}
                className="bg-fl-surface-lowest rounded-[2rem] p-8 transition-all hover:-translate-y-1 ambient-shadow border border-fl-outline-variant/30 flex flex-col justify-between min-h-[340px]">
                <div>
                  <div className="flex justify-between items-start mb-8">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black font-outfit shadow-sm text-white"
                      style={{ backgroundColor: client.color ?? '#7C6EF8' }}>
                      {initials}
                    </div>
                    <span className={cn('px-3 py-1 rounded-full text-[9px] font-black tracking-widest uppercase',
                      client.hasPortalAccess ? STATUS_COLORS.active : STATUS_COLORS.inactive)}>
                      {client.hasPortalAccess ? 'Portal Active' : client.portalInviteSent ? 'Invite Sent' : 'No Portal'}
                    </span>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-xl font-black text-fl-primary mb-2 font-outfit uppercase tracking-tight">{client.name}</h3>
                    <p className="text-fl-on-surface-variant/70 text-xs font-bold flex items-center gap-2">
                      <Mail className="w-4 h-4" />{client.email}
                    </p>
                    {client.phone && (
                      <p className="text-fl-on-surface-variant/70 text-xs font-bold flex items-center gap-2 mt-2">
                        <Phone className="w-4 h-4" />{client.phone}
                      </p>
                    )}
                  </div>

                  {client.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {client.tags.map((tag: string) => (
                        <span key={tag} className="px-2 py-0.5 bg-fl-surface-low rounded-full text-[9px] font-black uppercase tracking-widest text-fl-on-surface-variant/60 border border-fl-outline-variant/20">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  <Link href={`/dashboard/freelancer/clients/${client._id}`}
                    className="flex-1 py-3 bg-fl-surface-low text-fl-primary rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-fl-primary hover:text-white transition-all shadow-sm text-center">
                    View Profile
                  </Link>
                  <button onClick={() => setEditClient(client)}
                    className="px-4 py-3 bg-fl-surface-low text-fl-primary rounded-xl hover:bg-fl-surface-high transition-colors shadow-sm">
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteTarget(client)}
                    className="px-4 py-3 bg-fl-surface-low text-fl-error rounded-xl hover:bg-fl-error hover:text-white transition-colors shadow-sm">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}

          {/* Add new card */}
          <motion.button initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: clients.length * 0.06 }}
            onClick={() => setIsDrawerOpen(true)}
            className="bg-fl-surface-low/30 border-2 border-dashed border-fl-outline-variant/30 rounded-[2rem] p-7 flex flex-col items-center justify-center text-fl-on-surface-variant hover:border-fl-secondary/50 hover:bg-fl-surface-low/50 transition-all group min-h-[340px]">
            <div className="w-16 h-16 rounded-[1.5rem] bg-fl-surface-high flex items-center justify-center mb-6 group-hover:bg-fl-secondary-container transition-all shadow-sm">
              <UserPlus className="w-6 h-6" />
            </div>
            <p className="font-black text-lg mb-2 uppercase tracking-tighter text-fl-primary font-outfit">Add New Client</p>
            <p className="text-xs font-medium text-center px-6 leading-relaxed opacity-60">Onboard a new client and start tracking their projects.</p>
          </motion.button>
        </div>
      )}

      <AddClientDrawer isOpen={isDrawerOpen} onClose={() => { setIsDrawerOpen(false); refetch(); }} />
      <EditClientDrawer isOpen={!!editClient} client={editClient} onClose={() => { setEditClient(null); refetch(); }} />

      {/* Delete confirmation */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="bg-fl-surface-lowest rounded-[2rem] p-8 max-w-sm w-full ambient-shadow border border-fl-outline-variant/30">
              <p className="text-[10px] font-black uppercase tracking-widest text-fl-error mb-2">Delete Client</p>
              <p className="text-lg font-black text-fl-primary font-outfit uppercase tracking-tight mb-2">{deleteTarget.name}</p>
              <p className="text-sm text-fl-on-surface-variant font-medium mb-8">This will permanently delete the client. This action cannot be undone.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteTarget(null)}
                  className="flex-1 py-3 rounded-xl border border-fl-outline-variant/30 text-fl-on-surface-variant font-black text-[10px] uppercase tracking-widest hover:bg-fl-surface-low transition-colors">
                  Cancel
                </button>
                <button onClick={handleDelete} disabled={deleting}
                  className="flex-1 py-3 bg-fl-error text-white rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-60 hover:opacity-90 transition-all">
                  {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
