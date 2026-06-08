'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Briefcase, CreditCard, Users, Shield, Zap, Layout } from 'lucide-react';
import { cn } from '@/lib/utils';

const features = [
  {
    title: 'Project Management',
    description: 'Track time, manage tasks, and deliver results with an intuitive, unified dashboard.',
    icon: Briefcase,
    color: 'text-md-primary',
    bg: 'bg-md-primary-container/20',
  },
  {
    title: 'Automated Payments',
    description: 'Get paid faster with automated invoicing and integrated payment gateways.',
    icon: CreditCard,
    color: 'text-md-secondary',
    bg: 'bg-md-secondary-container/30',
  },
  {
    title: 'Client Portals',
    description: 'Offer your clients a professional, dedicated space for collaboration and transparency.',
    icon: Users,
    color: 'text-blue-600',
    bg: 'bg-blue-100',
  },
  {
    title: 'Secure Workflows',
    description: 'Enterprise-grade security and contracts designed for modern professionals.',
    icon: Shield,
    color: 'text-red-600',
    bg: 'bg-red-100',
  },
  {
    title: 'Lightning Performance',
    description: 'Experience a smooth, fast interface built on the latest edge-optimized technology.',
    icon: Zap,
    color: 'text-amber-600',
    bg: 'bg-amber-100',
  },
  {
    title: 'Custom Branding',
    description: 'Make it yours with white-labeled portals and personalized domain support.',
    icon: Layout,
    color: 'text-purple-600',
    bg: 'bg-purple-100',
  },
];

export const Features = () => {
  return (
    <section id="features" className="relative py-24 px-6 max-w-7xl mx-auto">
      <div className="flex flex-col items-center mb-16 text-center">
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true }}
           transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-black mb-4 font-outfit text-md-primary uppercase tracking-tighter">Built for Modern Freelancers</h2>
          <p className="text-md-on-surface-variant max-w-2xl font-medium text-lg">
            Everything you need to run your freelance business, all in one place. No more switching between 10 different tools.
          </p>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature, idx) => (
          <motion.div
            key={feature.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            className="group relative p-10 rounded-3xl bg-md-surface-container-lowest border border-md-outline-variant/30 hover:border-md-primary/50 transition-all hover:-translate-y-1 ambient-shadow flex flex-col gap-5 overflow-hidden"
          >
            <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-3", feature.bg)}>
              <feature.icon className={cn("w-7 h-7", feature.color)} />
            </div>
            <h3 className="text-2xl font-black font-outfit uppercase tracking-tighter text-md-primary">{feature.title}</h3>
            <p className="text-md-on-surface-variant leading-relaxed font-medium">
              {feature.description}
            </p>
            
            {/* Animated Background Gradient on Hover */}
            <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-md-primary to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
          </motion.div>
        ))}
      </div>
    </section>
  );
};
